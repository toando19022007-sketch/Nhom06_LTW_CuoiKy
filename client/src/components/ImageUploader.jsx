import React, { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { useApp } from "../hooks/AppContext";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function ImageUploader({ value, onChange }) {
  const { api, notify } = useApp();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      notify("Chỉ hỗ trợ ảnh JPG, JPEG, PNG hoặc WEBP!", "error");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      notify("Ảnh vượt quá dung lượng tối đa 5MB!", "error");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    try {
      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const uploadedUrl = res.data?.url || res.data?.path || "";
      if (uploadedUrl) {
        onChange?.(uploadedUrl);
        notify("Đã tải ảnh lên thành công!");
      }
    } catch (err) {
      notify(err.response?.data?.message || "Lỗi khi tải ảnh lên!", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-xs font-bold transition disabled:opacity-60"
        >
          <Upload className="w-3.5 h-3.5" />
          {uploading ? "Đang tải ảnh..." : "Chọn ảnh từ máy (≤ 5MB)"}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange?.("")}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition"
          >
            <X className="w-3.5 h-3.5" /> Xóa ảnh
          </button>
        )}
      </div>

      <input
        type="text"
        placeholder="Hoặc dán đường dẫn ảnh (https://...)"
        value={value || ""}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full border border-stone-200 rounded-xl px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
      />

      {value ? (
        <img
          src={value}
          alt="Xem trước món ăn"
          className="w-full h-44 object-cover rounded-2xl border border-stone-200"
        />
      ) : (
        <div className="h-24 rounded-2xl border border-dashed border-stone-200 bg-stone-50/70 flex items-center justify-center gap-2 text-xs text-stone-400">
          <ImageIcon className="w-4 h-4" />
          <span>Hỗ trợ JPG, JPEG, PNG, WEBP — tối đa 5MB</span>
        </div>
      )}
    </div>
  );
}
