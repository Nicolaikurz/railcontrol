#!/usr/bin/env bash
set -euo pipefail

# Baut ein portables Windows-Paket (ZIP) unter Cygwin (64-Bit).
# Das fertige ZIP laeuft auf jedem Windows-PC per Doppelklick auf Start-RailControl.bat
# ohne dass Cygwin dort installiert sein muss!
#
# Voraussetzungen in Cygwin:
#   gcc-g++, make, git, libsqlite3-devel, zlib-devel, zip
#
# Verwendung (im Cygwin-Terminal):
#   ./scripts/build-windows-portable.sh [--skip-build] [--output-dir=dist]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

SKIP_BUILD=0
OUTPUT_DIR="${ROOT_DIR}/dist"
JOBS="${JOBS:-$(nproc 2>/dev/null || echo 2)}"

for arg in "$@"; do
	case "$arg" in
		--skip-build) SKIP_BUILD=1 ;;
		--output-dir=*) OUTPUT_DIR="${arg#--output-dir=}" ;;
		-h|--help) sed -n '4,12p' "$0"; exit 0 ;;
		*) echo "Unbekannte Option: $arg" >&2; exit 1 ;;
	esac
done

case "$(uname -s)" in
	CYGWIN*) ;;
	*)
		echo "Hinweis: Dieses Skript muss in einer Windows-Cygwin-Umgebung ausgefuehrt werden (aktuell: $(uname -s))." >&2
		exit 1
		;;
esac

# Version ermitteln
VERSION=""
if [ -d "${ROOT_DIR}/.git" ] && command -v git >/dev/null 2>&1; then
	VERSION="$(git -C "${ROOT_DIR}" describe --tags --abbrev=0 2>/dev/null | sed 's/^v//' || true)"
	if [ -z "${VERSION}" ]; then
		VERSION="git-$(git -C "${ROOT_DIR}" rev-parse --short HEAD 2>/dev/null || echo dev)"
	fi
fi
VERSION="${VERSION:-dev}"

STAGE_DIR="${ROOT_DIR}/build/windows-portable/RailControl"
mkdir -p "${OUTPUT_DIR}"

if [ "${SKIP_BUILD}" -eq 0 ]; then
	echo "==> Kompiliere railcontrol.exe unter Cygwin (${JOBS} Jobs)..."
	make -C "${ROOT_DIR}" -j "${JOBS}" railcontrol
fi

BIN="${ROOT_DIR}/railcontrol.exe"
if [ ! -f "${BIN}" ]; then
	BIN="${ROOT_DIR}/railcontrol"
fi
if [ ! -f "${BIN}" ]; then
	echo "Fehler: railcontrol.exe nicht gefunden." >&2
	exit 1
fi

echo "==> Erstelle portables Windows-Paket unter ${STAGE_DIR}..."
rm -rf "${STAGE_DIR}"
mkdir -p "${STAGE_DIR}"

cp "${BIN}" "${STAGE_DIR}/railcontrol.exe"
strip "${STAGE_DIR}/railcontrol.exe" 2>/dev/null || true
cp -r "${ROOT_DIR}/html" "${STAGE_DIR}/html"
cp "${ROOT_DIR}/railcontrol.conf.dist" "${STAGE_DIR}/railcontrol.conf.dist"
cp "${SCRIPT_DIR}/windows/Start-RailControl.bat" "${STAGE_DIR}/Start-RailControl.bat"
cp "${SCRIPT_DIR}/windows/RailControl-Launcher.ps1" "${STAGE_DIR}/RailControl-Launcher.ps1"

# Alle benoetigten Cygwin-DLLs automatisch aus /usr/bin buendeln
echo "==> Buendle benoetigte Cygwin-DLLs..."
for dll in \
	/usr/bin/cygwin1.dll \
	/usr/bin/cyggcc_s-seh-1.dll \
	/usr/bin/cygstdc++-6.dll \
	/usr/bin/cygsqlite3-0.dll \
	/usr/bin/cygz.dll \
	/usr/bin/cygintl-8.dll \
	/usr/bin/cygiconv-2.dll; do
	if [ -f "${dll}" ]; then
		cp "${dll}" "${STAGE_DIR}/"
		echo "    + $(basename "${dll}")"
	fi
done

if command -v cygcheck >/dev/null 2>&1; then
	while IFS= read -r dep; do
		dep_unix="$(cygpath -u "${dep}" 2>/dev/null || true)"
		if [ -f "${dep_unix}" ] && [[ "${dep_unix}" == /usr/bin/cyg*.dll ]]; then
			cp -u "${dep_unix}" "${STAGE_DIR}/"
		fi
	done < <(cygcheck "${STAGE_DIR}/railcontrol.exe" | tr -d '\r' | sed 's/^[[:space:]]*//')
fi

OUT_ZIP="${OUTPUT_DIR}/RailControl-${VERSION}-windows-x64-portable.zip"
rm -f "${OUT_ZIP}"
echo "==> Erzeuge ZIP-Archiv: ${OUT_ZIP}"
(cd "$(dirname "${STAGE_DIR}")" && zip -9 -r "${OUT_ZIP}" "RailControl")

echo ""
echo "==> Fertig! Windows-Portable-Paket erstellt unter:"
echo "    ${OUT_ZIP}"
