# Kurzbericht

## Ergebnis

Die Feuerwehr-Fit-PWA enthält:

- Dunkles iPhone-Design und separate Seiten für alle Trainingsbereiche
- Tag A, B und C mit Hantelübungen und Calisthenics
- Ausdauer-, Schwimm- und Testanforderungen
- Gewichtstracking, Messungen und Fortschritt
- Freie Fortschrittsmessungen mit Datum, Gewicht, Bauchumfang, Liegestützen, Hängezeit und 2-km-Zeit
- Beliebig viele eigene Fortschrittswerte mit Name, Datum, Ergebnis, Einheit und optionaler Notiz
- Standard- und benutzerdefinierte Werte werden jetzt in einem einzigen Fortschrittsformular erfasst
- Der Direkt-Button springt zum Formular; der Service Worker ersetzt alte App-Caches automatisch
- Native SwiftUI-iOS-Projektquelle mit HealthKit-Gewichtsimport/-export und iOS-Erinnerungsplanung
- Eigenes Datum und Gewicht für zusätzliche Gewichtsmessungen
- Lokale Trainingshistorie
- Screenshot-Upload für Weight Watchers, Apple Health und Trainings-Apps
- Konfigurierbare KI-Backend-Schnittstelle
- Individuelle Erinnerungen mit Uhrzeit und Wochentag
- Browser-Benachrichtigungen
- JSON-Export der erfassten Daten
- JSON-Import für den Umzug von der alten IP-Adresse zur stabilen GitHub-Pages-Adresse

## Überarbeiteter Plan

Der aktualisierte Trainingsplan ist vollständig eingebaut, einschließlich der Calisthenics-Übungen und der Progressionshinweise.

## Plattformgrenzen

- GitHub Pages hostet die statische Website; persönliche Messwerte verbleiben in localStorage auf dem jeweiligen Gerät.
- Die bestehende Browser-URL und die neue GitHub-Pages-URL haben getrennte Speicher. Export auf der alten Seite und Import auf der neuen Seite über „Daten verwalten“ ist nötig.
- Die Website wird nach Push auf `main` über GitHub Actions veröffentlicht.
- Die iOS-Quelle wurde in dieser Windows-Umgebung nicht mit Xcode gebaut oder signiert; dafür sind Mac, Xcode und ein Apple-Entwicklerteam erforderlich.
- Apple Health und Apple Fitness können von einer PWA nicht direkt verändert oder mit Daten beschrieben werden. Dafür ist eine native iOS-App mit HealthKit notwendig.
- Screenshot-Auswertung benötigt einen konfigurierten KI-Vision-Endpunkt und einen API-Schlüssel.
- Lokale Erinnerungen hängen vom iOS-Hintergrundverhalten ab. Zuverlässiger Push-Betrieb bei geschlossener PWA erfordert ein Web-Push-Backend.

## Geprüfte Punkte

- JavaScript- und Server-Syntax geprüft
- Startseite und WLAN-Auslieferung geprüft
- KI-Endpunkt meldet ohne Konfiguration kontrolliert HTTP 503
- Gewichts-, Trainings-, Calisthenics-, Mess- und Erinnerungslogik geprüft
