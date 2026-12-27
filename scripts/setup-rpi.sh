#!/usr/bin/env bash
set -euo pipefail

# Raspberry-Pi-Setup fuer RailControl (Phase 4 & Phase 5)
# Richtet ein:
#   1. Installation des AppImages nach /opt/railcontrol/RailControl.AppImage
#   2. Serielle Berechtigungen (Gruppe 'dialout' fuer CC-Schnitte / /dev/ttyUSB0)
#   3. systemd-Service fuer automatischen Headless-Start beim Booten
#   4. mDNS / Avahi + Hostname 'railcontrol' -> http://railcontrol.local
#   5. Port 80 ohne Root-Rechte via Caddy Reverse Proxy (80 -> localhost:8082)
#   6. Auto-WLAN-Hotspot-Fallback (wenn kein LAN/WLAN verbunden ist -> eigenes WLAN 'RailControl')
#
# Verwendung (auf dem Raspberry Pi):
#   sudo ./scripts/setup-rpi.sh --appimage=/pfad/zu/RailControl-*-aarch64.AppImage [Optionen]
#
# Optionen:
#   --appimage=PFAD       Pfad zum aarch64-AppImage (Pflicht)
#   --user=BENUTZER       Linux-Benutzer fuer den Dienst (Standard: SUDO_USER oder pi)
#   --hostname=NAME       Hostname fuer mDNS (Standard: railcontrol -> railcontrol.local)
#   --wifi-ssid=NAME      SSID fuer den Fallback-Hotspot (Standard: RailControl)
#   --wifi-pass=PASSWORT  WPA2-Passwort (mind. 8 Zeichen, Standard: railcontrol1234)
#   --skip-wifi-fallback  Auto-WLAN-Hotspot-Fallback nicht einrichten
#   --skip-hostname       Hostname nicht aendern
#   --skip-avahi          Avahi/mDNS nicht installieren/aktivieren
#   --skip-caddy          Kein Caddy Reverse Proxy auf Port 80 einrichten

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ "$(id -u)" -ne 0 ]; then
	echo "Fehler: Dieses Skript muss mit sudo/root ausgefuehrt werden." >&2
	exit 1
fi

APPIMAGE_SRC=""
TARGET_USER="${SUDO_USER:-pi}"
TARGET_HOSTNAME="railcontrol"
WIFI_SSID="RailControl"
WIFI_PASS="railcontrol1234"
SETUP_WIFI_FALLBACK=1
SET_HOSTNAME=1
SETUP_AVAHI=1
SETUP_CADDY=1

for arg in "$@"; do
	case "$arg" in
		--appimage=*)
			APPIMAGE_SRC="${arg#--appimage=}"
			;;
		--user=*)
			TARGET_USER="${arg#--user=}"
			;;
		--hostname=*)
			TARGET_HOSTNAME="${arg#--hostname=}"
			;;
		--wifi-ssid=*)
			WIFI_SSID="${arg#--wifi-ssid=}"
			;;
		--wifi-pass=*)
			WIFI_PASS="${arg#--wifi-pass=}"
			;;
		--skip-wifi-fallback)
			SETUP_WIFI_FALLBACK=0
			;;
		--skip-hostname)
			SET_HOSTNAME=0
			;;
		--skip-avahi)
			SETUP_AVAHI=0
			;;
		--skip-caddy)
			SETUP_CADDY=0
			;;
		-h|--help)
			sed -n '4,21p' "$0"
			exit 0
			;;
		*)
			echo "Unbekannte Option: $arg" >&2
			exit 1
			;;
	esac
done

if [ -z "${APPIMAGE_SRC}" ] || [ ! -f "${APPIMAGE_SRC}" ]; then
	echo "Fehler: Bitte ein gueltiges AppImage mit --appimage=PFAD angeben." >&2
	exit 1
fi

if ! id "${TARGET_USER}" >/dev/null 2>&1; then
	echo "Fehler: Benutzer '${TARGET_USER}' existiert nicht." >&2
	exit 1
fi

INSTALL_DIR="/opt/railcontrol"
INSTALL_APPIMAGE="${INSTALL_DIR}/RailControl.AppImage"

echo "==> 1. Installiere AppImage nach ${INSTALL_APPIMAGE}..."
mkdir -p "${INSTALL_DIR}"
cp "${APPIMAGE_SRC}" "${INSTALL_APPIMAGE}"
chmod 755 "${INSTALL_APPIMAGE}"
chown -R "${TARGET_USER}:${TARGET_USER}" "${INSTALL_DIR}"

echo "==> 2. Fuege Benutzer '${TARGET_USER}' zur Gruppe 'dialout' hinzu..."
usermod -aG dialout "${TARGET_USER}"

echo "==> 3. Installiere systemd-Service (railcontrol.service)..."
sed \
	-e "s|__USER__|${TARGET_USER}|g" \
	-e "s|__APPIMAGE_PATH__|${INSTALL_APPIMAGE}|g" \
	"${SCRIPT_DIR}/systemd/railcontrol.service" \
	> /etc/systemd/system/railcontrol.service

# Minimale sudoers-Regel fuer sauberes Herunterfahren des Raspberry Pi aus der Web-UI
cat > /etc/sudoers.d/railcontrol-poweroff <<EOF
${TARGET_USER} ALL=(ALL) NOPASSWD: /sbin/poweroff, /usr/sbin/poweroff
EOF
chmod 440 /etc/sudoers.d/railcontrol-poweroff
if command -v visudo >/dev/null 2>&1; then
	visudo -cf /etc/sudoers.d/railcontrol-poweroff >/dev/null || rm -f /etc/sudoers.d/railcontrol-poweroff
fi

