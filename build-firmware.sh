#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) 2026 44JACKK
# Builds files only. Never opens a serial port.
set -euo pipefail
cd "$(dirname "$0")"
base=93e59c888f745a93899343cf7fc4784e124113f3
case "${1:-both}" in
  pro|h2) targets=("$1") ;;
  both) targets=(pro h2) ;;
  *) echo 'Usage: bash build-firmware.sh [pro|h2|both]' >&2; exit 2 ;;
esac
test "$(arm-none-eabi-gcc -dumpfullversion)" = 9.2.1 || { echo 'Set PATH to Arm GCC 9.2.1 (2019-q4-major)'; exit 1; }
mkdir -p build
make -B test
sh verify.sh
for target in "${targets[@]}"; do
  patches=(MR-GLASS.patch)
  if [[ $target == pro ]]; then
    src=build/mayhem
    export VERSION_STRING=MRGLS.V1.BETA
    flags=(-DBOARD=PRALINE)
    skins=build/skins
    node export-presets.cjs
  else
    src=build/mayhem-h2
    export VERSION_STRING=MRGLS.H2.B1
    flags=()
    patches+=(H2-One.patch)
    skins=build/shared
    node export-presets.cjs --shared
  fi
  for file in "$skins"/MRGLASS/*.MGS; do build/test-extended "$file"; done
  if [[ ! -d $src/.git ]]; then
    git clone -b v3.0.0 --depth 1 https://github.com/portapack-mayhem/mayhem-firmware.git "$src"
  fi
  test "$(git -C "$src" rev-parse HEAD)" = "$base"
  git -C "$src" submodule update --init --recursive
  for patch in "${patches[@]}"; do
    if git -C "$src" apply --check "$PWD/$patch" 2>/dev/null; then
      git -C "$src" apply "$PWD/$patch"
    else
      git -C "$src" apply --reverse --check "$PWD/$patch"
    fi
  done
  cmake -S "$src" -B "build/$target" "${flags[@]}" -DCMAKE_POLICY_VERSION_MINIMUM=3.5
  cmake --build "build/$target" --parallel "${JOBS:-4}" --target ppfw
  python3 package.py "build/$target/firmware/portapack-mayhem_OCI.ppfw.tar" "$target"
  if [[ $target == h2 ]]; then python3 test-h2.py "$src"; fi
done
