#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")"
if [ ! -f build/extended.zip ] || [ ! -x build/test-extended ]; then
    echo "Run make test in the project root first." >&2
    exit 1
fi

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
src="$PWD"
header=firmware/application/ui/mr_glass.hpp
if [ -n "${1:-}" ]; then
    header="$1/$header"
else
    # Standalone host test in a checkout without the expanded firmware.
    GIT_CEILING_DIRECTORIES="$(dirname "$tmp")" git -C "$tmp" apply \
        --include="$header" "$src/MR-GLASS.patch"
    header="$tmp/$header"
fi
# The harness supplies the Mayhem types. Keep all standard library includes.
sed '/^#include "/d' "$header" > "$tmp/testable.hpp"

python3 - "$tmp" <<'PYTHON'
from pathlib import Path
from sys import argv
from zipfile import ZipFile

with ZipFile("build/extended.zip") as kit:
    for name in ("01.MGS", "01.MGU"):
        (Path(argv[1]) / name).write_bytes(kit.read("MRGLASS/" + name))
PYTHON

build/test-extended "$tmp/01.MGS"
"${CXX:-g++}" -std=c++17 -Wall -Wextra -O1 -no-pie \
    -fsanitize=address,undefined -fno-sanitize-recover=all \
    -I"$tmp" "$src/test_renderer.cpp" -o "$tmp/renderer-test"
ASAN_OPTIONS=detect_leaks=0 "$tmp/renderer-test" "$tmp/01.MGS" "$tmp/01.MGU"
