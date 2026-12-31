# Dream

Dream tập hợp cấu hình Shadowrocket cho iPhone, bộ lọc quảng cáo và bản Sub-Store 2.46.2 được lưu ngay trong repo. Mở [trang hướng dẫn](leviethung-signed/index.html) bằng trình duyệt sau khi tải dự án. Trang có giao diện tiếng Việt và tiếng Anh.

| Tệp | Khi nào dùng |
| --- | --- |
| [Cấu hình đầy đủ](leviethung-signed/Config/leviethung_siuuu.conf) | Bạn muốn sử dụng DNS, quy tắc mạng và định tuyến của Dream. |
| [Mô-đun bổ sung](leviethung-signed/Config/lvhung_siuuu.sgmodule) | Bạn muốn giữ cấu hình mạng hiện có và thêm bộ lọc. |
| [Hồ sơ DNS tùy chọn](leviethung-signed/Locket/LocketGold.mobileconfig) | Hồ sơ iOS riêng chuyển DNS của thiết bị sang `my.ublockdns.com` qua HTTPS. Hãy kiểm tra nhà cung cấp trước khi cài. |

Chỉ cần chọn một trong hai tệp Shadowrocket. Cả hai đều có tác vụ đồng bộ Sub-Store hằng ngày và sử dụng cùng bốn script. Hồ sơ DNS là tùy chọn độc lập.

## Lưu ý khi chuyển từ bản cũ

- Cấu hình đầy đủ mặc định tắt giải mã HTTPS. Mô-đun kế thừa cài đặt từ cấu hình của bạn. Các quy tắc cần đọc nội dung HTTPS chỉ có tác dụng khi thiết bị hỗ trợ xử lý lưu lượng tương ứng.
- Bản này không phân phối chứng chỉ hay mật khẩu CA. Nếu đã từng tin cậy CA đi kèm bản cũ, hãy gỡ tin cậy và thay CA đó trên thiết bị. Dữ liệu cũ vẫn có thể nằm trong lịch sử Git.
- Các script thay đổi quyền thuê bao và biên lai đã được tách khỏi hai cấu hình. Phần lọc YouTube xử lý quảng cáo và phụ đề. Phần này không sửa quyền phát nền hay tải xuống của tài khoản.

Xem [danh mục tệp, thay đổi và nguồn](leviethung-signed/README.md).

## Kiểm tra trước khi xuất bản

Từ thư mục gốc, chạy `node scripts/check.mjs` với Node.js 20 trở lên. Lệnh kiểm tra cú pháp, đường dẫn có phân biệt hoa thường, bản trùng, cấu hình và SHA-256 của Sub-Store. Không tải mã từ mạng hay cài đặt hồ sơ lên thiết bị.

Liên kết tải trong trang web và hai cấu hình dùng nhánh `dream-cleanup` của `dreammmchaser88/Dream`. Khi chuyển sang một nhánh khác, cập nhật cùng tên nhánh trong ba tệp đó, kể cả URL nhập mô-đun đã mã hóa, rồi chạy lại kiểm tra. Giữ nhánh được tham chiếu cho tới khi các liên kết trên thiết bị đã được cập nhật.
