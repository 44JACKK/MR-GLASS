#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) 2026 44JACKK
# Build files only. No device access.
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-both}" in
  pro|h2) targets=("$1") ;;
  both) targets=(pro h2) ;;
  *) echo 'Usage: bash build-firmware.sh [pro|h2|both]' >&2; exit 2 ;;
esac
test "$(arm-none-eabi-gcc -dumpfullversion)" = 9.2.1 || { echo 'Set PATH to Arm GCC 9.2.1 (2019-q4-major)'; exit 1; }
mkdir -p build
# Use the editable tree in the source distribution. A GitHub checkout
# carries the same tree in a tarball so Unix permissions survive ZIP downloads.
root="$PWD"
if [[ ! -f mayhem/CMakeLists.txt ]]; then
  sha256sum -c SOURCE.sha256
  tmp=$(mktemp -d "$PWD/build/source.XXXXXXXX")
  trap 'rm -rf -- "$tmp"' EXIT
  tar -xzf MR-GLASS-Beta-V2-source.tar.gz -C "$tmp" MR-GLASS-Beta-V2/{mayhem,h2}
  root="$tmp/MR-GLASS-Beta-V2"
  # The GitHub checkout exposes the eleven edited files together for review.
  # Overlay those files on the pinned release tree so local edits get compiled.
  if [[ -d firmware ]]; then
    app="$root/mayhem/firmware/application"
    cp firmware/{mr_glass.hpp,ui_btngrid.cpp,ui_btngrid.hpp} "$app/ui/"
    cp firmware/{ui_navigation.cpp,ui_navigation.hpp,shell.cpp} "$app/"
    cp firmware/{ui_settings.cpp,ui_debug.cpp} "$app/apps/"
    cp firmware/ui_widget.{cpp,hpp} "$root/mayhem/firmware/common/"
    cp firmware/i2cdev_max17055.hpp "$root/h2/firmware/common/"
  fi
fi
make -B test
sh verify.sh "$root/mayhem"
for target in "${targets[@]}"; do
  flags=()
  presets=()
  if [[ $target == pro ]]; then
    export VERSION_STRING=MRGLS.V1.BETA SOURCE_DATE_EPOCH=1798395459
    flags=(-DBOARD=PRALINE)
    skins=build/skins
  else
    export VERSION_STRING=MRGLS.H2.B1 SOURCE_DATE_EPOCH=1798460049
    presets=(--shared)
    skins=build/shared
  fi
  # The firmware embeds the build timestamp. Keep the release value for each board.
  node export-presets.cjs "${presets[@]}"
  for file in "$skins"/MRGLASS/*.MGS; do build/test-extended "$file"; done
  # libopencm3 generates files in its own source directory. Use independent
  # disposable copies so changing boards never alters the editable sources.
  work=$(mktemp -d "build/$target.XXXXXXXX")
  src="$work/src"
  cp -a "$root/mayhem" "$src"
  if [[ $target == h2 ]]; then
    cp "$root/h2/firmware/common/i2cdev_max17055.hpp" "$src/firmware/common/"
  fi
  cmake -S "$src" -B "$work/out" "${flags[@]}" -DCMAKE_POLICY_VERSION_MINIMUM=3.5
  cmake --build "$work/out" --parallel "${JOBS:-4}" --target ppfw
  python3 package.py "$work/out/firmware/portapack-mayhem_OCI.ppfw.tar" "$target"
  if [[ $target == h2 ]]; then python3 test-h2.py "$src" "$root/mayhem"; fi
done
