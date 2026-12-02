import React, { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { useApp } from "../hooks/AppContext";

const CATEGORIES = ["Món mặn", "Món canh", "Món xào", "Ăn sáng", "Tráng miệng"];
const DIFFICULTIES = ["Dễ", "Trung bình", "Khó"];

export default function CreateRecipeModal({ onClose, onSuccess }) {
  const { api, user, setIsAuthModalOpen, notify } = useApp();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Món mặn");
  const [difficulty, setDifficulty] = useState("Dễ");
  const [cookingTime, setCookingTime] = useState(30);
  const [image, setImage] = useState("");
  const [ingredients, setIngredients] = useState([""]);
  const [steps, setSteps] = useState([""]);
  const [submitting, setSubmitting] = useState(false);

  const handleIngredientChange = (index, value) => {
    setIngredients((prev) =>
      prev.map((item, idx) => (idx === index ? value : item)),
    );
  };

  const addIngredient = () => {
    setIngredients((prev) => [...prev, ""]);
  };

  const removeIngredient = (index) => {
    setIngredients((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : [""],
    );
  };

  const handleStepChange = (index, value) => {
    setSteps((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const addStep = () => {
    setSteps((prev) => [...prev, ""]);
  };

  const removeStep = (index) => {
    setSteps((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : [""],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    const cleanIngredients = ingredients.map((i) => i.trim()).filter(Boolean);
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);

    if (!title.trim()) {
      notify("Vui lòng nhập tên món ăn", "error");
      return;
    }
    if (cleanIngredients.length === 0) {
      notify("Vui lòng nhập ít nhất 1 nguyên liệu", "error");
      return;
    }
    if (cleanSteps.length === 0) {
      notify("Vui lòng nhập ít nhất 1 bước thực hiện", "error");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/recipes", {
        title: title.trim(),
        description: description.trim(),
        category,
        difficulty,
        cookingTime: Number(cookingTime) || 30,
        time: `${Number(cookingTime) || 30} phút`,
        image: image.trim(),
        ingredients: cleanIngredients,
        steps: cleanSteps,
      });
      notify("Đã đăng công thức mới!");
      onSuccess?.();
      onClose?.();
    } catch (err) {
      notify(err.response?.data?.message || "Lỗi khi đăng công thức", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-stone-100 max-h-[90vh] overflow-y-auto relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-10">
          <h2 className="text-2xl font-black text-stone-900">
            Đăng công thức mới
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Thêm nguyên liệu và từng bước nấu động cho món ăn của bạn.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Tên món ăn *
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Thịt kho tàu trứng cút"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Mô tả ngắn
            </label>
            <textarea
              rows={2}
              placeholder="Hương vị đậm đà, thịt mềm béo, ăn cùng cơm trắng..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Loại món
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-3 py-2 text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Độ khó
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-3 py-2 text-sm bg-white"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Thời gian (phút)
              </label>
              <input
                type="number"
                min={1}
                value={cookingTime}
                onChange={(e) => setCookingTime(e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Link ảnh món ăn
            </label>
            <input
              type="text"
              placeholder="https://..."
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Nguyên liệu động */}
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-stone-800">
                Nguyên liệu ({ingredients.length})
              </span>
              <button
                type="button"
                onClick={addIngredient}
                className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 px-2.5 py-1 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm dòng
              </button>
            </div>

            {ingredients.map((ing, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`VD: 300g thịt ba chỉ (#${idx + 1})`}
                  value={ing}
                  onChange={(e) => handleIngredientChange(idx, e.target.value)}
                  className="flex-1 border border-stone-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => removeIngredient(idx)}
                  aria-label="Xóa nguyên liệu"
                  className="p-2 rounded-xl text-stone-400 hover:text-red-600 hover:bg-red-50 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Các bước nấu động */}
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-stone-800">
                Các bước thực hiện ({steps.length})
              </span>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 px-2.5 py-1 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm bước
              </button>
            </div>

            {steps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0 mt-2">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  placeholder={`Bước ${idx + 1}...`}
                  value={step}
                  onChange={(e) => handleStepChange(idx, e.target.value)}
                  className="flex-1 border border-stone-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => removeStep(idx)}
                  aria-label="Xóa bước"
                  className="p-2 rounded-xl text-stone-400 hover:text-red-600 hover:bg-red-50 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-sm font-bold text-stone-600 hover:bg-stone-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm shadow-orange-200 transition"
            >
              {submitting ? "Đang lưu..." : "Đăng công thức"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
