# SPDX-License-Identifier: GPL-3.0-or-later
CROSS ?= arm-none-eabi-
FLAGS = -std=c11 -mcpu=cortex-m0 -mthumb -Os -Wall -Wextra -Werror -ffreestanding -fno-builtin -fno-unwind-tables -ffunction-sections -fdata-sections
all: selector.js
selector.elf: selector.c selector.ld
	$(CROSS)gcc $(FLAGS) -nostdlib -Wl,-T,selector.ld,--gc-sections,--build-id=none -o $@ $< -lgcc
mrglass.ppmp: selector.elf
	$(CROSS)objcopy -O binary $< $@
build/extended.elf: selector.c selector.ld
	mkdir -p build
	$(CROSS)gcc $(FLAGS) -DMRGLASS_EXTENDED -nostdlib -Wl,-T,selector.ld,--gc-sections,--build-id=none -o $@ $< -lgcc
build/extended.ppmp: build/extended.elf
	$(CROSS)objcopy -O binary $< $@
selector.js: mrglass.ppmp build/extended.ppmp
	python3 -c 'import base64,pathlib;encode=lambda name:base64.b64encode(pathlib.Path(name).read_bytes()).decode();print("// Generated from selector.c by make. SPDX-License-Identifier: GPL-3.0-or-later\nconst selectorImage=(extended=false)=>Uint8Array.from(atob(extended?"+repr(encode("build/extended.ppmp"))+":"+repr(encode("mrglass.ppmp"))+"),c=>c.charCodeAt(0));")' > $@
.PHONY: all
.PHONY: test
test: all
	mkdir -p build
	node test-editor.cjs build
	node test-menus.cjs
	$(CC) -std=c11 -Wall -Wextra -Werror test-selector.c -o build/test
	build/test build/01.MGS
	$(CC) -std=c11 -DMRGLASS_EXTENDED -Wall -Wextra -Werror test-selector.c -o build/test-extended
	build/test-extended build/01.MGS
	build/test-extended build/06.MGS
