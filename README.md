# Feuerwehr Fit

Installierbare PWA für den Trainingsplan ab dem 01.01.2027.

## GitHub Pages

Die GitHub-Actions-Workflowdatei veröffentlicht die Website nach jedem Push auf `main`. Die App ist anschließend unter `https://<GitHub-Benutzer>.github.io/feuerwehr-fit/` verfügbar; der Laptop muss dafür nicht laufen.

Der Service Worker lädt die App-Dateien online zuerst vom Server und nutzt den Cache als Offline-Fallback. Dadurch werden veröffentlichte Änderungen nach einem erfolgreichen Update geladen, ohne die Offline-Nutzung zu verlieren.

## Trainingsplan und Challenge

Die Ausdauer-Seite enthält den 8-Wochen-Ausdaueraufbau und den abgestuften 90-Minuten-Schwimmplan aus dem bereitgestellten Trainingsplan. Die Liegestütz-Challenge läuft vom 1. Januar bis 31. Dezember 2027: Tagesziel ist die Nummer des Tages (1 bis 365); erfasste Tagesstände werden mit den übrigen App-Daten exportiert und importiert.

## Fotos

Die Screenshot-Auswertung bietet getrennte Aktionen zum Aufnehmen eines neuen Fotos und zum Auswählen eines vorhandenen Bildes. Kamera-Unterstützung hängt vom Gerät und Browser ab. Ein Bild wird erst beim Start der Auswertung an ein Backend übertragen; GitHub Pages stellt dieses Backend nicht bereit.

## KI-Screenshot-Auswertung

GitHub Pages kann keine KI-Anfragen ausführen. Die Screenshot-Seite zeigt daher klar an, dass ein separat gehosteter Backend-Dienst nötig ist. Ein KI-API-Schlüssel darf nicht in diese öffentliche Website eingebaut werden.

## Erinnerungen

Erinnerungen werden auf dem Gerät gespeichert. Browser-Erinnerungen werden ausgelöst, während die Website aktiv ist. Web Push wäre für Home-Screen-Webapps ab iOS 16.4 möglich, ist in dieser PWA aber nicht implementiert; dafür wären Nutzerfreigabe, Push-Subscription und Push-Server erforderlich. Die native iPhone-App plant lokale Mitteilungen.

## Daten und Apple Health

Trainings- und Gewichtsdaten bleiben im lokalen Browser-Speicher. „Daten verwalten“ bietet JSON-Export und -Import für Geräte- und URL-Wechsel. GitHub Pages synchronisiert keine persönlichen Daten.

Die PWA kann Apple Health nicht direkt beschreiben. Apple erlaubt Gesundheitsdatenzugriff nur über HealthKit in einer nativen iOS-App. Trainings-, Lauf- und Schwimmdaten können weiterhin mit Apple Fitness aufgezeichnet werden.

Die Datenschutzhinweise sind in der App unter **Sicherheit → Datenschutzhinweise** erreichbar. Für eine App-Store-Veröffentlichung müssen die dort genannten Anbieter- und Kontaktangaben ergänzt und die Hinweise rechtlich geprüft werden.

## Native iPhone-App

Ein Xcode-Projekt mit HealthKit- und nativen iPhone-Erinnerungen liegt unter [`ios/`](ios/README.md). Es benötigt macOS, Xcode und Apple-Signierung; ein `.ipa` lässt sich nicht auf GitHub Pages bauen.
