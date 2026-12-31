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

### 1. Moderne, responsive Weboberfläche (Smartphone, iPad/Tablet & PC)
* **Märklin CS3-Plus inspiriertes Desktop- & Tablet-Cockpit (`>= 960px`):**
  * Bis zu **3 Spalten gleichzeitig**: **Lok Links | Gleisplan / Schaltpult / Split (Mitte) | Lok Rechts**, einzeln umschaltbar (`Lok | Adresse | Auto | Aus`).
  * **Dynamische Funktionsblöcke (4×4 LED-Kacheln mit vertikalem Wischen):** Passt die Blockgröße automatisch an die Bildschirmhöhe an (`16/16`, `12/12/8` oder `8/8/8/8` – ideal für iPad & kompakte Browserfenster ohne abgeschnittene Buttons).
  * **Griffiger CS3-Fahrregler** mit `0–100 %`-Skala, Richtungs-Umschalter und grafitfarbenen `0–IV`-Fahrstufen.
  * **Analoge Bahnhofsuhr** (optional mit typischer 58,5 s-Sekundenzeiger-Pause auf 12) + **`RailControl ▾` Info-Center** mit Meldungs-Historie.
* **Smartphone-Ansicht (`< 960px`):** Kompakte Tab-Navigation, CS3-Fahrregler, kompakter Direkt-Adresse-Header (`#`, `+`/`−`, Protokoll-Umschalter & Lokliste) und automatischer Hoch-/Querformat-Modus.
* **Kompakte Eck-Zahnrad-Menüs (`⚙`) & eigene Schaltpult-Tabs:**
  * Gleisplan- und Schaltpult-Werkzeuge liegen aufgeräumt hinter einem dezenten **`⚙`**-Button oben rechts.
  * Im Schaltpult lassen sich **eigene benennbare Tabs** (z. B. *Bahnhof*, *Schattenbahnhof*) anlegen und Weichen/Signale/Zubehör/Fahrstraßen direkt zuordnen – optisch identisch zu den Gleisplan-Ebenen.
  * Elemente lassen sich gezielt im Schaltpult ausblenden oder über Layer **`- (Switchboard)` (`-1`)** ganz ohne Gleisplan-Position anlegen.
* **Gleisplan-Baumodus, Mehrfach-Löschen & kollisionsfreie `#`-Adress-Badges:**
  * Voll Touch-tauglicher Baumodus inkl. **Rahmen-Mehrfachauswahl** beim Verschieben **und Löschen** (Fahrstraßen werden automatisch zuerst entfernt).
  * Optional einblendbare **Adress-Badges (`#12`)** auf Weichen & Signalen mit automatischer Ausweich-Positionierung in den freien Raum und Zoom-Gegenskalierung am Smartphone.
* **Rocrail `plan.xml` Import & Export:**
  * Reiner XML-Export (`/?cmd=planxmlexport`) inklusive Mehrsegment-Geraden, 2-Felder-Kreuzungen (`crossingleft`/`crossingright`/`crossingsym`), Dreiwegweichen und DKW links/rechts.
  * Interaktiver **Import-Dialog mit Live-Vorschau**, Weichentyp-/Drehungs-Korrektur und automatischer Ebenen-Anlage (kompatibel mit Rocrail & RailBench).
* **Global Mute, Tastatur-Shortcuts & Mehrsprachigkeit (DE/EN/ES):**
  * Feste untere Not-Aus-Leiste (**STOP**, **MUTE**, **EIN**) mit Live-Sync auch in der Legacy-UI, frei belegbaren Shortcuts pro Gerät und automatischer Browser-Spracherkennung.
* **Legacy-UI-Erweiterungen & Umschalter:**
  * Die klassische RailControl-Oberfläche bleibt vollständig erhalten und wurde gezielt ergänzt um **Live-Telemetrie (`⚡ V · A · °C`)**, **Programmiergleis-Warnhinweis**, **`Scan mfx` + Inline-mfx-Decoder-Editor**, **Gleisprotokolle & mfx-Master-Tab** sowie **QR-Code ohne `localhost`**.

