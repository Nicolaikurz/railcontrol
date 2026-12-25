#!/usr/bin/env bash
set -euo pipefail

# RailControl Auto-Hotspot-Fallback (NetworkManager / nmcli)
#
# Verhalten im Modus 'auto':
#   - Wenn eine aktive LAN- oder normale WLAN-Verbindung besteht, bleibt diese aktiv
#     (und ein eventuell aktiver RailControl-Hotspot wird beendet).
#   - Wenn nach der Wartezeit KEINE LAN- und KEINE normale WLAN-Verbindung besteht,
#     wird automatisch ein eigener WLAN-Hotspot (Standard-SSID: RailControl, IP: 10.42.0.1)
#     aufgespannt, ueber den RailControl unter http://railcontrol.local oder http://10.42.0.1
#     erreichbar ist.
#
# Verwendung:
#   sudo ./wifi-fallback.sh auto [--boot]
#   sudo ./wifi-fallback.sh up
#   sudo ./wifi-fallback.sh down
#   ./wifi-fallback.sh status

CONFIG_FILE="/etc/default/railcontrol-wifi"
if [ -r "${CONFIG_FILE}" ]; then
	# shellcheck disable=SC1090
	source "${CONFIG_FILE}"
fi

WIFI_SSID="${WIFI_SSID:-RailControl}"
WIFI_PASS="${WIFI_PASS:-railcontrol1234}"
WIFI_IFACE="${WIFI_IFACE:-}"
WIFI_WAIT_SECONDS="${WIFI_WAIT_SECONDS:-25}"
WIFI_AP_PROFILE="${WIFI_AP_PROFILE:-RailControl-AP}"
WIFI_AP_IP="${WIFI_AP_IP:-10.42.0.1/24}"

MODE="${1:-auto}"
BOOT_WAIT=0
if [ "${2:-}" = "--boot" ]; then
	BOOT_WAIT=1
fi

log() {
	echo "[railcontrol-wifi] $*"
}

if ! command -v nmcli >/dev/null 2>&1; then
	log "Hinweis: NetworkManager (nmcli) ist nicht installiert – Auto-Hotspot wird uebersprungen."
	exit 0
fi

detect_wifi_iface() {
	if [ -n "${WIFI_IFACE}" ]; then
		echo "${WIFI_IFACE}"
		return
	fi
	nmcli -t -f DEVICE,TYPE dev 2>/dev/null | awk -F: '$2 == "wifi" { print $1; exit }'
}

has_regular_network() {
	# Prueft, ob Ethernet oder ein normales WLAN (nicht der eigene AP) verbunden ist
	nmcli -t -f TYPE,STATE,CONNECTION dev 2>/dev/null | awk -F: -v ap="${WIFI_AP_PROFILE}" '
		($1 == "ethernet" || $1 == "wifi") && $2 == "connected" && $3 != ap {
			found = 1
			exit
		}
		END { exit(found ? 0 : 1) }
	'
}

is_hotspot_active() {
	nmcli -t -f NAME,TYPE con show --active 2>/dev/null | awk -F: -v ap="${WIFI_AP_PROFILE}" '
		$1 == ap { found = 1; exit }
		END { exit(found ? 0 : 1) }
	'
}

ensure_ap_profile() {
	local iface="$1"
	if [ "${#WIFI_PASS}" -lt 8 ]; then
		log "Fehler: WIFI_PASS muss fuer WPA2 mindestens 8 Zeichen lang sein." >&2
		exit 1
	fi

	if ! nmcli -t -f NAME con show 2>/dev/null | grep -Fxq "${WIFI_AP_PROFILE}"; then
		log "Erstelle NetworkManager-Hotspot-Profil '${WIFI_AP_PROFILE}' (SSID: ${WIFI_SSID}) auf ${iface}..."
		nmcli con add \
			type wifi \
			ifname "${iface}" \
			con-name "${WIFI_AP_PROFILE}" \
			autoconnect no \
			ssid "${WIFI_SSID}" >/dev/null
	fi

	nmcli con modify "${WIFI_AP_PROFILE}" \
		connection.interface-name "${iface}" \
		connection.autoconnect no \
		802-11-wireless.ssid "${WIFI_SSID}" \
		802-11-wireless.mode ap \
		802-11-wireless.band bg \
		ipv4.method shared \
		ipv4.addresses "${WIFI_AP_IP}" \
		ipv6.method ignore \
		wifi-sec.key-mgmt wpa-psk \
		wifi-sec.psk "${WIFI_PASS}" >/dev/null
}

start_hotspot() {
	local iface
	iface="$(detect_wifi_iface)"
	if [ -z "${iface}" ]; then
		log "Keine WLAN-Schnittstelle gefunden – Hotspot kann nicht gestartet werden."
		return 1
	fi

	nmcli radio wifi on >/dev/null 2>&1 || true
	ensure_ap_profile "${iface}"

	if is_hotspot_active; then
		log "Hotspot '${WIFI_SSID}' ist bereits aktiv."
		return 0
	fi

	log "Starte RailControl-Hotspot '${WIFI_SSID}' auf ${iface} (${WIFI_AP_IP})..."
	nmcli con up "${WIFI_AP_PROFILE}" >/dev/null
	log "Hotspot aktiv: SSID='${WIFI_SSID}', IP=${WIFI_AP_IP%/*} (http://railcontrol.local)"
}

stop_hotspot() {
	if is_hotspot_active; then
		log "Beende RailControl-Hotspot '${WIFI_AP_PROFILE}'..."
		nmcli con down "${WIFI_AP_PROFILE}" >/dev/null || true
	fi
}

case "${MODE}" in
	auto)
		if [ "${BOOT_WAIT}" -eq 1 ] && [ "${WIFI_WAIT_SECONDS}" -gt 0 ]; then
			waited=0
			while [ "${waited}" -lt "${WIFI_WAIT_SECONDS}" ]; do
				if has_regular_network; then
					break
				fi
				sleep 2
				waited=$((waited + 2))
			done
		fi

		if has_regular_network; then
			if is_hotspot_active; then
				log "Normales Netzwerk erkannt – schalte Fallback-Hotspot ab."
				stop_hotspot
			else
				log "Bestehende Netzwerkverbindung aktiv – kein Hotspot noetig."
			fi
		else
			if is_hotspot_active; then
				exit 0
			fi
			log "Kein LAN/WLAN verbunden – aktiviere Fallback-Hotspot."
			start_hotspot
		fi
		;;
	up|start)
		start_hotspot
		;;
	down|stop)
		stop_hotspot
		;;
	status)
		if is_hotspot_active; then
			echo "Status: HOTSPOT AKTIV (SSID: ${WIFI_SSID}, IP: ${WIFI_AP_IP%/*})"
		elif has_regular_network; then
			echo "Status: NORMALES NETZWERK AKTIV (Hotspot aus)"
		else
			echo "Status: OFFLINE (weder Netzwerk noch Hotspot aktiv)"
		fi
		;;
	*)
		echo "Verwendung: $0 {auto [--boot]|up|down|status}" >&2
		exit 1
		;;
esac
