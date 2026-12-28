# Building MR GLASS V1 Beta

[Mayhem v3.0.0](https://github.com/portapack-mayhem/mayhem-firmware/tree/93e59c888f745a93899343cf7fc4784e124113f3) is the pinned base. The fork is distributed as an auditable [source patch](MR-GLASS.patch) plus a script that reconstructs the source tree under `build/mayhem`. The target is PRALINE, HackRF Pro R1 with 4 MB flash. Do not use this image on a different board.

On Linux install Git, CMake, Make, native GCC and G++ with sanitizers, Python 3 with PyYAML, lz4, dfu-util and Node 22.15+ or 24. Put Arm GNU 9.2.1 (2019-q4-major) on PATH. Set CROSS to the absolute Arm GCC 14.2 prefix including the trailing dash for the separate SD app.

```sh
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.80
export CROSS=/path/to/gcc14/bin/arm-none-eabi-
bash build-firmware.sh
sha256sum -c SHA256SUMS
```

The script checks out the pinned source and submodules, applies the menu changes, builds the firmware and SD utility, tests the editor, switcher and menu drawing, then packages the Pro update. It never flashes hardware. Use a fresh build directory after changing the base or patch. Font availability affects generated graphics.

The package includes the firmware, matching Mayhem apps, MR.GLASS, two paired menu skins, the active menu and splash. The optional SD ZIP replaces all six slots. Keep each numbered MGS and MGU together. The switcher uses Mayhem's native app API and has device privileges. Install only trusted binaries. The web editor accepts images and declarative projects. Its USB file operations are limited to MR GLASS paths and the boot image.

The editor models a reference app list. Extra SD apps keep their own icons and labels. Sound and most motion effects are previews. Rain runs on compatible two-column side layouts. Use a healthy microSD card. Missing or damaged menu files can cause a fallback to plain controls.

## Credits

MR GLASS modifications, editor and companion © 2026 44JACKK, GPL-3.0-or-later. Preserve [Mayhem](https://github.com/portapack-mayhem/mayhem-firmware) and HackRF notices, including those of Jared Boone, ShareBrained Technology, Furrtek, Kyle Reed and all contributors. Mayhem menu icons, font masks and reference inventory in menu-icons.js derive from [Mayhem sources](https://github.com/portapack-mayhem/mayhem-firmware/tree/d2be3bcfe40c3e0e25561182baa59e2dab1e0221/firmware). Original code retains its own licence. See [GPLv3](LICENSE) and [GPLv2](LICENSE.GPL-2.0-or-later). Imported artwork belongs to its respective owners.
