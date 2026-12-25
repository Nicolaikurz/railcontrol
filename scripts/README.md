# RailControl Build- & Deployment-Skripte (AppImage & Raspberry Pi)

Dieser Ordner enthält alle Skripte und Vorlagen für **Phase 4** (AppImage, `AppRun`, Headless/GUI, `systemd`) und **Phase 5** (`http://railcontrol.local` über Avahi + Port 80).

## Übersicht

| Datei | Zweck |
|---|---|
| `build-appimage.sh` | Kompiliert RailControl und erstellt ein portables AppImage (`x86_64`, `aarch64` oder `armhf`) unter `dist/` (inkl. `-static-libstdc++` und `GLIBC`-Check). |
| `build-appimage-portable.sh` | Baut hoch-kompatible AppImages im **Debian-11-Container (`glibc 2.31`)** für ältere & aktuelle Distros sowie **Raspberry Pi 3 (32-Bit `armhf` & 64-Bit `aarch64`)** und `x86_64`. |
| `build-appimage-aarch64-docker.sh` | Kurz-Wrapper für `./scripts/build-appimage-portable.sh aarch64`. |
| `appimage/AppRun` | Intelligentes Startskript im AppImage: nutzt `~/.config/railcontrol/`, erkennt GUI (`zenity`) vs. Headless (`--headless`), prüft `dialout`-Rechte. |
| `appimage/railcontrol.desktop` | Desktop-Eintrag für das AppImage. |
| `appimage/railcontrol.svg` | Vektor-Icon für das AppImage. |
| `systemd/railcontrol.service` | `systemd`-Unit-Vorlage für automatischen Headless-Start auf dem Raspberry Pi. |
| `setup-rpi.sh` | Richtet auf dem Raspberry Pi AppImage, `dialout`, `systemd`, Hostname/`avahi-daemon` (`railcontrol.local`) und Port 80 (Caddy) ein. |
| `setup-serial-permissions.sh` | Richtet serielle USB-Rechte (`udev uaccess` + `uucp`/`dialout`) auf Linux ein. |
| `build-windows-portable.sh` | Baut unter Cygwin ein portables Windows-ZIP (`dist/RailControl-*-windows-x64-portable.zip`) inkl. DLLs und Doppelklick-Launcher (`Start-RailControl.bat` + WinForms-Statusfenster). |
| `build-macos-dmg.sh` | Baut auf macOS ein `RailControl.app`-Bundle inkl. Icon & nativem Dialog und verpackt es als Drag-and-Drop-DMG (`dist/RailControl-*-macos-<arch>.dmg`). |

---

## 1. AppImage lokal bauen (`x86_64` oder direkt auf Raspberry Pi `aarch64`)

Voraussetzungen: `cmake`, `g++`, `libsqlite3-dev` / `sqlite`, `zlib1g-dev` / `zlib`, `curl` oder `wget`.

```bash
./scripts/build-appimage.sh
```

Ergebnis: `dist/RailControl-<version>-<arch>.AppImage`

* `appimagetool` wird automatisch nach `build/tools/` heruntergeladen, falls es nicht im `PATH` liegt.
* Im AppImage werden `libsqlite3` und `libz` gebündelt, damit es distributionsübergreifend startet.

### Starten des AppImages

* **Linux-PC mit Desktop (GUI-Modus):** Einfach starten – es öffnet sich ein `zenity`-Fenster mit klickbarer `localhost`-URL, lokaler LAN-IP für Handy/Tablet und **Beenden**-Button.
* **Headless / Konsole / Server:**
  ```bash
  ./dist/RailControl-*-x86_64.AppImage --headless
  ```
* Alle Konfigurations-, Datenbank- und Logdateien liegen automatisch unter `~/.config/railcontrol/`.

---

## 2. Kompatible AppImages für ältere Distros & Raspberry Pi 3 (32-Bit & 64-Bit) bauen

