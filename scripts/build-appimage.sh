#!/usr/bin/env bash
set -euo pipefail

# Baut RailControl und verpackt es als portables AppImage (x86_64, aarch64 oder armhf).
# Verwendung:
#   ./scripts/build-appimage.sh [--skip-build] [--no-bundle-libs] [--output-dir=dist]
#
# Umgebungsvariablen:
#   ARCH               Zielarchitektur (Standard: uname -m; x86_64, aarch64 oder armhf fuer Pi 3 32-Bit)
#   APPIMAGETOOL       Pfad zu appimagetool (wird sonst automatisch nach build/tools/ geladen)
#   JOBS               Anzahl paralleler Build-Jobs (Standard: nproc)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

ARCH="${ARCH:-$(uname -m)}"
case "${ARCH}" in
	x86_64|amd64) ARCH="x86_64" ;;
	aarch64|arm64) ARCH="aarch64" ;;
	armhf|armv7l|armv7|arm) ARCH="armhf" ;;
	*)
		echo "Fehler: Nicht unterstuetzte Architektur '${ARCH}' (erwartet: x86_64, aarch64 oder armhf)." >&2
		exit 1
		;;
esac

SKIP_BUILD=0
BUNDLE_LIBS=1
APPDIR_ONLY=0
OUTPUT_DIR="${ROOT_DIR}/dist"
JOBS="${JOBS:-$(nproc 2>/dev/null || echo 2)}"

for arg in "$@"; do
	case "$arg" in
		--skip-build)
			SKIP_BUILD=1
			;;
		--no-bundle-libs)
			BUNDLE_LIBS=0
			;;
		--appdir-only)
			APPDIR_ONLY=1
			;;
		--output-dir=*)
			OUTPUT_DIR="${arg#--output-dir=}"
			;;
		-h|--help)
			sed -n '4,12p' "$0"
			exit 0
			;;
		*)
			echo "Unbekannte Option: $arg" >&2
			exit 1
			;;
	esac
done

# Version ermitteln (export-subst Platzhalter wie $Format:...$ ignorieren)
VERSION=""
if [ -d "${ROOT_DIR}/.git" ] && command -v git >/dev/null 2>&1; then
	VERSION="$(git -C "${ROOT_DIR}" describe --tags --abbrev=0 2>/dev/null | sed 's/^v//' || true)"
fi
if [ -z "${VERSION}" ] && [ -f "${ROOT_DIR}/VERSION_RAILCONTROL" ]; then
	CANDIDATE="$(tr -d '[:space:]' < "${ROOT_DIR}/VERSION_RAILCONTROL" | sed 's/^v//')"
	case "${CANDIDATE}" in
		*'$Format:'*|'') ;;
		*) VERSION="${CANDIDATE}" ;;
	esac
fi
if [ -z "${VERSION}" ] && [ -d "${ROOT_DIR}/.git" ] && command -v git >/dev/null 2>&1; then
	VERSION="git-$(git -C "${ROOT_DIR}" rev-parse --short HEAD 2>/dev/null || echo dev)"
fi
VERSION="${VERSION:-dev}"

BUILD_DIR="${ROOT_DIR}/build/appimage-${ARCH}"
APPDIR="${BUILD_DIR}/AppDir"
TOOLS_DIR="${ROOT_DIR}/build/tools"
mkdir -p "${BUILD_DIR}" "${OUTPUT_DIR}" "${TOOLS_DIR}"

echo "==> RailControl AppImage Build (${VERSION} / ${ARCH})"

# 1. RailControl kompilieren (INSTALL_IN_PLACE=ON fuer ./html, -DNOUPDATECHECK fuer Offline-WLAN,
#    -Os -flto fuer schlankes Binary, -static-libstdc++/-static-libgcc fuer Distro-Portabilitaet)
if [ "${SKIP_BUILD}" -eq 0 ]; then
	echo "==> Kompiliere RailControl (CMake Release -Os -flto -DNOUPDATECHECK, ${JOBS} Jobs)..."
	cmake -S "${ROOT_DIR}" -B "${BUILD_DIR}/cmake" \
		-DCMAKE_BUILD_TYPE=Release \
		-DCMAKE_CXX_FLAGS_RELEASE="-Os -DNDEBUG -DNOUPDATECHECK -flto -Wno-psabi" \
		-DCMAKE_EXE_LINKER_FLAGS="-static-libstdc++ -static-libgcc" \
		-DINSTALL_IN_PLACE=ON
	cmake --build "${BUILD_DIR}/cmake" --target railcontrol -j "${JOBS}"
