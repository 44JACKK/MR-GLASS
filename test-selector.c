// SPDX-License-Identifier: GPL-3.0-or-later
// Exercise selector.c against in-memory FatFs stubs. No SD card required.
#include <stdio.h>
#include <stdlib.h>
#include <assert.h>
#include <string.h>
#include "selector.c"

#define LEN (64+sizeof thumb+MENU+BMP)
static u8 package[LEN+1],data[7][LEN+1];
static u32 bytes[7],cursor[7];
static int in_use[7],in,out,fail_rename,short_write,painted;
static int directory,stat_error,close_error;
static u8 sample_slot;
#ifndef MRGLASS_LEGACY
static u8 scene[SCENE_SIZE+1];
static u32 scene_len,scene_cursor;
static int scene_open,scene_close_error,scene_unavailable;
#endif
static int file(Path s){
    if(s==slots[sample_slot])return 0;
    for(int i=0;i<2;i++){
        if(s==root[i])return i+1;
        if(s==temp[i])return i+3;
        if(s==backup[i])return i+5;
    }
    for(int i=0;i<SLOTS;i++)if(s==slots[i])return -1;
    abort();
}
static int fsopen(void *h,Path p,u8 mode){
#ifndef MRGLASS_LEGACY
    if(p==scenes[sample_slot]){
        assert(h==output&&mode==READ&&!scene_open);
        if(scene_unavailable)return NO_FILE;
        scene_open=1;scene_cursor=0;return 0;
    }
    assert(!scene_open);
#endif
    int n=file(p);
    if(h==input){assert(mode==READ);if(n<0||!in_use[n]||n==directory)return NO_FILE;in=n;}
    else{assert(h==output&&mode==WRITE_NEW&&n>=3&&n<=4);if(in_use[n])return 8;bytes[n]=0;in_use[n]=1;out=n;}
    cursor[n]=0;return 0;
}
static int fsclose(void *h){
    assert(h==input||h==output);
#ifndef MRGLASS_LEGACY
    if(h==output&&scene_open){scene_open=0;return scene_close_error;}
#endif
    return h==input&&in==close_error;
}
static int fsread(void *h,void *p,u32 n,u32 *got){
#ifndef MRGLASS_LEGACY
    if(h==output){
        assert(scene_open&&scene_cursor<=scene_len);
        if(n>scene_len-scene_cursor)n=scene_len-scene_cursor;
        memcpy(p,scene+scene_cursor,n);*got=n;scene_cursor+=n;return 0;
    }
#endif
    assert(h==input);
    if(n>bytes[in]-cursor[in]) n=bytes[in]-cursor[in];
    memcpy(p,data[in]+cursor[in],n);*got=n;cursor[in]+=n;return 0;
}
static int fswrite(void *h,const void *p,u32 n,u32 *got){
    assert(h==output&&bytes[out]+n<=LEN);
    if(short_write)n--;
    memcpy(data[out]+bytes[out],p,n);*got=n;bytes[out]+=n;return 0;
}
static int fsstat(Path p,void *unused){
    (void)unused;
    if(file(p)==stat_error)return 1;
    return in_use[file(p)]?0:NO_FILE;
}
static int fsdelete(Path p){int n=file(p);assert(n>0);if(!in_use[n])return NO_FILE;in_use[n]=0;return 0;}
static int fsmove(Path a,Path b){
    int i=file(a),j=file(b);assert(i>0&&j>0&&in_use[i]&&!in_use[j]);
    if(fail_rename&&i==4)return 1;
    memcpy(data[j],data[i],bytes[i]);bytes[j]=bytes[i];in_use[i]=0;in_use[j]=1;return 0;
}
static void update(void){}
static void fill(int x,int y,int w,int h,u16 c){
    (void)c;assert(x>=0&&y>=16&&w>0&&h>0&&x+w<=240&&y+h<=320);painted++;
}
static u8 font[95*16];
static void glyph(int x,int y,int w,int h,const u8 *p,u16 fg,u16 bg){
    (void)fg;assert(p>=font&&p<font+sizeof font);fill(x,y,w,h,bg);
}
static void draw(Rect r,const u16 *p,u32 n){assert(n==7680&&p==thumb);fill(r.x,r.y,r.w,r.h,0);}
static u16 width=240,height=320;
#define F(n,f) [n]=(uintptr_t)(f)
static uintptr_t table[]={F(5,fill),F(9,font),F(11,glyph),F(19,update),
 F(20,fsopen),F(21,fsclose),F(22,fsread),F(23,fswrite),F(33,fsdelete),
 F(34,fsmove),F(35,fsstat),F(43,draw),F(46,&height),F(47,&width)};
