# SPDX-License-Identifier: GPL-3.0-or-later
CROSS ?= arm-none-eabi-
FLAGS = -std=c11 -mcpu=cortex-m0 -mthumb -Os -Wall -Wextra -Werror -ffreestanding -fno-builtin -fno-unwind-tables -ffunction-sections -fdata-sections
all: selector.js
selector.elf: selector.c selector.ld
	$(CROSS)gcc $(FLAGS) -nostdlib -Wl,-T,selector.ld,--gc-sections,--build-id=none -o $@ $< -lgcc
mrglass.ppmp: selector.elf
	$(CROSS)objcopy -O binary $< $@
build/legacy.elf: selector.c selector.ld
	mkdir -p build
	$(CROSS)gcc $(FLAGS) -DMRGLASS_LEGACY -nostdlib -Wl,-T,selector.ld,--gc-sections,--build-id=none -o $@ $< -lgcc
build/legacy.ppmp: build/legacy.elf
	$(CROSS)objcopy -O binary $< $@
build/extended.ppmp: mrglass.ppmp
	mkdir -p build
	cp $< $@
selector.js: mrglass.ppmp build/legacy.ppmp build/extended.ppmp
	python3 -c 'import base64,pathlib;encode=lambda name:base64.b64encode(pathlib.Path(name).read_bytes()).decode();print("// Generated from selector.c by make. SPDX-License-Identifier: GPL-3.0-or-later\nconst selectorImage=(extended=true)=>Uint8Array.from(atob(extended?"+repr(encode("mrglass.ppmp"))+":"+repr(encode("build/legacy.ppmp"))+"),c=>c.charCodeAt(0));")' > $@
.PHONY: all
.PHONY: test
test: all
	mkdir -p build
	node test-editor.cjs build
	node test-menus.cjs
	$(CC) -std=c11 -DMRGLASS_LEGACY -Wall -Wextra -Werror test-selector.c -o build/test-legacy
	build/test-legacy build/01.MGS
	$(CC) -std=c11 -Wall -Wextra -Werror test-selector.c -o build/test-extended
	cp build/test-extended build/test
	build/test-extended build/01.MGS
	build/test-extended build/06.MGS
