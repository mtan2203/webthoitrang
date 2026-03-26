# Backend Web Bán Thời Trang - Implementation Plan

## Mô tả

Xây dựng hoàn chỉnh Backend API cho trang web bán thời trang sử dụng **Node.js (Express.js)** + **MongoDB (Mongoose)**. Hệ thống đảm bảo đầy đủ: **CRUD**, **Authentication**, **Authorization**, **Upload ảnh**, **Admin Dashboard**.

Cấu trúc dựa trên ảnh tham khảo từ repo `TUNGNT/reservation` với mở rộng thêm models/routes cho phù hợp web thời trang.

---

## Cấu trúc thư mục

```
webthoitrang/
├── bin/
│   └── www                      # Entry point - khởi động server
├── config/
│   └── db.js                    # Kết nối MongoDB
├── controllers/
│   ├── authController.js        # Xử lý đăng ký, đăng nhập, quên MK
│   ├── userController.js        # CRUD users
│   ├── productController.js     # CRUD sản phẩm
│   ├── categoryController.js    # CRUD danh mục
│   ├── cartController.js        # Quản lý giỏ hàng
│   ├── orderController.js       # Quản lý đơn hàng
│   ├── inventoryController.js   # Quản lý tồn kho
│   ├── reviewController.js      # Đánh giá sản phẩm
│   ├── couponController.js      # Mã giảm giá
│   ├── roleController.js        # Quản lý vai trò
│   ├── brandController.js       # Quản lý thương hiệu
│   ├── adminController.js       # ★ Admin Dashboard - thống kê, quản trị
│   └── uploadController.js      # Upload ảnh
├── middlewares/
│   ├── auth.js                  # JWT verify token
│   ├── authorize.js             # Phân quyền theo role
│   ├── adminOnly.js             # ★ Middleware chỉ cho admin
│   ├── upload.js                # Multer config upload ảnh
│   └── errorHandler.js          # Xử lý lỗi tập trung
├── models/
│   ├── User.js
│   ├── Product.js
│   ├── Category.js
│   ├── Cart.js
│   ├── Order.js
│   ├── Inventory.js
│   ├── Review.js
│   ├── Coupon.js
│   ├── Role.js
│   ├── Brand.js
│   ├── Wishlist.js
│   └── Address.js
├── routes/
│   ├── index.js                 # Route chính - gom tất cả routes
│   ├── auth.js
│   ├── users.js
│   ├── products.js
│   ├── categories.js
│   ├── carts.js
│   ├── orders.js
│   ├── inventories.js
│   ├── reviews.js
│   ├── coupons.js
│   ├── roles.js
│   ├── brands.js
│   ├── admin.js                 # ★ Route admin dashboard
│   └── upload.js
├── utils/
│   ├── helpers.js
│   └── sendEmail.js
├── uploads/
├── app.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Chi tiết 12 Models

| # | Model | Mô tả | Các trường chính |
|---|-------|--------|-----------------|
| 1 | **User** | Người dùng | name, email, password (bcrypt), phone, avatar, role (ref Role), isActive |
| 2 | **Product** | Sản phẩm | name, description, price, salePrice, images[], category (ref), brand (ref), sizes[], colors[], gender, material |
| 3 | **Category** | Danh mục | name, slug, description, image, parent (ref self), isActive |
| 4 | **Cart** | Giỏ hàng | user (ref), items[{product, quantity, size, color, price}], totalPrice |
| 5 | **Order** | Đơn hàng | user (ref), items[], shippingAddress, paymentMethod, paymentStatus, orderStatus, totalAmount |
| 6 | **Inventory** | Tồn kho | product (ref), size, color, quantity, warehouse |
| 7 | **Review** | Đánh giá | user (ref), product (ref), rating (1-5), comment, images[] |
| 8 | **Coupon** | Mã giảm giá | code, discountType, discountValue, minOrderAmount, maxUses, expiresAt |
| 9 | **Role** | Vai trò | name (admin/customer/staff), permissions[] |
| 10 | **Brand** | Thương hiệu | name, slug, logo, description, isActive |
| 11 | **Wishlist** | Yêu thích | user (ref), products[] (ref) |
| 12 | **Address** | Địa chỉ | user (ref), fullName, phone, province, district, ward, street, isDefault |

---

## Authentication & Authorization

### Authentication
- `POST /api/auth/register` → bcrypt hash, trả JWT
- `POST /api/auth/login` → verify, trả JWT
- `POST /api/auth/forgot-password` → gửi email reset
- `PUT /api/auth/change-password`
- `GET /api/auth/profile`

### Authorization
- Middleware `authorize(roles[])` kiểm tra quyền
- 3 roles: admin, staff, customer
- Middleware `adminOnly` riêng cho các route admin dashboard

### Tạo Admin mặc định (Seed)
- Khi server khởi động lần đầu, tự động tạo:
  - Role: `admin`, `staff`, `customer`
  - Tài khoản admin mặc định: `admin@fashion.com` / `admin123456`

---

## ★ Admin Dashboard API

### `adminController.js` + `routes/admin.js`

Tất cả route dưới đây yêu cầu **JWT + role admin**.

### 1. Thống kê tổng quan (Dashboard Overview)

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/dashboard/stats` | GET | Tổng doanh thu, tổng đơn hàng, tổng sản phẩm, tổng khách hàng, tổng đơn chờ xử lý |
| `/api/admin/dashboard/revenue` | GET | Doanh thu theo ngày/tuần/tháng/năm (query: `?period=daily&from=&to=`) |
| `/api/admin/dashboard/top-products` | GET | Top 10 sản phẩm bán chạy nhất |
| `/api/admin/dashboard/recent-orders` | GET | 10 đơn hàng mới nhất |
| `/api/admin/dashboard/order-status` | GET | Thống kê đơn hàng theo trạng thái (pending, confirmed, shipping, delivered, cancelled) |

