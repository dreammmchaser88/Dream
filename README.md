# Dream

Dream tập hợp cấu hình Shadowrocket cho iPhone, bộ lọc quảng cáo và bản Sub-Store 2.46.2 được lưu ngay trong repo. Mở [trang hướng dẫn](leviethung-signed/index.html) bằng trình duyệt sau khi tải dự án. Trang có giao diện tiếng Việt và tiếng Anh.

| Tệp | Khi nào dùng |
| --- | --- |
| [Cấu hình đầy đủ](leviethung-signed/Config/leviethung_siuuu.conf) | Bạn muốn sử dụng DNS, quy tắc mạng và định tuyến của Dream. |
| [Mô-đun bổ sung](leviethung-signed/Config/lvhung_siuuu.sgmodule) | Bạn muốn giữ cấu hình mạng hiện có và thêm bộ lọc. |
| [Chỉ Locket 249 · L1](leviethung-signed/Config/Dream_Locket_249.sgmodule) | Khi muốn thử riêng caption và camera với DNS, IPv6 và định tuyến của cấu hình nền. |
| [Hồ sơ DNS tùy chọn](leviethung-signed/Locket/LocketGold.mobileconfig) | Hồ sơ iOS riêng chuyển DNS của thiết bị sang `my.ublockdns.com` qua HTTPS. Hãy kiểm tra nhà cung cấp trước khi cài. |

Chọn một tệp Shadowrocket. Hai bản Dream đầy đủ có tác vụ đồng bộ Sub-Store hằng ngày và sử dụng cùng năm script. Bản L1 chỉ có script caption. Hồ sơ DNS là tùy chọn độc lập.

## Caption Locket

Ba tệp dùng chung [script caption](leviethung-signed/js/Locket/Locket_Captions.js). Script bổ sung 249 overlay và caption trong 11 nhóm và 18 loại caption động từ bản `js/Locket/`. Mục đã có cùng mã sẽ giữ nội dung Locket gửi về. Ba caption có khung giờ riêng nên số mục hiển thị có thể thay đổi trong ngày.

1. Cập nhật **một** tệp đang dùng. Tìm dòng `locket.captions` để kiểm tra bản mới.
2. Quy tắc chỉ chạy khi Shadowrocket xử lý được phản hồi HTTPS của Firebase Remote Config. Cấu hình đầy đủ mặc định tắt giải mã HTTPS. Mô-đun dùng cài đặt hiện tại. Tên miền Firebase dùng chung cho nhiều ứng dụng, nhưng script chỉ khớp lần tải cấu hình của dự án Locket. Không cần cài hồ sơ DNS riêng.
3. Sau khi ứng dụng tải và áp dụng cấu hình mới, mở phần caption của ảnh đã chụp và tìm nhóm **🎨 Dream · Decorative**. Ứng dụng có thể dùng lại cấu hình đã lưu. Không dùng danh sách hiệu ứng camera để kiểm tra caption.

Script chỉ bổ sung `overlay_items` và `overlay_dynamic_captions` trên thiết bị. Script không ghi lên máy chủ Firebase, không sửa quyền tài khoản hay thay đổi tính năng tạo ảnh AI của Locket.

## Thử riêng Locket Looks

1. Trên bản App Store, kiểm tra ảnh thường, một hiệu ứng có sẵn và **Tạo diện mạo** khi tắt Shadowrocket. Xem cả ảnh sau khi chụp nếu ứng dụng cho phép. Không cần đăng ảnh.
2. Dùng một cấu hình nền không có quy tắc Locket hoặc bộ lọc khác, sau đó thêm riêng [Dream · Locket 249 · L1](https://raw.githubusercontent.com/dreammmchaser88/Dream/refs/heads/main/leviethung-signed/Config/Dream_Locket_249.sgmodule). Tạm tắt các mô-đun Dream cũ. L1 kế thừa cài đặt HTTPS, không tự bật giải mã, không đổi DNS hay định tuyến. Thử lại cùng tài khoản và cùng mạng.
3. Kiểm tra nhóm **🎨 Dream · Decorative** sau khi chụp. Khi Shadowrocket hỗ trợ tham số script và nhật ký, tìm dòng `[Dream 249 L1]`. Hai bản Dream đầy đủ không bật dòng này. Script chỉ ghi nhãn trạng thái cục bộ, không ghi URL, nội dung ảnh, mô tả, tài khoản hay dữ liệu phản hồi.

| Trạng thái L1 | Ý nghĩa |
| --- | --- |
| `merged` / `present` | Script đã ghép danh sách vào phản hồi hoặc đã có đủ các mã. Ứng dụng còn phải áp dụng cấu hình. |
| `no-change` | Lần này không có dữ liệu mới. Cấu hình cũ có thể vẫn còn hiệu lực. |
| `presets=listed` / `empty` | Tìm thấy danh sách hiệu ứng có mục hoặc danh sách trống trong cấu hình camera. |
| `custom=on` / `off` | Giá trị bật hoặc tắt tính năng nhập mô tả mà ứng dụng nhận được. |
| `unknown` | Không có trường tương ứng hoặc chưa nhận diện được định dạng. |
| Trạng thái khác | Giữ nguyên phản hồi. Nếu không có dòng L1, kiểm tra phiên bản mô-đun và khả năng ghi nhật ký. |

Nhật ký chỉ mô tả cấu hình tại lần tải đó. Nó không xác nhận Locket đã nhận yêu cầu tạo ảnh hay trả ảnh thành công. Có thể xem [cách Firebase tải và áp dụng cấu hình](https://firebase.google.com/docs/remote-config/ios/get-started) và [cách Locket phát hành tính năng](https://help.locket.com/en/articles/14294631-why-does-my-friend-have-a-new-feature-and-i-don-t).

## Lưu ý khi chuyển từ bản cũ

- Cấu hình đầy đủ mặc định tắt giải mã HTTPS. Mô-đun kế thừa cài đặt từ cấu hình của bạn. Các quy tắc cần đọc nội dung HTTPS chỉ có tác dụng khi thiết bị hỗ trợ xử lý lưu lượng tương ứng.
- Bản này không phân phối chứng chỉ hay mật khẩu CA. Nếu đã từng tin cậy CA đi kèm bản cũ, hãy gỡ tin cậy và thay CA đó trên thiết bị. Dữ liệu cũ vẫn có thể nằm trong lịch sử Git.
- Các script thay đổi quyền thuê bao và biên lai đã được tách khỏi hai cấu hình. Phần lọc YouTube xử lý quảng cáo và phụ đề. Phần này không sửa quyền phát nền hay tải xuống của tài khoản.

Xem [danh mục tệp, thay đổi và nguồn](leviethung-signed/README.md).

## Kiểm tra trước khi xuất bản

Từ thư mục gốc, chạy `node scripts/check.mjs` với Node.js 20 trở lên. Lệnh kiểm tra cú pháp, đường dẫn có phân biệt hoa thường, bản trùng, cấu hình và SHA-256 của Sub-Store. Không tải mã từ mạng hay cài đặt hồ sơ lên thiết bị.

Chạy `node scripts/test-locket.mjs` để thử script caption với phản hồi giả lập. Khi cập nhật danh sách gốc, chạy `node scripts/locket.mjs --write` để đồng bộ hai mảng dữ liệu, sau đó chạy lại cả hai lệnh kiểm tra.

Liên kết tải trong trang web và ba tệp Shadowrocket dùng nhánh `main` của `dreammmchaser88/Dream`. Nút mở mô-đun Dream đầy đủ trong Shadowrocket dùng cùng liên kết với nút sao chép.
