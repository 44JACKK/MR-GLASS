// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 44JACKK
// Mayhem standalone_application_api_t v4. No allocation, threads, radio or flash API.
#include <stdbool.h>
#include <stdint.h>

typedef uint8_t u8;
typedef uint16_t u16;
typedef uint32_t u32;
typedef const u16 *Path;
typedef struct { int16_t x,y,w,h; } Rect;
static const uintptr_t *api;
#define CALL(n,ret,...) ((ret (*)(__VA_ARGS__))api[n])
#define box CALL(5,void,int,int,int,int,u16)
#define bitmap CALL(11,void,int,int,int,int,const u8*,u16,u16)
#define dirty CALL(19,void,void)
#define open_sd CALL(20,int,void*,Path,u8)
#define close_sd CALL(21,int,void*)
#define read_sd CALL(22,int,void*,void*,u32,u32*)
#define write_sd CALL(23,int,void*,const void*,u32,u32*)
#define remove_sd CALL(33,int,Path)
#define move_sd CALL(34,int,Path,Path)
#define stat_sd CALL(35,int,Path,void*)
#define pixels CALL(43,void,Rect,const u16*,u32)

enum { SLOTS=6, BMP=218934, MENU=1169408, NO_FILE=4, READ=1, WRITE_NEW=6 };
#ifndef MRGLASS_LEGACY
enum { SCENE_SIZE=128+6*3*240*288*2 };
static Path const scenes[SLOTS]={u"/MRGLASS/01.MGU",u"/MRGLASS/02.MGU",u"/MRGLASS/03.MGU",
                                 u"/MRGLASS/04.MGU",u"/MRGLASS/05.MGU",u"/MRGLASS/06.MGU"};
#endif
static Path const slots[SLOTS]={u"/MRGLASS/01.MGS",u"/MRGLASS/02.MGS",u"/MRGLASS/03.MGS",
                                u"/MRGLASS/04.MGS",u"/MRGLASS/05.MGS",u"/MRGLASS/06.MGS"};
static Path const root[2]={u"/MRGLS.BIN",u"/splash.bmp"};
static Path const temp[2]={u"/MRGLASS/MENU.TMP",u"/MRGLASS/BOOT.TMP"};
static Path const backup[2]={u"/MRGLASS/MENU.BAK",u"/MRGLASS/BOOT.BAK"};
// FatFs FIL and FILINFO are opaque. Mayhem v3.0 uses 512-byte sectors and UTF-16.
static _Alignas(8) u8 input[2048],output[2048],buf[2048];
static u8 headers[SLOTS][64];
static u16 thumb[80*96];
static u32 hash;
static u8 selected,phase,tick;
static bool compatible;
static enum {LIST,PREVIEW,SAVED,FAILED,PAIR_ERROR,RECOVERY} page;