static void tap(int x,int y){
    int initial=page;
    assert(touch(x,y,0));assert(touch(x,y,0));assert((int)page==initial);
    assert(touch(x,y,2));
}
int main(int argc,char **argv){
    assert(argc==2);
    assert(!strcmp(_standalone_application_information.name,"MR.GLASS"));
    assert(_standalone_application_information.location==0);
    FILE *f=fopen(argv[1],"rb");assert(f&&fread(package,1,LEN+1,f)==LEN);fclose(f);
    assert(header(package));
    memcpy(buf,package,64);buf[17]=1;assert(!header(buf));
    memcpy(buf,package,64);buf[42]=1;assert(!header(buf));
    memcpy(buf,package,64);buf[63]=1;assert(!header(buf));
    memcpy(buf,package+64+sizeof thumb,2048);
    sample_slot=buf[2020]?buf[2020]-1:0;
    assert(sample_slot<SLOTS);selected=sample_slot;
    assert(menu_index(buf));
    const int invalid[]={63,67,95,1920,2022,2028,2047};
    for(size_t j=0;j<sizeof invalid/sizeof invalid[0];j++){
        buf[invalid[j]]=1;assert(!menu_index(buf));buf[invalid[j]]=0;
    }
    memcpy(buf+2016,"MGU1",4);buf[2020]=1+selected;
#ifndef MRGLASS_LEGACY
    assert(menu_index(buf));
#else
    assert(!menu_index(buf));
#endif
    buf[2020]=1+(selected+1)%SLOTS;assert(!menu_index(buf));
    buf[2020]=7;assert(!menu_index(buf));
    buf[2020]=1+selected;buf[2021]=128;assert(!menu_index(buf));
    memcpy(buf,package+LEN-BMP,54);assert(splash_header(buf));
    buf[18]=1;assert(!splash_header(buf));
    int cases=17;
#ifndef MRGLASS_LEGACY
    if(package[64+sizeof thumb+2020]){
        char path[4096];size_t len=strlen(argv[1]);
        assert(len<sizeof path&&len>4&&!strcmp(argv[1]+len-4,".MGS"));
        memcpy(path,argv[1],len+1);path[len-1]='U';
        f=fopen(path,"rb");assert(f&&fread(scene,1,sizeof scene,f)==SCENE_SIZE);fclose(f);
        cases=26;
    }
#endif
    for(int test=0;test<cases;test++){
        memset(in_use,0,sizeof in_use);memset(headers,0,sizeof headers);
        in_use[0]=in_use[1]=in_use[2]=1;bytes[1]=bytes[2]=1;data[1][0]=1;data[2][0]=2;
        memcpy(data[0],package,LEN);bytes[0]=LEN;page=LIST;selected=sample_slot;
        fail_rename=test==1;short_write=test==2;
        if(test==3)bytes[0]--;
        if(test==4)bytes[0]++;
        if(test==5)data[0][LEN-2]^=1;
        if(test==6)data[0][64+sizeof thumb+67]=1;
        if(test==7)data[0][LEN-BMP+18]=1;
        if(test==8)in_use[2]=0;
        if(test==9)in_use[3]=1;
        if(test>=10){
            in_use[5]=in_use[6]=1;bytes[5]=bytes[6]=1;data[5][0]=5;data[6][0]=6;
        }
        if(test==10)in_use[2]=0;
        directory=test==11?2:test==12?6:-1;
        stat_error=test==13?2:test==14?6:-1;
        close_error=test==15?6:-1;
#ifndef MRGLASS_LEGACY
        scene_len=SCENE_SIZE;
        scene_unavailable=test==17;
        if(test==18)scene_len--;
        if(test==19)scene_len++;
        int corrupt=test==20?0:test==21?8:test==22?12:test==23?16:test==24?SCENE_SIZE-1:-1;
        if(corrupt>=0)scene[corrupt]^=1;
        scene_close_error=test==25;
#endif
        initialize(table);paint();assert(compatible&&headers[sample_slot][0]);
        encoder(1);key(3);assert(selected==sample_slot);
        tap(180,295);assert(page==PREVIEW);paint();
        tap(180,295);assert(page==LIST&&bytes[1]==1&&bytes[2]==1);
        key(4);assert(page==PREVIEW);key(1);assert(page==LIST);
        key(4);assert(page==PREVIEW);
        touch(60,295,0);touch(180,295,1);touch(60,295,2);assert(page==PREVIEW);
        touch(115,295,0);touch(60,279,0);touch(60,295,2);assert(page==PREVIEW);
        if(test==8)key(4);else tap(60,295);
        paint();
#ifndef MRGLASS_LEGACY
        assert(!scene_open);
        if(corrupt>=0)scene[corrupt]^=1;
#endif
        if(test>=17){
            assert(page==PAIR_ERROR&&in_use[1]&&in_use[2]&&data[1][0]==1&&data[2][0]==2);
            assert(in_use[5]&&in_use[6]&&data[5][0]==5&&data[6][0]==6);
        }else if(test==0||test==8||test==16){
            assert(page==SAVED&&bytes[1]==MENU&&bytes[2]==BMP);
            assert(!memcmp(data[1],package+64+sizeof thumb,MENU)&&!memcmp(data[2],package+LEN-BMP,BMP));
            assert(in_use[5]&&data[5][0]==1&&in_use[6]==(test!=8));
            if(test!=8)assert(data[6][0]==2);
        }else if(test>=10){
            assert(page==(test==10?RECOVERY:FAILED));
            assert(in_use[5]&&in_use[6]&&data[5][0]==5&&data[6][0]==6);
            assert(in_use[1]&&in_use[2]==(test!=10)&&data[1][0]==1&&data[2][0]==2);
        }else assert(page==FAILED&&data[1][0]==1&&data[2][0]==2&&in_use[1]&&in_use[2]);
        assert(in_use[3]==(test==9)&&!in_use[4]);
    }
    if(cases>17) puts("Paired layer checks passed, including wrong slot, ID, CRC, file length, missing file and failed close.");
    page=LIST;headers[sample_slot][16]=1;painted=0;
    for(int j=0;j<120;j++)event(NULL);
    assert(painted>0);shutdown();int old=painted;
    for(int j=0;j<120;j++)event(NULL);
    assert(painted==old);
    width=300;initialize(table);assert(!compatible);
    puts("SD preflight, stranded backups, directories, double tap, apply, padding, corruption, rollback, rain and screen guard passed.");
}
