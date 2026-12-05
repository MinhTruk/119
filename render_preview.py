# -*- coding: utf-8 -*-
"""Rough raster preview of the generated PPTX (geometry + text + bars) so layout can be reviewed
without PowerPoint. Not a substitute for PowerPoint itself; it catches overflow and collisions."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.util import Emu

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, "Mang_xa_hoi_con_dao_hai_luoi_FINAL.pptx")
OUTDIR = os.path.join(HERE, "preview")
os.makedirs(OUTDIR, exist_ok=True)
PPI = 150  # px per inch

FR = {"r": "BeVietnamPro-Regular.ttf", "b": "BeVietnamPro-Bold.ttf"}


def font(size_pt, bold):
    return ImageFont.truetype(os.path.join(HERE, "assets", "fonts", FR["b" if bold else "r"]),
                              max(6, int(round(size_pt / 72.0 * PPI))))


def emu2px(v):
    return int(round(v / 914400.0 * PPI))


def rgb(color, default=(0, 0, 0)):
    try:
        return (color[0], color[1], color[2])
    except Exception:
        return default


def wrap(draw, txt, f, maxw):
    out = []
    for raw in txt.split("\n"):
        words, cur = raw.split(" "), ""
        for w in words:
            t = (cur + " " + w).strip()
            if draw.textlength(t, font=f) <= maxw or not cur:
                cur = t
            else:
                out.append(cur); cur = w
        out.append(cur)
    return out


prs = Presentation(P)
SW, SH = emu2px(prs.slide_width), emu2px(prs.slide_height)

for idx, slide in enumerate(prs.slides, 1):
    img = Image.new("RGB", (SW, SH), "white")
    d = ImageDraw.Draw(img)
    for sh in slide.shapes:
        x, y = emu2px(sh.left or 0), emu2px(sh.top or 0)
        w, h = emu2px(sh.width or 0), emu2px(sh.height or 0)
        t = str(sh.shape_type)
        if "PICTURE" in t:
            try:
                pic = sh.image
                im = Image.open(pc) if False else None
            except Exception:
                im = None
            try:
                from io import BytesIO
                im = Image.open(BytesIO(sh.image.blob)).convert("RGB")
                ct = int(sh.crop_top * im.height); cb = int(sh.crop_bottom * im.height)
                cl = int(sh.crop_left * im.width); cr = int(sh.crop_right * im.width)
                im = im.crop((cl, ct, im.width - cr, im.height - cb)).resize((max(1, w), max(1, h)))
                img.paste(im, (x, y))
            except Exception:
                d.rectangle([x, y, x + w, y + h], outline=(200, 200, 200))
            continue
        if "CHART" in t:
            d.rectangle([x, y, x + w, y + h], outline=(220, 224, 232))
            try:
                ch = sh.chart
                cats = list(ch.plots[0].categories)
                vals = list(ch.plots[0].series[0].values)
                n = len(vals)
                mx = max(vals) if vals else 1
                horiz = "BAR" in str(ch.chart_type)
                f = font(9, False)
                for i, (c, v) in enumerate(zip(cats, vals)):
                    if horiz:
                        bh = (h * 0.7) / n; by = y + h * 0.15 + i * bh
                        bw = (w - 60) * v / (mx * 1.35)
                        d.rectangle([x + 60, by + 4, x + 60 + bw, by + bh - 4], fill=(37, 99, 235))
                        d.text((x + 4, by + bh / 2 - 6), str(c).split("\n")[0][:18], font=f, fill=(20, 33, 61))
                        d.text((x + 64 + bw, by + bh / 2 - 6), f"{v:g}%", font=f, fill=(20, 33, 61))
                    else:
                        bw = (w * 0.7) / n
                        bh = (h - 40) * v / (mx * 1.35)
                        bx = x + w * 0.15 + i * bw
                        d.rectangle([bx + 6, y + h - 24 - bh, bx + bw - 6, y + h - 24], fill=(239, 68, 68))
                        d.text((bx + 10, y + h - 20 - bh - 14), f"{v:g}%", font=f, fill=(20, 33, 61))
                        d.text((bx + 10, y + h - 18), str(c)[:10], font=f, fill=(20, 33, 61))
            except Exception as e:
                d.text((x + 6, y + 6), "chart", fill=(150, 150, 150))
            continue
        # fills / lines
        try:
            if sh.fill.type is not None and sh.fill.type == 1:
                d.rectangle([x, y, x + w, y + h], fill=rgb(sh.fill.fore_color.rgb, (255, 255, 255)))
        except Exception:
            pass
        try:
            ln = sh.line
            if ln.color and ln.color.type is not None:
                lw = max(1, int(round((ln.width.pt if ln.width else 1) / 72 * PPI)))
                c = rgb(ln.color.rgb, (200, 200, 200))
                if sh.shape_type is not None and "CONNECTOR" in str(sh.shape_type):
                    d.line([x, y, x + w, y + h], fill=c, width=lw)
                else:
                    d.rectangle([x, y, x + w, y + h], outline=c, width=lw)
        except Exception:
            pass
        # text
        try:
            tf = sh.text_frame
        except Exception:
            continue
        if not tf.text.strip():
            continue
        ml = emu2px(tf.margin_left or 0); mt = emu2px(tf.margin_top or 0)
        inner_w = w - ml - emu2px(tf.margin_right or 0)
        cy = y + mt
        blocks = []
        for p in tf.paragraphs:
            if not p.runs:
                continue
            r0 = p.runs[0]
            size = r0.font.size.pt if r0.font.size else 18
            bold = bool(r0.font.bold)
            col = rgb(r0.font.color.rgb, (20, 33, 61)) if r0.font.color and r0.font.color.type is not None else (20, 33, 61)
            txt = "".join(r.text for r in p.runs)
            f = font(size, bold)
            lines = wrap(d, txt, f, inner_w)
            ls = p.line_spacing if isinstance(p.line_spacing, float) else 1.0
            lh = size / 72.0 * PPI * 1.22 * ls
            blocks.append((lines, f, col, lh, p.alignment, size))
        total = sum(len(b[0]) * b[3] for b in blocks)
        va = str(tf.vertical_anchor or "TOP")
        if "MIDDLE" in va:
            cy = y + (h - total) / 2
        for lines, f, col, lh, al, size in blocks:
            for l in lines:
                tw = d.textlength(l, font=f)
                tx = x + ml
                if al is not None and "CENTER" in str(al):
                    tx = x + ml + (inner_w - tw) / 2
                elif al is not None and "RIGHT" in str(al):
                    tx = x + ml + (inner_w - tw)
                d.text((tx, cy), l, font=f, fill=col)
                cy += lh
            cy += size / 72.0 * PPI * 0.15
        if cy > y + h + 10 and tf.text.strip():
            d.rectangle([x, y, x + w, y + h], outline=(255, 0, 0), width=2)

    img.save(os.path.join(OUTDIR, f"slide-{idx:02d}.png"))

# contact sheet
cols, rows = 3, 6
tw, th = SW // 3, SH // 3
sheet = Image.new("RGB", (cols * tw + 40, rows * th + 60), "white")
for i in range(1, 18):
    im = Image.open(os.path.join(OUTDIR, f"slide-{i:02d}.png")).resize((tw - 8, th - 8))
    cx = ((i - 1) % cols) * tw + 8
    cy = ((i - 1) // cols) * th + 8
    sheet.paste(im, (cx, cy))
sheet.save(os.path.join(OUTDIR, "contact-sheet.png"))
print("rendered", len(prs.slides._sldIdLst), "slides ->", OUTDIR)
