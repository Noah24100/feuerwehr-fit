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
        let readTypes: Set<HKObjectType> = [bodyMassType, HKObjectType.workoutType()]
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
                self.send(type: "health.latestWeight", ["error": "Apple Health enthält noch keinen Gewichtseintrag."])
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
        guard HKHealthStore.isHealthDataAvailable(),
              let bodyMassType,
              let weight = message["weightKg"] as? Double,
              (40...300).contains(weight) else {
            send(type: "health.saveWeight", ["error": "Der Gewichtswert ist ungültig oder HealthKit nicht verfügbar."])
            return
        }
        let date = (message["date"] as? String).flatMap(Self.dayFormatter.date(from:)) ?? Date()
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
                return
            }
            self.notificationCenter.getPendingNotificationRequests { requests in
                let oldIds = requests.map(\.identifier).filter { $0.hasPrefix("feuerwehr-fit-reminder-") }
                self.notificationCenter.removePendingNotificationRequests(withIdentifiers: oldIds)

                let active = reminders.filter { ($0["enabled"] as? Bool) == true }
                guard active.count <= 60 else {
                    self.send(type: "notifications.scheduled", ["error": "Es können höchstens 60 aktive Erinnerungen geplant werden."])
                    return
                }
                for (index, reminder) in active.enumerated() {
                    guard let title = reminder["title"] as? String,
                          let message = reminder["message"] as? String,
                          let time = reminder["time"] as? String else {
                        continue
                    }
                    let parts = time.split(separator: ":").compactMap { Int($0) }
                    guard parts.count == 2, (0...23).contains(parts[0]), (0...59).contains(parts[1]) else {
                        continue
                    }

                    var components = DateComponents()
                    components.hour = parts[0]
                    components.minute = parts[1]
                    if let day = reminder["day"] as? String, day != "*", let weekday = Int(day) {
                        components.weekday = weekday == 0 ? 1 : weekday + 1
                    }

                    let content = UNMutableNotificationContent()
                    content.title = title
                    content.body = message
                    content.sound = .default
                    let key = "\(index)-\(reminder["day"] as? String ?? "*")-\(time)"
                    let request = UNNotificationRequest(
                        identifier: "feuerwehr-fit-reminder-\(key)",
                        content: content,
                        trigger: UNCalendarNotificationTrigger(dateMatching: components, repeats: true)
                    )
                    self.notificationCenter.add(request) { [weak self] error in
                        if let error {
                            self?.send(type: "notifications.scheduled", ["error": "Erinnerung konnte nicht geplant werden: \(error.localizedDescription)"])
                        }
                    }
                }
                self.send(type: "notifications.scheduled", ["count": active.count])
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
        return formatter
    }()
}