systemctl daemon-reload
systemctl enable --now railcontrol.service

if [ "${SET_HOSTNAME}" -eq 1 ]; then
	echo "==> 4a. Setze Hostname auf '${TARGET_HOSTNAME}'..."
	hostnamectl set-hostname "${TARGET_HOSTNAME}"
	if grep -q '^127\.0\.1\.1' /etc/hosts; then
		sed -i "s/^127\.0\.1\.1.*/127.0.1.1\t${TARGET_HOSTNAME}/" /etc/hosts
	else
		echo -e "127.0.1.1\t${TARGET_HOSTNAME}" >> /etc/hosts
	fi
fi

if [ "${SETUP_AVAHI}" -eq 1 ]; then
	echo "==> 4b. Installiere und aktiviere avahi-daemon (mDNS)..."
	apt-get update -qq
	apt-get install -y -qq avahi-daemon
	systemctl enable --now avahi-daemon
fi

if [ "${SETUP_CADDY}" -eq 1 ]; then
	echo "==> 5. Richte Reverse Proxy auf Port 80 ein (Port 80 -> 127.0.0.1:8082)..."
	apt-get update -qq
	if apt-cache show caddy >/dev/null 2>&1; then
		echo "    Installiere Caddy..."
		apt-get install -y -qq caddy
		cat > /etc/caddy/Caddyfile <<'EOF'
:80 {
	handle_path /camera/* {
		reverse_proxy 127.0.0.1:8085 {
			flush_interval -1
		}
	}
	reverse_proxy 127.0.0.1:8082 {
		# Server-Sent Events (SSE) fuer RailControl ohne Pufferung durchleiten
		flush_interval -1
	}
}
EOF
		systemctl enable --now caddy
		systemctl reload caddy || systemctl restart caddy
	else
		echo "    Paket 'caddy' in dieser Distro nicht verfuegbar – verwende Nginx..."
		apt-get install -y -qq nginx
		cat > /etc/nginx/sites-available/railcontrol <<'EOF'
server {
	listen 80 default_server;
	listen [::]:80 default_server;
	server_name _;
	client_max_body_size 16m;

	location /camera/ {
		proxy_pass http://127.0.0.1:8085/;
		proxy_http_version 1.1;
		proxy_buffering off;
		proxy_cache off;
		proxy_read_timeout 3600s;
	}

	location / {
		proxy_pass http://127.0.0.1:8082;
		proxy_http_version 1.1;
		proxy_set_header Host $host;
		proxy_set_header Connection "";
		# Server-Sent Events (SSE) ohne Pufferung durchleiten
		proxy_buffering off;
		proxy_cache off;
		proxy_read_timeout 3600s;
		chunked_transfer_encoding off;
	}
}
EOF
		rm -f /etc/nginx/sites-enabled/default
		ln -sf /etc/nginx/sites-available/railcontrol /etc/nginx/sites-enabled/railcontrol
		nginx -t
		systemctl enable --now nginx
		systemctl reload nginx || systemctl restart nginx
	fi
fi

if [ "${SETUP_WIFI_FALLBACK}" -eq 1 ]; then
	if [ "${#WIFI_PASS}" -lt 8 ]; then
		echo "Fehler: --wifi-pass muss fuer WPA2 mindestens 8 Zeichen lang sein." >&2
		exit 1
	fi
	echo "==> 6. Richte Auto-WLAN-Hotspot-Fallback ein (SSID: ${WIFI_SSID})..."
	cp "${SCRIPT_DIR}/wifi-fallback.sh" "${INSTALL_DIR}/wifi-fallback.sh"
	chmod 755 "${INSTALL_DIR}/wifi-fallback.sh"
	cat > /etc/default/railcontrol-wifi <<EOF
WIFI_SSID="${WIFI_SSID}"
WIFI_PASS="${WIFI_PASS}"
WIFI_WAIT_SECONDS=25
WIFI_AP_PROFILE="RailControl-AP"
WIFI_AP_IP="10.42.0.1/24"
EOF
	chmod 600 /etc/default/railcontrol-wifi
	cp "${SCRIPT_DIR}/systemd/railcontrol-wifi-fallback.service" /etc/systemd/system/
	cp "${SCRIPT_DIR}/systemd/railcontrol-wifi-fallback-check.service" /etc/systemd/system/
	cp "${SCRIPT_DIR}/systemd/railcontrol-wifi-fallback.timer" /etc/systemd/system/
	systemctl daemon-reload
	if command -v nmcli >/dev/null 2>&1; then
		systemctl enable railcontrol-wifi-fallback.service
		systemctl enable --now railcontrol-wifi-fallback.timer
	else
		echo "    Hinweis: NetworkManager (nmcli) nicht gefunden – Units installiert, aber nicht aktiviert."
	fi
fi

echo ""
echo "=========================================================="
echo " RailControl Raspberry-Pi-Setup abgeschlossen!"
echo " Dienst-Status: systemctl status railcontrol"
echo " Logs:          journalctl -u railcontrol -f"
if [ "${SETUP_CADDY}" -eq 1 ]; then
	echo " URL im WLAN:   http://${TARGET_HOSTNAME}.local"
else
	echo " URL im WLAN:   http://${TARGET_HOSTNAME}.local:8082"
fi
if [ "${SETUP_WIFI_FALLBACK}" -eq 1 ]; then
	echo " Fallback-WLAN: SSID '${WIFI_SSID}' / Passwort '${WIFI_PASS}' (IP 10.42.0.1)"
	echo " Hotspot-Check: /opt/railcontrol/wifi-fallback.sh status"
fi
echo " Daten liegen unter: /home/${TARGET_USER}/.config/railcontrol/"
echo "=========================================================="
