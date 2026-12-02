# -*- coding: utf-8 -*-
"""Builds Mang_xa_hoi_con_dao_hai_luoi_FINAL.pptx (17 slides, 16:9, native/editable)."""
import json, os, sys
from PIL import ImageFont
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LABEL_POSITION
from pptx.oxml.ns import qn
import qrcode
from qrcode.constants import ERROR_CORRECT_H

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "Mang_xa_hoi_con_dao_hai_luoi_FINAL.pptx")

WHITE = RGBColor(0xFF, 0xFF, 0xFF)
BLUE = RGBColor(0x25, 0x63, 0xEB)
RED = RGBColor(0xEF, 0x44, 0x44)
NAVY = RGBColor(0x14, 0x21, 0x3D)
LBLUE = RGBColor(0xEF, 0xF6, 0xFF)
LRED = RGBColor(0xFE, 0xF2, 0xF2)


def mix(c1, c2, t):
    """Blend c1 toward c2 by t (0..1). Used for tints inside the fixed palette."""
    return RGBColor(*[int(round(a + (b - a) * t)) for a, b in zip(c1, c2)])


HAIR = mix(NAVY, WHITE, 0.86)
MUTED = mix(NAVY, WHITE, 0.42)
FONT = "Be Vietnam Pro"

W, H = 13.333, 7.5
ML, CW = 0.7, 11.93

FONT_FILES = {
    (False, False): "BeVietnamPro-Regular.ttf",
    (False, True): "BeVietnamPro-SemiBold.ttf",
    (True, False): "BeVietnamPro-Bold.ttf",
    (True, True): "BeVietnamPro-ExtraBold.ttf",
}
_fcache = {}
FIT_LOG = []


def _pil_font(size, bold, heavy=False):
    key = (size, bold, heavy)
    if key not in _fcache:
        name = FONT_FILES[(bold, heavy)] if (bold, heavy) in FONT_FILES else FONT_FILES[(bold, False)]
        _fcache[key] = ImageFont.truetype(os.path.join(HERE, "assets", "fonts", name), int(round(size * 4)))
    return _fcache[key]


def measure_lines(text, size, width_in, bold, heavy):
    f = _pil_font(size, bold, heavy)
    maxw = width_in * 72 * 4  # px at 4x scale
    lines = []
    for raw in text.split("\n"):
        words, cur = raw.split(" "), ""
        for wd in words:
            trial = (cur + " " + wd).strip()
            if f.getlength(trial) <= maxw or not cur:
                cur = trial
            else:
                lines.append(cur)
                cur = wd
        lines.append(cur)
    widest = max((f.getlength(l) for l in lines), default=0) / 4.0
    return len(lines), widest


def check_fit(label, text, size, w, h, bold, heavy, spacing=1.0, margins=(0, 0, 0, 0)):
    inner_w = w - margins[0] - margins[1]
    n, widest = measure_lines(text, size, inner_w, bold, heavy)
    needed = n * size * 1.22 * spacing / 72.0
    if needed > h * 1.03 or widest > inner_w * 72 + 1.0:
        FIT_LOG.append({"label": label, "lines": n, "needed_in": round(needed, 2),
                        "box_in": round(h, 2), "widest_pt": round(widest, 1),
                        "inner_pt": round(inner_w * 72, 1), "text": text[:60]})


# ---------------------------------------------------------------- primitives
def solid(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color


def noline(shape):
    shape.line.fill.background()


def noshadow(shape):
    shape.shadow.inherit = False


def rect(slide, x, y, w, h, fill=None, line=None, lw=1.0, radius=None):
    shp = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE,
        Inches(x), Inches(y), Inches(w), Inches(h))
    if radius:
        shp.adjustments[0] = radius
    noshadow(shp)
    if fill is None:
        shp.fill.background()
    else:
        solid(shp, fill)
    if line is None:
        noline(shp)
    else:
        shp.line.color.rgb = line
        shp.line.width = Pt(lw)
    shp.text_frame.word_wrap = True
    return shp


def line(slide, x1, y1, x2, y2, color=HAIR, lw=1.0, arrow=False, dash=None):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    c.line.color.rgb = color
    c.line.width = Pt(lw)
    if dash:
        c.line.dash_style = dash
    if arrow:
        ln = c.line._get_or_add_ln()
        e = ln.makeelement(qn("a:tailEnd"), {"type": "triangle", "w": "med", "len": "med"})
        ln.append(e)
    return c


def text(slide, x, y, w, h, runs, size=14, color=NAVY, bold=False, heavy=False,
         align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, track=0, label="", spacing=1.0,
         space_after=0, margins=(0, 0, 0, 0)):
    """runs: str or list of (str, dict) segments; dict may override size/color/bold."""
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = anchor
    tf.margin_left = Inches(margins[0]); tf.margin_right = Inches(margins[1])
    tf.margin_top = Inches(margins[2]); tf.margin_bottom = Inches(margins[3])
    lines = runs.split("\n") if isinstance(runs, str) else None
    segments = runs if isinstance(runs, list) else None
    if lines is None:
        # single paragraph, multiple segments
        p = tf.paragraphs[0]
        p.alignment = align
        for seg, ov in segments:
            r = p.add_run(); r.text = seg
            r.font.name = FONT
            r.font.size = Pt(ov.get("size", size))
            r.font.bold = ov.get("bold", bold)
            r.font.color.rgb = ov.get("color", color)
            if track:
                r.font._rPr.set("spc", str(int(track)))
        if space_after:
            p.space_after = Pt(space_after)
        p.line_spacing = spacing
    else:
        for i, l in enumerate(lines):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.alignment = align
            p.line_spacing = spacing
            if space_after:
                p.space_after = Pt(space_after)
            r = p.add_run(); r.text = l
            r.font.name = FONT
            r.font.size = Pt(size)
            r.font.bold = bold
            r.font.color.rgb = color
            if track:
                r.font._rPr.set("spc", str(int(track)))
    text_plain = runs if isinstance(runs, str) else "".join(s for s, _ in runs)
    check_fit(label or text_plain[:30], text_plain, size, w, h, bold, heavy, spacing, margins)
    return box


def link(shape, url):
    shape.click_action.hyperlink.address = url
    return shape


def bullet(slide, x, y, w, h, items, size=13, color=NAVY, gap=0.30, dot=MUTED, label=""):
    """Simple bulleted list: small square marker + text, one paragraph each."""
    for i, it in enumerate(items):
        yy = y + i * gap
        rect(slide, x, yy + size / 72 * 0.42, 0.055, 0.055, fill=dot)
        text(slide, x + 0.2, yy - 0.03, w - 0.2, h, it, size=size, color=color,
             label=f"{label}-b{i}")


def page_no(slide, n):
    text(slide, 12.05, 6.98, 0.6, 0.25, f"{n:02d}", size=9.5, color=MUTED,
         align=PP_ALIGN.RIGHT)