fi

BINARY="${BUILD_DIR}/cmake/railcontrol"
if [ ! -x "${BINARY}" ]; then
	echo "Fehler: Binary '${BINARY}' nicht gefunden." >&2
	exit 1
fi

# 2. AppDir sauber aufbauen
echo "==> Erstelle AppDir unter ${APPDIR}..."
rm -rf "${APPDIR}"
mkdir -p \
	"${APPDIR}/usr/bin" \
	"${APPDIR}/usr/lib" \
	"${APPDIR}/usr/share/railcontrol" \
	"${APPDIR}/usr/share/applications" \
	"${APPDIR}/usr/share/icons/hicolor/scalable/apps"

cp "${BINARY}" "${APPDIR}/usr/bin/railcontrol"
strip "${APPDIR}/usr/bin/railcontrol" 2>/dev/null || true

# Web-Assets, Standard-Konfiguration und USB-Rechte-Setup einpacken
cp -r "${ROOT_DIR}/html" "${APPDIR}/usr/share/railcontrol/html"
cp "${ROOT_DIR}/railcontrol.conf.dist" "${APPDIR}/usr/share/railcontrol/railcontrol.conf.dist"
cp "${SCRIPT_DIR}/setup-serial-permissions.sh" "${APPDIR}/usr/share/railcontrol/setup-serial-permissions.sh"
chmod +x "${APPDIR}/usr/share/railcontrol/setup-serial-permissions.sh"
cp "${SCRIPT_DIR}/udev/99-railcontrol-ccschnitte.rules" "${APPDIR}/usr/share/railcontrol/99-railcontrol-ccschnitte.rules"
cp "${SCRIPT_DIR}/appimage/railcontrol-gui.py" "${APPDIR}/usr/share/railcontrol/railcontrol-gui.py"
chmod +x "${APPDIR}/usr/share/railcontrol/railcontrol-gui.py"

# AppRun, Desktop-Datei und Icon
cp "${SCRIPT_DIR}/appimage/AppRun" "${APPDIR}/AppRun"
chmod +x "${APPDIR}/AppRun"

cp "${SCRIPT_DIR}/appimage/railcontrol.desktop" "${APPDIR}/railcontrol.desktop"
cp "${SCRIPT_DIR}/appimage/railcontrol.desktop" "${APPDIR}/usr/share/applications/railcontrol.desktop"

cp "${SCRIPT_DIR}/appimage/railcontrol.svg" "${APPDIR}/usr/share/icons/hicolor/scalable/apps/railcontrol.svg"
if [ -f "${SCRIPT_DIR}/appimage/railcontrol.png" ]; then
	cp "${SCRIPT_DIR}/appimage/railcontrol.png" "${APPDIR}/railcontrol.png"
	mkdir -p "${APPDIR}/usr/share/icons/hicolor/256x256/apps"
	cp "${SCRIPT_DIR}/appimage/railcontrol.png" "${APPDIR}/usr/share/icons/hicolor/256x256/apps/railcontrol.png"
elif command -v rsvg-convert >/dev/null 2>&1; then
	rsvg-convert -w 256 -h 256 "${SCRIPT_DIR}/appimage/railcontrol.svg" -o "${APPDIR}/railcontrol.png"
else
	cp "${SCRIPT_DIR}/appimage/railcontrol.svg" "${APPDIR}/railcontrol.svg"
fi

