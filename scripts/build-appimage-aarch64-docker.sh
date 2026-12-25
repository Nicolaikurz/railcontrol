#!/usr/bin/env bash
set -euo pipefail

# Baut das aarch64-AppImage fuer Raspberry Pi OS Lite (64-Bit) auf einem x86_64-PC
# mithilfe eines Debian-Bookworm-Containers (linux/arm64 via Docker oder Podman + QEMU/binfmt).
#
# Verwendung:
#   ./scripts/build-appimage-aarch64-docker.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

ENGINE=""
if command -v docker >/dev/null 2>&1; then
	ENGINE="docker"
elif command -v podman >/dev/null 2>&1; then
	ENGINE="podman"
else
	echo "Fehler: Weder 'docker' noch 'podman' gefunden." >&2
	echo "Installiere Docker oder Podman (mit qemu-user-static/binfmt fuer arm64) oder fuehre" >&2
	echo "'./scripts/build-appimage.sh' direkt auf dem Raspberry Pi aus." >&2
	exit 1
fi

IMAGE="debian:bookworm"
echo "==> Starte aarch64-AppImage-Build im Container (${ENGINE}, ${IMAGE})..."

"${ENGINE}" run --rm \
	--platform linux/arm64 \
	-v "${ROOT_DIR}:/src" \
	-w /src \
	-e ARCH=aarch64 \
	"${IMAGE}" \
	bash -euo pipefail -c '
		export DEBIAN_FRONTEND=noninteractive
		apt-get update -qq
		apt-get install -y -qq --no-install-recommends \
			build-essential \
			ca-certificates \
			cmake \
			curl \
			file \
			git \
			libsqlite3-dev \
			zlib1g-dev
		./scripts/build-appimage.sh
	'

echo "==> aarch64-Build abgeschlossen. Ergebnis liegt in ${ROOT_DIR}/dist/"