def eyebrow(slide, y, s, color=BLUE):
    text(slide, ML, y, 8.0, 0.25, s, size=9.5, color=color, bold=True, track=180)


def source(slide, y, s, w=CW):
    return text(slide, ML, y, w, 0.5, s, size=9, color=MUTED, spacing=1.12)


def new_slide(prs):
    return prs.slides.add_slide(prs.slide_layouts[6])


def chart_base(gf, hbar=False, number_format='0"%"', label_size=11, cat_size=10.5,
               color=BLUE, cat_w=2.6):
    ch = gf.chart
    ch.font.name = FONT
    ch.font.size = Pt(cat_size)
    ch.font.color.rgb = NAVY
    ch.has_legend = False
    ch.has_title = False
    plot = ch.plots[0]
    plot.gap_width = 55
    plot.has_data_labels = True
    dl = plot.data_labels
    dl.number_format = number_format
    dl.number_format_is_linked = False
    dl.font.size = Pt(label_size)
    dl.font.bold = True
    dl.font.name = FONT
    dl.font.color.rgb = color
    dl.position = XL_LABEL_POSITION.OUTSIDE_END
    s = plot.series[0]
    s.format.fill.solid()
    s.format.fill.fore_color.rgb = color
    s.format.line.fill.background()
    ca = ch.category_axis
    ca.has_major_gridlines = False
    ca.format.line.fill.background()
    ca.tick_labels.font.size = Pt(cat_size)
    ca.tick_labels.font.name = FONT
    ca.tick_labels.font.color.rgb = NAVY
    va = ch.value_axis
    va.has_major_gridlines = False
    va.visible = False
    va.maximum_scale = 100
    va.minimum_scale = 0
    if hbar:
        sc = ca._element.find(qn("c:scaling"))
        sc.find(qn("c:orientation")).set("val", "maxMin")
    return ch


# ---------------------------------------------------------------- QR
def make_qr(url, name):
    qr = qrcode.QRCode(version=None, error_correction=ERROR_CORRECT_H, box_size=12, border=1)
    qr.add_data(url)
    qr.make(fit=True)
    p = os.path.join(HERE, "assets", "qr", name + ".png")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    qr.make_image(fill_color="#14213D", back_color="white").save(p)
    return p


# ---------------------------------------------------------------- deck
prs = Presentation()
prs.slide_width = Inches(W)
prs.slide_height = Inches(H)

# ============================================================ 01 COVER
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 1.15, "BÀI THUYẾT TRÌNH  ·  GIÁO DỤC CÔNG DÂN SỐ  ·  THPT")
text(s, 0.7, 1.75, 7.0, 3.35,
     [("MẠNG XÃ HỘI\n", {"size": 56, "bold": True, "color": NAVY}),
      ("LÀ CON DAO\n", {"size": 56, "bold": True, "color": NAVY}),
      ("HAI ", {"size": 56, "bold": True, "color": BLUE}),
      ("LƯỠI?", {"size": 56, "bold": True, "color": RED})],
     spacing=0.94, label="cover-title")
text(s, 0.7, 5.05, 6.2, 0.5, "Một góc nhìn đa chiều từ thế hệ trẻ.", size=20, color=MUTED)
line(s, 0.7, 5.75, 6.8, 5.75, HAIR, 1)
text(s, 0.7, 5.95, 6.4, 0.6,
     "Nhóm thực hiện: [Tên nhóm]   ·   Lớp: [Lớp]   ·   [Ngày trình bày]",
     size=11, color=MUTED, spacing=1.25)

# phone
ph_x, ph_y, ph_w, ph_h = 9.55, 1.2, 1.6, 3.85
rect(s, ph_x, ph_y, ph_w, ph_h, fill=NAVY, radius=0.14)
rect(s, ph_x + 0.09, ph_y + 0.14, ph_w - 0.18, ph_h - 0.28, fill=WHITE, radius=0.10)
rect(s, ph_x + 0.55, ph_y + 0.05, 0.5, 0.05, fill=WHITE, radius=0.5)
# screen split
rect(s, ph_x + 0.09, ph_y + 0.14, (ph_w - 0.18) / 2, ph_h - 0.28, fill=LBLUE)
rect(s, ph_x + 0.09 + (ph_w - 0.18) / 2, ph_y + 0.14, (ph_w - 0.18) / 2, ph_h - 0.28, fill=LRED)
line(s, ph_x + 0.09 + (ph_w - 0.18) / 2, ph_y + 0.14, ph_x + 0.09 + (ph_w - 0.18) / 2,
     ph_y + ph_h - 0.14, HAIR, 1)
# content bars inside the screen
for i, (yy, ww) in enumerate([(0.55, 0.72), (1.05, 0.5), (1.85, 0.66), (2.35, 0.42)]):
    rect(s, ph_x + 0.19, ph_y + yy, ww, 0.055, fill=mix(NAVY, WHITE, 0.72))
    rect(s, ph_x + ph_w - 0.19 - ww, ph_y + yy, ww, 0.055, fill=mix(RED, WHITE, 0.72))

bl = [("Kết nối", 2.15), ("Tri thức", 2.80), ("Sáng tạo", 3.45)]
rl = [("Áp lực", 2.15), ("Tin giả", 2.80), ("Bắt nạt", 3.45)]
for lab, yy in bl:
    line(s, 8.98, yy + 0.11, ph_x, yy + 0.11, BLUE, 1.25)
    rect(s, 8.98, yy + 0.075, 0.07, 0.07, fill=BLUE)
    text(s, 7.05, yy - 0.02, 1.85, 0.28, lab, size=13, color=BLUE, bold=True, align=PP_ALIGN.RIGHT)
for lab, yy in rl:
    line(s, ph_x + ph_w, yy + 0.11, 12.35, yy + 0.11, RED, 1.25)
    rect(s, 12.28, yy + 0.075, 0.07, 0.07, fill=RED)
    text(s, 12.5, yy - 0.02, 0.75, 0.28, lab, size=13, color=RED, bold=True)
text(s, 7.9, 5.3, 5.0, 0.3, "Một thiết bị. Hai hướng đi.", size=11, color=MUTED, align=PP_ALIGN.LEFT)

# ============================================================ 02 HOOK
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.75, "CÂU HỎI MỞ ĐẦU  /  01")
text(s, 0.7, 1.15, 11.5, 2.0,
     "Bạn mở mạng xã hội vì muốn giải trí,\nhay vì đã thành thói quen?",
     size=40, color=NAVY, bold=True, spacing=1.06, label="hook-q")
text(s, 0.7, 3.35, 8.0, 0.35, "Chọn một dòng đúng nhất với bạn.", size=14, color=MUTED)

opts = [("A", "Tôi sử dụng để học tập."),
        ("B", "Tôi sử dụng để kết nối và giải trí."),
        ("C", "Đôi lúc tôi không biết mình đang sử dụng vì điều gì.")]
