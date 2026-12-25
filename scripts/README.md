# RailControl Build- & Deployment-Skripte (AppImage & Raspberry Pi)

Dieser Ordner enthält alle Skripte und Vorlagen für **Phase 4** (AppImage, `AppRun`, Headless/GUI, `systemd`) und **Phase 5** (`http://railcontrol.local` über Avahi + Port 80).

## Übersicht

| Datei | Zweck |
|---|---|
| `build-appimage.sh` | Kompiliert RailControl und erstellt ein portables AppImage (`x86_64` oder `aarch64`) unter `dist/`. |
| `build-appimage-aarch64-docker.sh` | Baut das `aarch64`-AppImage für Raspberry Pi OS Lite (64-Bit) auf einem `x86_64`-PC per Docker/Podman. |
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

## 2. `aarch64`-AppImage für Raspberry Pi auf einem x86_64-PC bauen

Benötigt Docker oder Podman mit `linux/arm64`-Unterstützung (`qemu-user-static` / `binfmt`):

```bash
./scripts/build-appimage-aarch64-docker.sh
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
