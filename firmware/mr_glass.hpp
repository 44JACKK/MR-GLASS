// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 44JACKK. MR GLASS Beta V2, 2026-12-28.
#pragma once
#include "file.hpp"
#include "ui_widget.hpp"
#include "portapack.hpp"
#include <cstring>
#include <memory>

namespace ui::mr_glass {
constexpr auto path = u"/MRGLS.BIN";
constexpr uint32_t wallpaper_size = 240u * 304 * 2;
constexpr uint32_t footer_size = 36;
struct Header {
    char magic[8];
    uint8_t columns, steps, fade, count;
    uint16_t duration, footer;
    uint8_t colors[8][3];
    uint32_t size;
    uint32_t wallpaper;
    char caption[16];
};
struct Entry {
    uint8_t menu, w, h, motion;
    uint32_t start;
    char name[24];
};
static_assert(sizeof(Header) == 64 && sizeof(Entry) == 32 && sizeof(Color) == 2);
inline bool read_bytes(File& f, void* dest, uint32_t count) {
    auto result = f.read(dest, count);
    return !result.is_error() && result.value() == count;
}
inline bool begin(File& f, Header& h) {
    if (screen_width != 240 || screen_height != 320 || f.open(path).is_valid()) return false;
    return read_bytes(f, &h, sizeof(h)) && std::memcmp(h.magic, "MRGLS01", 8) == 0 &&
           (h.columns == 2 || h.columns == 3) && h.count <= 62 && h.steps <= 8 &&
           h.duration >= 450 && h.duration <= 1600 && h.size >= 2048 &&
           h.size <= 3 * 1024 * 1024 && h.size == f.size() &&
           h.footer <= 1 && (!h.footer || h.wallpaper) &&
           (!h.wallpaper || (h.wallpaper >= 2048 && h.wallpaper <= h.size &&
                             h.size - h.wallpaper == wallpaper_size + h.footer * footer_size));
}
inline unsigned home_columns = 2;
struct Index {
    Header h{};
    Entry entries[62]{};
    bool load() {
        File f;
        if (!begin(f, h) || !read_bytes(f, entries, sizeof(entries))) return false;
        uint32_t pos = 2048;
        for (int i = 0; i < h.count; ++i) {
            auto& e = entries[i];
            if (e.name[23] || e.motion > 1 || e.start != pos || e.menu < 1 || e.menu > 6 ||
                (e.w != 80 && e.w != 120) || (e.h != 48 && e.h != 72)) return false;
            pos += 4u * e.w * e.h;
        }
        return pos == (h.wallpaper ? h.wallpaper : h.size);
    }
    const Entry* find(uint8_t menu, const std::string& label) const {
        for (int i = 0; i < h.count; ++i)
            if (entries[i].menu == menu && label == entries[i].name) return &entries[i];
        return nullptr;
    }
};
// Only the outermost active view owns a background. Child repaints, the
// navigation container and custom painters never read this bitmap.
inline const Widget* owner = nullptr;

inline char home_label[16]{};
inline char home_tagline[9]{};
inline bool printable(const char* text, size_t length) {
    for (size_t i = 0; i < length; ++i) {
        if (!text[i]) return true;
        if (text[i] < ' ' || text[i] > '~') return false;
    }
    return false;
}
inline void activate(const Widget* view, bool home) {
    owner = view;
    if (!home) return;

    home_columns = 2;
    home_label[0] = 0;
    home_tagline[0] = 0;
    auto index = std::make_unique<Index>();
    if (!index->load()) return;
    const auto& h = index->h;
    home_columns = h.columns;

    if (!h.caption[15] && printable(h.caption, sizeof(h.caption)))
        std::memcpy(home_label, h.caption, sizeof(home_label));
    if (h.footer) {
        File f;
        char text[footer_size];
        if (!f.open(path).is_valid() && f.size() == h.size && !f.seek(h.size - footer_size).is_error() &&
            read_bytes(f, text, footer_size) && printable(text, footer_size))
            std::memcpy(home_tagline, text, sizeof(home_tagline) - 1);
    }
}
// Keep the LCD buffer to 480 bytes. Reopen on each full view paint so
// navigating into an SD utility never leaves an open file behind.
inline bool blit(File& f, uint32_t pos, const Rect& r) {
    const int w = r.width(), h = r.height(), rows = w == 240 ? 1 : 2;
    if (f.seek(pos).is_error()) return false;
    Color lines[240];
    for (int y = 0; y < h; y += rows) {
        if (!read_bytes(f, lines, 2 * w * rows)) return false;
        portapack::display.draw_pixels({r.left(), r.top()+y, w, rows}, lines, w*rows);
    }
    return true;
}

// The active grid is explicitly registered by an opt-in Mayhem menu.
// The base View and all app painters stay unchanged.
struct Surface {
    uint8_t columns, side;
    uint16_t text, icon, selected, accent;
    uint8_t reserved[6];
};
static_assert(sizeof(Surface)==16);
constexpr uint32_t plane=240*288*2;
constexpr uint32_t stride=3*plane;
constexpr uint32_t scene_size=128+6*stride;
struct Scene {
    Widget* grid{};
    uint32_t base{},id{};
    uint8_t slot{};
    Surface style{};
    bool raining{};
    uint16_t home_accent{0x8efb};
    bool active() const {return grid && grid==owner;}
    // Lift the accent towards white so dark user colours remain readable on black.
    uint16_t highlight() const {
        const uint16_t c=base?style.accent:home_accent;
        const unsigned r=(c>>11), g=(c>>5)&63U, b=c&31U;
        return static_cast<uint16_t>(((16+r/2)<<11)|((32+g/2)<<5)|(16+b/2));
    }
    void reset(){*this=Scene{};}
    bool open(File& f) const {
        if (!base || slot>6) return false;
        char16_t file[]=u"/MRGLASS/00.MGU";
        file[10]+=slot;
        struct { char magic[8]; uint32_t id; uint8_t slot,pad[3]; } header{};
        return !f.open(file).is_valid() && f.size()==scene_size &&
            read_bytes(f,&header,16) && !std::memcmp(header.magic,"MGCARD01",8) &&
            header.id==id && header.slot==slot;
    }
    void set(Widget* view,const Index& index,uint8_t menu) {
        if (view!=owner) return;
        reset();
        if (menu<1 || menu>7 || index.h.count!=57) return;
        grid=view;
        if (index.h.steps>0 && index.h.steps<=8) {
            const auto* c=index.h.colors[index.h.steps-1];
            home_accent=static_cast<uint16_t>(((c[0]>>3)<<11)|((c[1]>>2)<<5)|(c[2]>>3));
        }
        // The last entry is unused by the legacy exporter. No path is supplied by a pack.
        const auto* tag=reinterpret_cast<const uint8_t*>(&index.entries[61]);
        if(std::memcmp(tag,"MGU1",4) || tag[4]>6) return;
        slot=tag[4];
        raining=(tag[5] & (1u<<(menu-1)))!=0;
        std::memcpy(&id,tag+8,4);
        if(menu==1) {raining=raining && index.h.columns==2;return;}
        const uint32_t i=menu-2;
        base=128+i*stride;
        File f;
        if(!open(f) || f.seek(16+16*i).is_error() || !read_bytes(f,&style,sizeof style) ||
           style.columns!=((menu==3||menu==4||menu==7)?2:3) ||
           (style.side&&(style.columns!=2||style.side<62||style.side>110))) {
            base=0;style={};
        }
        raining=raining && style.side>=62 && style.side<=96;
    }
    bool background(const Widget* w) const {
        if (!base || w!=grid || grid!=owner) return false;
        File f;
        return open(f)&&blit(f,base,{0,16,240,288});
    }
};
inline Scene scene{};
// Save only the small on-screen rectangles behind falling digits.
// Animation belongs to this grid, ceases on navigation and never runs in app views.
struct Rain {
    struct Drop {
        std::array<ColorRGB888,40> saved{};
        uint16_t y{};
    };
    Drop drops[4]{};
    uint8_t phase{};
    void forget(){for(auto& d:drops)d.y=0;}
    void tick() {
        if (!scene.raining || !scene.grid || scene.grid!=owner ||
            !scene.grid->drawn() || scene.grid->hidden()) {forget();return;}
        constexpr uint8_t zero[]={14,17,17,17,17,17,14,0};
        constexpr uint8_t one[]={4,6,4,4,4,4,14,0};
        for(unsigned i=0;i<4;++i){
            auto& d=drops[i];
            const int x=106+8*i;
            if(d.y){
                Color colors[40];
                for(unsigned j=0;j<40;++j){
                    const auto& c=d.saved[j];
                    colors[j]=Color{c.r,c.g,c.b};
                }
                portapack::display.draw_pixels({x,d.y,5,8},colors,40);
            }
            d.y=16+(phase*(3+i)+i*59)%280;
            portapack::display.read_pixels({x,d.y,5,8},d.saved);
            const auto* bits=((phase/6+i)&1)?one:zero;
            for(int row=0;row<8;row++) for(int col=0;col<5;col++)
                if(bits[row]&(1<<col))
                    portapack::display.draw_pixel({x+col,d.y+row},Color{uint16_t(i&1?0x7ffa:0x364d)});
        }
        ++phase;
    }
};
inline Rain rain{};
class Tile final : public NewButton {
   public:
    uint32_t start{0};
    bool native{false};
    void paint(Painter& p) override {
        const auto r=screen_rect();
        const int w=r.width(),h=r.height();
        const bool selected=has_focus()||highlighted();
        if(parent()!=owner||r.top()<16||r.left()<0||r.right()>240||r.bottom()>304||
           (w!=80&&w!=120)||(h!=48&&h!=72)) {NewButton::paint(p);return;}
        const auto pos=start+(selected?2*w*h:0);
        if(start&&!native){
            File f;
            if(!f.open(path).is_valid()&&f.size()>=pos+2u*w*h&&blit(f,pos,r)) return;
        }
        if(native && scene.grid==owner){
            const auto& s=scene.style;
            if(scene.base && h==48 && s.columns*w==240 && r.left()%w==0 && (r.top()-16)%48==0){
                const int slot=(r.top()-16)/48*s.columns+r.left()/w;
                const auto offset=scene.base+plane+slot*4*w*h+(selected?2*w*h:0);
                File f;
                if(scene.open(f)&&blit(f,offset,r)){
                    paint_mr_glass(p,Color{selected?s.selected:s.icon},Color{selected?s.selected:s.text},s.side);
                    return;
                }
            }
            // Legacy data or missing companion. Always keep native actions and labels usable.
            p.fill_rectangle(r,Color{uint16_t(selected?0x1b54:0x1084)});
            p.draw_rectangle(r,Color{uint16_t(selected?0x9fff:0x2968)});
            paint_mr_glass(p,Color::white(),Color::white(),0);
            return;
        }
        NewButton::paint(p);
    }
};
} // namespace ui::mr_glass
