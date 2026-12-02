# -*- coding: utf-8 -*-
"""Nhung font, QR va thumbnail (base64) vao deck_template.html -> Mang_xa_hoi_con_dao_hai_luoi_FINAL.html"""
import base64, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, sys.argv[1] if len(sys.argv) > 1 else "Mang_xa_hoi_con_dao_hai_luoi_FINAL.html")

def b64(path, mime):
    with open(os.path.join(HERE, path), "rb") as f:
        return "data:%s;base64,%s" % (mime, base64.b64encode(f.read()).decode())

TOKENS = {
    "__FONT_REG__": b64("assets/fonts/BeVietnamPro-Regular.ttf", "font/ttf"),
    "__FONT_SB__": b64("assets/fonts/BeVietnamPro-SemiBold.ttf", "font/ttf"),
    "__FONT_BOLD__": b64("assets/fonts/BeVietnamPro-Bold.ttf", "font/ttf"),
    "__FONT_XB__": b64("assets/fonts/BeVietnamPro-ExtraBold.ttf", "font/ttf"),
    "__QR_NSO__": b64("assets/qr/nso.png", "image/png"),
    "__QR_UNICEF__": b64("assets/qr/unicef.png", "image/png"),
    "__QR_PEW__": b64("assets/qr/pew.png", "image/png"),
    "__QR_WHO__": b64("assets/qr/who.png", "image/png"),
    "__TH_1__": b64("assets/thumbs/SoMCYs9o1hg.jpg", "image/jpeg"),
    "__TH_2__": b64("assets/thumbs/4RnS0sQTOk0.jpg", "image/jpeg"),
    "__TH_3__": b64("assets/thumbs/Ox5anaxs_b0.jpg", "image/jpeg"),
    "__TH_4__": b64("assets/thumbs/4-ACNG7tGDY.jpg", "image/jpeg"),
}

def inline(s):
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    return re.sub(r"`(.+?)`", r"<code>\1</code>", s)


def md_to_html(md):
    lines = md.strip("\n").split("\n")
    out, i = [], 0
    while i < len(lines):
        line = lines[i].rstrip()
        if not line.strip():
            i += 1
            continue
        if line.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].startswith(">"):
                buf.append(lines[i].lstrip(">").strip())
                i += 1
            out.append("<blockquote>%s</blockquote>" % inline(" ".join(buf)))
        elif line.startswith("### "):
            out.append("<h3>%s</h3>" % inline(line[4:]))
            i += 1
        elif line.startswith("## "):
            out.append("<h2>%s</h2>" % inline(line[3:]))
            i += 1
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            rows = [r for r in rows if not all(set(c) <= set("-: ") for c in r)]
            if rows:
                t = "<table><thead><tr>" + "".join("<th>%s</th>" % inline(c) for c in rows[0]) + "</tr></thead><tbody>"
                for r in rows[1:]:
                    t += "<tr>" + "".join("<td>%s</td>" % inline(c) for c in r) + "</tr>"
                out.append(t + "</tbody></table>")
        elif re.match(r"^\d+\.\s", line):
            items = []
            while i < len(lines) and re.match(r"^\d+\.\s", lines[i]):
                items.append(re.sub(r"^\d+\.\s+", "", lines[i]))
                i += 1
            out.append("<ol>" + "".join("<li>%s</li>" % inline(x) for x in items) + "</ol>")
        elif line.startswith("- "):
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append(lines[i][2:])
                i += 1
            out.append("<ul>" + "".join("<li>%s</li>" % inline(x) for x in items) + "</ul>")
        else:
            buf = []
            while i < len(lines) and lines[i].strip() and not re.match(r"^(#|>|\||- |\d+\.\s)", lines[i]):
                buf.append(lines[i].strip())
                i += 1
            out.append("<p>%s</p>" % inline(" ".join(buf)))
    return "\n".join(out)


def notes_json():
    """Tach Presentation_Notes_FINAL.md thanh ghi chu tung slide + phan chung."""
    with open(os.path.join(HERE, "Presentation_Notes_FINAL.md"), encoding="utf-8") as f:
        md = f.read()
    slides = {}
    for m in re.finditer(r"^### Slide (\d+)\..*?\n(.*?)(?=^### Slide |^## |\Z)", md, re.S | re.M):
        slides[str(int(m.group(1)))] = md_to_html(m.group(2))
    general = re.sub(r"^### Slide .*?(?=^### Slide |^## |\Z)", "", md, flags=re.S | re.M)
    general = re.sub(r"^# .*\n", "", general, count=1, flags=re.M)
    general = re.sub(r"^## Dàn ý theo slide\s*\n", "", general, flags=re.M)
    return {"slides": slides, "general": md_to_html(general)}


TOKENS["__NOTES_JSON__"] = json.dumps(notes_json(), ensure_ascii=False)

with open(os.path.join(HERE, "deck_template.html"), encoding="utf-8") as f:
    html = f.read()

for k, v in TOKENS.items():
    html = html.replace(k, v)

left = re.findall(r"__[A-Z0-9_]+__", html)
if left:
    sys.exit("Token chua thay: %s" % sorted(set(left)))

with open(OUT, "w", encoding="utf-8") as f:
    f.write(html)
print("saved", OUT, len(html.encode("utf-8")), "bytes")