### 2. Quản lý người dùng (Admin User Management)

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/users` | GET | Danh sách users (phân trang, tìm kiếm, lọc theo role/status) |
| `/api/admin/users/:id` | GET | Chi tiết user + lịch sử đơn hàng |
| `/api/admin/users` | POST | Tạo user mới (admin tạo tài khoản staff) |
| `/api/admin/users/:id` | PUT | Cập nhật thông tin user |
| `/api/admin/users/:id/toggle-status` | PATCH | Kích hoạt/Vô hiệu hóa tài khoản |
| `/api/admin/users/:id/change-role` | PATCH | Thay đổi role của user |
| `/api/admin/users/:id` | DELETE | Xóa user (soft delete) |

### 3. Quản lý sản phẩm (Admin Product Management)

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/products` | GET | Danh sách sản phẩm (phân trang, filter theo category/brand/status/giá) |
| `/api/admin/products/:id` | GET | Chi tiết sản phẩm + reviews + inventory |
| `/api/admin/products` | POST | Tạo sản phẩm mới (hỗ trợ upload nhiều ảnh) |
| `/api/admin/products/:id` | PUT | Cập nhật sản phẩm |
| `/api/admin/products/:id/toggle-status` | PATCH | Ẩn/Hiện sản phẩm |
| `/api/admin/products/:id` | DELETE | Xóa sản phẩm (soft delete) |
| `/api/admin/products/bulk-delete` | POST | Xóa hàng loạt sản phẩm |
| `/api/admin/products/bulk-update-status` | POST | Cập nhật trạng thái hàng loạt |

### 4. Quản lý đơn hàng (Admin Order Management)

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/orders` | GET | Danh sách đơn hàng (filter theo status/ngày/user) |
| `/api/admin/orders/:id` | GET | Chi tiết đơn hàng |
| `/api/admin/orders/:id/status` | PATCH | Cập nhật trạng thái đơn (pending → confirmed → shipping → delivered) |
| `/api/admin/orders/:id/cancel` | PATCH | Hủy đơn hàng + hoàn kho |
| `/api/admin/orders/:id` | DELETE | Xóa đơn hàng |

### 5. Quản lý danh mục & thương hiệu

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/categories` | GET/POST | List & tạo danh mục |
| `/api/admin/categories/:id` | GET/PUT/DELETE | Chi tiết, sửa, xóa danh mục |
| `/api/admin/brands` | GET/POST | List & tạo thương hiệu |
| `/api/admin/brands/:id` | GET/PUT/DELETE | Chi tiết, sửa, xóa thương hiệu |

