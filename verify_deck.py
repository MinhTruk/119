# -*- coding: utf-8 -*-
"""Verifies the exported deck: geometry, chart data, hyperlinks, QR decoding."""
import os, re, zipfile, subprocess, json
import cv2
from pptx import Presentation
from pptx.util import Emu

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, "Mang_xa_hoi_con_dao_hai_luoi_FINAL.pptx")
prs = Presentation(P)
ok, bad = [], []


def chk(cond, msg):
    (ok if cond else bad).append(msg)


chk(len(prs.slides._sldIdLst) == 17, f"số slide = {len(prs.slides._sldIdLst)}")
chk(abs(prs.slide_width / prs.slide_height - 16 / 9) < 0.01,
    f"tỷ lệ = {prs.slide_width/prs.slide_height:.3f}")

SW, SH = prs.slide_width, prs.slide_height
for i, sl in enumerate(prs.slides, 1):
    for sh in sl.shapes:
        if sh.left is None:
            continue
        if sh.left < 0 or sh.top < 0 or sh.left + sh.width > SW + 10000 or sh.top + sh.height > SH + 10000:
            bad.append(f"slide {i}: shape ngoài khung {sh.shape_type} {sh.name}")
    chk(True, f"slide {i}: {len(sl.shapes)} shape")

# charts
charts = []
for i, sl in enumerate(prs.slides, 1):
    for sh in sl.shapes:
        if sh.has_chart:
            ch = sh.chart
            charts.append({"slide": i, "type": str(ch.chart_type).split()[0],
                           "cats": [str(c) for c in ch.plots[0].categories],
                           "vals": [v for v in ch.plots[0].series[0].values]})
print(json.dumps(charts, ensure_ascii=False, indent=1))

# hyperlinks from relationships
urls = set()
with zipfile.ZipFile(P) as z:
    for n in z.namelist():
        if n.startswith("ppt/slides/_rels/"):
            xml = z.read(n).decode("utf-8")
            urls.update(re.findall(r'Target="(https?://[^"]+)"', xml))
print("\nhyperlinks trong file (%d):" % len(urls))
for u in sorted(urls):
    print(" ", u)

# QR decode
qr_files = sorted(os.listdir(os.path.join(HERE, "assets", "qr")))
expected = {
    "nso": "https://www.nso.gov.vn/wp-content/uploads/2026/01/NG-TONG-CUC-2024_OKIN_Final.pdf",
    "unicef": "https://www.unicef.org/innocenti/media/4181/file/DH-Viet-Nam-Report-2022.pdf",
    "pew": "https://www.pewresearch.org/internet/2025/04/22/teens-social-media-and-mental-health/",
    "who": "https://www.who.int/europe/news-room/25-09-2024-teens--screens-and-mental-health",
}
det = cv2.QRCodeDetector()
print("\nQR decode:")
for f in qr_files:
    key = f.replace(".png", "")
    img = cv2.imread(os.path.join(HERE, "assets", "qr", f))
    data, _, _ = det.detectAndDecode(img)
    good = data.strip() == expected.get(key)
    print(f"  {key}: {'OK' if good else 'FAIL'} -> {data[:80]}")
    chk(good, f"QR {key} giải mã đúng URL")

# decode the QR as rendered on slide 15
img = cv2.imread(os.path.join(HERE, "preview", "slide-15.png"))
found = []
for scale in (1.0, 2.0, 3.0):
    big = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_NEAREST)
    txt, _, _ = det.detectAndDecode(big)
    if txt:
        found.append((scale, txt[:60]))
print("  QR đọc được từ ảnh render slide 15:", found[:2])

print("\nOK:", len(ok), "| vấn đề:", len(bad))
for b in bad:
    print("  !", b)
