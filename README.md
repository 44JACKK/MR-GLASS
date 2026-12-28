<img src="logo.svg" width="74" alt="MR GLASS detective">

# MR GLASS · V1 Beta

**Custom PortaPack firmware by 44JACKK**, forked from [Mayhem v3.0.0](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0).

**H4M · HackRF Pro R1 · 4 MB flash · 240 × 320 · FAT32 microSD**

![Gallery of custom MR GLASS launcher and menu designs with distinct colours, icons and artwork.](Gallery.png)

## What's possible

- **Custom menus.** MR GLASS firmware lets the launcher and supported scrolling menus use custom designs while preserving Mayhem app controls. Choose from 23 styles, add a photo or logo, edit the Home title, rearrange or rename core tiles, change icons and colours, and style individual menus.
- **Animated backgrounds and startup.** The firmware supports animated menu backgrounds on compatible layouts, plus custom boot artwork and colour sequences.
- **Offline skin library.** Save up to six designs on the microSD card and switch between them in **Utilities → MR.GLASS** without a computer or another firmware update.

## Install MR GLASS firmware

**Use this package only on H4M + HackRF Pro R1 with 4 MB flash.** HackRF One and PortaRF need different firmware. Start with Mayhem running and stable power. Back up the microSD first. The update replaces matching apps, the active skin, the splash image and slots 05–06.

### Offline install (no Mayhem Hub)

1. Choose **Code → Download ZIP** on GitHub and extract the ZIP on your computer.
2. Copy [`MRGLS.V1.BETA-H4M-Pro.ppfw.tar`](MRGLS.V1.BETA-H4M-Pro.ppfw.tar) into the `FIRMWARE` folder at the root of the microSD card. Create the folder if needed. **Leave the `.ppfw.tar` intact.**
3. Put the card back in the device. From the Mayhem Home screen, open **Utilities → Flash Utility**, select the MR GLASS package and confirm.
4. Wait for the device to restart, then check for **MRGLS.V1.BETA** on Home.

### Install with Mayhem Hub

