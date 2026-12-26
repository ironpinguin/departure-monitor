# Benutzerhandbuch

🇬🇧 [English version](../en/README.md)

Der Abfahrtsmonitor zeigt die nächsten Abfahrten an Haltestellen in München und Würzburg. Sie wählen Ihre Haltestellen aus, und die App aktualisiert die Abfahrten von selbst.

![Übersicht mit drei Haltestellen](../images/de/dashboard.png)

## Inhalt

- [Erste Schritte](#erste-schritte)
- [Die Übersicht lesen](#die-übersicht-lesen)
- [Haltestellen verwalten](#haltestellen-verwalten)
- [München und Würzburg](#münchen-und-würzburg)
- [Globale Einstellungen](#globale-einstellungen)
- [Sprache wechseln](#sprache-wechseln)
- [Dunkelmodus](#dunkelmodus)
- [Auto-Aktualisierung](#auto-aktualisierung)
- [Auf dem Smartphone](#auf-dem-smartphone)
- [Barrierefreiheit und Tastatur](#barrierefreiheit-und-tastatur)
- [Konfiguration sichern und übertragen](#konfiguration-sichern-und-übertragen)
- [Wenn etwas nicht funktioniert](#wenn-etwas-nicht-funktioniert)

## Erste Schritte

Beim ersten Öffnen ist die Übersicht leer.

1. Klicken Sie auf **Haltestellen hinzufügen** oder oben rechts auf das Zahnrad (**Einstellungen**).
2. Wechseln Sie zum Reiter **Haltestellenverwaltung**.
3. Klicken Sie auf **Haltestelle hinzufügen**, wählen Sie Stadt und Haltestelle und klicken Sie auf **Speichern**.

Die Haltestelle erscheint danach als Kachel in der Übersicht. Die einzelnen Felder sind unter [Haltestelle hinzufügen](#haltestelle-hinzufügen) beschrieben.

Eine Kurzfassung dieser Anleitung finden Sie in der App: Das Fragezeichen (**Hilfe**) oben rechts öffnet sie.

Ihre Haltestellen und Einstellungen werden in Ihrem Browser gespeichert. Auf einem anderen Gerät oder in einem anderen Browser beginnen Sie neu, oder Sie [übertragen Ihre Konfiguration](#konfiguration-sichern-und-übertragen).

## Die Übersicht lesen

Jede Haltestelle hat eine eigene Kachel. Sie zeigt:

- den **Anzeigenamen** und die Stadt,
- die **Gehzeit**, die Sie für diese Haltestelle eingestellt haben,
- eine Tabelle mit **Linie**, **Ziel** und **Live-Abfahrt**.

Zur Abfahrtszeit:

- Steht unter der Uhrzeit ein Wert wie `(+4m)`, hat die Fahrt vier Minuten Verspätung. Die Uhrzeit darüber ist die erwartete Abfahrt.
- Steht dort nichts, ist die Fahrt pünktlich, oder es gibt für sie keine Echtzeitdaten.
- Abfahrten, die Sie mit Ihrer Gehzeit nicht mehr erreichen, werden ausgeblendet. Bei 5 Minuten Gehzeit sehen Sie also nur Abfahrten, die in mehr als 5 Minuten fahren.

Lange Ziele werden gekürzt. Bewegen Sie die Maus darüber, oder drücken Sie auf dem fokussierten Ziel die Eingabetaste, um den ganzen Text zu sehen.

Jede Kachel hat oben rechts zwei Schaltflächen:

- **Konfigurieren** (Zahnrad) öffnet die Einstellungen dieser Haltestelle. Dieser Dialog ist derzeit nur auf Englisch beschriftet.
- **Aktualisieren** (Pfeil) lädt die Abfahrten dieser Haltestelle sofort neu.

## Haltestellen verwalten

Öffnen Sie **Einstellungen** (Zahnrad oben rechts) und wechseln Sie zum Reiter **Haltestellenverwaltung**. Dort sehen Sie alle Haltestellen mit Stadt, Gehzeit, Position und Sichtbarkeit.

![Haltestellenverwaltung](../images/de/settings-stops.png)

### Haltestelle hinzufügen

1. Klicken Sie auf **Haltestelle hinzufügen**.
2. Wählen Sie die **Stadt**: München oder Würzburg.
3. Tippen Sie in **Haltestelle suchen** mindestens zwei Zeichen ein und wählen Sie einen Treffer aus. Solange das Feld leer ist, schlägt die App einige **gespeicherte Haltestellen** vor.

   ![Suche nach einer Haltestelle](../images/de/add-stop-search.png)

4. Prüfen Sie unter **Linien an dieser Haltestelle**, ob Sie die richtige Haltestelle gewählt haben.
5. Passen Sie bei Bedarf die übrigen Felder an und klicken Sie auf **Speichern**.

![Dialog „Haltestelle hinzufügen“ mit ausgewählter Haltestelle](../images/de/add-stop.png)

| Feld | Bedeutung |
|---|---|
| **Anzeigename** | Titel der Kachel. Vorbelegt mit dem Namen der Haltestelle; Sie können ihn frei ändern. |
| **Gehzeit (Minuten)** | Wie lange Sie zur Haltestelle brauchen. Abfahrten, die Sie nicht mehr erreichen, werden ausgeblendet. |
| **Position** | Reihenfolge in der Übersicht. Die Kachel mit der kleinsten Zahl steht zuerst. |
| **Sichtbar** | Ohne Haken bleibt die Haltestelle gespeichert, wird aber nicht angezeigt. |

### Haltestelle bearbeiten oder entfernen

- Der **Stift** unter einer Haltestelle öffnet denselben Dialog zum Bearbeiten.
- Der **Papierkorb** entfernt die Haltestelle sofort, ohne Rückfrage.

Einzelne Werte wie Gehzeit oder Sichtbarkeit können Sie auch direkt über das Zahnrad an der Kachel ändern.

## München und Würzburg

| | München | Würzburg |
|---|---|---|
| Datenquelle | MVV (Münchner Verkehrs- und Tarifverbund) | [Transitous](https://transitous.org), auf Basis der offenen DELFI-Fahrplandaten |
| Echtzeit | soweit der MVV sie liefert | nur für einen Teil der Linien |
| Linienfarben | offizielle Farben der Linien | einheitlich blau |

Hinweise zu Würzburg:

- Für Linien ohne Echtzeitdaten zeigt die App die Abfahrt laut Fahrplan. Eine Verspätung ist dann nicht erkennbar.
- Ausgefallene Fahrten werden nicht angezeigt.
- Die Linienvorschau beim Hinzufügen kann an größeren Knoten auch Linien benachbarter Haltestellen enthalten.
- Unten auf der Seite finden Sie den Link **Datenquellen** zu Transitous.

## Globale Einstellungen

Öffnen Sie **Einstellungen**. Der Reiter **Globale Einstellungen** gilt für alle Haltestellen.

![Globale Einstellungen](../images/de/settings-global.png)

| Einstellung | Bedeutung |
|---|---|
| **Dunkelmodus** | Schaltet zwischen heller und dunkler Darstellung um. |
| **Aktualisierungsintervall (Sekunden)** | Wie oft die Abfahrten neu geladen werden. Mindestens 60 Sekunden. |
| **Maximale Anzahl der angezeigten Abfahrten** | Wie viele Abfahrten jede Kachel höchstens zeigt, von 1 bis 20. |
| **Konfiguration exportieren** / **Konfiguration importieren** | Siehe [Konfiguration sichern und übertragen](#konfiguration-sichern-und-übertragen). |

Änderungen gelten sofort. Schließen Sie den Dialog mit **Schließen** oder der Escape-Taste.

## Sprache wechseln

Wählen Sie oben links im Auswahlfeld **Deutsch** oder **Englisch**. Die App merkt sich die Auswahl.

## Dunkelmodus

Den Dunkelmodus schalten Sie mit dem Schalter oben links neben der Sprachauswahl um, oder in den **Globalen Einstellungen**.

![Übersicht im Dunkelmodus](../images/de/dark-mode.png)

## Auto-Aktualisierung

Die App lädt alle Abfahrten im eingestellten Intervall neu. Oben links steht der aktuelle Zustand: **Auto-Aktualisierung aktiviert** oder **deaktiviert**.

- Mit der Schaltfläche **Auto-Aktualisierung pausieren** (Pause-Symbol) halten Sie das Nachladen an. Mit **Auto-Aktualisierung fortsetzen** (Play-Symbol) läuft es weiter.
- Auf der Tastatur schaltet die **Leertaste** um, solange kein Eingabefeld und keine Schaltfläche den Fokus hat.
- Eine einzelne Haltestelle laden Sie jederzeit über **Aktualisieren** an der Kachel neu.

## Auf dem Smartphone

Auf schmalen Bildschirmen zeigt die App jede Abfahrt als Karte statt als Tabellenzeile. Die Bedienung ist dieselbe; die Einstellungen erreichen Sie über das Zahnrad oder das **Menü**.

<img src="../images/de/mobile.png" alt="Übersicht auf einem schmalen Bildschirm" width="320">

## Barrierefreiheit und Tastatur

Die App lässt sich vollständig mit der Tastatur und mit Screenreadern bedienen.

| Taste | Wirkung |
|---|---|
| Tab / Umschalt+Tab | zum nächsten oder vorherigen Bedienelement |
| Pfeiltasten | in der Abfahrtstabelle von Zelle zu Zelle |
| Pos1 / Ende | in der Abfahrtstabelle zur ersten oder letzten Spalte der Zeile |
| Leertaste | Auto-Aktualisierung pausieren oder fortsetzen |
| Escape | Einstellungen schließen |

- Der Link **Zum Hauptinhalt springen** erscheint beim ersten Tab-Druck und überspringt die Kopfzeile.
- Screenreader lesen zu jeder Abfahrt Linie, Verkehrsmittel, Fahrtrichtung, Abfahrtszeit und Verspätung vor und melden, wenn Daten aktualisiert wurden.
- Die Linienfarben sind auf ausreichenden Kontrast geprüft.

Ausführliche Hinweise für Screenreader und Tastatur stehen im [Accessibility User Guide](../../accessibility/user-guide.md) (nur auf Englisch).

## Konfiguration sichern und übertragen

Unter **Einstellungen → Globale Einstellungen** können Sie alle Haltestellen und Einstellungen als Datei exportieren und auf einem anderen Gerät oder in einem anderen Browser wieder importieren. Die Schritte stehen in [Konfiguration exportieren und importieren](import-export.md).

## Wenn etwas nicht funktioniert

| Was Sie sehen | Was es bedeutet | Was Sie tun können |
|---|---|---|
| **Keine Abfahrten verfügbar** | Es gibt gerade keine Abfahrt, die Sie mit Ihrer Gehzeit erreichen, zum Beispiel nachts. | Gehzeit prüfen oder später erneut versuchen. |
| **Abfahrtsdaten für diese Stadt sind derzeit nicht verfügbar: Der Datenanbieter blockiert die Anfragen.** | Der Datenanbieter lehnt Anfragen im Moment ab. | Später erneut versuchen. Die App fragt beim nächsten Aktualisieren wieder an. |
| **Diese Haltestelle wurde beim Datenanbieter nicht gefunden. Bitte wählen Sie sie in den Einstellungen neu aus.** | Die gespeicherte Haltestelle ist dem Datenanbieter nicht mehr bekannt. | Haltestelle in der **Haltestellenverwaltung** bearbeiten und über die Suche neu auswählen. |
| **Fehler beim Abrufen der Abfahrten für …** | Die Abfrage ist fehlgeschlagen, zum Beispiel ohne Internetverbindung. | Verbindung prüfen und an der Kachel auf **Aktualisieren** klicken. |
| **Keine Haltestellen gefunden** in der Suche | Zur Eingabe passt keine Haltestelle der gewählten Stadt. | Schreibweise und gewählte **Stadt** prüfen; ein Teil des Namens genügt. |
| Eine Haltestelle fehlt in der Übersicht | Sie ist als nicht sichtbar gespeichert. | In der **Haltestellenverwaltung** bearbeiten und **Sichtbar** anhaken. |

Fehler in der App können Sie über den Link **Kontakt** unten auf der Seite melden.
