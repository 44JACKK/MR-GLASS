<img src="logo.svg" width="74" alt="MR GLASS detective">

# MR GLASS (BETA V2)

**Open-source PortaPack firmware by 44JACKK**, forked from [Mayhem v3.0.0](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0).

Design your menus in **MR GLASS Studio**, then switch skins on the PortaPack without a computer. Both tested setups use a **240 × 320 display** and a **FAT32 microSD card**.

BETA V2 is the project release name. The current flash packages retain their original filenames and Home version labels, as listed below.

| PortaPack and radio | Firmware package | Version on Home | Status |
|---|---|---|---|
| H4M + HackRF Pro R1 · 4 MB | [H4M Pro](https://github.com/44JACKK/MR-GLASS/raw/refs/heads/main/MRGLS.V1.BETA-H4M-Pro.ppfw.tar) | `MRGLS.V1.BETA` | Tested on one unit |
| H2 + HackRF One R9 · 1 MB | [H2 One](https://github.com/44JACKK/MR-GLASS/raw/refs/heads/main/MRGLS-H2-One-V1-Beta.ppfw.tar) | `MRGLS.H2.B1` | Tested on one unit |

**[Download the complete Beta V2 source for both boards](https://github.com/44JACKK/MR-GLASS/raw/refs/heads/main/MR-GLASS-Beta-V2-source.tar.gz)** · [Build and verify](BUILD.md) · [Source checksum](https://github.com/44JACKK/MR-GLASS/blob/main/SOURCE.sha256)

The source includes the modified Mayhem firmware, bundled apps, Studio and the SD switcher. To read the code on GitHub, start with the [menu renderer](https://github.com/44JACKK/MR-GLASS/blob/main/firmware/mr_glass.hpp), [Studio](studio.js) or [switcher](selector.c). MR GLASS is distributed under [GPL-3.0-or-later](LICENSE).

![Gallery of custom MR GLASS launcher and menu designs with distinct colours, icons and artwork.](Gallery.png)

## What's possible

- **Custom menus.** Start with one of 23 designs. Add your own photo or logo, edit the Home title, rename and rearrange core tiles, and choose icons and colours. Give each menu its own look or use one style throughout. Inside each app, the original Mayhem controls stay in place.
- **Animated backgrounds and startup.** In Ghost, digits fall between the buttons against a blue background. The artwork continues through later menu pages, including Utilities, Games and Settings. Menu motion stops when you open an app. You can also design the boot image and startup colour sequence.
- **Offline skin library.** Save up to six designs on the microSD card and switch between them in **Utilities → MR.GLASS** without a computer or another firmware update.

## Install MR GLASS firmware

**Check the radio inside your PortaPack before flashing.** The two packages are not interchangeable. PortaRF, other radio revisions and bare HackRF boards are outside this beta. Use a separate card for each radio and back it up. Installation replaces matching apps, the active menu, splash and slots 05–06.

### From a working Mayhem device

1. **Get the files.** Choose **Code → Download ZIP** on GitHub. Extract the project ZIP. Keep the firmware file ending in `.ppfw.tar` intact. It contains the firmware, matching apps, skin switcher and two skins.
2. **Prepare the card.** For a new card, extract the [Mayhem v3.0.0 SD archive](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0) to its root first. Choose `COPY_TO_SDCARD_hpro_mayhem_v3.0.0.zip` for Pro or `COPY_TO_SDCARD_hackrf_mayhem_v3.0.0.zip` for One. Use a card reader for large copies.
3. **Copy your package** into the card’s `FIRMWARE/` folder. Choose `MRGLS.V1.BETA-H4M-Pro.ppfw.tar` for Pro or `MRGLS-H2-One-V1-Beta.ppfw.tar` for One. Safely eject, then insert the card into the powered-off PortaPack.
4. **Flash.** Power on with stable USB power. Choose **Home → Utilities → Flash Utility**, select your package and confirm. Leave the cable and card connected until restart. Allow several minutes for the apps to unpack. Check the version on Home against the table.

<details>
<summary>Prefer USB? Install through Mayhem Hub</summary>

[Mayhem Hub](https://hackrf.app/) can install a custom package on a running Mayhem device. With the microSD inserted, connect by USB data cable in desktop Chrome or Edge. Choose **Connect Device** and verify the radio. Choose **Manage Firmware → Flash custom firmware**. Selecting the intact package starts the update immediately. Keep power connected until restart. Disconnect Hub before using Studio. The Hub route remains untested for this beta.

</details>

<details>
<summary>First use with factory HackRF firmware, or a device that won’t boot</summary>

The SD updater and Hub both need working Mayhem. Follow the [official first-install and recovery guide](https://github.com/portapack-mayhem/mayhem-firmware/wiki/Update-firmware) for your board. On Windows, extract [FIRMWARE_mayhem_v3.0.0.zip](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0), run `mayhem_flasher.bat`, choose your actual radio and flash the matching Mayhem firmware. Use the guide’s DFU procedure if the device cannot boot. Once Mayhem starts, follow the card steps above.

</details>

## Switch skins on the PortaPack

Open **Home → Utilities → NEXT → MR.GLASS**. On both test cards the switcher was on page two. Choose **05 Cyberpunk** or **06 Ghost**, then **Preview → Apply → Exit**. The menus change when you return Home. To see the boot image, enable it under **Settings → Splash settings** and restart.

The firmware package includes the switcher and both skins. The optional [six-skin pack](https://github.com/44JACKK/MR-GLASS/raw/refs/heads/main/MR-GLASS-SD.zip) adds Cipher, Game Boy Color, PS1 and GameCube. Back up the card, then merge the ZIP’s `APPS/` and `MRGLASS/` folders into the card root. **This replaces all six slots.**

## Open and use the web editor

Double-click **index.html** in the extracted project folder. Studio runs locally and works offline, with no terminal or account required. Choose **H4M · Pro R1** or **H2 · One R9** below the preview. Studio remembers your choice and shows the matching menus, firmware filename and recovery steps. **Flash guide** explains installation. **Connect USB** transfers skins without reflashing.

1. **Design.** Choose a skin or **Add your own image**. Click a tile to edit it, drag to reorder or double-click to open a menu. Try **Ghost → Artwork → Preview motion → On device**. Rain needs two columns, the Sides layout and a side width of 96 px or less.
2. **Save a project.** Images and edits stay in your browser. Keep a backup with **Export → Save editable project**. Reopen the `.mrglass` file with **Open project**.
3. **Use it now.** Return to Home and disconnect Hub. In desktop Chrome or Edge, choose **Connect USB → Connect via USB**. Select the PortaPack Mayhem port, choose **Connect**, then **Apply skin**. Wait for verification and restart. With a card reader, use **Export → Download active skin** and extract the ZIP to the card root.
4. **Save for later.** Choose **Save to a switcher slot instead**, pick an inactive slot and choose **Save selected slot**. For a card reader, choose **Export → Save a slot for the SD switcher → Download library slot** and merge its `APPS/` and `MRGLASS/` folders onto the card. Keep the numbered `.MGS` and `.MGU` files together. Switch in **Utilities → MR.GLASS**.

## Compatibility and limitations

**H2 USB transfers.** We saw intermittent disconnects during large copies. A card reader is the most reliable option for installing the skin library. After an interruption, copy the matching `.MGS` and `.MGU` files for that slot again. Never flash a partial package.

Full menu skins require MR GLASS firmware. Stock Mayhem can display a custom boot image. Studio uses separate menu lists captured on each test device. Your card or hardware can change the order and available entries. Mayhem supplies the icons and labels for extra apps and tiles that move off their saved grid positions. Interactive rain, radar, glitter, tile motion and sounds are Studio previews only. The native switcher runs with device privileges. Install only trusted binaries.

## Roadmap

- **Beta V1** · H4M + HackRF Pro R1 only.
- **Beta V2 · Current** · H4M + HackRF Pro R1 and H2 + HackRF One R9, each with its own flash package. Both configurations have been tested on hardware.
- **Next** · Investigate remaining H2 scrolling issues, test more radio revisions and add PortaRF support.
- **Stable release** · Planned after the remaining hardware and compatibility checks.

## Return to stock

Back up your designs. Use **Utilities → Flash Utility** with the official [Mayhem v3.0.0 package](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0) for your radio. Choose `OCI_hpro_mayhem_v3.0.0.ppfw.tar` for Pro or `OCI_hackrf_mayhem_v3.0.0.ppfw.tar` for One. Alternatively, verify your radio in [Mayhem Hub](https://hackrf.app/) and choose **Manage Firmware → Update to latest stable release**.

After restart, restore the matching original card files, including `splash.bmp` and the apps. If Mayhem won’t start, use [DFU recovery](https://github.com/portapack-mayhem/mayhem-firmware/wiki/Update-firmware).

<details>
<summary>Stats for nerds · hardware tests and limitations</summary>

We tested one of each board. The figures below are one-second samples of total M0 load, including the foreground app. They do not measure RF sensitivity or transmit quality.

**H4M + HackRF Pro R1**

Stock and beta runs used the same board and card.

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
- **Studio** · Selected the Pro through the browser USB picker and reached skin review. Verified a separate custom design transfer through a serial adapter by reading back all three files and confirming the custom title, splash and animation after restart.

**H2 + HackRF One R9**

| Hardware test | Samples | Mean M0 load | Range | M4 miss counter |
|---|---:|---:|---:|---:|
| Ghost Home · rain | 12 | 4.00% | 4% | 0 |
| Looking Glass · receive only | 30 | 28.73% | 27–30% | 0 |

- **Flash and boot** · Updated from Mayhem `n_250918` to `MRGLS.H2.B1` through the built-in updater. Read back both packages before flashing. Verified the running version, 1 MiB runtime limit and all 125 app binaries, including the switcher. The extracted firmware, active menu and boot image also matched the package byte for byte. The displayed splash matched the artwork within RGB565 precision.
- **Menus** · Checked 219 tile positions across 16 Ghost captures, including later pages, Debug and Peripherals. Studio matched all 173 entries across eight captured lists. Verified falling digits on Home and Utilities. Opened the Transmit menu without starting a transmitter.
- **Switching** · Tested Preview, Cancel and Apply in **Utilities → MR.GLASS**. Switched to Cyberpunk and back to Ghost and read back the matching menu and splash each time.
- **USB** · Studio connected through a serial adapter and transferred Cipher to slot 01. Both files passed readback. We saw USB disconnects during SD preparation on the earlier Mayhem build and during a separate skin transfer on the beta. The cause is unconfirmed.

**Both builds**

- **Automated checks** · 23 designs, 57 unique core icons, both Home grids, 720 tile renders, 600 rain frames, native app isolation, SD pairing, damaged files and transfer rollback passed.
- **Still unverified** · H2 browser port selection and return to stock, [Hub flashing](https://github.com/portapack-mayhem/MayhemHub/blob/8546a9e17acd975857c73d16fa8a9e598926cb98/src/components/Controller/Controller.tsx#L145-L165), factory install, DFU recovery and live TX. DFU mode was detected, but Linux denied access before any DFU transfer. Short runs cannot establish RF performance or cover every app.

</details>

---

Ideas and bug reports are welcome. I aim to follow stable Mayhem releases and propose MR GLASS for inclusion in Mayhem once it is ready for review. This is an independent community project with no official endorsement.

© 2026 44JACKK · [Instagram @44jackk](https://www.instagram.com/44jackk/) · [TikTok @44jackk_](https://www.tiktok.com/@44jackk_) · [GPL-3.0-or-later](LICENSE) · [Source, build, limits and credits](BUILD.md)
