#!/usr/bin/env bash
set -euo pipefail

# Baut RailControl.app und verpackt es als Drag-and-Drop macOS DMG (Apple Silicon arm64 oder Intel x86_64).
#
# Voraussetzungen auf macOS:
#   Xcode Command Line Tools (clang, make), cmake (z. B. brew install cmake)
#
# Verwendung (auf macOS):
#   ./scripts/build-macos-dmg.sh [--skip-build] [--output-dir=dist]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

if [ "$(uname -s)" != "Darwin" ]; then
	echo "Hinweis: Dieses Skript muss auf macOS (Darwin) ausgefuehrt werden (aktuell: $(uname -s))." >&2
	exit 1
fi

SKIP_BUILD=0
OUTPUT_DIR="${ROOT_DIR}/dist"
ARCH="$(uname -m)"
JOBS="${JOBS:-$(sysctl -n hw.ncpu 2>/dev/null || echo 4)}"

for arg in "$@"; do
	case "$arg" in
		--skip-build) SKIP_BUILD=1 ;;
		--output-dir=*) OUTPUT_DIR="${arg#--output-dir=}" ;;
		-h|--help) sed -n '4,10p' "$0"; exit 0 ;;
		*) echo "Unbekannte Option: $arg" >&2; exit 1 ;;
	esac
done

VERSION=""
if [ -d "${ROOT_DIR}/.git" ] && command -v git >/dev/null 2>&1; then
	VERSION="$(git -C "${ROOT_DIR}" describe --tags --abbrev=0 2>/dev/null | sed 's/^v//' || true)"
	if [ -z "${VERSION}" ]; then
		VERSION="git-$(git -C "${ROOT_DIR}" rev-parse --short HEAD 2>/dev/null || echo dev)"
	fi
fi
VERSION="${VERSION:-dev}"

BUILD_DIR="${ROOT_DIR}/build/macos-${ARCH}"
APP_BUNDLE="${BUILD_DIR}/RailControl.app"
DMG_STAGE="${BUILD_DIR}/dmg-stage"
mkdir -p "${BUILD_DIR}" "${OUTPUT_DIR}"

if [ "${SKIP_BUILD}" -eq 0 ]; then
	echo "==> Kompiliere RailControl fuer macOS (${ARCH}, ${JOBS} Jobs)..."
	cmake -S "${ROOT_DIR}" -B "${BUILD_DIR}/cmake" \
		-DCMAKE_BUILD_TYPE=Release \
		-DINSTALL_IN_PLACE=ON
	cmake --build "${BUILD_DIR}/cmake" --target railcontrol -j "${JOBS}"
fi

BIN="${BUILD_DIR}/cmake/railcontrol"
if [ ! -x "${BIN}" ]; then
	echo "Fehler: Binary '${BIN}' nicht gefunden." >&2
	exit 1
fi

echo "==> Erstelle App-Bundle ${APP_BUNDLE}..."
rm -rf "${APP_BUNDLE}"
mkdir -p \
	"${APP_BUNDLE}/Contents/MacOS" \
	"${APP_BUNDLE}/Contents/Resources/share"

cp "${BIN}" "${APP_BUNDLE}/Contents/MacOS/railcontrol-bin"
strip "${APP_BUNDLE}/Contents/MacOS/railcontrol-bin" 2>/dev/null || true

cp "${SCRIPT_DIR}/macos/RailControl-Launcher.sh" "${APP_BUNDLE}/Contents/MacOS/RailControl"
chmod +x "${APP_BUNDLE}/Contents/MacOS/RailControl"

sed "s|__VERSION__|${VERSION}|g" "${SCRIPT_DIR}/macos/Info.plist" > "${APP_BUNDLE}/Contents/Info.plist"

cp -r "${ROOT_DIR}/html" "${APP_BUNDLE}/Contents/Resources/share/html"
cp "${ROOT_DIR}/railcontrol.conf.dist" "${APP_BUNDLE}/Contents/Resources/share/railcontrol.conf.dist"

# .icns Icon aus scripts/appimage/railcontrol.png erzeugen
PNG_ICON="${SCRIPT_DIR}/appimage/railcontrol.png"
if [ -f "${PNG_ICON}" ] && command -v sips >/dev/null 2>&1 && command -v iconutil >/dev/null 2>&1; then
	echo "==> Erzeuge macOS App-Icon (railcontrol.icns)..."
	ICONSET="${BUILD_DIR}/railcontrol.iconset"
	rm -rf "${ICONSET}"
	mkdir -p "${ICONSET}"
	for sz in 16 32 64 128 256; do
		sips -z "${sz}" "${sz}" "${PNG_ICON}" --out "${ICONSET}/icon_${sz}x${sz}.png" >/dev/null
		sz2=$((sz * 2))
		if [ "${sz2}" -le 256 ]; then
			sips -z "${sz2}" "${sz2}" "${PNG_ICON}" --out "${ICONSET}/icon_${sz}x${sz}@2x.png" >/dev/null
		fi
	done
	iconutil -c icns "${ICONSET}" -o "${APP_BUNDLE}/Contents/Resources/railcontrol.icns" || true
fi

# Drag-and-Drop DMG erstellen
echo "==> Erzeuge DMG-Image..."
rm -rf "${DMG_STAGE}"
mkdir -p "${DMG_STAGE}"
cp -R "${APP_BUNDLE}" "${DMG_STAGE}/RailControl.app"
ln -s /Applications "${DMG_STAGE}/Applications"

OUT_DMG="${OUTPUT_DIR}/RailControl-${VERSION}-macos-${ARCH}.dmg"
rm -f "${OUT_DMG}"
hdiutil create \
	-volname "RailControl" \
	-srcfolder "${DMG_STAGE}" \
	-ov -format UDZO \
	"${OUT_DMG}"

echo ""
echo "==> Fertig! macOS DMG erstellt unter:"
echo "    ${OUT_DMG}"
