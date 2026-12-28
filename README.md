# Feuerwehr Fit

Installierbare PWA für den Trainingsplan ab dem 01.01.2027.

## GitHub Pages

Die GitHub-Actions-Workflowdatei veröffentlicht die Website nach jedem Push auf `main`. Die App ist anschließend unter `https://<GitHub-Benutzer>.github.io/feuerwehr-fit/` verfügbar; der Laptop muss dafür nicht laufen.

## KI-Screenshot-Auswertung

GitHub Pages kann keine KI-Anfragen ausführen. Die Screenshot-Seite zeigt daher klar an, dass ein separat gehosteter Backend-Dienst nötig ist. Ein KI-API-Schlüssel darf nicht in diese öffentliche Website eingebaut werden.

## Erinnerungen

Erinnerungen werden auf dem Gerät gespeichert. Im aktuellen Stand werden Browser-Benachrichtigungen ausgelöst, während die PWA aktiv ist. Zuverlässige Benachrichtigungen bei vollständig geschlossener iPhone-App benötigen Web-Push und ein dauerhaft laufendes Backend.

## Daten und Apple Health

Trainings- und Gewichtsdaten bleiben im lokalen Browser-Speicher. „Daten verwalten“ bietet JSON-Export und -Import für Geräte- und URL-Wechsel. GitHub Pages synchronisiert keine persönlichen Daten.

Die PWA kann Apple Health nicht direkt beschreiben. Apple erlaubt Gesundheitsdatenzugriff nur über HealthKit in einer nativen iOS-App. Trainings-, Lauf- und Schwimmdaten können weiterhin mit Apple Fitness aufgezeichnet werden.

## Native iPhone-App

Ein Xcode-Projekt mit HealthKit- und nativen iPhone-Erinnerungen liegt unter [`ios/`](ios/README.md). Es benötigt macOS, Xcode und Apple-Signierung; ein `.ipa` lässt sich nicht auf GitHub Pages bauen.
