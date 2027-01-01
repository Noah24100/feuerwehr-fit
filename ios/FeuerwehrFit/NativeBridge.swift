import Foundation
import HealthKit
import Combine
import WebKit
import UserNotifications

final class NativeBridge: ObservableObject {
    weak var webView: WKWebView?

    private let healthStore = HKHealthStore()
    private let notificationCenter = UNUserNotificationCenter.current()
    private let bodyMassType = HKObjectType.quantityType(forIdentifier: .bodyMass)

    func handle(_ message: [String: Any]) {
        guard let type = message["type"] as? String else { return }
        switch type {
        case "health.authorize":
            requestHealthAuthorization()
        case "health.latestWeight":
            readLatestWeight()
        case "health.saveWeight":
            saveWeight(message)
        case "notifications.requestPermission":
            requestNotificationPermission()
        case "notifications.schedule":
            scheduleReminders(message["reminders"] as? [[String: Any]] ?? [])
        default:
            break
        }
    }

    private func requestHealthAuthorization() {
        guard HKHealthStore.isHealthDataAvailable(),
              let bodyMassType else {
            send(type: "health.authorization", ["error": "Apple Health ist auf diesem Gerät nicht verfügbar."])
            return
        }

        let shareTypes: Set<HKSampleType> = [bodyMassType]
        let readTypes: Set<HKObjectType> = [bodyMassType]
        Task {
            do {
                try await healthStore.requestAuthorization(toShare: shareTypes, read: readTypes)
                send(type: "health.authorization", ["requested": true])
            } catch {
                send(type: "health.authorization", ["error": "HealthKit-Berechtigung fehlgeschlagen: \(error.localizedDescription)"])
            }
        }
    }