static u32 word(const u8 *p){
    return p[0]|(u32)p[1]<<8|(u32)p[2]<<16|(u32)p[3]<<24;
}
static bool same(const u8 *a,const void *other,u32 n){
    const u8 *b=other;
    for(u32 i=0;i<n;i++) if(a[i]!=b[i]) return false;
    return true;
}
static bool zeroes(const u8 *p,u32 n){
    for(u32 i=0;i<n;i++) if(p[i]) return false;
    return true;
}
static bool ascii(const u8 *p,u32 n){
    for(u32 i=0;i<n;i++) {
        if(!p[i]) return zeroes(p+i,n-i);
        if(p[i]<32||p[i]>126) return false;
    }
    return false;
}
static bool header(const u8 *p){
    return same(p,"MGPACK01",8)&&word(p+8)==MENU&&p[16]<=1&&zeroes(p+17,3)&&
           p[20]&&ascii(p+20,23)&&zeroes(p+43,21);
}
static bool menu_index(const u8 *p){
    if(!same(p,"MRGLS01",8)||(p[8]!=2&&p[8]!=3)||p[9]>8||p[10]>1||
       p[11]!=57||word(p+12)<450||word(p+12)>1600||word(p+40)!=MENU||
       word(p+44)||!ascii(p+48,16)) return false;
    u32 next=2048;
    for(int j=0;j<57;j++){
        const u8 *e=p+64+j*32;
        int m=j<12?1:j<25?2:j<31?3:j<51?4:j<56?5:6;
        int w=m==1?240/p[8]:m==3||m==4?120:80;
        int h=m==1&&p[8]==3?72:48;
        if(e[0]!=m||e[1]!=w||e[2]!=h||e[3]||word(e+4)!=next||!e[8]||
           !ascii(e+8,24)) return false;
        next+=4*w*h;
    }
#ifdef MRGLASS_LEGACY
    return next==MENU&&zeroes(p+64+57*32,5*32);
#else
    if(next!=MENU||!zeroes(p+64+57*32,4*32)) return false;
    // The last reserved entry can bind an optional menu background file.
    // This field contains only a slot number, effects bitmask and CRC32.
    const u8 *tag=p+2016;
    return zeroes(tag,32)||(same(tag,"MGU1",4)&&tag[4]==selected+1&&
            !(tag[5]&128)&&zeroes(tag+6,2)&&zeroes(tag+12,20));
#endif
}
#ifndef MRGLASS_LEGACY
// Read-only preflight. The selected pack remains open on the first handle.
// Reuse the thumbnail after confirmation to avoid an extra on-device buffer.
static bool companion_ok(const u8 *tag){
    if(!tag[0]) return true; // Earlier packs have no companion.
    if(open_sd(output,scenes[selected],READ)) return false;
    const u32 id=word(tag+8);
    static const u8 columns[6]={3,2,2,3,3,2};
    u8 *part=(u8*)thumb;
    u32 got=0,crc=0xffffffffu;
    bool ok=false;
    static const u32 nibble[16]={
        0,0x1db71064,0x3b6e20c8,0x26d930ac,0x76dc4190,0x6b6b51f4,0x4db26158,0x5005713c,
        0xedb88320,0xf00f9344,0xd6d6a3e8,0xcb61b38c,0x9b64c2b0,0x86d3d2d4,0xa00ae278,0xbdbdf21c};
    for(u32 pos=0;pos<SCENE_SIZE;){
        const u32 count=SCENE_SIZE-pos>8192?8192:SCENE_SIZE-pos;
        if(read_sd(output,part,count,&got)||got!=count) goto finish;
        if(pos==0){
            if(!same(part,"MGCARD01",8)||word(part+8)!=id||
               part[12]!=selected+1||!zeroes(part+13,3)) goto finish;
            for(int i=0;i<6;i++){
                const u8 *style=part+16+16*i;
                const u8 side=style[1];
                if(style[0]!=columns[i]||
                   (side&&(columns[i]!=2||side<62||side>110))) goto finish;
            }
        }
        for(u32 i=pos?0:16;i<count;i++){
            crc^=part[i];
            crc=(crc>>4)^nibble[crc&15];
            crc=(crc>>4)^nibble[crc&15];
        }
        pos+=count;
    }
    ok=(~crc==id&&!read_sd(output,part,1,&got)&&!got);
finish:
    return !close_sd(output)&&ok;
}
#endif
static bool splash_header(const u8 *p){
    return same(p,"BM",2)&&word(p+2)==BMP&&!word(p+6)&&word(p+10)==54&&
           word(p+14)==40&&word(p+18)==240&&word(p+22)==304&&
           word(p+26)==(24u<<16|1)&&!word(p+30)&&word(p+34)==BMP-54&&
           !word(p+38)&&!word(p+42)&&!word(p+46)&&!word(p+50);
}
static void digest(const void *data,u32 n){
    const u8 *a=data;
    for(u32 i=0;i<n;i++) hash=(hash^a[i])*16777619u;
}
static bool read_exact(void *p,u32 n){
    u32 got=0;
    return !read_sd(input,p,n,&got)&&got==n;
}
static bool open_preview(void){
    if(open_sd(input,slots[selected],READ)) return false;
    if(!read_exact(buf,64)||!same(buf,headers[selected],64)||!header(buf)||
       !read_exact(thumb,sizeof thumb)){
        close_sd(input);
        return false;
    }
    hash=2166136261u;
    for(int i=12;i<16;i++) buf[i]=0;
    digest(buf,64);
    digest(thumb,sizeof thumb);
    return true;
}
static bool stage(int i){
    u32 size=i?BMP:MENU;
    if(!read_exact(buf,sizeof buf)||!(i?splash_header(buf):menu_index(buf))) return false;
#ifndef MRGLASS_LEGACY
    if(!i&&!companion_ok(buf+2016)){page=PAIR_ERROR;return false;}
#endif
    if(open_sd(output,temp[i],WRITE_NEW)) return false;
    bool ok=true;
    for(u32 pos=0;pos<size;){
        u32 n=size-pos>sizeof buf?sizeof buf:size-pos, wrote=0;
        if((pos&&!read_exact(buf,n))||
           write_sd(output,buf,n,&wrote)||wrote!=n){ok=false;break;}
        digest(buf,n);
        pos+=n;
    }
    if(close_sd(output)) ok=false;
    if(!ok) remove_sd(temp[i]);
    return ok;
}
// FatFs stat also succeeds on directories. Only a file can open for reading.
static bool inspect_file(Path path,bool *present){
    int r=stat_sd(path,buf);
    *present=r==0;
    if(r==NO_FILE) return true;
    if(r||open_sd(input,path,READ)) return false;
    return close_sd(input)==0;
}
// Keep the original roots until both files are closed and the full input passes.
// Never overwrite a stranded backup or a pre-existing temporary file.
static void apply(void){
    page=FAILED;
    if(!open_preview()) return;
    bool menu=stage(0),boot=menu&&stage(1);
    u32 trailing=1;
    bool ok=boot&&hash==word(headers[selected]+12)&&!read_sd(input,buf,1,&trailing)&&!trailing;
    if(close_sd(input)) ok=false;
    int saved=0,installed=0;
    bool active[2],previous[2];
    if(ok){
        // Preflight both pairs before deleting the previous generation.
        for(int i=0;i<2;i++){
            if(!inspect_file(root[i],&active[i])||!inspect_file(backup[i],&previous[i]))
                goto rollback;
            if(!active[i]&&previous[i]){page=RECOVERY;goto rollback;}
        }
        for(int i=0;i<2;i++){
            if(!active[i]) continue;
            if(previous[i]&&remove_sd(backup[i])) goto rollback;
            if(move_sd(root[i],backup[i])) goto rollback;
            saved|=1<<i;
        }
        for(;installed<2;installed++)
            if(move_sd(temp[installed],root[installed])) goto rollback;
        page=SAVED;
        return;
    }
rollback:
    for(int i=0;i<installed;i++) if(remove_sd(root[i])) page=RECOVERY;
    for(int i=0;i<2;i++) if((saved>>i&1)&&move_sd(backup[i],root[i])) page=RECOVERY;
    if(menu&&installed==0) remove_sd(temp[0]);
    if(boot) remove_sd(temp[1]);
}

