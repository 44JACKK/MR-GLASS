# MR GLASS firmware changes

These are the eleven files 44JACKK added or modified in Mayhem v3.0.0 for Beta V2 on 28 December 2026. The [build guide](../BUILD.md) explains how to build both boards. The [complete source download](https://github.com/44JACKK/MR-GLASS/raw/refs/heads/main/MR-GLASS-Beta-V2-source.tar.gz) includes the surrounding Mayhem tree, dependencies, Studio and the SD switcher.

| Start here | What it does |
|---|---|
| [mr_glass.hpp](mr_glass.hpp) | Reads menu files, draws backgrounds and animates rain. |
| [ui_btngrid.cpp](ui_btngrid.cpp) and [header](ui_btngrid.hpp) | Match visible tiles to the skin while preserving menu actions. |
| [ui_navigation.cpp](ui_navigation.cpp) and [header](ui_navigation.hpp) | Handle Home, status text, splash and navigation. |
| [ui_widget.cpp](ui_widget.cpp) and [header](ui_widget.hpp) | Draw the native button icons and text. |
| [ui_settings.cpp](ui_settings.cpp) and [ui_debug.cpp](ui_debug.cpp) | Enable skins for Settings, Debug and Peripherals. |
| [shell.cpp](shell.cpp) | Reports MR GLASS support to Studio. |
| [i2cdev_max17055.hpp](i2cdev_max17055.hpp) | H2 only. Reduces register table padding to fit the 1 MiB build. |

The [build script](../build-firmware.sh) copies these files to their locations in the firmware tree. For the SD app see [selector.c](../selector.c). MR GLASS is distributed under [GPL-3.0-or-later](../LICENSE). The original authors and third-party licence notices remain in the source.