for i, (k, t) in enumerate(opts):
    x = 0.7 + i * 3.98
    rect(s, x, 3.95, 3.72, 1.85, fill=LBLUE)
    rect(s, x, 3.95, 3.72, 0.055, fill=BLUE)
    text(s, x + 0.28, 4.2, 0.6, 0.5, k, size=22, color=BLUE, bold=True, heavy=True)
    text(s, x + 0.28, 4.78, 3.15, 0.9, t, size=14.5, color=NAVY, spacing=1.3, label=f"opt{i}")

line(s, 0.7, 6.25, 12.63, 6.25, HAIR, 1)
text(s, 0.7, 6.42, 9.0, 0.3, "Giơ tay để chọn. Chưa có kết luận ở slide này.",
     size=12, color=MUTED)
page_no(s, 2)

# ============================================================ 03 YOUTH DIGITAL
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.72, "BỐI CẢNH  /  02")
text(s, 0.7, 1.02, 11.2, 1.0, "Người trẻ đang sống trong một thế giới kết nối.",
     size=34, color=NAVY, bold=True, label="s3-title")
line(s, 0.7, 2.05, 12.63, 2.05, HAIR, 1)

# left chart: internet
text(s, 0.7, 2.2, 5.6, 0.3, "TỶ LỆ SỬ DỤNG INTERNET  ·  TRẺ 12–17 TUỔI",
     size=10, color=BLUE, bold=True, track=110)
cd = CategoryChartData()
cd.categories = ["12–17 tuổi", "14–15 tuổi", "16–17 tuổi"]
cd.add_series("Tỷ lệ sử dụng Internet (%)", (89, 93, 97))  # headroom set below
gf = s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED, Inches(0.55), Inches(2.45),
                        Inches(5.6), Inches(2.5), cd)
ch1 = chart_base(gf, hbar=True, color=BLUE, cat_w=1.4)
ch1.value_axis.maximum_scale = 120
link(text(s, 0.7, 5.0, 5.6, 0.3, "Nguồn: UNICEF Việt Nam / UNICEF Innocenti, 2022.", size=9,
          color=MUTED), "https://www.unicef.org/innocenti/media/4181/file/DH-Viet-Nam-Report-2022.pdf")

# right chart: social media
text(s, 7.1, 2.2, 5.5, 0.3, "TỶ LỆ THAM GIA MẠNG XÃ HỘI",
     size=10, color=NAVY, bold=True, track=110)
cd = CategoryChartData()
cd.categories = ["16–18 tuổi", "19–24 tuổi"]
cd.add_series("Tỷ lệ tham gia mạng xã hội (%)", (95.7, 97.7))
gf = s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED, Inches(6.95), Inches(2.45),
                        Inches(5.6), Inches(2.0), cd)
ch2 = chart_base(gf, hbar=True, number_format='0.0"%"', color=NAVY, cat_w=2.0)
ch2.value_axis.maximum_scale = 120
link(text(s, 7.1, 4.5, 5.6, 0.3, "Nguồn: Tổng cục Thống kê, Niên giám Thống kê Việt Nam 2024.", size=9,
          color=MUTED),
     "https://www.nso.gov.vn/wp-content/uploads/2026/01/NG-TONG-CUC-2024_OKIN_Final.pdf")

line(s, 0.7, 5.38, 12.63, 5.38, HAIR, 1)
text(s, 0.7, 5.52, 11.9, 0.55,
     "Mạng xã hội không còn đứng ngoài cuộc sống của giới trẻ.",
     size=20, color=NAVY, bold=True, label="s3-msg")
source(s, 6.15,
       "Hai chỉ số đo hai khái niệm khác nhau: “sử dụng Internet” không đồng nghĩa với “tham gia mạng xã hội”. "
       "Số liệu Internet: trẻ 12–17 tuổi tại Việt Nam (UNICEF, 2022). Số liệu mạng xã hội: nhóm tuổi 16–18 và 19–24 (NSO, 2024).")
page_no(s, 3)

# ============================================================ 04 DIAGRAM
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.62, "SƠ ĐỒ  /  03")
text(s, 0.7, 0.9, 11.2, 0.6, "Một nền tảng, hai kết quả", size=30, color=NAVY, bold=True)

CX = 6.667
root = rect(s, CX - 1.75, 1.5, 3.5, 0.52, fill=NAVY, radius=0.06)
text(s, CX - 1.75, 1.5, 3.5, 0.52, "MẠNG XÃ HỘI", size=14, color=WHITE, bold=True,
     align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, track=120)
line(s, CX, 2.02, CX, 2.34, MUTED, 1.25)
text(s, CX - 2.2, 2.34, 4.4, 0.3, "CÁCH CHÚNG TA SỬ DỤNG", size=11, color=MUTED,
     align=PP_ALIGN.CENTER, track=150)

LBL, RBL = 3.35, 9.98
line(s, CX, 2.62, CX, 2.78, MUTED, 1.25)
line(s, CX, 2.78, LBL, 2.78, BLUE, 1.5)
line(s, CX, 2.78, RBL, 2.78, RED, 1.5)
line(s, LBL, 2.78, LBL, 3.0, BLUE, 1.5, arrow=True)
line(s, RBL, 2.78, RBL, 3.0, RED, 1.5, arrow=True)

hdr1 = rect(s, LBL - 1.2, 3.0, 2.4, 0.5, fill=LBLUE)
text(s, LBL - 1.2, 3.0, 2.4, 0.5, "POSITIVE", size=13, color=BLUE, bold=True, heavy=True,
     align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, track=140)
hdr2 = rect(s, RBL - 1.2, 3.0, 2.4, 0.5, fill=LRED)
text(s, RBL - 1.2, 3.0, 2.4, 0.5, "NEGATIVE", size=13, color=RED, bold=True, heavy=True,
     align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, track=140)

pos = ["Kết nối", "Học tập", "Sáng tạo", "Cơ hội", "Chia sẻ"]
neg = ["Phụ thuộc", "Sao nhãng", "Bắt nạt", "Tin giả", "Áp lực"]
y0, ph, gp = 3.72, 0.4, 0.15
for i, item in enumerate(pos):
    yy = y0 + i * (ph + gp)
    line(s, LBL, yy - gp, LBL, yy, BLUE if i else BLUE, 1.25, dash=None)
    rect(s, LBL - 1.1, yy, 2.2, ph, fill=WHITE, line=mix(BLUE, WHITE, 0.55), lw=1)
    text(s, LBL - 1.1, yy, 2.2, ph, item, size=13, color=BLUE, align=PP_ALIGN.CENTER,
         anchor=MSO_ANCHOR.MIDDLE, bold=True)
