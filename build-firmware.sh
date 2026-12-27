#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) 2026 44JACKK
# Builds files only. Never opens a serial port.
set -euo pipefail
cd "$(dirname "$0")"
base=93e59c888f745a93899343cf7fc4784e124113f3
src=build/mayhem
mkdir -p build
if [[ ! -d $src/.git ]]; then
  git clone -b v3.0.0 --depth 1 https://github.com/portapack-mayhem/mayhem-firmware.git "$src"
fi
test "$(git -C "$src" rev-parse HEAD)" = "$base"
git -C "$src" submodule update --init --recursive
if git -C "$src" apply --check "$PWD/MR-GLASS.patch" 2>/dev/null; then
  git -C "$src" apply "$PWD/MR-GLASS.patch"
else
  git -C "$src" apply --reverse --check "$PWD/MR-GLASS.patch"
fi
export VERSION_STRING=MRGLS.V1.BETA
test "$(arm-none-eabi-gcc -dumpfullversion)" = 9.2.1 || { echo 'Set PATH to Arm GCC 9.2.1 (2019-q4-major)'; exit 1; }
cmake -S "$src" -B build/pro -DBOARD=PRALINE -DCMAKE_POLICY_VERSION_MINIMUM=3.5
cmake --build build/pro --parallel "${JOBS:-4}" --target ppfw
make -B test
sh verify.sh
node export-presets.cjs
for file in build/skins/MRGLASS/*.MGS; do build/test-extended "$file"; done
python3 package.py build/pro/firmware/portapack-mayhem_OCI.ppfw.tar
