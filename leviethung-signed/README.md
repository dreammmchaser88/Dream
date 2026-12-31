
# Thư mục Dream

Trang [index.html](index.html) tự chứa giao diện, biểu tượng và hướng dẫn Việt–Anh. Mở trong trình duyệt để xem nội dung. Không cần tải thư viện giao diện hoặc ảnh từ máy chủ bên ngoài.

## Thành phần

| Thư mục | Nội dung |
| --- | --- |
| [Config](Config/) | Cấu hình và mô-đun Dream đầy đủ, kèm [mô-đun Locket 249](Config/Dream_Locket_249.sgmodule) dùng riêng. |
| [vendor/sub-store](vendor/sub-store/) | Ba tệp từ Sub-Store 2.46.2, giấy phép AGPL-3.0, liên kết nguồn và SHA-256. |
| [js/Media](js/Media/) | Bộ lọc nội dung YouTube. Mã Spotify và SoundCloud được giữ để tham khảo. |
| [Locket](Locket/) | Bản tùy chỉnh của dự án, hồ sơ DNS và tệp xử lý tiêu đề dùng chung. |
| [js/Locket](js/Locket/) | Bộ 249 overlay và caption Locket, kèm bản gốc để đối chiếu. |
| [js/Photo-Video](js/Photo-Video/) | Mã tham khảo cho các ứng dụng chỉnh sửa ảnh và video. |
| [js/Utilities](js/Utilities/) | Mã tham khảo liên quan đến tiện ích và dịch vụ đăng ký. |

## Thay đổi đường dẫn

Các liên kết tải cấu hình, mô-đun, DNS và script đều trỏ về [dreammmchaser88/Dream](https://github.com/dreammmchaser88/Dream). Địa chỉ dịch vụ DNS, tên miền cần lọc và liên kết ghi nguồn của bên thứ ba giữ nguyên chức năng riêng.

| Đường dẫn cũ | Vị trí được giữ |
| --- | --- |
| `Config/leviethung_siuuu` | [Config/leviethung_siuuu.conf](Config/leviethung_siuuu.conf) |
| 18 tệp JavaScript trùng ở cấp đầu của `js/` | Các tệp cùng tên trong [Media](js/Media/), [Photo-Video](js/Photo-Video/) và [Utilities](js/Utilities/) |
| `js/deleteHeader.js` và `js/Locket/deleteHeader.js` | [Locket/deleteHeader.js](Locket/deleteHeader.js) |
| `js/Locket_Unlocked.js` | [js/Locket/Locket_Unlocked.js](js/Locket/Locket_Unlocked.js) |

Hai bản `Locket_Unlocked.js` còn lại có nội dung khác nhau. Bản ngắn nằm trong [Locket](Locket/). Dữ liệu của 11 nhóm caption và 18 loại caption động lấy từ bản [js/Locket](js/Locket/). Cả ba tệp Shadowrocket chỉ gọi [Locket_Captions.js](js/Locket/Locket_Captions.js) cho Locket. Hai bản gốc được giữ để đối chiếu.

## Nguồn và phạm vi sử dụng

Kho ban đầu ghi công Đinh Duy Vinh (@duyvinh09), @lhhoang5425 (hoang3te), Zekas Dev và @vietthungg88 trong trang web, cấu hình hoặc mã. Hai bản xử lý tiêu đề có chú thích của @duyvinh09 và @lhhoang5425 đã được gộp với bản cùng nội dung trong thư mục Locket. Xem [nguồn và giấy phép Sub-Store](vendor/sub-store/README.md) cho các tệp bên thứ ba.

> [!WARNING]
> Theo ghi chú của dự án gốc, mã dành cho nghiên cứu kỹ thuật, học tập cá nhân và phân tích lưu lượng mạng. Tác giả gốc không cho phép sử dụng mã của họ vào mục đích thương mại. Giấy phép của các thành phần bên thứ ba được ghi riêng.
