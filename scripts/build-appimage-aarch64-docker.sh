#!/usr/bin/env bash
set -euo pipefail

# Kompatibilitaets-Wrapper: baut das aarch64-AppImage (Raspberry Pi 3/4/5 64-Bit)
# ueber das portable Debian-11-Container-Skript (glibc 2.31).

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec "${SCRIPT_DIR}/build-appimage-portable.sh" aarch64
