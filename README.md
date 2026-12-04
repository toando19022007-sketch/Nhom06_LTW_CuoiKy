# React + Vite
# Sổ Tay Nấu Ăn

Mẫu này cung cấp thiết lập tối giản để chạy React trong Vite, bao gồm tính năng HMR và một số quy tắc ESLint.
Ứng dụng gồm frontend React/Vite và backend Express/MongoDB.

Hiện tại, có hai plugin chính thức:
## Yêu cầu

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)
- Node.js và npm
- MongoDB đang chạy trên máy (mặc định `mongodb://127.0.0.1:27017`)

## React Compiler
## Cài đặt và chạy

React Compiler không được bật trên mẫu này do ảnh hưởng của nó đến hiệu suất phát triển và xây dựng ứng dụng. Để thêm tính năng này, hãy xem [this documentation](https://react.dev/learn/react-compiler/installation).
1. Cấu hình backend: tạo file `server/.env` với nội dung dành cho môi trường phát triển:

## Mở rộng cấu hình ESLint
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/so_tay_nau_an
   JWT_SECRET=local-development-secret
   ```

Nếu bạn đang phát triển một ứng dụng thực tế (production application), chúng tôi khuyến nghị sử dụng TypeScript cùng với các quy tắc kiểm tra mã (lint rules) có nhận biết kiểu dữ liệu. Hãy xem mẫu [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) để biết thông tin về cách tích hợp TypeScript và [`typescript-eslint`](https://typescript-eslint.io) vào dự án của bạn. 
2. Mở terminal tại thư mục `server`, cài dependencies và khởi động API:

   ```powershell
   cd server
   npm install
   npm run dev
   ```

   API chạy tại `http://localhost:5000`. Có thể dùng `npm start` để chạy không bật nodemon.

3. Mở terminal thứ hai tại thư mục `client`, cài dependencies và chạy frontend:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

   Mở địa chỉ Vite hiển thị trong terminal (thường là `http://localhost:5173`). Frontend tự chuyển tiếp các request `/api` tới backend ở cổng 5000.

## Seed tài khoản demo

Đảm bảo MongoDB đang chạy và đã cấu hình `server/.env`. Từ thư mục `server`, chạy:

```powershell
npm run seed
```

Script tạo hoặc cập nhật hai tài khoản sau trong database:

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Thành viên (`MEMBER`) | `member@example.com` | `Member123!` |
| Quản trị viên (`ADMIN`) | `admin@example.com` | `Admin123!` |

Đăng nhập bằng nút **Đăng nhập** trên giao diện. Seed có thể chạy lại an toàn; mỗi lần chạy sẽ đặt lại thông tin đăng nhập hai tài khoản demo như bảng trên. Chỉ dùng các tài khoản và `JWT_SECRET` mẫu cho phát triển local, không dùng trên môi trường public hoặc production.

## Lệnh kiểm tra frontend

Từ thư mục `client`:

```powershell
npm run lint
npm run build
```
