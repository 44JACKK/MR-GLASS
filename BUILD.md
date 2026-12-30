# Build MR GLASS Beta V2

[Download the complete source](https://github.com/44JACKK/MR-GLASS/raw/refs/heads/main/MR-GLASS-Beta-V2-source.tar.gz) for both firmware packages, the bundled applications, Studio and the microSD switcher. Extract it and open `MR-GLASS-Beta-V2/`. The firmware changes are already applied. No Git checkout, submodule download or connected device is needed.

## Where to make changes

| Component | In the source download |
|---|---|
| Menu rendering, file layout and rain | `mayhem/firmware/application/ui/mr_glass.hpp` |
| Tiles, navigation and splash | `mayhem/firmware/application/ui/ui_btngrid.cpp` and `mayhem/firmware/application/ui_navigation.cpp` |
| H2 register layout | `h2/firmware/common/i2cdev_max17055.hpp` |
| Studio, previews and skin export | [studio.js](studio.js), [render.js](render.js), [scene.js](scene.js), [pack.js](pack.js) |
| SD switcher | [selector.c](selector.c), [selector.ld](selector.ld), [Makefile](Makefile) |
| Build and packaging | [build-firmware.sh](build-firmware.sh), [package.py](package.py), [export-presets.cjs](export-presets.cjs) |

In a GitHub checkout the [firmware folder](https://github.com/44JACKK/MR-GLASS/tree/main/firmware) groups the eleven changed files for direct editing. The script verifies the bundled archive, expands it locally and copies those edits to the matching paths before compiling. In the standalone source download, edit the paths in the table directly. The H2 header replaces only the stock register header in the H2 build.

## Linux build

Use Bash, GNU Make, CMake, native GCC and G++ with sanitizers, Python 3 with PyYAML, lz4, dfu-util, tar, gzip, coreutils and Node 22.15+ or 24 with npm. Put Arm GNU 9.2.1 (2019-q4-major) on PATH for the firmware. Set `CROSS` to the absolute Arm GCC 14.2 tool prefix for the SD app, including the trailing dash. Run from a fresh source directory.

```sh
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.80
export CROSS=/path/to/gcc14/bin/arm-none-eabi-
bash build-firmware.sh both
sha256sum -c SHA256SUMS
```

| Target | Radio and display | Version | Output in the project root |
|---|---|---|---|
| `pro` | HackRF Pro R1 + H4M, 4 MiB | `MRGLS.V1.BETA` | `MRGLS.V1.BETA-H4M-Pro.ppfw.tar` |
| `h2` | HackRF One R9 + H2, 1 MiB | `MRGLS.H2.B1` | `MRGLS-H2-One-V1-Beta.ppfw.tar` |

Use `pro` or `h2` in place of `both` to build a single target. Pro also generates the gallery. H2 generates the six-slot SD ZIP. The script writes new packages over matching files in the working directory. It never flashes a device. See the [installation and recovery guide](README.md#install-mr-glass-firmware).

## Verification

The build runs the Studio, switcher and menu tests, then checks firmware size, board, version, app compatibility and package contents. The [H2 test](test-h2.py) checks all 13 fields in 144 register entries against Mayhem v3.0.0. For local testing use `make -B test` followed by `sh verify.sh mayhem` in the extracted source.

[SHA256SUMS](SHA256SUMS) contains the original release hashes. Packaging writes local values to `build/SHA256SUMS.local` and preserves the reference file. The script sets each board’s original build timestamp because the firmware embeds it. Different toolchains, fonts or compression libraries can change the output. Compare against the release hashes before distributing a rebuild as identical.

## Source and licence

44JACKK modified Mayhem for MR GLASS Beta V2 on 28 December 2026. The changes cover menu drawing, skin loading, splash and navigation, version reporting and the H2 register layout. The source distribution and verification scripts were updated on 30 December 2026. The [menu patch](MR-GLASS.patch) and [H2 patch](H2-One.patch) preserve the original changes for review. The expanded sources also carry dated modification notices. On 30 December 2026 the source package received comment cleanups and portable CPLD paths. The generated CPLD data remains identical.

The download includes the firmware build inputs from [Mayhem v3.0.0](https://github.com/portapack-mayhem/mayhem-firmware/tree/93e59c888f745a93899343cf7fc4784e124113f3), [HackRF](https://github.com/portapack-mayhem/hackrf/tree/3088846ec851347982610c6255da45f237a17b83) and [libopencm3](https://github.com/mossmann/libopencm3/tree/cfc2f3451486f6f05cc5e05ff6b5308269980fe3). It includes the HDL and upstream programmable logic files used in the build. Compilers and unrelated SD databases are separate. Third-party components retain their own notices and licence terms, including the Intel and Altera notices under `mayhem/hardware/` and the notices in `mayhem/firmware/chibios/`, `mayhem/firmware/chibios-portapack/` and `mayhem/hackrf/`.

MR GLASS is free software distributed under the GNU GPL version 3 or later, without warranty. When redistributing builds, provide their corresponding source and preserve the licence and attribution notices.

## Credits

MR GLASS modifications, editor and companion © 2026 44JACKK, GPL-3.0-or-later. Preserve [Mayhem](https://github.com/portapack-mayhem/mayhem-firmware) and HackRF notices, including those of Jared Boone, ShareBrained Technology, Furrtek, Kyle Reed and all contributors. Mayhem menu icons, font masks and reference inventory in menu-icons.js derive from [Mayhem sources](https://github.com/portapack-mayhem/mayhem-firmware/tree/d2be3bcfe40c3e0e25561182baa59e2dab1e0221/firmware). Original code retains its own licence. See [GPLv3](LICENSE) and [GPLv2](LICENSE.GPL-2.0-or-later). The H2 reference in menu-icons.js uses the menu order and icon data from the [v3.0.0 source](https://github.com/portapack-mayhem/mayhem-firmware/tree/93e59c888f745a93899343cf7fc4784e124113f3/firmware) and the tested card. Imported artwork belongs to its respective owners.
