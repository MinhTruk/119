# -*- coding: utf-8 -*-
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

doc = Document()

# Base style
normal = doc.styles['Normal']
normal.font.name = 'Calibri'
normal.font.size = Pt(10.5)
normal.paragraph_format.space_after = Pt(6)
normal.paragraph_format.line_spacing = 1.08

# Margins
for s in doc.sections:
    s.top_margin = Cm(1.6)
    s.bottom_margin = Cm(1.6)
    s.left_margin = Cm(1.8)
    s.right_margin = Cm(1.8)

def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), hexcolor)
    tcPr.append(shd)

def set_cell_text(cell, text, bold=False, size=9.5, align=None):
    cell.text = ''
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.space_before = Pt(2)
    if align:
        p.alignment = align
    run = p.add_run(text)
    run.bold = bold
    run.font.size = Pt(size)
    run.font.name = 'Calibri'

# Title
t = doc.add_paragraph()
t.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = t.add_run('TÓM TẮT NGUỒN THAM KHẢO')
r.bold = True
r.font.size = Pt(16)
t.paragraph_format.space_after = Pt(2)

sub = doc.add_paragraph()
sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = sub.add_run('Bài thuyết trình: "Mạng xã hội: Hai mặt của một màn hình"\nNhóm thực hiện · Lớp · Ngày thuyết trình: ___/___/2026')
r.font.size = Pt(10)
r.italic = True
sub.paragraph_format.space_after = Pt(10)

note = doc.add_paragraph()
r = note.add_run('Ghi chú sử dụng: In tài liệu này để mang theo khi thuyết trình. Mỗi mục nêu rõ nguồn, số liệu trích dẫn và cách dùng trong bài. Các liên kết gốc có thể quét mã QR trên slide Nguồn (slide 14) hoặc mở trực tiếp.')
r.font.size = Pt(9.5)
r.italic = True
note.paragraph_format.space_after = Pt(10)

# Section 1: Main sources
h = doc.add_paragraph()
r = h.add_run('I. NGUỒN SỐ LIỆU CHÍNH (5 nguồn)')
r.bold = True
r.font.size = Pt(12)
h.paragraph_format.space_before = Pt(6)
h.paragraph_format.space_after = Pt(4)