for i, item in enumerate(neg):
    yy = y0 + i * (ph + gp)
    line(s, RBL, yy - gp, RBL, yy, RED, 1.25)
    rect(s, RBL - 1.1, yy, 2.2, ph, fill=WHITE, line=mix(RED, WHITE, 0.55), lw=1)
    text(s, RBL - 1.1, yy, 2.2, ph, item, size=13, color=RED, align=PP_ALIGN.CENTER,
         anchor=MSO_ANCHOR.MIDDLE, bold=True)

text(s, 0.7, 6.5, 11.9, 0.55,
     "Cùng một nền tảng, nhưng không phải ai cũng nhận được cùng một kết quả.",
     size=17, color=NAVY, bold=True)
page_no(s, 4)

# ============================================================ 05 BRIGHT SIDE
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.72, "MẶT TÍCH CỰC  /  04")
text(s, 0.7, 1.02, 8.5, 0.8, "Cánh cửa của cơ hội", size=36, color=NAVY, bold=True)
text(s, 9.2, 1.16, 3.45, 0.6, "Bốn lợi ích phổ biến\nở người trẻ.", size=11.5, color=MUTED,
     spacing=1.3, align=PP_ALIGN.RIGHT)
line(s, 0.7, 2.1, 12.63, 2.1, HAIR, 1)

benefits = [
    ("LEARNING", "Học tập", ["Tiếp cận khoá học, tài liệu mở", "Tự học ngoại ngữ mỗi ngày",
                             "Chia sẻ tài liệu trong nhóm lớp"]),
    ("CONNECTION", "Kết nối", ["Giữ liên lạc với bạn bè", "Duy trì quan hệ sau khi chuyển trường",
                               "Tìm cộng đồng cùng sở thích"]),
    ("CREATIVITY", "Sáng tạo", ["Tự sản xuất nội dung", "Chia sẻ tài năng với công chúng",
                                "Xây dựng hình ảnh cá nhân"]),
    ("OPPORTUNITY", "Cơ hội", ["Tìm học bổng, cuộc thi", "Phát triển kỹ năng mềm",
                               "Tham gia hoạt động xã hội"]),
]
for i, (en, vi, items) in enumerate(benefits):
    x = 0.7 + i * 3.06
    rect(s, x, 2.35, 0.5, 0.05, fill=BLUE)
    text(s, x, 2.55, 2.75, 0.3, en, size=12.5, color=BLUE, bold=True, track=120)
    text(s, x, 2.85, 2.75, 0.32, vi, size=16, color=NAVY, bold=True)
    bullet(s, x, 3.4, 2.75, 2.6, items, size=13, color=NAVY, gap=0.42, dot=BLUE)
    if i < 3:
        line(s, x + 2.85, 2.35, x + 2.85, 5.9, HAIR, 1)

line(s, 0.7, 6.15, 12.63, 6.15, HAIR, 1)
text(s, 0.7, 6.3, 11.9, 0.5,
     "Lợi ích không tự đến. Nó xuất hiện khi người dùng có mục đích và biết chọn lọc.",
     size=14, color=MUTED, spacing=1.25)
page_no(s, 5)

# ============================================================ 06 NUMBERS POSITIVE
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.72, "DỮ LIỆU ĐỊNH LƯỢNG  /  05")
text(s, 0.7, 1.02, 8.0, 0.8, "Những con số biết nói", size=36, color=NAVY, bold=True)
text(s, 8.6, 1.1, 4.0, 0.35, "Thanh thiếu niên Mỹ, khảo sát 2024", size=11,
     color=MUTED, align=PP_ALIGN.RIGHT)
line(s, 0.7, 2.05, 12.63, 2.05, HAIR, 1)

stats = [("74%", "cảm thấy kết nối hơn với cuộc sống của bạn bè", "Kết nối"),
         ("63%", "cho rằng mạng xã hội là không gian thể hiện sự sáng tạo", "Sáng tạo"),
         ("34%", "ít nhất đôi khi tìm kiếm thông tin sức khỏe tinh thần qua mạng xã hội",
          "Tiếp cận thông tin")]
for i, (num, lab, tag) in enumerate(stats):
    x = 0.7 + i * 4.02
    text(s, x, 2.3, 2.0, 0.3, tag.upper(), size=9.5, color=BLUE, bold=True, track=140)
    text(s, x, 2.58, 3.4, 1.38, num, size=76, color=BLUE if i < 2 else NAVY, bold=True,
         heavy=True, label=f"s6-{i}")
    rect(s, x, 3.95, 3.55, 0.05, fill=HAIR)
    rect(s, x, 3.95, 3.55 * int(num.strip("%")) / 100.0, 0.05,
         fill=BLUE if i < 2 else NAVY)
    text(s, x, 4.15, 3.4, 1.1, lab, size=14, color=NAVY, spacing=1.35, label=f"s6l-{i}")

text(s, 0.7, 5.45, 7.4, 1.0,
     "34% là mức độ tiếp cận thông tin sức khỏe tinh thần,\nkhông phải một kết quả tích cực trực tiếp.",
     size=12.5, color=RED, spacing=1.35)
line(s, 7.75, 5.45, 7.75, 6.2, HAIR, 1)
text(s, 8.0, 5.45, 4.6, 0.9,
     "Mức độ lợi ích phụ thuộc\nvào cách sử dụng.", size=15, color=NAVY, bold=True, spacing=1.3)
link(source(s, 6.5,
       "Pew Research Center, “Teens, Social Media and Mental Health” , khảo sát thanh thiếu niên tại Mỹ, "
       "thực hiện năm 2024, công bố 22/04/2025. Số liệu tự báo cáo, không đại diện cho thanh thiếu niên Việt Nam."),
     "https://www.pewresearch.org/internet/2025/04/22/teens-social-media-and-mental-health/")
page_no(s, 6)

# ============================================================ 07 DARK SIDE
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.72, "MẶT TIÊU CỰC  /  06", RED)
text(s, 0.7, 1.02, 9.0, 0.8, "Cái giá của sự kết nối", size=36, color=NAVY, bold=True)
text(s, 9.6, 1.16, 3.0, 0.6, "Bốn rủi ro thường gặp\nở người trẻ.", size=11.5, color=MUTED,
     spacing=1.3, align=PP_ALIGN.RIGHT)
line(s, 0.7, 2.05, 12.63, 2.05, HAIR, 1)