    private func readLatestWeight() {
        guard HKHealthStore.isHealthDataAvailable(),
              let bodyMassType else {
            send(type: "health.latestWeight", ["error": "Apple Health ist auf diesem Gerät nicht verfügbar."])
            return
        }
        let sort = NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)
        let query = HKSampleQuery(
            sampleType: bodyMassType,
            predicate: nil,
            limit: 1,
            sortDescriptors: [sort]
        ) { [weak self] _, samples, error in
            guard let self else { return }
            if let error {
                self.send(type: "health.latestWeight", ["error": "Gewicht konnte nicht gelesen werden: \(error.localizedDescription)"])
                return
            }
            guard let sample = samples?.first as? HKQuantitySample else {
                self.send(type: "health.latestWeight", ["error": "Es ist kein Gewicht abrufbar. HealthKit macht fehlende Leseberechtigung und fehlende Datensätze absichtlich ununterscheidbar."])
                return
            }
            let weight = sample.quantity.doubleValue(for: .gramUnit(with: .kilo))
            self.send(type: "health.latestWeight", [
                "weightKg": weight,
                "date": Self.dayFormatter.string(from: sample.endDate)
            ])
        }
        healthStore.execute(query)
    }

    private func saveWeight(_ message: [String: Any]) {
        let dateString = message["date"] as? String
        let parsedDate = dateString.flatMap { text -> Date? in
            guard let date = Self.dayFormatter.date(from: text),
                  Self.dayFormatter.string(from: date) == text else {
                return nil
            }
            return date
        }
        guard HKHealthStore.isHealthDataAvailable(),
              let bodyMassType,
              let weight = message["weightKg"] as? Double,
              weight.isFinite,
              (40...300).contains(weight),
              let date = parsedDate else {
            send(type: "health.saveWeight", ["error": "Der Gewichts- oder Datumswert ist ungültig oder HealthKit nicht verfügbar."])
            return
        }
        let quantity = HKQuantity(unit: .gramUnit(with: .kilo), doubleValue: weight)
        let sample = HKQuantitySample(type: bodyMassType, quantity: quantity, start: date, end: date)
        healthStore.save(sample) { [weak self] success, error in
            if let error {
                self?.send(type: "health.saveWeight", ["error": "Gewicht konnte nicht gespeichert werden: \(error.localizedDescription)"])
            } else if success {
                self?.send(type: "health.saveWeight", ["saved": true])
            } else {
                self?.send(type: "health.saveWeight", ["error": "Apple Health hat den Gewichtseintrag nicht gespeichert."])
            }
        }
    }

    private func requestNotificationPermission() {
        notificationCenter.requestAuthorization(options: [.alert, .sound, .badge]) { [weak self] granted, error in
            if let error {
                self?.send(type: "notifications.permission", ["error": "Mitteilungen konnten nicht aktiviert werden: \(error.localizedDescription)"])
            } else {
                self?.send(type: "notifications.permission", ["granted": granted])
            }
        }
    }

    private func scheduleReminders(_ reminders: [[String: Any]]) {
        notificationCenter.getNotificationSettings { [weak self] settings in
            guard let self else { return }
            guard settings.authorizationStatus == .authorized ||
                    settings.authorizationStatus == .provisional else {
                self.send(type: "notifications.scheduled", ["error": "Bitte erlaube Mitteilungen in den iPhone-Einstellungen."])
                return
            }
            let active = reminders.filter { ($0["enabled"] as? Bool) == true }
            guard active.count <= 60 else {
                self.send(type: "notifications.scheduled", ["error": "Es können höchstens 60 aktive Erinnerungen geplant werden."])
                return
            }

            var scheduled: [(String, String, DateComponents, String)] = []
            for reminder in active {
                guard let title = reminder["title"] as? String,
                      !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
                      title.count <= 100,
                      let message = reminder["message"] as? String,
                      message.count <= 250,
                      let time = reminder["time"] as? String else {
                    self.send(type: "notifications.scheduled", ["error": "Eine Erinnerung enthält ungültige Angaben."])
                    return
                }
                let parts = time.split(separator: ":").compactMap { Int($0) }
                guard parts.count == 2, (0...23).contains(parts[0]), (0...59).contains(parts[1]) else {
                    self.send(type: "notifications.scheduled", ["error": "Eine Erinnerung enthält eine ungültige Uhrzeit."])
                    return
                }

                let day = reminder["day"] as? String ?? "*"
                var components = DateComponents()
                components.hour = parts[0]
                components.minute = parts[1]
                if day != "*" {
                    guard let weekday = Int(day), (0...6).contains(weekday) else {
                        self.send(type: "notifications.scheduled", ["error": "Eine Erinnerung enthält einen ungültigen Wochentag."])
                        return
                    }
                    components.weekday = weekday == 0 ? 1 : weekday + 1
                }
                scheduled.append((title, message, components, "\(day)-\(time)"))
            }

            self.notificationCenter.getPendingNotificationRequests { requests in
                let oldIds = requests.map(\.identifier).filter { $0.hasPrefix("feuerwehr-fit-reminder-") }
                self.notificationCenter.removePendingNotificationRequests(withIdentifiers: oldIds)
                let group = DispatchGroup()
                let lock = NSLock()
                var schedulingError: String?

                for (index, reminder) in scheduled.enumerated() {
                    let content = UNMutableNotificationContent()
                    content.title = reminder.0
                    content.body = reminder.1
                    content.sound = .default
                    let request = UNNotificationRequest(
                        identifier: "feuerwehr-fit-reminder-\(index)-\(reminder.3)",
                        content: content,
                        trigger: UNCalendarNotificationTrigger(dateMatching: reminder.2, repeats: true)
                    )
                    group.enter()
                    self.notificationCenter.add(request) { error in
                        if let error {
                            lock.lock()
                            if schedulingError == nil {
                                schedulingError = "Erinnerung konnte nicht geplant werden: \(error.localizedDescription)"
                            }
                            lock.unlock()
                        }
                        group.leave()
                    }
                }
                group.notify(queue: .main) {
                    lock.lock()
                    let error = schedulingError
                    lock.unlock()
                    if let error {
                        self.send(type: "notifications.scheduled", ["error": error])
                    } else {
                        self.send(type: "notifications.scheduled", ["count": scheduled.count])
                    }
                }
            }
        }
    }

    private func send(type: String, _ values: [String: Any]) {
        var payload = values
        payload["type"] = type
        guard JSONSerialization.isValidJSONObject(payload),
              let data = try? JSONSerialization.data(withJSONObject: payload, options: [.fragmentsAllowed]),
              let json = String(data: data, encoding: .utf8) else {
            return
        }
        DispatchQueue.main.async { [weak self] in
            self?.webView?.evaluateJavaScript(
                "window.dispatchEvent(new CustomEvent('feuerwehr-native-result', { detail: \(json) }));"
            )
        }
    }

    private static let dayFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .iso8601)
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = TimeZone.current
        formatter.dateFormat = "yyyy-MM-dd"
        formatter.isLenient = false
        return formatter
    }()
}
