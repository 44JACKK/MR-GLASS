// SPDX-License-Identifier: GPL-3.0-or-later
// Host harness for the actual firmware header, using a bounded mock LCD and file store.
#include <algorithm>
#include <array>
#include <cassert>
#include <cstdint>
#include <cstring>
#include <fstream>
#include <iostream>
#include <memory>
#include <string>
#include <vector>
using Bytes=std::vector<uint8_t>;
Bytes menu_bytes,scene_bytes;
unsigned reads,app_draws,native_labels,blits,rain_draws;
struct Result{
    unsigned n;
    bool is_error(){return !n;}
    unsigned value(){return n;}
    bool is_valid(){return n!=0;}
};
struct File{
    Bytes* src=nullptr;unsigned offset=0;
    Result open(const char16_t* name){
        std::u16string path(name);
        if(path==u"/MRGLS.BIN") src=&menu_bytes;
        else if(path==u"/MRGLASS/01.MGU") src=&scene_bytes;
        else assert(false);
        return {0};
    }
    unsigned size(){return src->size();}
    Result seek(unsigned n){assert(n<size());offset=n;return {1};}
    Result read(void* area,unsigned n){
        ++reads;if(offset+n>size())return {0};
        std::memcpy(area,src->data()+offset,n);offset+=n;return {n};
    }
};
namespace ui {
struct Rect{
 int x=0,y=16,w=120,h=48;
 int left() const{return x;}int right()const{return x+w;}int top()const{return y;}
 int bottom()const{return y+h;}int width()const{return w;}int height()const{return h;}
};
struct ColorRGB888{uint8_t r,g,b;};
struct Color{
 uint16_t value;
 Color(uint16_t v=0):value(v){}
 Color(uint8_t r,uint8_t g,uint8_t b):value((r>>3)<<11|(g>>2)<<5|(b>>3)){}
 static Color white(){return {0xffff};}
};
struct Widget{bool drawn(){return true;}bool hidden(){return false;}};
struct Painter{void fill_rectangle(Rect,Color){}void draw_rectangle(Rect,Color){}};
struct NewButton: Widget{
 Widget* holder{};bool focus{};Rect r{};
 virtual void paint(Painter&){++app_draws;}
 Widget* parent(){return holder;}
 bool has_focus(){return focus;}bool highlighted(){return false;}
 Rect screen_rect(){return r;}
 void paint_mr_glass(Painter&,Color,Color,int side){assert(side==0||(side>=62&&side<=110));++native_labels;}
};
int screen_width=240,screen_height=320;
}
namespace portapack {
struct Display{
 std::array<ui::Color,240*320> image{};
 void draw_pixels(ui::Rect r,const ui::Color* data,int count){
  assert(r.x>=0&&r.y>=16&&r.right()<=240&&r.bottom()<=304&&count==r.w*r.h&&count<=240);
  for(int y=0;y<r.h;++y)std::copy_n(data+y*r.w,r.w,image.begin()+(r.y+y)*240+r.x);
  ++blits;
 }
 void read_pixels(ui::Rect r,std::array<ui::ColorRGB888,40>&){assert(r.y>=16&&r.bottom()<=304);}
 void draw_pixel(std::array<int,2> p,ui::Color){assert(p[0]>=0&&p[0]<240&&p[1]>=16&&p[1]<304);++rain_draws;}
} display;
}
#include "testable.hpp"
Bytes load(const char* file){std::ifstream f(file,std::ios::binary);assert(f);return {std::istreambuf_iterator<char>(f),{}};}
int main(int argc,char**argv){
 using namespace ui;using namespace ui::mr_glass;
 assert(argc==3);
 const Bytes pack=load(argv[1]);scene_bytes=load(argv[2]);
 menu_bytes.assign(pack.begin()+15424,pack.end()-218934);
 Widget grid_view,app;Painter p;Index index;
 assert(index.load()&&index.h.wallpaper==0);activate(&grid_view,true);
 assert(home_columns==index.h.columns);
 const auto cols_before=menu_bytes[8];
 menu_bytes[8]=cols_before==3?2:3;
 activate(&grid_view,true);assert(home_columns==menu_bytes[8]);
 menu_bytes[8]=cols_before;activate(&grid_view,true);assert(home_columns==cols_before);
 for(int m=2;m<=7;m++){
  scene.set(&grid_view,index,m);
  assert(scene.background(&grid_view));
  assert(scene.active() && (scene.highlight()&0x8410)==0x8410);
  const auto normal=scene.style.accent;
  scene.style.accent=0;assert(scene.highlight()==0x8410);
  scene.style.accent=0xffff;assert(scene.highlight()==0xffff);
  scene.style.accent=normal;
  assert(!scene.background(&app));
  const int cols=scene.style.columns,w=240/cols;
  for(int page=0;page<4;page++)for(int i=0;i<cols*6;i++){
   Tile t;t.holder=&grid_view;t.native=true;t.r={w*(i%cols),16+48*(i/cols),w,48};
   for(int focus=0;focus<2;focus++){
    t.focus=focus;
    const unsigned before=native_labels;
    t.paint(p);
    assert(before+1==native_labels);
    const auto pos=scene.base+plane+(i*2+focus)*2*w*48;
    for(int y=0;y<48;++y)assert(!std::memcmp(&portapack::display.image[(t.r.y+y)*240+t.r.x],scene_bytes.data()+pos+2*w*y,w*2));
   }
  }
 }
 const auto count=reads;
 activate(&app,false);Tile unskinned;unskinned.holder=&app;unskinned.paint(p);
 assert(app_draws==1&&reads==count&&!scene.background(&app)&&!scene.active());
 activate(&grid_view,true);
 reinterpret_cast<uint8_t*>(&index.entries[61])[5]|=4;
 scene_bytes[8]^=1;scene.set(&grid_view,index,3);assert(!scene.base&&!scene.raining);scene_bytes[8]^=1;
 scene_bytes[32]=3;scene.set(&grid_view,index,3);assert(!scene.base);scene_bytes[32]=2;
 scene_bytes.pop_back();scene.set(&grid_view,index,3);assert(!scene.base);
 scene.set(&grid_view,index,1);scene.raining=true;
 for(int i=0;i<600;i++)rain.tick();
 assert(rain_draws);auto draws=rain_draws;
 activate(&app,false);rain.tick();assert(draws==rain_draws);
 std::cout<<"Verified "<<native_labels<<" normal/focus tile renders, mismatched and short files, native app isolation and 600 rain frames.\n";
}