# 3. Nicht-Basis-Shared-Libraries (insb. libsqlite3, libz) fuer Portabilitaet buendeln
# Basis-Systembibliotheken (glibc, libstdc++, libgcc_s, libpthread, libdl, libm, librt) bleiben extern
if [ "${BUNDLE_LIBS}" -eq 1 ] && command -v ldd >/dev/null 2>&1; then
	echo "==> Buendle benoetigte Shared Libraries (libsqlite3, libz)..."
	while IFS= read -r libpath; do
		[ -f "${libpath}" ] || continue
		libname="$(basename "${libpath}")"
		case "${libname}" in
			libsqlite3.so*|libz.so*)
				cp -L "${libpath}" "${APPDIR}/usr/lib/${libname}"
				echo "    + ${libname}"
				;;
		esac
	done < <(ldd "${APPDIR}/usr/bin/railcontrol" | awk '/=> \// {print $3}')
fi

if [ "${APPDIR_ONLY}" -eq 1 ]; then
	echo "==> AppDir erstellt (--appdir-only): ${APPDIR}"
	exit 0
fi

# 4. appimagetool suchen oder herunterladen
APPIMAGETOOL="${APPIMAGETOOL:-}"
if [ -z "${APPIMAGETOOL}" ]; then
	if command -v appimagetool >/dev/null 2>&1; then
		APPIMAGETOOL="$(command -v appimagetool)"
	else
		APPIMAGETOOL="${TOOLS_DIR}/appimagetool-${ARCH}.AppImage"
		if [ ! -x "${APPIMAGETOOL}" ]; then
			TOOL_URL="https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-${ARCH}.AppImage"
			echo "==> Lade appimagetool herunter: ${TOOL_URL}"
			if command -v curl >/dev/null 2>&1; then
				curl -fsSL -o "${APPIMAGETOOL}" "${TOOL_URL}"
			elif command -v wget >/dev/null 2>&1; then
				wget -qO "${APPIMAGETOOL}" "${TOOL_URL}"
			else
				echo "Fehler: Weder curl noch wget gefunden, um appimagetool herunterzuladen." >&2
				exit 1
			fi
			chmod +x "${APPIMAGETOOL}"
		fi
	fi
fi

# 5. AppImage erzeugen (fester Dateiname ohne Git-Hash fuer einfaches Ueberschreiben)
OUT_FILE="${OUTPUT_DIR}/RailControl-${ARCH}.AppImage"
TMP_OUT_FILE="${OUT_FILE}.tmp.$$"
echo "==> Erzeuge AppImage: ${OUT_FILE}"

# In temporaere Datei schreiben und atomar verschieben, damit ein noch laufendes
# AppImage mit gleichem Namen kein 'Text file busy' (ETXTBSY) ausloest.
# APPIMAGE_EXTRACT_AND_RUN=1 erlaubt den Bau auch in Containern ohne FUSE.
ARCH="${ARCH}" APPIMAGE_EXTRACT_AND_RUN=1 "${APPIMAGETOOL}" "${APPDIR}" "${TMP_OUT_FILE}"
chmod +x "${TMP_OUT_FILE}"
mv -f "${TMP_OUT_FILE}" "${OUT_FILE}"

# 6. Kompatibilitaets-Check: maximale GLIBC-Anforderung anzeigen
if command -v readelf >/dev/null 2>&1; then
	MAX_GLIBC="$(readelf -V "${APPDIR}/usr/bin/railcontrol" 2>/dev/null | grep -oE 'GLIBC_[0-9.]+' | sort -Vu | tail -n 1 || true)"
	if [ -n "${MAX_GLIBC}" ]; then
		echo "==> Benoetigte GLIBC-Version: ${MAX_GLIBC}"
		if [ "$(printf '%s\nGLIBC_2.35\n' "${MAX_GLIBC}" | sort -V | tail -n 1)" != "GLIBC_2.35" ]; then
			echo "    WARNUNG: ${MAX_GLIBC} ist neuer als Ubuntu 22.04 / Debian 12!"
			echo "    Fuer maximale Kompatibilitaet auf aelteren Distros bitte bauen mit:"
			echo "      ./scripts/build-appimage-portable.sh ${ARCH}"
		fi
	fi
fi

echo ""
echo "==> Fertig! AppImage erstellt unter:"
echo "    ${OUT_FILE}"
