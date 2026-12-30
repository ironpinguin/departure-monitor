# Konfiguration exportieren und importieren

🇬🇧 [English version](../en/import-export.md) · [Zurück zum Benutzerhandbuch](README.md)

Ihre Haltestellen und Einstellungen liegen nur in Ihrem Browser. Mit Export und Import sichern Sie sie als Datei oder übertragen sie auf ein anderes Gerät oder in einen anderen Browser.

Beide Funktionen finden Sie unter **Einstellungen → Globale Einstellungen**.

## Exportieren

1. Öffnen Sie **Einstellungen** (Zahnrad oben rechts).
2. Klicken Sie im Reiter **Globale Einstellungen** auf **Konfiguration exportieren**.
3. Ihr Browser lädt eine Datei herunter, zum Beispiel `departure-monitor-config-3stops-de-2026-12-26-18-20-00.json`.

Die Datei enthält:

- alle Haltestellen mit Anzeigename, Stadt, Gehzeit, Position und Sichtbarkeit,
- die globalen Einstellungen: Dunkelmodus, Aktualisierungsintervall, maximale Anzahl der Abfahrten und Sprache.

Die Datei enthält keine persönlichen Daten außer den Namen Ihrer Haltestellen.

## Importieren

1. Öffnen Sie **Einstellungen** und den Reiter **Globale Einstellungen**.
2. Klicken Sie unter **Konfiguration importieren** auf die Schaltfläche und wählen Sie eine `.json`-Datei aus. Am Computer können Sie die Datei auch auf die Schaltfläche ziehen.
3. Der Dialog **Konfiguration importieren** führt Sie durch drei Schritte:
   - **Vorschau:** zeigt, woher die Datei stammt, welche Haltestellen sie enthält und ob es Konflikte mit Ihren vorhandenen Haltestellen gibt.
   - **Optionen:** legt fest, wie importiert wird (siehe unten).
   - **Bestätigen:** fasst Ihre Auswahl zusammen.
4. Wechseln Sie mit **Weiter** und **Zurück** zwischen den Schritten und starten Sie den Import mit **Importieren**.

Nach dem Import zeigt die Übersicht sofort die neue Konfiguration.

### Optionen

| Option | Bedeutung |
|---|---|
| **Merge-Strategie: Zusammenführen** | Fügt neue Haltestellen hinzu und aktualisiert vorhandene. Ihre übrigen Haltestellen bleiben erhalten. |
| **Merge-Strategie: Ersetzen** | Ersetzt alle vorhandenen Haltestellen durch die aus der Datei. |
| **Globale Einstellungen importieren** | Übernimmt auch Sprache, Aktualisierungsintervall und die anderen globalen Einstellungen aus der Datei. |
| **Backup erstellen** | Sichert die aktuelle Konfiguration, bevor der Import beginnt. |

Unter **Erweiterte Optionen**:

| Option | Bedeutung |
|---|---|
| **Nur sichtbare Stops importieren** | Lässt Haltestellen aus, die in der Datei als nicht sichtbar gespeichert sind. |
| **Positionen beibehalten** | Behält die Reihenfolge Ihrer vorhandenen Haltestellen bei. |
| **Vor Import validieren** | Prüft die Datei auf Fehler, bevor importiert wird. |

### Backup wiederherstellen

Prüfen Sie unter **Einstellungen → Globale Einstellungen** das Datum des Backups unter **Konfiguration importieren**. Klicken Sie auf **Backup wiederherstellen** und bestätigen Sie die Auswahl. Dadurch ersetzen Sie alle aktuellen Haltestellen und Einstellungen. Änderungen seit dem Import gehen verloren.

![Backup mit Datum in den globalen Einstellungen](../images/de/restore-backup.png)

Das Backup bleibt nach dem Neuladen der Seite in diesem Browser gespeichert. Der nächste Import mit **Backup erstellen** ersetzt es. Wenn Sie das Backup wiederherstellen oder die Browserdaten löschen, wird es entfernt. Für eine separate Kopie exportieren Sie Ihre Konfiguration als Datei.

### Welche Dateien angenommen werden

- nur `.json`-Dateien, die mit dem Abfahrtsmonitor exportiert wurden,
- höchstens 10 MB groß.

Findet die Prüfung Fehler, zeigt die **Vorschau** sie unter **Validierungsfehler** an, und der Import lässt sich nicht starten. **Warnungen** verhindern den Import nicht.

## Typische Anwendungen

- **Sicherung:** Exportieren Sie Ihre Konfiguration, bevor Sie viele Haltestellen ändern oder die Browserdaten löschen.
- **Anderes Gerät:** Exportieren Sie am Computer, übertragen Sie die Datei auf das Smartphone und importieren Sie sie dort.
- **Gleiche Anzeige für mehrere Personen:** Eine Person richtet die Haltestellen ein und gibt die Datei weiter. Die anderen importieren sie mit **Ersetzen**.

## Wenn etwas nicht funktioniert

| Was passiert | Was Sie tun können |
|---|---|
| Der Download startet nicht. | Prüfen Sie, ob Ihr Browser Downloads oder Pop-ups für die Seite blockiert. |
| Die Datei wird beim Import abgelehnt. | Prüfen Sie, ob es die exportierte `.json`-Datei ist, ob sie vollständig heruntergeladen wurde und ob sie kleiner als 10 MB ist. |
| Ziehen und Ablegen funktioniert nicht. | Auf Smartphones und Tablets wählen Sie die Datei über die Schaltfläche aus. |
| Nach dem Import fehlen Haltestellen. | Prüfen Sie, ob **Nur sichtbare Stops importieren** aktiv war, und ob die Haltestellen in der **Haltestellenverwaltung** als nicht sichtbar gespeichert sind. |

Importieren Sie nur Dateien aus Quellen, denen Sie vertrauen.
