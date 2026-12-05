# Manual_Animation_Guide

Tệp PPTX được tạo bằng thư viện `python-pptx`. Thư viện này **không có API tạo animation**, nên toàn bộ hiệu ứng chuyển động trong bài chưa được cài đặt. Tài liệu này ghi chính xác những thao tác cần làm trong PowerPoint để thêm hiệu ứng.

Không có animation nào được tuyên bố là đã cài. Mọi hiệu ứng dưới đây đều là việc thủ công.

## Chuẩn bị chung

1. Mở `Mang_xa_hoi_con_dao_hai_luoi_FINAL.pptx` bằng PowerPoint (bản 2019 trở lên để có Morph).
2. Chọn tab **Animations** → **Animation Pane** để thấy thứ tự hiệu ứng.
3. Đặt thời lượng theo bảng gợi ý. Nguyên tắc: hiệu ứng phải ngắn hơn lời nói, không chạy trước người nói.

Thời lượng khuyến nghị:

| Loại | Hiệu ứng | Thời lượng |
|------|----------|-----------|
| Tiêu đề slide | Fade | 0,4 giây |
| Nội dung theo từng ý | Appear hoặc Fade, sau hiệu ứng trước 0,2 giây | 0,3 giây |
| Sơ đồ nhánh | Wipe, hướng From Top hoặc From Left | 0,5 giây mỗi nhánh |
| Biểu đồ | By Category, By Series | 0,4 giây mỗi bước |
| Chuyển slide | Morph hoặc Fade | 0,7 giây |

## Các slide cần thao tác

### Slide 01. Cover

Không thêm animation cho toàn bộ khối chữ. Chỉ một hiệu ứng duy nhất:

- Chọn nhóm shape điện thoại (khung máy, màn hình, các thanh nội dung).
- **Animations → Fade**. Start: **With Previous**. Duration: 0,8 giây.
- Ba nhãn xanh và ba nhãn đỏ: chọn từng nhãn, **Animations → Fade**, Start: **After Previous**, Delay: 0,15 giây cho từng nhãn tiếp theo.

Kết quả: chữ hiện trước, điện thoại và hai nhánh hiện sau, tạo cảm giác hai hướng đi mở ra từ thiết bị.

### Slide 02. Câu hỏi mở đầu

- Câu hỏi lớn: **Fade**, Start: **On Click**.
- Ba ô A, B, C: chọn cả ba, **Animations → Fade**, Start: **On Click**, hiệu ứng tự chia theo nhóm.
- Nếu muốn từng ô hiện riêng, mở Animation Pane, đặt từng ô thành **After Previous**, Delay 0,2 giây.

### Slide 03. Bối cảnh

- Tiêu đề: **Fade**.
- Hai biểu đồ: chọn biểu đồ trái, **Animations → Wipe**, hướng **From Left**, Start: **On Click**; biểu đồ phải đặt **After Previous**.
- Nếu muốn số liệu chạy theo cột: chọn biểu đồ → **Effect Options → By Category**.
- Câu thông điệp cuối slide: **Fade**, Start: **On Click**.

### Slide 04. Sơ đồ hai nhánh

Đây là slide cần animation kỹ nhất.

1. Ô “MẠNG XÃ HỘI”: **Appear**, On Click.
2. Dòng “CÁCH CHÚNG TA SỬ DỤNG”: **Fade**, After Previous.
3. Ô POSITIVE và connector xanh từ trục xuống: chọn cả hai, **Wipe**, hướng **From Left**, After Previous, 0,5 giây.
4. Ô NEGATIVE và connector đỏ: **Wipe**, hướng **From Right**, After Previous.
5. Năm ô xanh: chọn cả năm, **Animations → Appear**, **Effect Options → By Paragraph** không áp dụng cho shape, nên đặt tay: mỗi ô **After Previous**, Delay 0,1 giây.
6. Năm ô đỏ: làm tương tự, xen kẽ với nhánh xanh nếu muốn so sánh song song (xanh 1, đỏ 1, xanh 2, đỏ 2).
7. Câu kết dưới cùng: **Fade**, On Click.

Mẹo: nếu muốn hai nhánh chạy cùng lúc, chọn connector xanh và đỏ rồi đặt cùng một hiệu ứng **With Previous**.

