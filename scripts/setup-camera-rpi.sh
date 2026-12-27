#!/usr/bin/env bash
set -euo pipefail

# Richtet eine USB-Kamera (/dev/video0) als leichtgewichtigen MJPEG-Stream
# fuer RailControl auf dem Raspberry Pi ein:
#   - ustreamer auf 127.0.0.1:8085 (Hardware-MJPEG, geringe CPU-Last)
#   - systemd-Service: railcontrol-camera.service
#   - Reverse-Proxy unter /camera/ (Nginx oder Caddy)
#
# Aufruf:
#   sudo ./scripts/setup-camera-rpi.sh
#   sudo ./scripts/setup-camera-rpi.sh --device /dev/video2 --port 8086 --path /camera2/ --service railcontrol-camera2

if [ "$(id -u)" -ne 0 ]; then
	echo "Bitte mit sudo ausfuehren: sudo $0 $*" >&2
	exit 1
fi

DEVICE="/dev/video0"
RES="640x480"
FPS="15"
PORT="8085"
URL_PATH="/camera/"
SERVICE_NAME="railcontrol-camera"
TARGET_USER="${SUDO_USER:-pi}"

while [ $# -gt 0 ]; do
	case "$1" in
		--device)  DEVICE="$2"; shift 2 ;;
		--res)     RES="$2"; shift 2 ;;
		--fps)     FPS="$2"; shift 2 ;;
		--port)    PORT="$2"; shift 2 ;;
		--path)    URL_PATH="$2"; shift 2 ;;
		--service) SERVICE_NAME="$2"; shift 2 ;;
		--user)    TARGET_USER="$2"; shift 2 ;;
		*)         echo "Unbekannte Option: $1" >&2; exit 1 ;;
	esac
done
case "${URL_PATH}" in
	*/) ;;
	*)  URL_PATH="${URL_PATH}/" ;;
esac

echo "==> 1. Installiere ustreamer..."
apt-get update -qq
if apt-cache show ustreamer >/dev/null 2>&1; then
	apt-get install -y -qq ustreamer
else
	echo "    Paket 'ustreamer' nicht im apt-Repo – kompiliere aus Quellcode..."
	apt-get install -y -qq git build-essential libevent-dev libjpeg-dev libbsd-dev
	TMP_DIR="$(mktemp -d)"
	trap 'rm -rf "${TMP_DIR}"' EXIT
	git clone --depth=1 https://github.com/pikvm/ustreamer.git "${TMP_DIR}/ustreamer"
	make -C "${TMP_DIR}/ustreamer" -j2
	install -m 755 "${TMP_DIR}/ustreamer/ustreamer" /usr/local/bin/ustreamer
fi

USTREAMER_BIN="$(command -v ustreamer || echo /usr/local/bin/ustreamer)"
usermod -aG video "${TARGET_USER}" || true

echo "==> 2. Erstelle systemd-Service (${SERVICE_NAME}.service)..."
cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=RailControl USB Camera MJPEG Stream (${SERVICE_NAME})
After=network-online.target

[Service]
Type=simple
User=${TARGET_USER}
Group=video
ExecStart=${USTREAMER_BIN} --device=${DEVICE} --host=127.0.0.1 --port=${PORT} --resolution=${RES} --desired-fps=${FPS} --format=MJPEG --drop-same-frames=30
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable --now "${SERVICE_NAME}.service"

echo "==> 3. Pruefe Reverse-Proxy (${URL_PATH} -> 127.0.0.1:${PORT})..."
if [ -f /etc/nginx/sites-available/railcontrol ]; then
	if ! grep -q "location ${URL_PATH}" /etc/nginx/sites-available/railcontrol; then
		sed -i "s|location / {|location ${URL_PATH} {\n\t\tproxy_pass http://127.0.0.1:${PORT}/;\n\t\tproxy_http_version 1.1;\n\t\tproxy_buffering off;\n\t\tproxy_cache off;\n\t\tproxy_read_timeout 3600s;\n\t}\n\n\tlocation / {|" /etc/nginx/sites-available/railcontrol
		nginx -t && (systemctl reload nginx || systemctl restart nginx)
	fi
elif [ -f /etc/caddy/Caddyfile ]; then
	if ! grep -q "${URL_PATH}" /etc/caddy/Caddyfile; then
		sed -i "s|:80 {|:80 {\n\thandle_path ${URL_PATH}* {\n\t\treverse_proxy 127.0.0.1:${PORT} {\n\t\t\tflush_interval -1\n\t\t}\n\t}|" /etc/caddy/Caddyfile
		systemctl reload caddy || systemctl restart caddy
	fi
fi

echo ""
echo "==> Fertig! Kamera-Stream laeuft unter:"
echo "    http://$(hostname).local${URL_PATH}stream"
echo "    In RailControl unter Mehr / CV -> Einstellungen -> Kamera-Ueberwachung: '${URL_PATH}stream' hinzufuegen."