risks = [
    ("MENTAL PRESSURE", "Áp lực tâm lý", ["So sánh bản thân với người khác",
                                          "Áp lực ngoại hình và sự công nhận", "FOMO khi bỏ lỡ nội dung"]),
    ("ADDICTION-LIKE USE", "Sử dụng khó kiểm soát", ["Khó dừng việc lướt nội dung",
                                                    "Thời gian sử dụng vượt dự định", "Ảnh hưởng giấc ngủ, sinh hoạt"]),
    ("CYBERBULLYING", "Bắt nạt trực tuyến", ["Bình luận ác ý, công kích",
                                             "Bôi nhọ danh dự trên diễn đàn", "Lan truyền ảnh không được phép"]),
    ("MISINFORMATION", "Thông tin sai lệch", ["Tin giả lan nhanh",
                                              "Nội dung giật gân, thao túng cảm xúc", "Khó phân biệt nguồn đáng tin"]),
]
for i, (en, vi, items) in enumerate(risks):
    x = 0.7 + (i % 2) * 6.05
    y = 2.25 + (i // 2) * 2.02
    rect(s, x, y, 5.85, 1.85, fill=LRED)
    rect(s, x, y, 0.055, 1.85, fill=RED)
    text(s, x + 0.35, y + 0.22, 5.2, 0.26, en, size=9.5, color=RED, bold=True, track=140)
    text(s, x + 0.35, y + 0.5, 5.2, 0.34, vi, size=16, color=NAVY, bold=True)
    bullet(s, x + 0.35, y + 0.98, 5.2, 0.8, items, size=12, color=NAVY, gap=0.28, dot=RED,
           label=f"risk{i}")

text(s, 0.7, 6.5, 11.9, 0.4,
     "Rủi ro không đến từ một lần dùng, mà từ cách dùng lặp lại mỗi ngày.",
     size=14, color=MUTED)
page_no(s, 7)

# ============================================================ 08 NUMBERS NEGATIVE
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.72, "DỮ LIỆU ĐỊNH LƯỢNG  /  07", RED)
text(s, 0.7, 1.02, 8.0, 0.8, "Đằng sau những lượt lướt", size=36, color=NAVY, bold=True)
line(s, 0.7, 2.05, 12.63, 2.05, HAIR, 1)

text(s, 0.7, 2.18, 5.7, 0.3, "PEW RESEARCH CENTER  ·  THANH THIẾU NIÊN MỸ, 2024",
     size=9.5, color=RED, bold=True, track=110)
cd = CategoryChartData()
cd.categories = ["Thời gian sử dụng", "Sức khỏe tinh thần", "Kết quả học tập"]
cd.add_series("Tỷ lệ tự báo cáo (%)", (45, 19, 22))
gf = s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED, Inches(0.55), Inches(2.45),
                        Inches(5.7), Inches(2.75), cd)
chart_base(gf, hbar=True, color=RED, cat_size=9.5, label_size=11)
link(text(s, 0.7, 5.32, 5.7, 0.62,
     "Tự báo cáo về thời gian sử dụng, sức khỏe tinh thần và kết quả học tập; không phải đo lường khách quan.\n"
     "Nguồn: Pew Research Center, 22/04/2025.",
     size=8.5, color=MUTED, spacing=1.22),
     "https://www.pewresearch.org/internet/2025/04/22/teens-social-media-and-mental-health/")

text(s, 7.1, 2.18, 5.5, 0.3, "WHO EUROPE  ·  44 QUỐC GIA, 2018 & 2022",
     size=9.5, color=RED, bold=True, track=110)
cd = CategoryChartData()
cd.categories = ["2018", "2022"]
cd.add_series("Có biểu hiện sử dụng có vấn đề (%)", (7, 11))
gf = s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(6.95), Inches(2.45),
                        Inches(5.65), Inches(2.6), cd)
ch = chart_base(gf, color=RED, cat_size=12, label_size=13)
ch.value_axis.maximum_scale = 20
link(text(s, 7.1, 5.32, 5.6, 0.62,
     "Có biểu hiện sử dụng có vấn đề; gần 280.000 thanh thiếu niên, 44 quốc gia.\n"
     "Nguồn: WHO Europe, 25/09/2024.",
     size=8.5, color=MUTED, spacing=1.22),
     "https://www.who.int/europe/news-room/25-09-2024-teens--screens-and-mental-health")

line(s, 0.7, 5.95, 12.63, 5.95, HAIR, 1)
text(s, 0.7, 6.02, 4.4, 0.75, "Không thể suy ra\nquan hệ nhân quả.", size=13, color=NAVY, bold=True,
     spacing=1.2)
source(s, 6.05,
       "Các số liệu phản ánh nhóm khảo sát và cách đo lường khác nhau; không thể suy ra quan hệ nhân quả. "
       "Hai nghiên cứu không dùng chung một mẫu khảo sát.", w=6.3)
page_no(s, 8)

# ============================================================ 09 VIDEO ROOM
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.65, "THƯ VIỆN VIDEO  /  08")
text(s, 0.7, 0.92, 7.0, 0.7, "Two sides. One screen.", size=32, color=NAVY, bold=True)
text(s, 8.2, 1.0, 4.4, 0.6, "Trích chiếu ngắn, chọn đúng phân đoạn\nthay vì chiếu toàn bộ.",
     size=11, color=MUTED, align=PP_ALIGN.RIGHT, spacing=1.3)

vids = [
    ("SoMCYs9o1hg", "BLUE", "TRƯỜNG TEEN 2026 · VTV7",
     "Có nên cấm trẻ dưới 16 tuổi dùng mạng xã hội?", "VTV7 · 52:20 · 23/08/2026",
     "Chương trình tranh biện. Dùng để mở đầu phần thảo luận, không phải video chỉ về lợi ích."),
    ("4RnS0sQTOk0", "BLUE", "TEDX TALKS",
     "Benefits of social media on young people", "Zoe Ruth Diego Jacob · 10:25 · 20/05/2025",
     "Kết nối, hỗ trợ, sáng tạo, học tập và tham gia xã hội của người trẻ."),
    ("Ox5anaxs_b0", "RED", "VTV2 · CHẤT LƯỢNG CUỘC SỐNG",
     "Mạng xã hội và những tác động nguy hiểm đến giới trẻ", "VTV2 · 9:49 · 28/07/2023",
     "Bắt nạt trực tuyến, xâm hại, lừa đảo, nội dung không lành mạnh."),
    ("4-ACNG7tGDY", "RED", "UNICEF VIET NAM",
     "Tính riêng tư trên mạng | Privacy Protection", "UNICEF Viet Nam · thời lượng: cần xác minh",
     "Tiêu đề và kênh đã xác minh qua YouTube; thời lượng và ngày đăng chưa xác minh."),
]

# column headers
text(s, 0.7, 1.62, 5.85, 0.28, "BLUE SIDE  ·  LỢI ÍCH", size=10, color=BLUE, bold=True, track=140)
text(s, 6.78, 1.62, 5.85, 0.28, "RED SIDE  ·  TÁC HẠI", size=10, color=RED, bold=True, track=140)

