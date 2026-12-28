<img src="logo.svg" width="74" alt="MR GLASS detective">

# MR GLASS · V1 Beta

**Custom PortaPack firmware by 44JACKK**, forked from [Mayhem v3.0.0](https://github.com/portapack-mayhem/mayhem-firmware/releases/tag/v3.0.0).

**H4M · HackRF Pro R1 · 4 MB flash · 240 × 320 · microSD**  
This build is for that combination only. It themes the launcher, scrolling menus and startup. Apps keep their Mayhem controls.

## Install MR GLASS firmware

This installs the firmware; it is separate from the web editor. V1 Beta is only for **H4M + HackRF Pro R1 with 4 MB flash**. Mayhem must already start on the device. Back up the microSD card first: the update replaces matching apps, the active skin, the splash image and slots 05–06. Use stable power.

### Offline install (no Mayhem Hub)

1. Download **Code → Download ZIP** and extract it on your computer.
2. Copy [`MRGLS.V1.BETA-H4M-Pro.ppfw.tar`](MRGLS.V1.BETA-H4M-Pro.ppfw.tar) into the `FIRMWARE` folder at the root of the microSD card (create the folder if needed). **Keep the `.ppfw.tar` file intact; do not extract it.**
3. Put the card back in the device. From the Mayhem Home screen, open **Utilities → Flash Utility**, select the MR GLASS package and confirm.
4. Wait for the device to restart, then check for **MRGLS.V1.BETA** on Home. Open **Utilities → MR.GLASS** to switch skins offline.

### Install with Mayhem Hub

With Mayhem running, open [Mayhem Hub](https://hackrf.app/) in desktop Chrome or Edge, connect the device and select the same `.ppfw.tar` file. Keep it intact and the device connected until it restarts. Confirm **MRGLS.V1.BETA** on Home.

If Mayhem does not start, these install methods cannot be used. Follow the [official first-install and recovery guide](https://github.com/portapack-mayhem/mayhem-firmware/wiki/Update-firmware) first.

## Open and use the web editor

Open **index.html** from the extracted download in desktop Chrome or Edge. The editor runs locally and does not need an internet connection. Disconnect Mayhem Hub before connecting the editor over USB.

Choose a skin or select **Add your own image** to load an image from your computer. Images and edits stay in that browser; they are not uploaded to a website. The editor saves a draft in the browser, but that is not a backup. To keep or move a design, choose **Export → Save editable project (.mrglass)** and save the file.

With MR GLASS firmware installed, choose **Connect H4M → Connect via USB → Apply skin** to write the design as the active menu and boot image on the device's microSD card. Restart the device to see it.

To keep several designs on the card and switch between them without a computer, connect the editor and choose **Save to a switcher slot** instead. This saves a paired `.MGS` and `.MGU` file under `MRGLASS/` on the microSD card. Make sure the MR.GLASS companion app is installed under `APPS/`. On the device, open **Utilities → MR.GLASS**, select the slot, preview it and apply it. You can also download a slot ZIP from **Export** and merge its `APPS/` and `MRGLASS/` folders into the microSD card.

## Compatibility and limitations

Stock Mayhem supports the boot image only; full menu skins require MR GLASS firmware. The editor previews a reference app list, so installed apps may differ. Some sound and motion effects are previews only; see [BUILD.md](BUILD.md) for details. The MR.GLASS switcher is a native app with device privileges; install firmware and apps only from trusted sources.

## Roadmap

V1 Beta supports only H4M with HackRF Pro R1 and 4 MB flash. V2 Beta is planned to add PortaRF and HackRF with a standalone PortaPack. A stable release is planned after the supported hardware targets have been tested.

## Return to stock

In [Mayhem Hub](https://hackrf.app/), reflash the official stable **HackRF Pro** release and restore your original SD files. If Mayhem is missing or cannot start, use the [official first-install and recovery guide](https://github.com/portapack-mayhem/mayhem-firmware/wiki/Update-firmware).

MR GLASS is an independent community contribution and is not endorsed by the Mayhem team. It may be proposed for upstream integration; any inclusion is subject to maintainer review and acceptance.

© 2026 44JACKK · [GPL-3.0-or-later](LICENSE) · [Source, build, limits and credits](BUILD.md)
