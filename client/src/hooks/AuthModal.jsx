import { useState } from "react";
import { useApp } from "./AppContext";

export default function AuthModal() {
  const { api, setUser, isAuthModalOpen, setIsAuthModalOpen, notify } =
    useApp();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  if (!isAuthModalOpen) return null;

  const resetForm = () => {
    setForm({ name: "", email: "", password: "" });
  };

  const handleClose = () => {
    setIsAuthModalOpen(false);
    setIsRegister(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const trimmedName = form.name.trim();
      const trimmedEmail = form.email.trim().toLowerCase();

      const payload = isRegister
        ? {
            username: trimmedName,
            name: trimmedName,
            email: trimmedEmail,
            password: form.password,
          }
        : {
            email: trimmedEmail,
            password: form.password,
          };

      const res = await api.post(endpoint, payload);
      if (res.data?.token) {
        localStorage.setItem("token", res.data.token);
      }
      if (res.data?.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        setUser(res.data.user);
      }
      notify(
        isRegister ? "Đăng ký tài khoản thành công!" : "Đăng nhập thành công!",
      );
      handleClose();
    } catch (err) {
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Xác thực thất bại";
      notify(serverMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-7 shadow-2xl border border-stone-100 relative"
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-stone-100 text-stone-500 hover:text-stone-800 hover:bg-stone-200 flex items-center justify-center transition"
        >
          ✕
        </button>

        <h2 className="text-xl font-black text-stone-900 mb-1 pr-8">
          {isRegister ? "Đăng ký tài khoản" : "Đăng nhập"}
        </h2>
        <p className="text-sm text-stone-500 mb-5">
          {isRegister
            ? "Tạo tài khoản để lưu công thức và lập thực đơn tuần."
            : "Đăng nhập để quản lý thực đơn và đánh giá món ăn."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Tên hiển thị
              </label>
              <input
                type="text"
                required
                placeholder="Ví dụ: Minh Anh"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Ít nhất 6 ký tự"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-orange-600 text-white text-sm font-bold hover:bg-orange-700 disabled:opacity-60 shadow-sm shadow-orange-200 transition"
          >
            {loading
              ? "Đang xử lý..."
              : isRegister
                ? "Tạo tài khoản"
                : "Đăng nhập"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-stone-100 text-center text-sm text-stone-600">
          {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              resetForm();
            }}
            className="font-bold text-orange-600 hover:underline"
          >
            {isRegister ? "Đăng nhập ngay" : "Đăng ký ngay"}
          </button>
        </div>
      </div>
    </div>
  );
}