With Mayhem running and the card inserted, use a USB data cable and open [Mayhem Hub](https://hackrf.app/) in desktop Chrome or Edge. Choose **Connect Device** and check for **HackRF Pro**. Choose **Manage Firmware → Flash custom firmware**. **Selecting the intact Pro file starts the update immediately.** Stay connected until you see **MRGLS.V1.BETA** on Home.

<details>
<summary>Starting with factory HackRF firmware or a device that won't boot?</summary>

Follow the [official first-install and recovery guide](https://github.com/portapack-mayhem/mayhem-firmware/wiki/Update-firmware). On Windows, extract the [v3.0.0 firmware ZIP](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0), run `mayhem_flasher.bat`, choose **HackRF Pro / PortaPack** and **Flash Mayhem firmware**. Extract the matching SD contents to the card root. Once Mayhem starts, follow either route above. For an unbootable board, use the official DFU recovery steps.

</details>

## Switch skins on the H4M

From Home, open the **Utilities** tile. Press **NEXT** until you see **MR.GLASS**. Choose **05 Cyberpunk** or **06 Ghost**, then **Preview → Apply → Exit**. Return Home. Enable **Settings → Splash settings** and restart to see the boot artwork.

The firmware package includes the switcher and both skins. The optional [six-skin pack](MR-GLASS-SD.zip) adds Cipher, Game Boy Color, PS1 and GameCube. Back up your slots before merging its folders into the SD root. **This replaces all six slots.**

## Open and use the web editor

Double-click **index.html** in the extracted folder to open **MR GLASS Studio**. It runs locally, even offline. No terminal or account needed. The editor changes skins. Use the install steps above for firmware.

1. **Design.** Choose a skin or **Add your own image**. Click a tile to edit it, drag to reorder or double-click to open a menu. Try **Ghost → Artwork → Preview motion → On H4M**. Rain needs two columns, the Sides layout and a side width of 96 px or less.
2. **Save a project.** Images and edits stay in your browser. Keep a backup with **Export → Save editable project**. Reopen the `.mrglass` file with **Open project**.
3. **Use it now.** Return to Home and disconnect Hub. In desktop Chrome or Edge, choose **Connect H4M → Connect via USB**. Select the PortaPack Mayhem port, choose **Connect**, then **Apply skin**. Wait for verification and restart. With a card reader, use **Export → Download active skin** and extract the ZIP to the card root.
4. **Save for later.** Choose **Save to a switcher slot instead** and pick an inactive slot. Alternatively, export a slot ZIP and merge its `APPS/` and `MRGLASS/` folders onto the card. Keep the numbered `.MGS` and `.MGU` files together. Switch in **Utilities → MR.GLASS**.

## Compatibility and limitations

Full menu skins require MR GLASS firmware. Stock Mayhem can display a custom boot image. Studio uses a reference app list, so extra apps and their order can differ. External apps keep their own labels and icons. Interactive rain, radar, glitter, tile motion and sounds are Studio previews only. The native switcher runs with device privileges. Install only trusted binaries.

## Roadmap

- **Beta V1:** H4M + HackRF Pro R1.
- **Beta V2:** PortaPack H2 + HackRF One integration.
- **Beta V3:** PortaRF integration/build.
- **V1 Stable:** Planned after the beta hardware integrations are completed and tested.

## Return to stock

Back up your designs and choose one route.

- **Offline** · Put the official [Mayhem v3.0.0](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0) Pro package `OCI_hpro_mayhem_v3.0.0.ppfw.tar` in `FIRMWARE/`. From Home open **Utilities → Flash Utility**, choose that file and confirm.
- **USB** · In [Mayhem Hub](https://hackrf.app/), confirm **HackRF Pro** and choose **Manage Firmware → Update to latest stable release**.

Restore your original SD files after restart, including `splash.bmp` and the matching apps. If Mayhem cannot start, use the [official recovery guide](https://github.com/portapack-mayhem/mayhem-firmware/wiki/Update-firmware).

<details>
<summary>Stats for nerds · one H4M + HackRF Pro R1</summary>

Measured once per second on **one H4M + HackRF Pro R1**. M0 shows total load on the UI processor, including the foreground app. Stock and beta used the same board and card.

| Hardware test | Samples | Mean M0 load | Range | M4 miss counter |
|---|---:|---:|---:|---:|
| Stock Mayhem v3.0.0 · Home | 12 | 0.25% | 0–3% | 0 |
| Stock · Looking Glass RX | 30 | 31.47% | 28–37% | 0 |
| Moonlight Home · still | 12 | 0.33% | 0–1% | 0 |
| Ghost Home · rain | 12 | 3.92% | 3–4% | 0 |
| Looking Glass · receive only | 14 | 33.14% | 29–37% | 0 |
| Cipher Home · rain | 12 | 4.75% | 4–13% | 9 → 9 |
| Cipher · Transmit menu idle | 12 | 0% | 0% | 9 → 9 |
| Looking Glass · repeat with Cipher | 30 | 33.57% | 31–35% | 0 |

Looking Glass averaged **2.10 percentage points more M0 load** with Cipher in the two 30-sample runs. The M4 counter stayed at zero during reception. It already read 9 at the start of the later menu tests. The cause is unknown. The Transmit menu test covered 41 entries across three pages without starting a transmitter.

- **Flash and boot** · Completed **MRGLS.V1.BETA → official Mayhem v3.0.0 → MRGLS.V1.BETA** through the built-in updater over USB. Verified both SD packages, both reboots, version strings, extracted firmware files and sample apps. Both tested splash images matched within RGB565 display precision.
- **Menus** · Compared 257 tile positions across 19 Ghost captures, including later pages, encoder scrolling and nested menus. Rechecked Utilities, Games and Settings with Moonlight. Studio matched all 196 entries across nine captured lists on this card.
- **Motion and switching** · Verified falling digits on Home and Utilities, four existing slot upgrades, Preview, Cancel, Apply and offline switching.
- **Studio** · Verified a custom design transfer by reading back all three files and confirming the custom title, splash and animation after restart.
- **Automated checks** · 23 designs, 57 unique core icons, both Home grids, 720 tile renders, 600 rain frames, native app isolation, SD pairing, damaged files and transfer rollback passed.

</details>

---

MR GLASS is an independent community project and may be proposed for upstream integration, subject to maintainer review. It is not endorsed by the Mayhem team.

© 2026 44JACKK · [GPL-3.0-or-later](LICENSE) · [Source, build, limits and credits](BUILD.md)
