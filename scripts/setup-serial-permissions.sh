#!/usr/bin/env bash
set -euo pipefail

# Richtet serielle USB-Rechte fuer RailControl / CC-Schnitte dauerhaft ein:
#   1. Installiert udev-Regel mit TAG+="uaccess" (sofort aktiv ohne Abmelden!)
#   2. Fuegt den Benutzer zusaetzlich zur passenden seriellen Gruppe (uucp oder dialout) hinzu
#
# Verwendung:
#   sudo ./scripts/setup-serial-permissions.sh [BENUTZER]
#   pkexec /pfad/zu/setup-serial-permissions.sh "$USER"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_USER="${1:-${SUDO_USER:-${PKEXEC_UID:+$(id -nu "$PKEXEC_UID")} }}"
TARGET_USER="${TARGET_USER// /}"

if [ "$(id -u)" -ne 0 ]; then
	echo "Fehler: Bitte mit sudo oder pkexec ausfuehren." >&2
	exit 1
fi

RULE_DST="/etc/udev/rules.d/99-railcontrol-ccschnitte.rules"

# Regel aus lokalem Ordner oder eingebetteter Fallback-Vorlage installieren
if [ -f "${SCRIPT_DIR}/udev/99-railcontrol-ccschnitte.rules" ]; then
	cp "${SCRIPT_DIR}/udev/99-railcontrol-ccschnitte.rules" "${RULE_DST}"
elif [ -f "${SCRIPT_DIR}/99-railcontrol-ccschnitte.rules" ]; then
	cp "${SCRIPT_DIR}/99-railcontrol-ccschnitte.rules" "${RULE_DST}"
else
	cat > "${RULE_DST}" <<'EOF'
SUBSYSTEM=="tty", ATTRS{idVendor}=="0403", ATTRS{idProduct}=="6001", MODE="0660", TAG+="uaccess"
SUBSYSTEM=="tty", KERNEL=="ttyUSB[0-9]*", MODE="0660", TAG+="uaccess"
SUBSYSTEM=="tty", KERNEL=="ttyACM[0-9]*", MODE="0660", TAG+="uaccess"
EOF
fi
chmod 644 "${RULE_DST}"

if command -v udevadm >/dev/null 2>&1; then
	udevadm control --reload-rules
	udevadm trigger --subsystem-match=tty || true
fi

# Zusaetzlich passende System-Gruppe setzen (Arch: uucp, Debian/Ubuntu/RPi: dialout)
if [ -n "${TARGET_USER}" ] && id "${TARGET_USER}" >/dev/null 2>&1; then
	if getent group dialout >/dev/null 2>&1; then
		usermod -aG dialout "${TARGET_USER}" || true
	elif getent group uucp >/dev/null 2>&1; then
		usermod -aG uucp "${TARGET_USER}" || true
	fi
fi

echo "Serielle USB-Rechte erfolgreich eingerichtet (${RULE_DST})."