### Slide 05 và slide 07. Bốn cột lợi ích và rủi ro

- Tiêu đề: **Fade**.
- Bốn cột: chọn lần lượt từng cột (đường kẻ màu, nhãn, tiêu đề, ba dòng bullet), đặt **Fade**, After Previous, Delay 0,15 giây.
- Nếu muốn từng gạch đầu dòng hiện riêng, chọn hộp text của cột, **Effect Options → By Paragraph**.

### Slide 06 và slide 08. Slide số liệu

- Ba con số lớn (slide 06): **Appear**, On Click từng số, hoặc **Fade** với After Previous để chạy tự động.
- Thanh đo dưới mỗi số: **Wipe**, hướng **From Left**, With Previous, 0,4 giây.
- Biểu đồ (slide 08): chọn biểu đồ → **Animations → Wipe** → **Effect Options → By Category** để cột mọc lần lượt.

### Slide 09. Thư viện video

- Bốn thẻ video: **Fade**, After Previous, Delay 0,15 giây.
- Không thêm hiệu ứng nhấp nháy cho nút play. Nếu muốn, dùng **Pulse** cho nút play với **Repeat: Until End of Slide** và **Duration 2 giây**, nhưng chỉ khi trình chiếu tự động, không dùng khi nói trực tiếp.

### Slide 10. Ba góc nhìn

- Ba cột: **Fade**, After Previous, mỗi cột cách nhau 0,2 giây.
- Nếu tổ chức cho lớp chọn quan điểm, để cả ba cột hiện cùng lúc rồi mới mời giơ tay.

### Slide 11 và slide 12. Phản biện

- Nhãn CLAIM và câu trích: **Fade**, On Click.
- Mũi tên và nhãn PHẢN BIỆN: **Wipe**, From Top, On Click.
- Ba gạch đầu dòng: **Fade**, After Previous, Delay 0,2 giây mỗi dòng.
- Nhãn BẰNG CHỨNG và phần chứng cứ: **Fade**, On Click.

Giữ đúng thứ tự này. Người nói không được nhảy sang bằng chứng khi chưa nói xong phản biện.

### Slide 14. Sơ đồ giải pháp

- Ô “TRÁCH NHIỆM CHIA SẺ”: **Appear**, On Click.
- Ba connector dọc: chọn cả ba, **Wipe**, From Top, With Previous.
- Ba cột: **Fade**, After Previous, Delay 0,2 giây.

### Slide 16. Danh sách thành viên

Hiệu ứng kiểu end credits:

1. Chọn cả năm khối tên.
2. **Animations → Fade**, **Effect Options → By Paragraph** nếu tên nằm trong cùng một hộp, hoặc đặt từng khối **After Previous** với Delay 0,3 giây.
3. Có thể đặt **Duration 0,6 giây** để chậm hơn phần còn lại.

Không dùng hiệu ứng trượt dài. Danh sách thành viên cần trang trọng, không cần hào nhoáng.

### Slide 17. Kết

- Không animation cho khối chữ lớn. Chữ phải có mặt ngay khi slide xuất hiện, để người nói bắt đầu đọc được luôn.

## Chuyển slide

Đặt cho toàn bộ bài: **Transitions → Fade**, 0,7 giây, **Apply To All**.

Ngoại lệ nên dùng **Morph**:

- Từ slide 04 sang slide 05: Morph giữ vị trí sơ đồ, tạo cảm giác nhánh xanh mở rộng thành bốn lợi ích.
- Từ slide 06 sang slide 07, và 07 sang 08: Morph giúp chuyển giữa hai mặt của cùng một chủ đề.

Lưu ý khi dùng Morph: hai slide phải có ít nhất một shape giống nhau về tên, nếu không Morph sẽ thu về hiệu ứng mờ.

## Kiểm tra sau khi thêm

1. Chạy **Slide Show → From Beginning** một lượt, bấm đúng nhịp như khi nói.
2. Mở **Animation Pane**, kiểm tra không có hiệu ứng nào đặt **On Click** ở chỗ người nói cần nói liền mạch.
3. Kiểm tra tổng thời gian animation của mỗi slide không vượt quá thời gian nói của slide đó.
4. Nếu máy yếu, giảm còn **Fade** cho tiêu đề và **Appear** cho nội dung. Slide 04 là slide duy nhất nên giữ Wipe.
