#!/usr/bin/env bash
set -euo pipefail

# Baut hoch-kompatible AppImages in einem Debian-11-Bullseye-Container (glibc 2.31, GCC 10):
#   - Lauffaehig ab Ubuntu 20.04 LTS, Debian 11/12/13, Linux Mint 20+, Fedora, Arch
#   - Raspberry Pi 3 / 4 / 5 (64-Bit: aarch64) und Raspberry Pi 2 / 3 / 4 (32-Bit: armhf)
#
# Verwendung:
#   ./scripts/build-appimage-portable.sh x86_64    # Linux PC / Laptop (64-Bit)
#   ./scripts/build-appimage-portable.sh aarch64   # Raspberry Pi 3 / 4 / 5 (64-Bit Pi OS)
#   ./scripts/build-appimage-portable.sh armhf     # Raspberry Pi 3 / 2 / 4 (32-Bit Pi OS)
#   ./scripts/build-appimage-portable.sh all       # Alle 3 Architekturen nacheinander bauen

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

TARGET="${1:-x86_64}"

ENGINE=""
if command -v docker >/dev/null 2>&1; then
	ENGINE="docker"
elif command -v podman >/dev/null 2>&1; then
	ENGINE="podman"
else
	echo "Fehler: Weder 'docker' noch 'podman' gefunden." >&2
	echo "Installiere Docker oder Podman (fuer aarch64/armhf zusaetzlich qemu-user-static/binfmt)." >&2
	exit 1
fi

IMAGE="debian:bullseye"

build_one() {
	local arch="$1"
	local platform=""
	case "${arch}" in
		x86_64|amd64)
			arch="x86_64"
			platform="linux/amd64"
			;;
		aarch64|arm64)
			arch="aarch64"
			platform="linux/arm64"
			;;
		armhf|armv7l|armv7|arm)
			arch="armhf"
			platform="linux/arm/v7"
			;;
		*)
			echo "Unbekannte Architektur: ${arch} (erwartet: x86_64, aarch64, armhf oder all)" >&2
			exit 1
			;;
	esac

	echo ""
	echo "=========================================================="
	echo " Portabler AppImage-Build (${arch} / ${platform} / ${IMAGE})"
	echo "=========================================================="

	mkdir -p "${ROOT_DIR}/dist" "${ROOT_DIR}/build"

	"${ENGINE}" run --rm \
		--platform "${platform}" \
		-v "${ROOT_DIR}:/src" \
		-w /src \
		-e ARCH="${arch}" \
		-e CONTAINER_ENGINE="${ENGINE}" \
		-e HOST_UID="$(id -u)" \
		-e HOST_GID="$(id -g)" \
		"${IMAGE}" \
		bash -euo pipefail -c '
			export DEBIAN_FRONTEND=noninteractive
			cat > /etc/apt/sources.list <<-"APT"
deb http://archive.debian.org/debian bullseye main
deb http://archive.debian.org/debian-security bullseye-security main
APT
			apt-get -o Acquire::Check-Valid-Until=false update -qq
			apt-get -o Acquire::Check-Valid-Until=false install -y -qq --no-install-recommends \
				binutils \
				build-essential \
				ca-certificates \
				cmake \
				curl \
				file \
				git \
				libsqlite3-dev \
				zlib1g-dev
			git config --global --add safe.directory /src
			./scripts/build-appimage.sh --appdir-only
			if [ "${CONTAINER_ENGINE}" = "docker" ]; then
				chown -R "${HOST_UID}:${HOST_GID}" "/src/build/appimage-${ARCH}"
			fi
		'

	# AppImage-Verpackung nativ auf dem Host (vermeidet QEMU Exec-Format-Error bei appimagetool-AppImages)
	local host_arch
	host_arch="$(uname -m)"
	local tools_dir="/tmp/railcontrol-appimage-tools"
	mkdir -p "${tools_dir}" "${ROOT_DIR}/dist"
	local tool="${tools_dir}/appimagetool-${host_arch}.AppImage"
	if [ ! -x "${tool}" ]; then
		curl -fsSL -o "${tool}" "https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-${host_arch}.AppImage"
		chmod +x "${tool}"
	fi
	local appdir="${ROOT_DIR}/build/appimage-${arch}/AppDir"
	local out_file="${ROOT_DIR}/dist/RailControl-${arch}.AppImage"
	local tmp_file="${out_file}.tmp.$$"
	echo "==> Verpacke AppImage nativ auf Host (${host_arch} -> ${arch}): ${out_file}"
	ARCH="${arch}" APPIMAGE_EXTRACT_AND_RUN=1 "${tool}" "${appdir}" "${tmp_file}"
	chmod +x "${tmp_file}"
	mv -f "${tmp_file}" "${out_file}"
}

if [ "${TARGET}" = "all" ]; then
	build_one x86_64
	build_one aarch64
	build_one armhf
else
	build_one "${TARGET}"
fi

echo ""
echo "==> Fertig! Alle gebauten AppImages liegen in ${ROOT_DIR}/dist/"
ls -lh "${ROOT_DIR}/dist/"