### 2. mfx-Automatik, MS2-Koexistenz & Kurzschluss-Rückmeldung
* **Passives mfx-Logging (immer aktiv):** Eingehende `mfx Bind`-Frames werden mit **mfx-UID** und **mfx-Adresse (dezimal & hex)** im RailControl-Log ausgegeben.
* **Dynamische MS2-Koexistenz (CAN-Ping `0x0018`):**
  * Pflegt eine CAN-Teilnehmerliste mit Timeout (45 s) für Hot-Plug der MS2.
  * **MS2 erkannt:** Automatischer Wechsel in den **Passiv-/Slave-Modus** (keine Kollisionen auf dem CAN-Bus). mfx-Adressen aus `mfx Bind`/`Verify`-Frames der MS2 werden passiv übernommen bzw. aktualisiert.
  * **Stand-alone Gleisbox (ohne MS2):** Automatischer **mfx-Master-Modus** + einzeln schaltbare Gleisprotokolle (`MM2`, `mfx`, `DCC`).
* **Automatische mfx-Anmeldung, Auslesen & Decoder-Editor:**
  * `mfx Discovery` mit Fortschrittsbalken, automatischem Auslesen von Name & Funktionssymbolen sowie komplettem **mfx-Decoder-Editor** (Name, ABV, Bremszeit, Vmin/Vmax, Trim, Lautstärke, Block-v1-Funktionsmapping) mit Read-Back-Verify.
* **Gleisbox-Telemetrie & Kurzschluss-Rückmeldung (`0x0A`):** Live-Anzeige von Spannung, Strom & Temperatur sowie sofortiger **STOP** bei Überlast/Kurzschluss.

### 3. Optionales Built-in OpenSSL HTTPS (`#ifdef WITH_OPENSSL`)
* Wird automatisch aktiviert, wenn OpenSSL (`libssl-dev`) beim Bauen vorhanden ist (Builds ohne OpenSSL bleiben 100 % unverändert).
* **Live-Schalter unter *Mehr → Optionen*:** Startet/stoppt den integrierten HTTPS-Listener (Standard-Port `8443`, konfigurierbar via `webserverhttpsport`) ohne Neustart, erzeugt bei Bedarf automatisch eine lokale Root-CA + SAN-Zertifikat (`~/.config/railcontrol/ssl/`) und stellt das CA-Zertifikat direkt unter **`/railcontrol-ca.crt`** zum Download bereit (für grünes Schloss & natives WakeLock auf iOS/Android).

### 4. Integrierte CV-Programmierung
* Direkt unter **Mehr / CV → CV-Programmierung** (und im Legacy-Programmier-Dialog):
  * Modi: **Programmiergleis (DCC Direct/Register/Page)**, **PoM (Hauptgleis)**, **MM** und **mfx** inkl. Sicherheits-Warnhinweis bei Broadcast-Modi.
  * Schnellzugriff für Standard-CVs (`CV 1–5`, `CV 29`) sowie freies Lesen/Schreiben (`CV 1–1024`).

### 5. Webserver-Performance
* `TCP_NODELAY` auf Client-Sockets, `condition_variable` für sofortige SSE-Updates ohne Polling-Verzögerung, Listen-Queue `64` und HTTP/1.1 Keep-Alive.

### 6. Als Vollbild-App installieren (PWA auf iPad, iPhone, Android & PC)
Die Modern-UI bringt ein vollständiges Web-App-Manifest (`manifest.json` + App-Icons) mit und lässt sich direkt als eigenständige **Vollbild-App ohne Browser-Adressleiste** ablegen:
* **iPad & iPhone (Safari):** RailControl öffnen → **Teilen-Symbol** → **„Zum Home-Bildschirm“** → startet danach im echten Vollbildmodus.
* **Android (Chrome / Brave):** RailControl öffnen → Menü **`⋮`** → **„App installieren“** bzw. **„Zum Startbildschirm hinzufügen“**.
* **PC / Laptop (Chrome / Brave / Edge):** Auf das **Installieren-Symbol** rechts in der Adressleiste klicken — oder im Browser einfach oben auf **`RailControl ▾ → ⛶ Vollbild`** drücken.

### 7. AppImage, natives Desktop-Fenster & Raspberry Pi (`http://railcontrol.local`)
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
