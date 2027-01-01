# Native iPhone-App

Dies ist ein natives SwiftUI/WKWebView-Projekt für die Feuerwehr-Fit-Website. Die App lädt die aktuell veröffentlichte Website und ergänzt native HealthKit- und iPhone-Mitteilungsfunktionen.

## Voraussetzungen und Installation

- Mac mit Xcode 15 oder neuer
- iPhone mit iOS 16.4 oder neuer
- Apple-ID zum lokalen Entwicklersignieren; für TestFlight/App Store ist ein kostenpflichtiges Apple Developer Program nötig

1. `FeuerwehrFit.xcodeproj` auf einem Mac in Xcode öffnen.
2. Unter **Signing & Capabilities** ein eigenes Team auswählen und die HealthKit-Funktion für die App-ID aktivieren.
3. Ein iPhone als Ziel auswählen und **Run** drücken.
4. In der App unter **Sicherheit** Apple Health verbinden. Unter **Erinnerungen** Benachrichtigungen erlauben.

Eine bereits installierbare `.ipa` kann in dieser Windows-Umgebung nicht erstellt oder signiert werden; Xcode muss den Build auf macOS erledigen.

## Native Funktionen

- HealthKit fragt explizit um Berechtigung und kann den jüngsten Körpergewichtseintrag lesen oder einen gespeicherten Gewichtseintrag an Apple Health schreiben.
- Individuelle Erinnerungen werden als wiederkehrende lokale iPhone-Mitteilungen geplant und funktionieren auch, wenn die App geschlossen ist.
- Die WebView akzeptiert native Nachrichten nur von der Feuerwehr-Fit-Seite unter `https://noah24100.github.io/feuerwehr-fit/`.

Die App lädt die Website aus dem Internet. Trainingsdaten werden lokal im Speicher der iOS-App abgelegt und nicht in eine eigene Cloud synchronisiert. Dieser Speicher ist vom Safari-Speicher getrennt; Daten aus Safari werden nicht automatisch in die App übernommen.

Die Datenschutzhinweise der Website sind unter `https://noah24100.github.io/feuerwehr-fit/#/datenschutz` erreichbar. Vor einer App-Store-Veröffentlichung müssen dort Anbieter- und Kontaktangaben ergänzt und die Hinweise rechtlich geprüft werden.