for i, (vid, side, channel, title, meta, note) in enumerate(vids):
    col = 0 if i < 2 else 1
    row = i % 2
    x = 0.7 + col * 6.08
    y = 1.92 + row * 2.28
    accent = BLUE if side == "BLUE" else RED
    rect(s, x, y, 5.85, 2.08, fill=WHITE, line=HAIR, lw=1)
    rect(s, x, y, 5.85, 0.05, fill=accent)
    thumb = os.path.join(HERE, "assets", "thumbs", vid + ".jpg")
    pic = s.shapes.add_picture(thumb, Inches(x + 0.18), Inches(y + 0.22), Inches(2.12), Inches(1.19))
    pic.crop_top = 0.125
    pic.crop_bottom = 0.125
    # play button
    pcx, pcy = x + 0.18 + 2.12 / 2, y + 0.22 + 1.19 / 2
    play = rect(s, pcx - 0.21, pcy - 0.21, 0.42, 0.42, fill=NAVY, radius=0.5)
    tri = s.shapes.add_shape(MSO_SHAPE.ISOSCELES_TRIANGLE, Inches(pcx - 0.075),
                             Inches(pcy - 0.085), Inches(0.15), Inches(0.17))
    tri.rotation = 90
    noshadow(tri); solid(tri, WHITE); noline(tri)
    text(s, x + 2.47, y + 0.19, 3.2, 0.24, channel, size=8.5, color=accent, bold=True, track=90)
    text(s, x + 2.47, y + 0.42, 3.2, 0.62, title, size=12, color=NAVY, bold=True, spacing=1.18,
         label=f"vid-t{i}")
    text(s, x + 2.47, y + 1.06, 3.2, 0.24, meta, size=8.5, color=MUTED)
    text(s, x + 0.18, y + 1.55, 5.5, 0.42, note, size=9, color=MUTED, spacing=1.15,
         label=f"vid-n{i}")
    link(pic, f"https://www.youtube.com/watch?v={vid}")
    link(play, f"https://www.youtube.com/watch?v={vid}")

source(s, 6.72,
       "Thumbnail lấy trực tiếp từ YouTube, không chỉnh sửa. Bấm vào ảnh hoặc nút phát để mở video gốc. "
       "Tiêu đề và kênh của cả bốn video đã đối chiếu với YouTube; thời lượng và ngày đăng lấy từ mô tả công khai.")
page_no(s, 9)

# ============================================================ 10 THREE OPINIONS
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.72, "TRANH LUẬN  /  09")
text(s, 0.7, 1.02, 9.0, 0.8, "Cùng một vấn đề, ba góc nhìn", size=34, color=NAVY, bold=True)
line(s, 0.7, 2.0, 12.63, 2.0, HAIR, 1)

ops = [
    ("ĐỒNG Ý", BLUE, "“Mạng xã hội thực sự là con dao hai lưỡi.”",
     ["Tạo ra nhiều cơ hội.", "Đồng thời tiềm ẩn những nguy cơ.",
      "Tác động phụ thuộc vào người dùng và cách nền tảng vận hành."]),
    ("KHÔNG ĐỒNG Ý", RED, "“Mạng xã hội vốn chỉ là công cụ, vấn đề nằm ở người sử dụng.”",
     ["Công cụ không tự quyết định hành vi.", "Người dùng có quyền chọn lọc nội dung.",
      "Kỹ năng số giúp giảm thiểu nhiều rủi ro."]),
    ("ĐỒNG Ý MỘT PHẦN", NAVY, "“Mạng xã hội có hai mặt, nhưng không phải mọi tác động đều xuất phát từ người dùng.”",
     ["Thuật toán đề xuất nội dung.", "Thiết kế nền tảng và cơ chế tương tác.",
      "Môi trường giáo dục và kỹ năng tự bảo vệ."]),
]
for i, (tag, col, quote, args) in enumerate(ops):
    x = 0.7 + i * 4.0
    if i == 2:
        rect(s, x, 2.22, 1.55, 0.06, fill=BLUE)
        rect(s, x + 1.55, 2.22, 1.55, 0.06, fill=RED)
    else:
        rect(s, x, 2.22, 3.72, 0.06, fill=col)
    text(s, x, 2.42, 3.7, 0.26, tag, size=9.5, color=col, bold=True, track=150)
    text(s, x, 2.72, 3.7, 1.15, quote, size=15, color=NAVY, bold=True, spacing=1.3,
         label=f"op-q{i}")
    bullet(s, x, 4.15, 3.7, 1.6, args, size=12.5, color=MUTED, gap=0.42, dot=col, label=f"op-a{i}")
    if i < 2:
        line(s, x + 3.87, 2.22, x + 3.87, 5.6, HAIR, 1)

text(s, 0.7, 5.95, 11.9, 0.85,
     "Ba quan điểm đều có lý lẽ riêng. Bài này không chọn sẵn một đáp án , phần phản biện sẽ kiểm tra từng lập luận.",
     size=12.5, color=MUTED, spacing=1.3)
page_no(s, 10)

# ============================================================ 11 REBUTTAL A
def rebuttal(slide, num, title, claim, counters, evidence, ev_note, accent=NAVY):
    eyebrow(slide, 0.62, f"PHẢN BIỆN  /  {num}", RED)
    text(slide, 0.7, 0.9, 11.4, 0.55, title, size=25, color=NAVY, bold=True, label="rb-title")
    line(slide, 0.7, 1.62, 12.63, 1.62, HAIR, 1)

    def band(y, h, tag, tagcol):
        text(slide, 0.7, y + 0.04, 1.35, 0.26, tag, size=9, color=tagcol, bold=True, track=140)
        line(slide, 0.7, y + 0.32, 1.95, y + 0.32, mix(tagcol, WHITE, 0.7), 1)

    band(1.78, 1.0, "CLAIM", RED)
    text(slide, 2.1, 1.74, 10.4, 0.95, claim, size=19, color=NAVY, bold=True, spacing=1.25,
         label="rb-claim")
    line(slide, 2.05, 2.85, 2.05, 3.15, MUTED, 1.25, arrow=True)
    band(3.1, 1.9, "PHẢN BIỆN", NAVY)
    bullet(slide, 2.1, 3.12, 10.3, 1.85, counters, size=13.5, color=NAVY, gap=0.5, dot=accent,
           label="rb-ctr")
    line(slide, 2.05, 5.1, 2.05, 5.4, MUTED, 1.25, arrow=True)
    band(5.35, 1.2, "BẰNG CHỨNG", BLUE)
    text(slide, 2.1, 5.32, 10.4, 1.0, evidence, size=12.5, color=NAVY, spacing=1.3,
         label="rb-evd")
    text(slide, 2.1, 6.35, 10.4, 0.5, ev_note, size=9, color=MUTED, spacing=1.2)


s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
rebuttal(s, "10A", "Trách nhiệm chỉ thuộc về người dùng?",
         "“Mạng xã hội chỉ là công cụ, nên người dùng hoàn toàn chịu trách nhiệm.”",
         ["Người dùng có trách nhiệm, nhưng không phải yếu tố duy nhất.",
          "Thuật toán đề xuất, thiết kế nền tảng và cơ chế kiểm duyệt nội dung cũng định hình trải nghiệm.",
          "Trách nhiệm cần chia sẻ giữa cá nhân, nền tảng và xã hội."],
         "Lập luận này dựa trên cơ chế, không dựa trên một con số: thứ tự nội dung người dùng nhìn thấy "
         "do hệ thống đề xuất quyết định, và người dùng không kiểm soát được thứ tự đó.",
         "Giới hạn: chưa có bằng chứng định lượng đủ mạnh cho phạm vi học sinh Việt Nam, nên đây là lập luận định tính.")
