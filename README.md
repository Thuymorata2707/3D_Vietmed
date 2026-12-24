# VIETMED 3D · React

Giao diện VIETMED được xây bằng React và Vite. Trang chủ có carousel 3D tương tác cho các banner Alpinion, Mindray, Fujirebio và Minato. Menu điều hướng tới component riêng cho từng nhóm thiết bị, nhóm con xét nghiệm/nội soi, giới thiệu, tin tức và liên hệ.

## Chạy trên máy

Cần Node.js 20 trở lên.

```sh
npm install
npm run dev
```

Vite hiển thị địa chỉ cục bộ trong terminal. Dữ liệu sản phẩm được đọc từ `dist/data/products.json`; ảnh, phông chữ, Three.js và các bộ dựng mô hình đang nằm trong `dist/`.

## Build và triển khai

```sh
npm run build
npm run preview
```

Vite tạo ứng dụng trong `build/`; bước sau chép tài nguyên tĩnh vào `build/dist/`. Vercel được cấu hình để triển khai `build/`.

## Mã nguồn

| Đường dẫn | Nội dung |
| --- | --- |
| `src/App.jsx` | Trạng thái ứng dụng, tải dữ liệu và bố cục trang |
| `src/components/Header.jsx` | Điều hướng, danh mục và tìm kiếm |
| `src/components/Hero.jsx` | Carousel banner với viewer Three.js trực tiếp |
| `src/components/ProductSection.jsx` | Các dải danh mục trên trang chủ |
| `src/components/Catalog.jsx` | Tìm kiếm, lọc và danh sách đủ sản phẩm |
| `src/components/ProductCard.jsx` | Thẻ sản phẩm |
| `src/components/ProductDetail.jsx` | Ảnh, thông tin và viewer 3D |
| `src/components/CompanySections.jsx` | Giới thiệu, tin tức, liên hệ và footer |
| `src/pages/HomePage.jsx` | Trang chủ |
| `src/pages/categories/` | Component riêng cho từng trang danh mục và danh mục con |
| `src/pages/AboutPage.jsx`, `NewsPage.jsx`, `ContactPage.jsx` | Các trang nội dung riêng |
| `src/styles.css` | Kiểu trang và bố cục thích ứng màn hình |
| `dist/js/models/` | Hình học 3D theo nhóm thiết bị |
| `scripts/offline.mjs` | Đóng gói bản mở trực tiếp bằng trình duyệt |

## Bản offline

```sh
npm run offline
```

Mở `Vietmed-Offline/Mo-Vietmed.html`. Lệnh tạo lại bundle React cùng CSS, dữ liệu sản phẩm, GLB và tài nguyên cần thiết.

## Dữ liệu và nội dung

Thư viện có 68 mục thuộc 9 thương hiệu, với 228 ảnh. Dữ liệu là bản chụp đã có trong dự án, không tự đồng bộ theo website Vietmed. Các liên kết giới thiệu, tin tức và chính sách mở trang tương ứng tại `vietmed.vn`; nội dung trang động như giỏ hàng, chat, form tư vấn và CAPTCHA vẫn do website Vietmed cung cấp.

Mô hình 3D dùng để nhận diện hình dáng, không thay thế tài liệu kỹ thuật hoặc bản vẽ lắp đặt. Logo, ảnh và thương hiệu thuộc chủ sở hữu tương ứng.