enum { INK=0xffff, DIM=0x9d38, DARK=0x0863, SURFACE=0x10e5, MINT=0x5f58, WARN=0xfd6c };
static void text(int x,int y,const char *str,u16 fg,u16 bg){
    const u8 *font=(const u8*)api[9];
    for(;*str&&x<=232;str++,x+=8){
        unsigned c=(u8)*str;
        if(c>=32&&c<=126) bitmap(x,y,8,16,font+16*(c-32),fg,bg);
    }
}
static void rain(void){
    for(int j=0;j<9;j++){
        int x=158+9*j,y=(phase*(1+j%3)+j*19)%49;
        box(x,16,8,64,DARK);
        text(x,16+y,(j+phase/4)%2?"1":"0",y>35?MINT:0x35ad,DARK);
    }
}
static void buttons(const char *left,const char *right){
    box(8,280,105,32,SURFACE);text(29,288,left,INK,SURFACE);
    box(119,280,113,32,MINT);text(145,288,right,DARK,MINT);
}
static void paint(void){
    if(!compatible) return;
    box(0,16,240,304,DARK);
    text(12,25,"MR.GLASS",MINT,DARK);
    text(12,48,page==LIST?"Choose a skin":page==PREVIEW?"Preview":"Skin library",INK,DARK);
    if((page==LIST||page==PREVIEW)&&headers[selected][16]) rain();
    if(page==LIST){
        for(int j=0;j<SLOTS;j++){
            int y=80+j*31;
            bool has=headers[j][0]!=0;
            u16 bg=j==selected?MINT:SURFACE,fg=j==selected?DARK:has?INK:DIM;
            box(8,y,224,28,bg);
            char num[]={'0',(char)('1'+j),0};
            text(15,y+6,num,fg,bg);
            text(43,y+6,has?(char*)headers[j]+20:"Empty",fg,bg);
        }
        buttons("Exit","Preview");
    }else if(page==PREVIEW){
        pixels((Rect){80,80,80,96},thumb,80*96);
        text(12,184,(char*)headers[selected]+20,MINT,DARK);
        text(12,210,"Apply to menus and boot?",INK,DARK);
        text(12,229,"Your current design will",DIM,DARK);
        text(12,248,"replace the last backup.",DIM,DARK);
        box(8,280,105,32,MINT);text(40,288,"Apply",DARK,MINT);
        box(119,280,113,32,SURFACE);text(151,288,"Cancel",INK,SURFACE);
    }else{
        if(page==SAVED){
            text(12,104,"Skin applied",MINT,DARK);
            text(12,135,"Exit to see your menus.",INK,DARK);
            text(12,170,"For the boot image, enable",DIM,DARK);
            text(12,190,"Settings > Splash settings",DIM,DARK);
            text(12,210,"and restart the device.",DIM,DARK);
        }else if(page==PAIR_ERROR){
            text(12,104,"Missing or damaged layers",WARN,DARK);
            text(12,135,"Copy the matching .MGS and",INK,DARK);
            text(12,155,".MGU files into MRGLASS.",INK,DARK);
            text(12,195,"Keep both slot numbers.",DIM,DARK);
        }else{
            text(12,108,page==RECOVERY?"Check .BAK files on SD":"Could not apply skin",WARN,DARK);
            text(12,140,"Check the pack, SD space",INK,DARK);
            text(12,158,"and MRGLASS folder.",INK,DARK);
        }
        buttons("Exit","Library");
    }
}
static void initialize(const uintptr_t *table){
    api=table;
    compatible=*(const u16*)api[46]==320&&*(const u16*)api[47]==240;
    if(!compatible) return;
    page=LIST;
    selected=phase=tick=0;
    for(int i=SLOTS-1;i>=0;i--){
        headers[i][0]=headers[i][16]=0;
        if(open_sd(input,slots[i],READ)) continue;
        bool ok=read_exact(headers[i],64)&&header(headers[i]);
        close_sd(input);
        if(!ok) headers[i][0]=headers[i][16]=0;
        else selected=i;
    }
    dirty();
}
static void event(const u32 *events){
    (void)events;
    if(compatible&&(page==LIST||page==PREVIEW)&&headers[selected][16]&&++tick==8){
        tick=0;phase+=3;rain();
    }
}
static void focus(void){if(compatible) dirty();}
static void shutdown(void){compatible=false;}
static void choose(void){
    if(page==LIST){
        if(!headers[selected][0]) return;
        if(open_preview()){close_sd(input);page=PREVIEW;}else page=FAILED;
    }else if(page==PREVIEW){
        box(0,280,240,40,DARK);text(25,288,"Saving to SD...",MINT,DARK);
        apply();
    }else page=LIST;
    dirty();
}
static void back(void){
    if(page==PREVIEW){page=LIST;dirty();}
    else CALL(45,void,void)();
}
static bool encoder(int delta){
    if(!compatible||page!=LIST||!delta) return false;
    selected=(selected+(delta>0?1:SLOTS-1))%SLOTS;
    dirty();return true;
}
static bool key(u8 k){
    if(!compatible) return false;
    if(k==4) choose();
    else if(k==1||k==6) back();
    else if(k==2||k==3) return encoder(k==2?1:-1);
    else return false;
    return true;
}
// Mayhem v3 dispatches Start during hit testing and once more on capture.
// Arm a target on Start and activate exactly once on a matching End.
static int hit(int x,int y){
    if(y>=280&&y<312){
        if(x>=8&&x<113) return 1;
        if(x>=119&&x<232) return 2;
    }
    if(page==LIST&&x>=8&&x<232&&y>=80&&y<266&&(y-80)%31<28)
        return 3+(y-80)/31;
    return 0;
}
static bool touch(int x,int y,u32 type){
    static int target,initial_page;
    if(!compatible) return false;
    int button=hit(x,y);
    if(type==0){
        target=button;
        initial_page=(int)page;
        return y>=16;
    }
    if(type==1&&button!=target) target=0;
    if(type!=2) return true;
    bool armed=target&&button==target&&initial_page==(int)page;
    target=0;
    if(!armed) return true;
    if(button==1){if(page==PREVIEW) choose();else back();}
    else if(button==2){if(page==PREVIEW) back();else choose();}
    else{selected=button-3;dirty();}
    return true;
}
static bool keyboard(u8 k){(void)k;return false;}

struct App {
    u32 version;
    char name[16];
    u16 icon[16];
    u32 color,location;
    void (*init)(const uintptr_t*);
    void (*event)(const u32*);
    void (*shutdown)(void);
    void (*paint)(void);
    bool (*touch)(int,int,u32);
    void (*focus)(void);
    bool (*key)(u8);
    bool (*encoder)(int);
    bool (*keyboard)(u8);
};
#ifdef __arm__
_Static_assert(sizeof(struct App)==96,"Mayhem v4 app descriptor layout");
#endif
__attribute__((section(".standalone_application_information"),used))
const struct App _standalone_application_information={
    4,"MR.GLASS",
    {0x01e0,0x03f0,0x07f8,0x07f8,0x1ffe,0x0e78,0x1150,0x1570,
     0x1164,0x0ecc,0x161e,0x273f,0x4f3e,0x8f7c,0x1f7e,0x3f7f},
    MINT,0,initialize,event,shutdown,paint,touch,focus,key,encoder,keyboard
};
