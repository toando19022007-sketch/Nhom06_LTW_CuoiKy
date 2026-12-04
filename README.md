# React + Vite
# Sổ Tay Nấu Ăn

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.
Ứng dụng gồm frontend React/Vite và backend Express/MongoDB.

Currently, two official plugins are available:
## Yêu cầu

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)
- Node.js và npm
- MongoDB đang chạy trên máy (mặc định `mongodb://127.0.0.1:27017`)

## React Compiler
## Cài đặt và chạy

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).
1. Cấu hình backend: tạo file `server/.env` với nội dung dành cho môi trường phát triển:

## Expanding the ESLint configuration
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/so_tay_nau_an
   JWT_SECRET=local-development-secret
   ```

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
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
