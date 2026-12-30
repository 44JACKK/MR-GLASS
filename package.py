# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) 2026 44JACKK
"""Assemble the selected board update without touching a device."""
import hashlib,io,sys,struct,tarfile,zipfile,zlib
from pathlib import Path
if not __debug__: raise SystemExit('Keep Python checks enabled')
if len(sys.argv) not in (2,3) or (len(sys.argv)==3 and sys.argv[2] not in ('pro','h2')):
    raise SystemExit('Usage: python3 package.py firmware.ppfw.tar [pro|h2]')
h2=len(sys.argv)==3 and sys.argv[2]=='h2'
version='MRGLS.H2.B1' if h2 else 'MRGLS.V1.BETA'
pro_file=Path('MRGLS.V1.BETA-H4M-Pro.ppfw.tar')
h2_file=Path('MRGLS-H2-One-V1-Beta.ppfw.tar')
dest=h2_file if h2 else pro_file
size,platform,count=(1048576,10,125) if h2 else (4194304,16,118)
source=Path(sys.argv[1])
binpath=f'FIRMWARE/portapack-mayhem_{version}.bin'
with tarfile.open(source,'r:') as src:
    entries=[e for e in src if e.isfile()]
    parts={item.name:src.extractfile(item).read() for item in entries}
assert len(entries)==len(parts)==count and binpath in parts
image=parts.pop(binpath)
assert all(Path(n).parent==Path('APPS') and n.endswith(('.ppma','.ppmp')) for n in parts)
assert len(image)==size and image[1024:1040]==b'HACKRFFW'+struct.pack('<II',1,platform)
assert image[1040:1056].rstrip(b'\0')==version.encode() and b'MR GLASS:' in image and b'MRGLS01' in image
# Mayhem identifies a build's external apps by the first 8 hex digits of md5sum(version + LF).
app_version=int(hashlib.md5((version+'\n').encode(),usedforsecurity=False).hexdigest()[:8],16)
for name,data in parts.items():
    if name.endswith('.ppma'):
        assert data[12:16]==struct.pack('<I',app_version),name
parts['APPS/mrglass.ppmp']=Path('mrglass.ppmp').read_bytes()
assert parts['APPS/mrglass.ppmp'].startswith(b'\x04\0\0\0MR.GLASS\0')
sd={'APPS/mrglass.ppmp':parts['APPS/mrglass.ppmp']}
for n in range(1,7):
    key=f'MRGLASS/0{n}.MG'
    data,scene=[(Path('build/shared' if h2 else 'build/skins')/(key+ext)).read_bytes() for ext in 'SU']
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
if h2:
    with zipfile.ZipFile(library,'w') as out:
        for name,payload in sd.items():
            out.writestr(zipfile.ZipInfo(name),payload,compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(library) as z:assert not z.testzip()
else:
    Path('Gallery.png').write_bytes(Path('build/skins/Gallery.png').read_bytes())
artifacts=[pro_file,h2_file,library,Path('mrglass.ppmp'),Path('MR-GLASS.patch'),Path('H2-One.patch')]
checks=''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in artifacts if f.is_file())
# Keep the release hashes independent of the files under test.
Path('build/SHA256SUMS.local').write_text(checks)
print(checks,end='')