sources = [
    {
        'no': '1',
        'name': 'National Statistics Office of Vietnam (NSO / Tổng cục Thống kê)',
        'type': 'Cơ quan thống kê nhà nước',
        'content': 'Niên giám Thống kê Việt Nam 2024. Tỷ lệ người từ 16 tuổi trở lên tham gia mạng xã hội: 95,7% (nhóm 16–18 tuổi) và 97,7% (nhóm 19–24 tuổi).',
        'figures': '95,7% · 97,7%',
        'link': 'nso.gov.vn/wp-content/uploads/2026/01/NG-TONG-CUC-2024_OKIN_Final.pdf',
        'usage': 'Slide Bối cảnh (03): chứng minh mạng xã hội đã trở thành hạ tầng xã hội tại Việt Nam, không còn là "công cụ phụ".',
    },
    {
        'no': '2',
        'name': 'UNICEF Innocenti / UNICEF Việt Nam',
        'type': 'Tổ chức quốc tế (báo cáo nghiên cứu)',
        'content': 'Báo cáo tình hình trẻ em và Internet tại Việt Nam, 2022: 89% / 93% / 97% trẻ 12–17 tuổi dùng Internet (theo độ tuổi).',
        'figures': '89% · 93% · 97%',
        'link': 'unicef.org/innocenti/media/4181/file/DH-Viet-Nam-Report-2022.pdf',
        'usage': 'Slide Bối cảnh (03): trẻ em Việt Nam tiếp cận Internet sớm và phổ biến.',
    },
    {
        'no': '3',
        'name': 'Pew Research Center',
        'type': 'Viện nghiên cứu (khảo sát tự báo cáo)',
        'content': '“Teens, Social Media and Mental Health”, khảo sát thanh thiếu niên tại Mỹ, thực hiện 2024, công bố 22/04/2025. Số liệu: 74% thấy kết nối với bạn bè; 63% thấy sáng tạo; 34% thấy quá tải thông tin; 45% thấy quá nhiều drama; 19% thấy tệ hơn về sức khỏe tinh thần; 22% thấy tệ hơn về điểm số.',
        'figures': '74% · 63% · 34% · 45% · 19% · 22%',
        'link': 'pewresearch.org/internet/2025/04/22/teens-social-media-and-mental-health/',
        'usage': 'Slide Dữ liệu tích cực (07) và Dữ liệu tiêu cực (08). Lưu ý: khảo sát tại Mỹ, không đại diện cho thanh thiếu niên Việt Nam; số liệu tự báo cáo.',
    },
    {
        'no': '4',
        'name': 'WHO Europe (Tổ chức Y tế Thế giới – châu Âu)',
        'type': 'Tổ chức quốc tế (báo cáo)',
        'content': 'Báo cáo 25/09/2024: tỷ lệ thanh thiếu niên có “biểu hiện sử dụng có vấn đề” tăng từ 7% (2018) lên 11% (2022); gần 280.000 thanh thiếu niên tại 44 quốc gia.',
        'figures': '7% → 11% · ~280.000 người · 44 quốc gia',
        'link': 'who.int/europe/news-room/25-09-2024-teens--screens-and-mental-health',
        'usage': 'Slide Dữ liệu tiêu cực (08): chứng minh vấn đề sử dụng có hại đang gia tăng, cần can thiệp sớm.',
    },
    {
        'no': '5',
        'name': 'UNICEF Việt Nam (video / kênh YouTube)',
        'type': 'Tổ chức quốc tế (video giáo dục)',
        'content': 'Video “Tính riêng tư trên mạng | Bảo vệ quyền riêng tư”, kênh UNICEF Việt Nam, đăng 30/05/2018, thời lượng 1:50. Nội dung: 5 thông tin cá nhân không nên chia sẻ công khai (họ tên, trường học, địa chỉ, số điện thoại, địa điểm).',
        'figures': '1:50 · 30/05/2018',
        'link': 'youtube.com/watch?v=4-ACNG7tGDY',
        'usage': 'Slide Thư viện video (09, card 4): minh họa tác hại bắt nạt/xâm hại quyền riêng tư; dùng phân đoạn gợi ý bảo vệ thông tin cá nhân.',
    },
]

