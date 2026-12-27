# MR GLASS

Build a personal edition of your PortaPack H4M in a local browser. Keep six designs on the microSD card and switch between them in **Utilities → MR GLASS** without a computer.

**Private development build · Public release on hold.** The editor and the standalone app never flash firmware. Stock Mayhem accepts the boot image. Persistent menu styling requires support in Mayhem itself.

[Run the editor](#run-the-editor) · [Install the SD app](#install-the-sd-app) · [Compatibility](#compatibility) · [Recovery](#recovery) · [Build and test](#build-and-test)

![MR GLASS editor previews of the six starter designs](Gallery.png)

*Editor previews. The clock, status bar, installed apps and menu coverage depend on the device.*

## Run the editor

Download the repository as a ZIP, extract it and open a terminal in the extracted folder. Use Python 3.10 or newer.

```sh
python3 serve.py
```

On Windows you can use `py -3 serve.py`. Open [127.0.0.1:8462](http://127.0.0.1:8462/) and keep the terminal running. The server listens only on this computer. Press Ctrl+C to stop it. Designing and exporting require no account, internet access or build tools.

1. Start with the **Starter** shelf or browse 23 presets. **Edition** controls the icon set, colours, typography, Home title and tagline. **Layout** controls the grid, spacing and label size.
2. Choose **All screens** for one design or pick a menu, select **… only** and give it its own style. The nested Debug menus share Utilities styling. **Unify all** clears individual overrides.
3. Click a tile to rename it or replace its icon. Drag editable tiles to reorder them. Double-click a menu to enter it. The arrow keys change selection and Escape returns Home. Installed SD apps keep their own labels, icons and actions.
4. Use **Artwork** to import your own background or logo. Check the result at **1×**. **Boot** controls the separate startup artwork and colour sequence.
5. Use **Save copy** for a browser favourite. Under **Export**, save an editable `.mrglass` project to retain your artwork and settings. A device pack contains rendered pixels.

## Install the SD app

Back up the card, keep the H4M powered and close other serial clients. Leave at least 2 MiB of free space after copying the files. Only install native code you trust.

**First installation on an empty card library.** Extract [MR-GLASS-SD.zip](MR-GLASS-SD.zip) on your computer and merge its `APPS` and `MRGLASS` folders into the card root. Preserve the other Mayhem apps. The starter kit uses **all six** slots. If you already have packs, copy only the files you want into free slots.

| Slot | 01 | 02 | 03 | 04 | 05 | 06 |
| --- | --- | --- | --- | --- | --- | --- |
| Design | Moonlight | Richie Rich Comic | PS1 | GameCube | Game Boy Color | Cipher |

The kit also has **Windows, Nintendo 64, PS2, Cyberpunk, Ghost and Kitsune** under `EXTRAS`. Pick one, rename its standard pack to a free slot such as `05.MGS` and copy it into `MRGLASS`. Keep the rest on your computer. The starter order is for a fresh card. Existing libraries are not migrated automatically.

**Private artwork.** The Moonlight and Richie Rich Comic designs use supplied artwork. The art is excluded from the code licence. Remove or replace those designs in the starter data and SD kit before any public distribution unless you have permission.

**Your own design.** Choose **Export**, select an unused slot and download the standard SD kit. Keep `skin.mrglass` on your computer. Leave experimental menu layers off. Once the selector is installed, you can copy just the new `.MGS` file.

```text
SD card/
├── APPS/
│   └── mrglass.ppmp
└── MRGLASS/
    ├── 01.MGS
    └── … up to 06.MGS
```

**Direct transfer.** In desktop Chrome or Edge choose **Connect H4M**. Use Web Serial with Mayhem running, or choose the mounted card root in SD over USB mode. Exit MR GLASS on the device first. Select the slot, include the selector for the first installation and wait for read-back verification. Safely eject mounted storage before leaving USB mode. The browser keeps the latest transfer backup only.

## Switch offline

1. Open **Utilities → MR GLASS**. Use **NEXT** if it is on page two.
2. Tap a populated slot or turn the encoder. Choose **Preview** to inspect the Home thumbnail. **Cancel** returns to the library without writing.
3. Choose **Apply** on the left to replace `/MRGLS.BIN` and `/splash.bmp`. Wait for **Skin saved to SD**. The previous pair is backed up when available.
4. Enable **Settings → Splash settings** and restart Mayhem. Stock Mayhem ignores the menu file. To use just a boot image, copy the exported `splash.bmp` to the card root.

## Does it need a flash?

**For the SD app and boot image, no. For system-wide launcher styling on stock Mayhem, yes.** The app can draw while it is open. After it closes, Mayhem controls the launcher. A compatible renderer must already be in that firmware. Once present, changing designs only requires an SD pack. The goal is menu styling. Working screens inside individual apps stay native.

| Build | Provenance and status |
| --- | --- |
| Stock baseline | [Mayhem v3.0.0](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0) at [93e59c8](https://github.com/portapack-mayhem/mayhem-firmware/commit/93e59c888f745a93899343cf7fc4784e124113f3), standalone API v4 |
| Device tested | HackRF Pro R1 with 4 MiB flash and a 240 × 320 H4M. Experimental `MRGLS2P-d2be3bc` is based on [Mayhem d2be3bc](https://github.com/portapack-mayhem/mayhem-firmware/commit/d2be3bcfe40c3e0e25561182baa59e2dab1e0221), six commits after the v3.0.0 tag. |
| Development only | `MRGLS3P-d2be3bc` uses the same upstream base. The local Pro build compiled and passed simulated rendering tests. Device tests and release approval are outstanding. |

This is an independent editor and app repository. It includes no flashable firmware. The H4M name identifies the PortaPack display, so always check the attached radio model separately.

### Added and known issues

- **Added** — Offline Preview, Apply and Cancel, read-back verification in the browser, per-menu styling, 57 custom default icons, editable names and a separate boot image. The unwanted moving line on exported tiles is disabled.
- **Still incomplete on renderer 2** — The index allows 62 entries. Current packs cover 57. Additional SD tiles on Utilities page two, Games and other extra entries can remain unstyled. Menu rain is static. Restart after switching grid sizes.
- **Under test on renderer 3** — Additional SD tiles use the live icon, label and action. Games, Search and nested Debug grids have menu styling. Rain is limited to the clear middle strip on narrow two-column side layouts. Missing or mismatched layers can fall back to plain tiles. Status indicators and in-app controls remain native.
- **Unverified** — Stock-device acceptance, every combination of third-party apps, power-loss recovery and RF performance. No public firmware release is offered.

### Reversing changes

**SD changes are reversible with your backup.** Close the selector and save a copy of the card. Restore the previous `splash.bmp` and `MRGLS.BIN`, or remove the files MR GLASS added if they were originally absent. Restart the device. Removing the menu file disables the custom design and leaves the installed firmware in place.

**Returning to stock requires a separate firmware restore.** Use the [official update and recovery instructions](https://github.com/portapack-mayhem/mayhem-firmware/wiki/Update-firmware), the original release for your exact radio and its matching SD apps. The original test system used `OCI_hpro_mayhem_v3.0.0.ppfw.tar` for HackRF Pro. Never use a Pro image on a HackRF One. A failed flash can prevent normal boot. Keep reliable power, a complete SD backup and the correct recovery files. The return to stock has not been tested on this test unit.

## Compatibility

| Target | What works |
| --- | --- |
| Stock Mayhem 3.0.0 with standalone API v4, 240 × 320 | Selector, six slots, preview and boot image. Mayhem draws its own launcher after the app closes. |
| Experimental MR GLASS renderer 2 | Adds a startup colour sequence, a Home title and still artwork for up to 57 matching entries in the supplied packs. Extra SD apps and Games can retain Mayhem styling. |
| Experimental MR GLASS renderer 3 | Development preview for additional menu pages, Games and nested grids. Requires a separate Mayhem integration. Hardware verification is pending. |
| Inside an individual radio app | The app owns its controls and display. MR GLASS does not start radio operations. |

The renderer number is independent of the Mayhem version. Mayhem's [standalone API](https://github.com/portapack-mayhem/mayhem-firmware/blob/v3.0.0/firmware/common/standalone_app.hpp) gives the app drawing and input callbacks for its own lifetime. It has no persistent menu extension point. No firmware image is included.

**Design limits.** The Home title fits up to 15 printable ASCII characters and may shorten around status indicators. The full title and tagline appear in boot artwork. The Mayhem status strip remains visible. Motion, sound cues and interactive effects are editor previews. Rain in the selector header is separate from animated menus. Extended menu layers are for development only. Keep paired `.MGS` and `.MGU` files in their original numbered slot.

**Compare a real screen.** The editor uses a reference list of H4M apps. Card contents, hidden apps, ordering and firmware can differ. Open **Console**, capture the current page and use **Compare in Design → Original pixels** or **Split view**. The optional local USB screen capture bridge needs `pyserial` and Linux `fuser`. You can import a 240 × 320 PNG instead. Overlay comparisons never change the device.

## Recovery

- **App missing** — Confirm the file is `/APPS/mrglass.ppmp`, check the second Utilities page and verify the screen and standalone API version.
- **Original boot logo** — Enable splash in Settings. Check that the root file is a 240 × 304, 24-bit BMP. A colour sequence by itself cannot replace the boot art.
- **Empty slot** — Check the filename, free space and folder. Re-export a standard pack and reopen the selector to rescan.
- **Interrupted write** — Back up the card to a computer first. Move any leftover `MRGLASS/MENU.TMP` and `MRGLASS/BOOT.TMP` files off the card. Restore a known-good pair. If present, copy `MRGLASS/MENU.BAK` to `/MRGLS.BIN` and `MRGLASS/BOOT.BAK` to `/splash.bmp`. Power loss can leave an incomplete pair. The next successful apply replaces the backups.
- **Remove MR GLASS** — Back up the library. Remove only `APPS/mrglass.ppmp` and the MR GLASS library files. Restore any original splash and active menu files, then restart.

## Build and test

The browser code runs directly from `index.html` through the local server. `selector.c` and `selector.ld` build the native SD app. The linker limits the standalone image to 64 KiB. The default `mrglass.ppmp` is the standard selector. The Makefile also builds a separate development selector under `build/` for opt-in extended exports and regenerates `selector.js`.

Install GNU Make, Python 3, a C11 compiler, Arm GNU Toolchain with `arm-none-eabi-gcc` and `arm-none-eabi-objcopy`, Node.js 22 or newer and npm. Run from the project root.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.80
make -B
make test
```

The repository keeps the browser files beside the native sources so a downloaded ZIP works directly. See [the editor tests](test-editor.cjs), [menu tests](test-menus.cjs) and [native app tests](test-selector.c). Run `node export-presets.cjs build/presets` to render the complete collection locally.

The tests cover presets, icon defaults, menu paging, project validation, BMP and pack encoding, mock USB transfers, mounted storage, duplicate touch events, corrupt inputs, short writes and rollback. The standard selector was built with Arm GCC 14.2.1 and checked on an H4M with HackRF Pro R1 running experimental renderer 2. Stock hardware and renderer 3 still need separate acceptance tests. No transmit performance or RF quality claim is made.

## Hardware checks

On a HackRF Pro R1 and H4M with renderer 2, the standard selector was launched from Utilities page two. Preview, Cancel, Apply and returning Home were exercised. The installed selector, active menu file and startup bitmap were verified against their source bytes. Two captures confirmed movement in the Cipher selector header. These checks do not establish menu coverage on stock Mayhem.

The [checksums](SHA256SUMS) identify the tested app and six-slot starter archive. On Linux run `sha256sum -c SHA256SUMS` before rebuilding.

## Trust and licence

A `.ppmp` is native code with Mayhem's privileges. Mayhem does not sandbox the selector. MR GLASS uses fixed paths and checks pack dimensions, offsets and checksums. Checksums detect accidental damage and cannot authenticate the author. Share data packs separately from executables. Review custom labels before launching an app. Keep private artwork, captures and backups out of shared repositories.

MR GLASS is licensed under [GPL-3.0-or-later](LICENSE). The reference app metadata and font masks in `menu-icons.js` derive from [PortaPack Mayhem](https://github.com/portapack-mayhem/mayhem-firmware/tree/d2be3bcfe40c3e0e25561182baa59e2dab1e0221/firmware) and the [v3.0.0 release](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0). Preserve upstream notices for Jared Boone, ShareBrained Technology, Furrtek, Kyle Reed and the Mayhem contributors. This project is independent of Mayhem Hub.
