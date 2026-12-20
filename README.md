# Vietmed 3D

Thư viện độc lập mô phỏng danh mục thiết bị của [Vietmed](https://vietmed.vn/). Có 68 mục của 9 thương hiệu, gồm cả hóa chất, vật tư và bộ thiết bị. Mỗi mục có mô hình 3D, hình ảnh từ Vietmed và liên kết gốc. Dữ liệu là bản chụp danh mục ở thời điểm thực hiện, không tự đồng bộ.

## Xem ngay

Giải nén toàn bộ tệp ZIP, giữ nguyên cấu trúc thư mục rồi mở **Vietmed-Offline/Mo-Vietmed.html** trong Chrome, Edge, Firefox hoặc Safari mới. Không cần cài đặt để xem. Muốn mở trang gốc Vietmed thì cần kết nối mạng.

- Kéo để xoay hoặc chọn mô hình rồi dùng các phím mũi tên. Trong cửa sổ sản phẩm, dùng bánh xe, chụm hai ngón tay hoặc nút + và − để phóng to và thu nhỏ.
- Chọn **Ảnh thực tế** để xem hình do Vietmed đăng. Nhấp ảnh lớn để phóng to tại điểm chọn. Một số mục trên trang nguồn chỉ có ảnh giới thiệu, bảng thông tin hoặc ảnh cả bộ. Với sản phẩm chỉ có một ảnh gốc, thư viện hiển thị thêm ảnh cắt từ hình giới thiệu để xem nhanh ngoại hình.
- Chọn biểu tượng trái tim để lưu trên trình duyệt đang dùng. Một số trình duyệt hạn chế lưu dữ liệu khi mở tệp ngoại tuyến.
- Nhấn Esc để thoát chế độ mở rộng hoặc đóng cửa sổ.

## Chỉnh sửa và triển khai lên web

Thư mục **dist/** chứa đầy đủ mã nguồn của trang web. Sửa trực tiếp trong đó. Có thể đưa toàn bộ nội dung dist lên máy chủ lưu trữ web tĩnh, với index.html nằm ở thư mục gốc. Không cần máy chủ cơ sở dữ liệu hoặc bước biên dịch.

Để chạy mã nguồn trên máy tính có Python 3, mở terminal ở thư mục chứa README.md, sau đó chạy lệnh phù hợp và truy cập http://127.0.0.1:8080/ trên trình duyệt.

```sh
# Windows
py -3 -m http.server 8080 --bind 127.0.0.1 --directory dist

# macOS hoặc Linux
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Bản web dùng ES Modules và fetch nên cần mở qua HTTP. Để xem bằng nhấp đúp, hãy dùng thư mục Vietmed-Offline. Khi sửa mã nguồn, có thể tạo lại thư mục này bằng Node.js 20 trở lên.

```sh
npm install
npm test
npm run offline
```

Lệnh kiểm tra đối chiếu ID, địa chỉ sản phẩm, định dạng tệp ảnh, tâm, tọa độ và chỉ số đỉnh của các lưới 3D. Chỉ bước tạo bản ngoại tuyến cần esbuild. Mỗi lần tạo lại sẽ ghi đè các tệp được sinh tự động trong Vietmed-Offline.

## Sơ đồ mã nguồn

| Trong dist/ | Nội dung |
| --- | --- |
| index.html | Khung giao diện, điều hướng và hộp thoại |
| css/base.css | Màu, phông chữ, đầu và chân trang |
| css/catalog.css | Sản phẩm nổi bật, lưới thẻ và bộ lọc |
| css/viewer.css | Cửa sổ mô hình và thư viện ảnh |
| data/products.json | Danh mục, mô tả, nguồn và đường dẫn ảnh |
| images/ và images/thumbs/ | Ảnh sản phẩm WebP và ảnh đại diện |
| js/app.js | Tìm kiếm, lọc, lưu, trình chiếu và đường dẫn tới từng mục |
| js/detail.js | Tương tác trong hộp thoại sản phẩm |
| js/scene.js | Nạp mô hình theo yêu cầu, chỉnh tâm, camera và ánh sáng |
| js/canvas-renderer.js | Bộ dựng hình bằng CPU khi WebGL không khả dụng |
| js/models/lab.js | Máy xét nghiệm, tách chiết tế bào |
| js/models/imaging.js và imaging-display.js | Máy siêu âm và nội soi, hình minh họa trên màn hình |
| js/models/therapy.js | Thiết bị vật lý trị liệu và phục hồi chức năng |
| js/models/other.js | Đệm, máy lọc không khí và vật tư |
| js/models/mindray.js và data/cl-8000i.glb | Mô hình CL-8000i tách từ bản mô phỏng phòng |
| lib/ và fonts/ | Three.js, bộ điều khiển, trình nạp GLB và phông chữ cục bộ |

## Thêm hoặc thay một sản phẩm

1. Trong data/products.json, sao chép cấu trúc một mục và chọn id số nguyên mới, slug riêng. Giữ id ổn định vì danh sách đã lưu và mã tạo hình dùng id. Trường category dùng khóa trong js/app.js, trường module dùng khóa trong importers của js/scene.js. Không đổi id của thiết bị nổi bật khi chưa cập nhật featured và priority.
2. Thêm ảnh WebP vào images/ và ảnh đại diện images/thumbs/ID.webp. Điền trường photos với file là đường dẫn tính từ dist và source là URL ảnh gốc. Dùng url làm liên kết về trang sản phẩm.
3. Bổ sung nhánh xử lý id trong hàm build của nhóm thiết bị tương ứng. Mô hình cần trả về một THREE.Group hoặc THREE.Object3D, với trục Y hướng lên và mặt trước hướng +Z. Bộ xem tự căn giữa và chỉnh tỷ lệ theo khung hình.
4. Nếu có tệp GLB của nhà sản xuất, dùng js/models/mindray.js làm mẫu và đăng ký module mới trong js/scene.js. Để hỗ trợ nhấp đúp ngoại tuyến, bổ sung tệp GLB dạng base64 trong scripts/offline.mjs rồi đọc qua biến VIETMED_LOCAL.
5. Chạy kiểm tra, xem cả ảnh và mô hình trên trang web rồi xuất lại bản ngoại tuyến.

## Nguồn và giới hạn

Danh mục lấy theo [sơ đồ sản phẩm Vietmed](https://vietmed.vn/sitemap_products_1.xml?from=1070460368&to=1076006571). 228 hình được chuyển sang WebP để xem cục bộ. Mỗi mục giữ đường dẫn về nguồn. Nội dung mô tả đã biên tập từ trang giới thiệu và hình ảnh. Logo, ảnh và thương hiệu thuộc các chủ sở hữu tương ứng. Kiểm tra quyền sử dụng trước khi phát hành công khai.

Mô hình được dựng gần đúng theo hình ảnh để nhận diện ngoại hình. Màn hình máy chỉ hiển thị dữ liệu minh họa. Các mục giới thiệu cả bộ hiển thị thiết bị tiêu biểu. Mỗi mô hình được căn vừa khung hình riêng nên không thể suy ra kích thước thật giữa hai máy. Cần dựa vào tài liệu kỹ thuật chính thức khi lắp đặt. Thư viện này không phải trang chính thức của Vietmed.

Three.js r146 và các thành phần đi kèm dùng giấy phép MIT. Phông Be Vietnam Pro dùng giấy phép SIL Open Font License. Các tệp giấy phép nằm trong lib và fonts.