table = doc.add_table(rows=1, cols=6)
table.style = 'Table Grid'
table.alignment = WD_TABLE_ALIGNMENT.CENTER
widths = [Cm(0.9), Cm(3.6), Cm(2.4), Cm(5.0), Cm(2.2), Cm(3.0)]
hdr = table.rows[0].cells
hdrs = ['STT', 'Nguồn', 'Loại', 'Nội dung chính', 'Số liệu', 'Link / Ghi chú']
for i, htxt in enumerate(hdrs):
    set_cell_text(hdr[i], htxt, bold=True, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
    shade(hdr[i], 'D9E2F3')

for s in sources:
    cells = table.add_row().cells
    set_cell_text(cells[0], s['no'], bold=True, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(cells[1], s['name'], bold=True, size=9)
    set_cell_text(cells[2], s['type'], size=8.5)
    set_cell_text(cells[3], s['content'], size=9)
    set_cell_text(cells[4], s['figures'], size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(cells[5], s['link'] + '\n\nCách dùng: ' + s['usage'], size=8.5)

for row in table.rows:
    for i, w in enumerate(widths):
        row.cells[i].width = w

doc.add_paragraph().paragraph_format.space_after = Pt(2)

# Section 2: Video library
h2 = doc.add_paragraph()
r = h2.add_run('II. THƯ VIỆN VIDEO (slide 09) – thời lượng đã xác minh')
r.bold = True
r.font.size = Pt(12)
h2.paragraph_format.space_before = Pt(8)
h2.paragraph_format.space_after = Pt(4)

videos = [
    ('1', 'VTV7 – TRƯỜNG TEEN 2026, Tập 8: “Có nên cấm trẻ dưới 16 tuổi dùng mạng xã hội?”', 'VTV7', '52:20', '23/08/2026', 'SoMCYs9o1hg', 'Video tranh biện, dùng để mở đầu phần thảo luận; không chỉ nói về lợi ích.'),
    ('2', 'TEDx Talks – “Benefits of social media on young people” (Zoe Ruth Diego Jacob)', 'TEDxRenaissance Intl School Saigon', '10:25', '20/05/2025', '4RnS0sQTOk0', 'Kết nối, hỗ trợ, sáng tạo, học tập và tham gia xã hội của người trẻ.'),
    ('3', 'VTV2 – “Mạng xã hội và những tác động nguy hiểm đến giới trẻ”', 'VTV2 · Chất lượng cuộc sống', '9:48', '28/07/2023', 'Ox5anaxs_b0', 'Bắt nạt trực tuyến, xâm hại, lừa đảo, nội dung không lành mạnh.'),
    ('4', 'UNICEF Việt Nam – “Tính riêng tư trên mạng | Bảo vệ quyền riêng tư”', 'UNICEF Việt Nam', '1:50', '30/05/2018', '4-ACNG7tGDY', '5 gợi ý bảo vệ thông tin cá nhân trực tuyến.'),
]

vtable = doc.add_table(rows=1, cols=6)
vtable.style = 'Table Grid'
vtable.alignment = WD_TABLE_ALIGNMENT.CENTER
vwidths = [Cm(0.8), Cm(5.6), Cm(2.6), Cm(1.4), Cm(1.7), Cm(2.2)]
vhdr = vtable.rows[0].cells
for i, htxt in enumerate(['STT', 'Tiêu đề video', 'Kênh', 'Thời lượng', 'Ngày đăng', 'Video ID']):
    set_cell_text(vhdr[i], htxt, bold=True, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
    shade(vhdr[i], 'D9E2F3')

for v in videos:
    cells = vtable.add_row().cells
    set_cell_text(cells[0], v[0], bold=True, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(cells[1], v[1] + '\n' + v[6], size=8.5)
    set_cell_text(cells[2], v[2], size=8.5)
    set_cell_text(cells[3], v[3], bold=True, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(cells[4], v[4], size=8.5, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(cells[5], v[5], size=8.5)

for row in vtable.rows:
    for i, w in enumerate(vwidths):
        row.cells[i].width = w

doc.add_paragraph().paragraph_format.space_after = Pt(2)

# Section 3: Other references mentioned
h3 = doc.add_paragraph()
r = h3.add_run('III. LƯU Ý VỀ ĐỘ TIN CẬY VÀ CÁCH TRÍCH DẪN')
r.bold = True
r.font.size = Pt(12)
h3.paragraph_format.space_before = Pt(8)
h3.paragraph_format.space_after = Pt(4)

notes = [
    'Số liệu Pew Research Center là tự báo cáo (self-reported) và khảo sát tại Mỹ; không đại diện cho thanh thiếu niên Việt Nam. Khi trích dẫn cần ghi rõ phạm vi.',
    'Số liệu Tổng cục Thống kê và UNICEF Innocenti là dữ liệu chính thức/được công bố; có thể trích dẫn trực tiếp.',
    'WHO Europe báo cáo xu hướng tăng “sử dụng có vấn đề”; đây là chỉ số tổng hợp, không phải chẩn đoán cá nhân.',
    'Thumbnail 4 video lấy trực tiếp từ YouTube, không chỉnh sửa. Tiêu đề và kênh đã đối chiếu với YouTube; thời lượng và ngày đăng lấy từ mô tả công khai.',
    'Các liên kết gốc có thể quét mã QR trên slide Nguồn (slide 14) hoặc mở trực tiếp từ trình duyệt.',
]
for n in notes:
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_after = Pt(3)
    run = p.add_run(n)
    run.font.size = Pt(9.5)

# Footer note
f = doc.add_paragraph()
f.paragraph_format.space_before = Pt(10)
r = f.add_run('— Tài liệu in phục vụ thuyết trình. Không phải tài liệu nghiên cứu độc lập. —')
r.italic = True
r.font.size = Pt(9)
f.alignment = WD_ALIGN_PARAGRAPH.CENTER

doc.save('Nguon-thuyet-trinh.docx')
print('saved')