page_no(s, 11)

# ============================================================ 12 REBUTTAL B
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
rebuttal(s, "10B", "Nên tránh xa hoàn toàn mạng xã hội?",
         "“Người trẻ nên tránh xa hoàn toàn mạng xã hội.”",
         ["Mạng xã hội cũng hỗ trợ học tập, sáng tạo và kết nối.",
          "Cấm đoán không tạo ra năng lực sử dụng an toàn.",
          "Giải pháp nên tập trung vào kỹ năng số và hỗ trợ từ gia đình, nhà trường."],
         "74% thanh thiếu niên được khảo sát cảm thấy kết nối hơn với cuộc sống của bạn bè; "
         "63% cho rằng mạng xã hội là không gian thể hiện sự sáng tạo.",
         "Nguồn: Pew Research Center , khảo sát thanh thiếu niên Mỹ, thực hiện 2024, công bố 2025. Không đại diện cho Việt Nam.")
page_no(s, 12)

# ============================================================ 13 SCENARIOS
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.72, "TÌNH HUỐNG  /  11")
text(s, 0.7, 1.02, 9.0, 0.8, "Khi con dao được sử dụng", size=34, color=NAVY, bold=True)
line(s, 0.7, 2.0, 12.63, 2.0, HAIR, 1)

scen = [
    (BLUE, LBLUE, "TÍCH CỰC", "Tự học từ một cộng đồng",
     "Một học sinh gặp khó khăn ở môn học. Em tìm được nhóm học tập trên mạng xã hội, "
     "nhận tài liệu và trao đổi cách giải. Sau một học kỳ, khả năng tự học của em tiến bộ rõ rệt."),
    (RED, LRED, "TIÊU CỰC", "Khi hình ảnh bị chia sẻ",
     "Một học sinh bị chia sẻ ảnh cá nhân mà không có sự đồng ý. Ảnh lan truyền kèm những bình luận ác ý. "
     "Em thu mình, ngại đến trường và mất tập trung trong học tập."),
]
for i, (col, bg, tag, head, body) in enumerate(scen):
    x = 0.7 + i * 6.05
    rect(s, x, 2.2, 5.85, 2.95, fill=bg)
    rect(s, x, 2.2, 5.85, 0.055, fill=col)
    text(s, x + 0.35, 2.42, 5.1, 0.26, f"TÌNH HUỐNG MINH HỌA  ·  {tag}", size=9, color=col,
         bold=True, track=120)
    text(s, x + 0.35, 2.75, 5.1, 0.4, head, size=17, color=NAVY, bold=True)
    text(s, x + 0.35, 3.3, 5.1, 1.7, body, size=12.5, color=NAVY, spacing=1.42, label=f"sc{i}")

rect(s, 0.7, 5.4, 11.93, 0.95, fill=NAVY)
text(s, 1.0, 5.4, 11.3, 0.95, "Vấn đề nằm ở nền tảng, người sử dụng hay cả hai?",
     size=21, color=WHITE, bold=True, anchor=MSO_ANCHOR.MIDDLE)
text(s, 0.7, 6.5, 10.5, 0.4,
     "Hai tình huống trên là ví dụ minh họa, không phải sự kiện có thật và không dựa trên một cá nhân cụ thể.",
     size=9.5, color=MUTED)
page_no(s, 13)

# ============================================================ 14 SOLUTION
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.62, "GIẢI PHÁP  /  12")
text(s, 0.7, 0.9, 11.4, 0.55, "Làm chủ mạng xã hội, đừng để mạng xã hội làm chủ bạn",
     size=26, color=NAVY, bold=True, label="s14-title")
line(s, 0.7, 1.6, 12.63, 1.6, HAIR, 1)

hub = rect(s, CX - 1.55, 1.78, 3.1, 0.46, fill=NAVY, radius=0.08)
text(s, CX - 1.55, 1.78, 3.1, 0.46, "TRÁCH NHIỆM CHIA SẺ", size=11, color=WHITE, bold=True,
     align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, track=100)
line(s, CX, 2.24, CX, 2.42, MUTED, 1.25)
line(s, 2.625, 2.42, 10.745, 2.42, MUTED, 1.25)
for xx in (2.625, 6.735, 10.745):
    line(s, xx, 2.42, xx, 2.62, MUTED, 1.25, arrow=True)

cols = [
    ("CÁ NHÂN", BLUE, ["Kiểm chứng trước khi chia sẻ", "Chọn lọc nội dung theo mục đích",
                       "Đặt giới hạn thời gian", "Bảo vệ thông tin cá nhân"]),
    ("NHÀ TRƯỜNG & GIA ĐÌNH", NAVY, ["Dạy kỹ năng số từ sớm", "Lắng nghe thay vì cấm đoán",
                                     "Hướng dẫn ứng xử văn minh"]),
    ("NỀN TẢNG", RED, ["Bảo vệ quyền riêng tư mặc định", "Cơ chế báo cáo dễ tiếp cận",
                       "Kiểm soát nội dung độc hại", "Minh bạch về đề xuất nội dung"]),
]
for i, (head, col, items) in enumerate(cols):
    x = 0.7 + i * 4.11
    rect(s, x, 2.62, 3.85, 0.05, fill=col)
    text(s, x, 2.8, 3.85, 0.3, head, size=10, color=col, bold=True, track=130, label=f"sol-h{i}")
    bullet(s, x, 3.3, 3.8, 2.5, items, size=13, color=NAVY, gap=0.46, dot=col, label=f"sol-b{i}")

line(s, 0.7, 5.95, 12.63, 5.95, HAIR, 1)
text(s, 0.7, 6.1, 11.9, 0.6,
     "Ba lớp trách nhiệm này chỉ có hiệu quả khi được thực hiện cùng lúc. Không lớp nào thay thế được lớp nào.",
     size=13, color=MUTED, spacing=1.25)
page_no(s, 14)

# ============================================================ 15 SOURCES + QR
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=WHITE)
eyebrow(s, 0.62, "NGUỒN  /  13")
text(s, 0.7, 0.9, 9.0, 0.6, "Facts. Sources. Credibility.", size=30, color=NAVY, bold=True)
text(s, 9.6, 0.95, 3.0, 0.5, "Quét mã để mở\ntài liệu gốc.", size=11, color=MUTED,
     align=PP_ALIGN.RIGHT, spacing=1.25)
line(s, 0.7, 1.58, 12.63, 1.58, HAIR, 1)