> **Wichtig für Portabilität:** Ein direkt auf Arch Linux (oder sehr neuen Distros mit `glibc 2.42`) gebautes AppImage startet nicht auf älteren Systemen wie Ubuntu 22.04/24.04 oder Debian 11/12.  
> Mit `build-appimage-portable.sh` wird in **Debian 11 Bullseye (`glibc 2.31`)** inkl. `-static-libstdc++` gebaut – das Ergebnis läuft ab **Ubuntu 20.04 LTS**, **Debian 11/12/13**, **Linux Mint 20+**, **Arch**, **Fedora** sowie **Raspberry Pi OS Bullseye/Bookworm (32-Bit & 64-Bit)**!

Benötigt Docker oder Podman (für `aarch64` / `armhf` auf x86_64 zusätzlich `qemu-user-static` / `binfmt`):

```bash
# Linux PC / Laptop (x86_64, ab glibc 2.31)
./scripts/build-appimage-portable.sh x86_64

# Raspberry Pi 3 / 4 / 5 (64-Bit Raspberry Pi OS Lite)
./scripts/build-appimage-portable.sh aarch64

# Raspberry Pi 3 / 2 / 4 (32-Bit Raspberry Pi OS Lite)
./scripts/build-appimage-portable.sh armhf

# Alle 3 Architekturen auf einmal bauen
./scripts/build-appimage-portable.sh all
```

---

## 3. Einrichtung auf dem Raspberry Pi (`http://railcontrol.local`)

AppImage + `scripts/` auf den Raspberry Pi kopieren und ausführen:

```bash
sudo ./scripts/setup-rpi.sh --appimage=./RailControl-*-aarch64.AppImage
```

Das Skript:
1. installiert das AppImage nach `/opt/railcontrol/RailControl.AppImage`,
2. fügt den Benutzer zur Gruppe `dialout` hinzu (für CC-Schnitte `/dev/ttyUSB0`),
3. richtet den `systemd`-Service (`railcontrol.service`) ein und startet ihn,
4. setzt den Hostname auf `railcontrol` und aktiviert `avahi-daemon` (mDNS),
5. konfiguriert **Caddy** als Reverse Proxy von Port `80` auf `127.0.0.1:8082` (mit `flush_interval -1` für RailControls Server-Sent Events).

Danach ist RailControl im WLAN direkt unter **`http://railcontrol.local`** erreichbar.

---

## 4. Windows Portable (`.zip`) bauen

Da RailControl POSIX-APIs nutzt, erfolgt der Windows-Build in **Cygwin (64-Bit)** mit den Paketen `gcc-g++`, `make`, `git`, `libsqlite3-devel`, `zlib-devel`, `zip`:

```bash
./scripts/build-windows-portable.sh
```

Ergebnis: `dist/RailControl-<version>-windows-x64-portable.zip`
* Enthält alle benötigten Cygwin-DLLs – läuft auf jedem Windows-10/11-PC **ohne** Cygwin-Installation.
* Einfach entpacken und **`Start-RailControl.bat`** doppelklicken: öffnet ein dunkles Windows-Statusfenster mit `localhost`- und LAN-URL, **„Im Browser öffnen“** und **„RailControl beenden“**. Alle Daten liegen portabel im Unterordner `data\`.

---

## 5. macOS `.dmg` bauen

Voraussetzungen auf macOS (Apple Silicon `arm64` oder Intel `x86_64`): Xcode Command Line Tools + `cmake` (`brew install cmake`):

```bash
./scripts/build-macos-dmg.sh
```

Ergebnis: `dist/RailControl-<version>-macos-<arch>.dmg`
* `RailControl.app` einfach in **Programme** ziehen und doppelklicken.
* Öffnet automatisch den Browser, zeigt ein natives macOS-Statusfenster mit LAN-URL für Handy/Tablet und speichert alle Daten unter `~/Library/Application Support/RailControl/`.
