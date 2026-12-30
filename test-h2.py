# SPDX-License-Identifier: GPL-3.0-or-later
"""Check all register fields against the pinned source and the 1 MiB firmware archive."""
import hashlib,sys,struct,subprocess,tarfile,tempfile
from pathlib import Path
if not __debug__: raise SystemExit('Run without -O')
root=Path(sys.argv[1]).resolve()
header='firmware/common/i2cdev_max17055.hpp'
hashes={
    header: 'f5777c31ff8b4725d3a0ef3207fea7e8539419ae1500e6bff8e7dbb9423d229e',
    header.replace('.hpp','.cpp'): '7160200d7e912ff0674197ab6c0f7186ce8c1fcdd08a7aa5c48f7ebcd4b95e61',
}
def base(name):
    if len(sys.argv) == 3:
        data = (Path(sys.argv[2])/name).read_bytes()
    else:
        data = subprocess.check_output(['git','-C',root,'show','HEAD:'+name])
    assert hashlib.sha256(data).hexdigest() == hashes[name], 'Unexpected Mayhem register reference'
    return data.decode()
def entry(source):
    start=source.index('struct RegisterEntry {')
    return source[start:source.index('    };',start)+6]
table=base(header.replace('.hpp','.cpp')).split('RegisterEntry I2cDev_MAX17055::entries[] = {')[1].split('};')[0]
code='''#include <cassert>
#include <cstdint>
#include <cstring>
#include <cstddef>
'''
for name,source in [('stock',base(header)),('h2',(root/header).read_text())]:
    code+='namespace '+name+' {\n'+entry(source)+'\nconstexpr RegisterEntry table[] = {'+table+'};\n}\n'
code+='''int main(){
 static_assert(sizeof(stock::table)/sizeof(stock::RegisterEntry)==144);
 static_assert(sizeof(h2::table)/sizeof(h2::RegisterEntry)==144);
 for(unsigned i=0;i<144;++i){
  const auto &a=stock::table[i];const auto &b=h2::table[i];
  assert(!strcmp(a.name,b.name)&&!strcmp(a.unit,b.unit)&&!strcmp(a.type,b.type));
  assert(a.address==b.address&&a.scalar==b.scalar&&a.is_signed==b.is_signed);
  assert(a.abbr_units==b.abbr_units&&a.resolution==b.resolution&&a.is_user==b.is_user);
  assert(a.is_save_restore==b.is_save_restore&&a.is_nv==b.is_nv);
  assert(a.por_data==b.por_data&&a.is_read_only==b.is_read_only);
 }
}
'''
with tempfile.TemporaryDirectory() as tmp:
    target=Path(tmp)/'compare'
    subprocess.run(['g++','-std=c++17','-Wall','-Werror','-x','c++','-','-o',target],input=code,text=True,check=True)
    subprocess.run([target],check=True)
print('144 MAX17055 entries × 13 fields match Mayhem v3.0.0')
with tarfile.open('MRGLS-H2-One-V1-Beta.ppfw.tar','r:') as tar:
    entries=[x for x in tar if x.isfile()]
    assert len(entries)==132 and len(set(x.name.lower() for x in entries))==len(entries)
    assert entries[-1].name=='FIRMWARE/portapack-mayhem_MRGLS.H2.B1.bin'
    image=tar.extractfile(entries[-1]).read()
    assert len(image)==1048576 and image[1024:1040]==b'HACKRFFW'+struct.pack('<II',1,10)
    assert image[1040:1056].rstrip(b'\0')==b'MRGLS.H2.B1'
    for f in entries:
        if f.name.endswith(('.ppma','.bin')):
            data=tar.extractfile(f).read()
            assert (sum(n[0] for n in struct.iter_unpack('<I',data)) & 0xffffffff)==0
            if f.name.endswith('.ppma'):assert int.from_bytes(data[12:16],'little')==0x73977284
    assert tar.extractfile('APPS/mrglass.ppmp').read()==Path('mrglass.ppmp').read_bytes()
    slot=tar.extractfile('MRGLASS/06.MGS').read()
    assert slot[15424:-218934]==tar.extractfile('MRGLS.BIN').read()
    assert slot[-218934:]==tar.extractfile('splash.bmp').read()
print('H2 board header, version, apps, checksums, Ghost, splash and switcher passed')
