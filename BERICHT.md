# Kurzbericht

## Ergebnis

Die Feuerwehr-Fit-PWA enthält:

- Dunkles iPhone-Design und separate Seiten für alle Trainingsbereiche
- Tag A, B und C mit Hantelübungen und Calisthenics
- 8-Wochen-Ausdaueraufbau und abgestufter 90-Minuten-Schwimmplan aus dem bereitgestellten Trainingsplan
- 365-Tage-Liegestütz-Challenge (2027: Tagesziel 1 bis 365), mit gespeichertem Tagesfortschritt und Sicherung per Export/Import
- Getrennte Kameraaufnahme und Bildauswahl für Screenshot-Auswertungen
- Gewichtstracking, Messungen und Fortschritt
- Freie Fortschrittsmessungen mit Datum, Gewicht, Bauchumfang, Liegestützen, Hängezeit und 2-km-Zeit
- Beliebig viele eigene Fortschrittswerte mit Name, Datum, Ergebnis, Einheit und optionaler Notiz
- Standard- und benutzerdefinierte Werte werden jetzt in einem einzigen Fortschrittsformular erfasst
- Der Direkt-Button springt zum Formular; der Service Worker lädt neue App-Dateien netzwerkpriorisiert und nutzt den Cache offline
- Native SwiftUI-iOS-Projektquelle mit HealthKit-Gewichtsimport/-export und iOS-Erinnerungsplanung
- Eigenes Datum und Gewicht für zusätzliche Gewichtsmessungen
- Lokale Trainingshistorie
- Screenshot-Upload für Weight Watchers, Apple Health und Trainings-Apps
- Konfigurierbare KI-Backend-Schnittstelle
- Individuelle Erinnerungen mit Uhrzeit und Wochentag
- Browser-Benachrichtigungen
- JSON-Export der erfassten Daten
- Validierter, wiederholbarer JSON-Import für den Umzug zwischen Website-URLs und Geräten
- Datenschutzhinweise zur lokalen Datenspeicherung, HealthKit und Screenshot-Übertragung

## Überarbeiteter Plan

Der Trainingsplan ist mit den Calisthenics-Übungen, Progressionshinweisen, Wochenstruktur und Schwimmblöcken aus der PDF abgestimmt. Die 2027-Liegestütz-Challenge und zwei explizite Fotoaktionen sind ergänzt.

## Plattformgrenzen

- GitHub Pages hostet die statische Website; persönliche Messwerte verbleiben in localStorage auf dem jeweiligen Gerät.
- Die bestehende Browser-URL und die neue GitHub-Pages-URL haben getrennte Speicher. Export auf der alten Seite und Import auf der neuen Seite über „Daten verwalten“ ist nötig.
- Die Website wird nach Push auf `main` über GitHub Actions veröffentlicht.
- Die iOS-Quelle wurde in dieser Windows-Umgebung nicht mit Xcode gebaut oder signiert; dafür sind Mac, Xcode und ein Apple-Entwicklerteam erforderlich.
- Apple Health und Apple Fitness können von einer PWA nicht direkt verändert oder mit Daten beschrieben werden. Dafür ist eine native iOS-App mit HealthKit notwendig.
- Screenshot-Auswertung benötigt einen konfigurierten KI-Vision-Endpunkt und einen API-Schlüssel.
- Browser-Erinnerungen laufen nur bei aktiver Website; die native iOS-App plant lokale Mitteilungen. Web Push für iOS-Home-Screen-Apps ist nicht implementiert und würde Nutzerfreigabe, Subscription und Push-Server erfordern.
- Die lokale Webspeicherung ist ursprungsgebunden, nicht geräteübergreifend synchronisiert und für Geheimnisse ungeeignet. JSON-Exporte enthalten persönliche Messwerte.

## Aktuelle Prüfungen

- `node --check app.js` und `node --check sw.js` erfolgreich
- 20 Regressionstests für die bestehenden App-Funktionen sowie Challenge-Datumsgrenzen, Speicherung/Import, Schwimmplan und Foto-/Kameraauswahl erfolgreich
- `git diff --check` erfolgreich
- iOS-Build und Signierung nicht ausgeführt: Xcode und Swift sind in der Windows-Umgebung nicht verfügbar
- Drei unabhängige KI-Prüfer konnten wegen eines nicht unterstützten Laufzeitmodells nicht starten; die Quellprüfung erfolgte deshalb direkt
