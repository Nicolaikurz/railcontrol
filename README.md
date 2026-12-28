# RailControl – Erweiterte Edition (Gleisbox, CC-Schnitte, MS2 & Modern UI)

**RailControl** ist eine Open-Source-Steuerungssoftware für Modelleisenbahnen (Originalprojekt: [www.railcontrol.org](https://www.railcontrol.org/)).

Dieser Fork erweitert RailControl gezielt für ein modernes, flexibles Setup mit **Märklin Gleisbox**, **CC-Schnitte (USB/Seriell)** und optionaler **Mobile Station 2 (MS2)** – nutzbar auf **Smartphone, Tablet, Linux-PC** und **Raspberry Pi (Headless)**.

---

## Download (Fertige AppImages für Linux & Raspberry Pi)

Alle AppImages werden portabel über GitHub Actions gebaut und laufen direkt ohne Installation:

| Plattform | Architektur | Download |
| :--- | :--- | :--- |
| **Linux PC / Laptop** (Ubuntu 22.04/24.04+, Fedora 38+, Debian 12+, Mint, Arch) | `x86_64` (64-Bit) | [RailControl-x86_64.AppImage](https://github.com/Nicolaikurz/railcontrol/releases/latest/download/RailControl-x86_64.AppImage) |
| **Raspberry Pi 3 / 4 / 5** (Raspberry Pi OS 64-Bit) | `aarch64` (64-Bit) | [RailControl-aarch64.AppImage](https://github.com/Nicolaikurz/railcontrol/releases/latest/download/RailControl-aarch64.AppImage) |
| **Raspberry Pi 2 / 3 / 4** (Raspberry Pi OS 32-Bit) | `armhf` (32-Bit) | [RailControl-armhf.AppImage](https://github.com/Nicolaikurz/railcontrol/releases/latest/download/RailControl-armhf.AppImage) |

```bash
chmod +x RailControl-*.AppImage
./RailControl-*.AppImage

# Falls auf Ubuntu 24.04+ oder Raspberry Pi kein libfuse2 installiert ist:
./RailControl-*.AppImage --appimage-extract-and-run
```

---

## Vorschau

### PC- & Tablet-Cockpit (Doppel-Loksteuerung mit Global Mute)
![RailControl PC & Tablet Cockpit](Documentation/images/cockpit-desktop.png)

### 3-Spalten-Ansicht mit integriertem Schaltpult (Switchboard)
![RailControl Schaltpult](Documentation/images/cockpit-switchboard.png)

### Einstellungen (Umschalter Modern ↔ Legacy, Tastatur-Shortcuts & mfx-Steuerung)
![RailControl Einstellungen & Legacy-Umschalter](Documentation/images/more-settings-ui.png)

### Klassische RailControl-Oberfläche (Legacy UI mit Global-Mute-Button & Rückwechsel-Button)
![RailControl Legacy UI](Documentation/images/legacy-ui.png)

### Smartphone-Oberfläche & AppImage-Desktop-Fenster (mit Handy-QR-Code & Neustart)
<p align="center">
  <img src="Documentation/images/mobile-ui.png" alt="RailControl Smartphone UI" width="300">
  &nbsp;&nbsp;&nbsp;
  <img src="Documentation/images/appimage-window.png" alt="RailControl AppImage Statusfenster" width="420">
</p>

---

## Überblick der Erweiterungen & Verbesserungen

### 1. Moderne, responsive Weboberfläche (Smartphone, Tablet & PC)
* **Smartphone-Ansicht (`< 960px`):** Kompakte 4-Tab-Navigation (`STEUERUNG`, `ADRESSE`, `GLEISPLAN`, `MEHR`) im modernen Dark Mode.
* **Anpassbares PC- & Tablet-Cockpit (`>= 960px`):**
  * Bis zu **3 Spalten gleichzeitig**: **Lok Links | Gleisplan (Mitte) | Lok Rechts**.
  * Jede Spalte lässt sich oben in der Leiste einzeln ein- oder ausblenden (wird pro Gerät im Browser gespeichert, inkl. *Auto-Layout*).
  * Jeder Lok-Slot kann unabhängig zwischen **gespeicherter Lok** und **Direkt-Adresse** umgeschaltet werden.
* **Direkt-Adresse fahren (ohne Anlegen):** Lokomotiven direkt über Protokoll (`MM`, `DCC`, `mfx`) und Adresse steuern und bei Bedarf mit einem Klick als Lok speichern.
* **Visuelle Inline-Lokauswahl & Multi-Device-Erkennung:**
  * Lok-Auswahl klappt direkt in der jeweiligen Spalte als Kachel-Ansicht mit Lokbildern auf (ohne Gleisplan oder zweite Lok zu blockieren).
  * Zeigt live an, wenn eine Lok gerade auf einem anderen Smartphone/PC ausgewählt ist (sofortiges Entfernen beim Tab-Schließen, 20 s Timeout bei Verbindungsverlust).
* **Integriertes Schaltpult (Switchboard):**
  * Umschaltbar zwischen **Gleisplan** und **Schaltpult** – übernimmt Weichen (inkl. Dreiwegweichen & DKW), Signale, Zubehör und Fahrstraßen mit originalen RailControl-SVGs.
  * Schnelles Anlegen von Weichen fürs Schaltpult ohne Gleisplan-Position (`posz=0`) sowie Verknüpfen eigener Schalt-Straßen.
* **Gleisplan-Baumodus, Auto-Fit & 90°-Drehung:**
  * Umschaltbarer **Baumodus** direkt über dem Gleisplan – voll Touch-tauglich: **Position wählen**, **+ Gleis / Weiche / Signal / Zubehör / Melder / Fahrstraße / Text**, **Drehen (90°)**, **Gleistyp wechseln**, **Verschieben**, **Bearbeiten** und **Löschen**.
  * **Zoom, `Fit` und `↻ 90°`** für optimale Darstellung auf Smartphone, Tablet & PC.
* **Feste untere Not-Aus-Leiste, Global Mute & Live-Status:**
  * **STOP (AUS)**-, **MUTE**- und **EIN**-Button in einer kompakten Leiste. **Global Mute** (Taste `M`) schaltet alle Sound-Loks mit einem Klick stumm und stellt beim erneuten Drücken den exakten vorherigen Zustand wieder her (auch im Legacy UI neben `STOP` mit Live-Sync).
* **Frei belegbare Tastatur-Shortcuts (Legacy & Modern UI):**
  * In den Einstellungen (*Mehr → Einstellungen → Tastatur-Shortcuts* bzw. Legacy *Einstellungen → Tastatur*) lassen sich Tasten für Global Mute, Booster, Nothalt, Geschwindigkeit, Richtung und Funktionen `F0–F9` pro Gerät frei belegen.
* **Mehrsprachig (Deutsch, Englisch, Spanisch):** Automatisch synchronisiert mit RailControls Spracheinstellung (direkt umschaltbar unter *Mehr / CV*).
* **Legacy-UI-Umschalter:** Die klassische RailControl-Oberfläche bleibt vollständig erhalten und lässt sich jederzeit pro Gerät (`localStorage`) unter *Mehr → Einstellungen* (und unten rechts über **„Moderne Ansicht“**) umschalten.

### 2. mfx-Automatik, MS2-Koexistenz & Kurzschluss-Rückmeldung
* **Passives mfx-Logging (immer aktiv):** Eingehende `mfx Bind`-Frames werden mit **mfx-UID** und **mfx-Adresse (dezimal & hex)** im RailControl-Log ausgegeben.
* **Dynamische MS2-Koexistenz (CAN-Ping `0x0018`):**
  * Pflegt eine CAN-Teilnehmerliste mit Timeout (45 s) für Hot-Plug der MS2.
  * **MS2 erkannt:** Automatischer Wechsel in den **Passiv-/Slave-Modus** (keine Kollisionen auf dem CAN-Bus). mfx-Adressen aus `mfx Bind`/`Verify`-Frames der MS2 werden passiv übernommen bzw. aktualisiert.
  * **Stand-alone Gleisbox (ohne MS2):** Automatischer **mfx-Master-Modus** (inkl. optionalem Schalter unter *Mehr / CV*).
* **Automatische mfx-Anmeldung inkl. Funktionen:**
  * Sendet bei leerer Lok-DB einen neuen mfx-Neuanmeldezähler + `mfx Discovery`, liest Name und alle Funktions-Symbole direkt aus dem Decoder aus und übernimmt die Lok automatisch mit lesbaren Funktionsnamen.
* **Gleisbox-Kurzschluss-Rückmeldung (`0x0A`):** Wertet Überlast-/Kurzschluss-Frames (`CanSubCommandOverload`) sowie `CanCommandSystem`-Responses aus → UI springt sofort auf **STOP** mit klarer Log-Meldung.

### 3. Integrierte CV-Programmierung (Basis-Version)
* Direkt unter **Mehr / CV → CV-Programmierung** (sowie Direkt-Link im Tab *Adresse*):
  * Modus-Auswahl: **Programmiergleis (DCC)**, **PoM (Hauptgleis)** und **Programmiergleis (MM)**.
  * **Schnellzugriff** für Standard-CVs (`CV 1`, `CV 2`, `CV 3`, `CV 4`, `CV 5`, `CV 29`).
  * **Manueller Block** für freie CV (`1–1024`) + Wert (`0–255`) mit Live-Ausgabe der gelesenen Werte.

### 4. Webserver-Performance
* `TCP_NODELAY` auf Client-Sockets aktiviert (vermeidet 40 ms Nagle-/Delayed-ACK-Verzögerungen).
* Listen-Queue von `5` auf `64` erhöht, HTTP/1.1 Keep-Alive case-insensitiv korrigiert und SSE-Polling von `100 ms` auf `20 ms` beschleunigt.

### 5. AppImage, natives Desktop-Fenster & Raspberry Pi (`http://railcontrol.local`)
* **Ausgelagertes Datenverzeichnis:** Konfiguration, SQLite-Datenbank und Logs liegen sauber unter `~/.config/railcontrol/`.
* **Intelligentes `AppRun`:**
  * **Desktop (GUI):** Eigenes GTK4/GTK3-Statusfenster als **`RailControl`** (statt `zenity`) mit **Handy-QR-Code** für die WLAN-URL, Buttons **„Im Browser öffnen“**, **„Neu starten“** (lädt ein neu gebautes AppImage direkt neu), **„USB-Rechte einrichten“** (`udev uaccess` + `uucp`/`dialout`, sofort aktiv ohne Abmelden) und **„RailControl beenden“**.
  * **Headless (`--headless` oder ohne Display):** Direkte Konsolen-Ausgabe für Server & Raspberry Pi OS Lite.
* **Build- & Setup-Skripte in [`scripts/`](scripts/README.md):**
  * `scripts/build-appimage.sh` – Lokaler AppImage-Build (`x86_64` / `aarch64`).
  * `scripts/build-appimage-aarch64-docker.sh` – `aarch64`-AppImage-Build für Raspberry Pi OS Lite (64-Bit) per Docker/Podman.
  * `scripts/setup-rpi.sh` + `scripts/systemd/railcontrol.service` – Richtet Autostart (`systemd`), `dialout`, mDNS (`avahi-daemon`) und Port 80 (`Caddy` mit SSE-Support) ein → erreichbar unter **`http://railcontrol.local`**.

---

## Schnellstart

```bash
# AppImage lokal bauen (erstellt dist/RailControl-x86_64.AppImage)
./scripts/build-appimage.sh

# Starten mit Desktop-Statusfenster
./dist/RailControl-x86_64.AppImage

# Oder direkt Headless in der Konsole
./dist/RailControl-x86_64.AppImage --headless
```

Weitere Details zu Build, `aarch64`-Cross-Build und Raspberry-Pi-Setup stehen in [scripts/README.md](scripts/README.md).