### 6. Quản lý mã giảm giá

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/coupons` | GET/POST | List & tạo mã giảm giá |
| `/api/admin/coupons/:id` | GET/PUT/DELETE | Chi tiết, sửa, xóa coupon |
| `/api/admin/coupons/:id/toggle-status` | PATCH | Kích hoạt/Tắt coupon |

### 7. Quản lý tồn kho

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/inventories` | GET | Danh sách tồn kho (filter sắp hết hàng) |
| `/api/admin/inventories/low-stock` | GET | Sản phẩm sắp hết hàng (quantity < threshold) |
| `/api/admin/inventories/:id` | PUT | Cập nhật số lượng tồn kho |

### 8. Quản lý đánh giá

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/reviews` | GET | Tất cả đánh giá (filter theo rating/product) |
| `/api/admin/reviews/:id` | DELETE | Xóa đánh giá vi phạm |
| `/api/admin/reviews/:id/toggle-visibility` | PATCH | Ẩn/hiện đánh giá |

### 9. Quản lý vai trò & quyền

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/api/admin/roles` | GET/POST | List & tạo role |
| `/api/admin/roles/:id` | GET/PUT/DELETE | Chi tiết, sửa, xóa role |
| `/api/admin/roles/:id/permissions` | PUT | Cập nhật quyền cho role |

---

## Upload ảnh (Multer)
- Lưu vào `uploads/`
- Hỗ trợ JPEG, PNG, WEBP — max 5MB
- `POST /api/upload` (single) & `POST /api/upload/multiple` (multi)

---

## API Endpoints tổng quan (Public + Auth)

| Resource | GET | POST | PUT | DELETE |
|----------|-----|------|-----|--------|
| `/api/auth` | profile | register, login | change-password | — |
| `/api/users` | ✅ (admin) | — | ✅ | ✅ (admin) |
| `/api/products` | ✅ (public) | ✅ (admin/staff) | ✅ (admin/staff) | ✅ (admin) |
| `/api/categories` | ✅ (public) | ✅ (admin) | ✅ (admin) | ✅ (admin) |
| `/api/carts` | ✅ (user) | ✅ (user) | ✅ (user) | ✅ (user) |
| `/api/orders` | ✅ | ✅ (user) | ✅ (admin) | ✅ (admin) |
| `/api/inventories` | ✅ (staff) | ✅ (staff) | ✅ (staff) | ✅ (admin) |
| `/api/reviews` | ✅ (public) | ✅ (user) | ✅ (user) | ✅ |
| `/api/coupons` | ✅ (admin) | ✅ (admin) | ✅ (admin) | ✅ (admin) |
| `/api/roles` | ✅ (admin) | ✅ (admin) | ✅ (admin) | ✅ (admin) |
| `/api/brands` | ✅ (public) | ✅ (admin) | ✅ (admin) | ✅ (admin) |
| `/api/admin/*` | ★ All admin dashboard endpoints (xem chi tiết ở trên) |
| `/api/upload` | — | ✅ (auth) | — | — |

---

## Dependencies

express, mongoose, bcryptjs, jsonwebtoken, multer, dotenv, cors, morgan, express-validator, nodemailer, slugify, nodemon (dev)

---

## Verification Plan

### Kiểm tra tự động
1. `npm install` → không lỗi dependency
2. `npm run dev` → server chạy + kết nối MongoDB OK
3. Seed data admin mặc định chạy tự động

### Kiểm tra thủ công
- Đăng nhập admin → nhận JWT
- GET `/api/admin/dashboard/stats` → trả về thống kê
- CRUD sản phẩm qua admin route
- Toggle status user, cập nhật đơn hàng
- Upload ảnh sản phẩm
