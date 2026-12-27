# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) 2026 44JACKK
"""Assemble the H4M + Pro update without touching a device."""
import hashlib,io,sys,struct,tarfile,zipfile,zlib
from pathlib import Path
if not __debug__: raise SystemExit('Keep Python checks enabled')
dest=Path('MRGLS.V1.BETA-H4M-Pro.ppfw.tar')
source=Path(sys.argv[1])
binpath='FIRMWARE/portapack-mayhem_MRGLS.V1.BETA.bin'
with tarfile.open(source,'r:') as src:
    parts={item.name:src.extractfile(item).read() for item in src if item.isfile()}
assert len(parts)==118 and binpath in parts
image=parts.pop(binpath)
assert all(Path(n).parent==Path('APPS') and n.endswith(('.ppma','.ppmp')) for n in parts)
assert len(image)==4194304 and image[1024:1040]==b'HACKRFFW'+struct.pack('<II',1,16)
assert image[1040:1056].rstrip(b'\0')==b'MRGLS.V1.BETA' and b'MR GLASS:' in image and b'MRGLS01' in image
parts['APPS/mrglass.ppmp']=Path('mrglass.ppmp').read_bytes()
assert parts['APPS/mrglass.ppmp'].startswith(b'\x04\0\0\0MR.GLASS\0')
sd={'APPS/mrglass.ppmp':parts['APPS/mrglass.ppmp']}
for n in range(1,7):
    key=f'MRGLASS/0{n}.MG'
    data,scene=[(Path('build/skins')/(key+ext)).read_bytes() for ext in 'SU']
    menu=data[15424:-218934]
    assert len(data)==1403766 and data.startswith(b'MGPACK01') and menu[:8]==b'MRGLS01\0'
    assert menu[2016:2021]==b'MGU1'+bytes([n]) and scene[12]==n and len(scene)==2488448
    assert scene[:8]==b'MGCARD01' and menu[2024:2028]==scene[8:12]==struct.pack('<I',zlib.crc32(scene[16:]))
    assert data[-218934:-218932]==b'BM'
    pair={key+'U':scene,key+'S':data}
    sd.update(pair)
    if n in (5,6): parts.update(pair)
parts['MRGLS.BIN']=menu
parts['splash.bmp']=data[-218934:]
# Mayhem passes the last lowercase .bin to its internal flasher.
parts[binpath]=image
with tarfile.open(dest,'w:',format=tarfile.USTAR_FORMAT) as tar:
    for d in ['APPS','MRGLASS','FIRMWARE']:
        entry=tarfile.TarInfo(d+'/');entry.type=tarfile.DIRTYPE;entry.mode=0o755;tar.addfile(entry)
    for name,payload in parts.items():
        if name.endswith(('.ppma','.bin')):
            assert not (sum(v for v, in struct.iter_unpack('<I',payload)) & 0xffffffff),name
        entry=tarfile.TarInfo(name);entry.size=len(payload);tar.addfile(entry,io.BytesIO(payload))
with tarfile.open(dest,'r:') as tar:
    assert [entry.name for entry in tar if entry.name.endswith('.bin')]==[binpath]
    for name,payload in parts.items():assert tar.extractfile(name).read()==payload
library=Path('MR-GLASS-SD.zip')
with zipfile.ZipFile(library,'w') as out:
    for name,payload in sd.items():
        out.writestr(zipfile.ZipInfo(name),payload,compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(library) as z:assert not z.testzip()
Path('Gallery.png').write_bytes(Path('build/skins/Gallery.png').read_bytes())
checks=''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in (dest,library,Path('mrglass.ppmp'),Path('MR-GLASS.patch')))
Path('SHA256SUMS').write_text(checks)
print(checks,end='')
