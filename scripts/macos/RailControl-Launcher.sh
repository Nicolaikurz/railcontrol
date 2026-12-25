#!/usr/bin/env bash
set -euo pipefail

# Native macOS App-Bundle-Launcher fuer RailControl.app
# - Speichert Daten unter ~/Library/Application Support/RailControl/
# - Startet railcontrol-bin im Hintergrund und zeigt ein natives macOS-Statusfenster

MACOS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONTENTS_DIR="$(cd "${MACOS_DIR}/.." && pwd)"
SHARE_DIR="${CONTENTS_DIR}/Resources/share"
BIN="${MACOS_DIR}/railcontrol-bin"

DATA_DIR="${HOME}/Library/Application Support/RailControl"
mkdir -p "${DATA_DIR}"

CONF_FILE="${DATA_DIR}/railcontrol.conf"
LOG_FILE="${DATA_DIR}/railcontrol.log"
DB_FILE="${DATA_DIR}/railcontrol.sqlite"

if [ ! -f "${CONF_FILE}" ]; then
	cp "${SHARE_DIR}/railcontrol.conf.dist" "${CONF_FILE}"
	if grep -q '^dbfilename[[:space:]]*=' "${CONF_FILE}"; then
		sed -i '' "s|^dbfilename[[:space:]]*=.*|dbfilename = ${DB_FILE}|" "${CONF_FILE}"
	else
		echo "dbfilename = ${DB_FILE}" >> "${CONF_FILE}"
	fi
fi

WEB_PORT="8082"
PARSED_PORT="$(awk -F'=' '/^[[:space:]]*webserverport[[:space:]]*=/ {gsub(/[[:space:]]/, "", $2); print $2; exit}' "${CONF_FILE}" || true)"
if [ -n "${PARSED_PORT}" ]; then
	WEB_PORT="${PARSED_PORT}"
fi

LAN_IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo '127.0.0.1')"
if [ "${WEB_PORT}" = "80" ]; then
	LOCAL_URL="http://localhost"
	LAN_URL="http://${LAN_IP}"
else
	LOCAL_URL="http://localhost:${WEB_PORT}"
	LAN_URL="http://${LAN_IP}:${WEB_PORT}"
fi

cd "${SHARE_DIR}"

RC_PID=""
cleanup() {
	if [ -n "${RC_PID}" ] && kill -0 "${RC_PID}" 2>/dev/null; then
		kill -TERM "${RC_PID}" 2>/dev/null || true
		wait "${RC_PID}" 2>/dev/null || true
	fi
}
trap cleanup EXIT INT TERM

"${BIN}" --config="${CONF_FILE}" --logfile="${LOG_FILE}" -s &
RC_PID=$!

sleep 1
if ! kill -0 "${RC_PID}" 2>/dev/null; then
	osascript -e "display alert \"RailControl – Startfehler\" message \"RailControl konnte nicht gestartet werden. Bitte Log pruefen:\n${LOG_FILE}\" as critical" || true
	exit 1
fi

# Beim Start direkt im Standardbrowser oeffnen
open "${LOCAL_URL}" || true

# Statusdialog offen halten, bis der Benutzer auf "RailControl beenden" klickt
while kill -0 "${RC_PID}" 2>/dev/null; do
	CHOICE="$(osascript -e "button returned of (display dialog \"RailControl laeuft!\n\nDieser Mac: ${LOCAL_URL}\nHandy / Tablet (WLAN): ${LAN_URL}\n\nDaten: ${DATA_DIR}\" with title \"RailControl\" buttons {\"RailControl beenden\", \"Im Browser oeffnen\"} default button \"Im Browser oeffnen\")" 2>/dev/null || echo "RailControl beenden")"
	if [ "${CHOICE}" = "Im Browser oeffnen" ]; then
		open "${LOCAL_URL}" || true
		continue
	fi
	break
done

cleanup