srcs = [
    ("National Statistics Office of Vietnam",
     "Niên giám Thống kê Việt Nam 2024 , 95,7% nhóm 16–18 và 97,7% nhóm 19–24 tham gia mạng xã hội.",
     "https://www.nso.gov.vn/wp-content/uploads/2026/01/NG-TONG-CUC-2024_OKIN_Final.pdf", "nso"),
    ("UNICEF Innocenti / UNICEF Việt Nam",
     "Báo cáo tình hình trẻ em và Internet tại Việt Nam, 2022 , 89% / 93% / 97% trẻ 12–17 tuổi dùng Internet.",
     "https://www.unicef.org/innocenti/media/4181/file/DH-Viet-Nam-Report-2022.pdf", "unicef"),
    ("Pew Research Center",
     "“Teens, Social Media and Mental Health”, khảo sát 2024, công bố 22/04/2025 , 74%, 63%, 34%, 45%, 19%, 22%.",
     "https://www.pewresearch.org/internet/2025/04/22/teens-social-media-and-mental-health/", "pew"),
    ("WHO Europe",
     "Báo cáo 25/09/2024 , sử dụng mạng xã hội có vấn đề tăng từ 7% (2018) lên 11% (2022).",
     "https://www.who.int/europe/news-room/25-09-2024-teens--screens-and-mental-health", "who"),
]

for i, (org, desc, url, key) in enumerate(srcs):
    x = 0.7 + (i % 2) * 6.05
    y = 1.78 + (i // 2) * 2.05
    rect(s, x, y, 5.85, 1.85, fill=WHITE, line=HAIR, lw=1)
    text(s, x + 0.28, y + 0.2, 3.9, 0.5, org, size=12, color=NAVY, bold=True, spacing=1.2,
         label=f"src-o{i}")
    text(s, x + 0.28, y + 0.72, 3.95, 0.85, desc, size=9.5, color=MUTED, spacing=1.3,
         label=f"src-d{i}")
    text(s, x + 0.28, y + 1.55, 4.25, 0.22, url.replace("https://", ""), size=6.5, color=MUTED,
         label=f"src-u{i}")
    qp = make_qr(url, key)
    qr_pic = s.shapes.add_picture(qp, Inches(x + 4.55), Inches(y + 0.18), Inches(1.05), Inches(1.05))
    link(qr_pic, url)
    text(s, x + 4.5, y + 1.28, 1.15, 0.24, "Quét để mở", size=7.5, color=MUTED,
         align=PP_ALIGN.CENTER)
    # clickable org line
    link(s.shapes[-5] if False else qr_pic, url)

text(s, 0.7, 6.6, 11.9, 0.62,
     "Chú thích nguồn xuất hiện trực tiếp trên từng slide sử dụng số liệu. Không có hình ảnh nào ngoài thumbnail YouTube gốc.",
     size=9, color=MUTED, spacing=1.2)
page_no(s, 15)

# ============================================================ 16 CREDITS
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=NAVY)
eyebrow(s, 0.85, "NHÓM THỰC HIỆN  /  14", mix(BLUE, WHITE, 0.45))
text(s, 0.7, 1.15, 9.0, 0.6, "The people behind this presentation", size=26, color=WHITE,
     bold=True)
line(s, 0.7, 1.85, 7.0, 1.85, mix(NAVY, WHITE, 0.35), 1)

credits = [("PROJECT LEADER", "Điều phối nội dung và tổng hợp."),
           ("RESEARCH TEAM", "Tìm kiếm số liệu và kiểm chứng nguồn."),
           ("CONTENT TEAM", "Xây dựng lập luận và phản biện."),
           ("DESIGN TEAM", "Thiết kế slide và hình ảnh."),
           ("PRESENTATION TEAM", "Thuyết trình và kết nối nội dung.")]
for i, (role, desc) in enumerate(credits):
    x = 0.7 + (i % 2) * 6.05
    y = 2.1 + (i // 2) * 1.42
    text(s, x, y, 5.5, 0.24, role, size=8.5, color=mix(BLUE, WHITE, 0.45), bold=True, track=160)
    text(s, x, y + 0.3, 5.5, 0.42, "[Tên thành viên]", size=19, color=WHITE, bold=True)
    text(s, x, y + 0.76, 5.5, 0.3, desc, size=11, color=mix(NAVY, WHITE, 0.62))
text(s, 0.7, 6.75, 9.0, 0.4, "Thay [Tên thành viên] bằng tên thật trước khi trình bày.",
     size=9, color=mix(NAVY, WHITE, 0.45))

# ============================================================ 17 FINAL
s = new_slide(prs)
rect(s, 0, 0, W, H, fill=NAVY)
text(s, 0.9, 1.3, 8.6, 3.0,
     "CÔNG NGHỆ KHÔNG\nQUYẾT ĐỊNH TƯƠNG LAI\nCỦA BẠN. CÁCH BẠN\nSỬ DỤNG NÓ THÌ CÓ THỂ.",
     size=31, color=WHITE, bold=True, heavy=True, spacing=1.18, label="final")
line(s, 0.9, 4.6, 3.0, 4.6, mix(NAVY, WHITE, 0.35), 1.5)
text(s, 0.9, 4.78, 8.0, 0.4, "SO, WHO’S HOLDING THE SWORD?", size=14,
     color=mix(BLUE, WHITE, 0.35), bold=True, track=140)
text(s, 0.9, 5.25, 8.2, 0.7,
     "Chúng ta đang sử dụng mạng xã hội, hay đang để mạng xã hội sử dụng chúng ta?",
     size=13.5, color=mix(NAVY, WHITE, 0.7), spacing=1.35)
text(s, 0.9, 6.35, 6.0, 0.35, "THANK YOU FOR LISTENING.", size=11, color=WHITE,
     bold=True, track=180)

# small phone mark
px, py, pw_, ph_ = 10.55, 2.35, 1.05, 2.35
phone = rect(s, px, py, pw_, ph_, fill=NAVY, line=WHITE, lw=1.75, radius=0.16)
notch = rect(s, px + pw_ / 2 - 0.12, py + 0.06, 0.24, 0.045, fill=WHITE, radius=0.5)
line(s, px + 0.07, py + ph_ / 2, px + pw_ - 0.07, py + ph_ / 2, mix(NAVY, WHITE, 0.4), 1)
line(s, px - 1.25, py + 0.5, px, py + 0.5, BLUE, 1.5)
rect(s, px - 1.32, py + 0.46, 0.09, 0.09, fill=BLUE)
line(s, px - 1.25, py + 1.85, px, py + 1.85, RED, 1.5)
rect(s, px - 1.32, py + 1.81, 0.09, 0.09, fill=RED)

prs.save(OUT)
print("saved", OUT, "slides:", len(prs.slides.__iter__.__self__._sldIdLst))
if FIT_LOG:
    print("\nFIT WARNINGS (%d):" % len(FIT_LOG))
    for w in FIT_LOG:
        print(json.dumps(w, ensure_ascii=False))
else:
    print("no fit warnings")
