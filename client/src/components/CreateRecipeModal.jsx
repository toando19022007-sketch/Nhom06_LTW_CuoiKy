import React, { useState } from "react";
import { X } from "lucide-react";
import axiosClient from "../../api/axiosClient";
import { useApp } from "../../context/AppContext";

const INITIAL_RECIPE = {
  title: "",
  category: "Món mặn",
  description: "",
  image: "",
  time: 30,
  difficulty: "Dễ",
  ingredients: "",
  steps: "",
};

export default function CreateRecipeModal({ onClose, onSuccess }) {
  const { user, setShowAuthModal, notify } = useApp();
  const [newRecipe, setNewRecipe] = useState(INITIAL_RECIPE);

  const handleCreateRecipe = async (e) => {
    e.preventDefault();
    if (!user) {
      setShowAuthModal(true);
      return notify("Bạn cần đăng nhập để thêm công thức!", "error");
    }

    try {
      const payload = {
        title: newRecipe.title.trim(),
        category: newRecipe.category || "Món mặn",
        description: newRecipe.description.trim(),
        time: `${newRecipe.time || 30} phút`,
        difficulty: newRecipe.difficulty || "Dễ",
        image: newRecipe.image.trim(),
        ingredients: newRecipe.ingredients
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        steps: newRecipe.steps
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      await axiosClient.post("/recipes", payload);
      notify("Đăng công thức mới thành công!");
      setNewRecipe(INITIAL_RECIPE);
      onClose();
      onSuccess();
    } catch (err) {
      notify(err.response?.data?.message || "Không thể lưu công thức!", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleCreateRecipe}
        className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-stone-900">Đăng công thức mới</h3>
          <button type="button" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <input
          required
          placeholder="Tên món ăn"
          value={newRecipe.title}
          onChange={(e) => setNewRecipe({ ...newRecipe, title: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border text-sm"
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Thời gian (phút)"
            value={newRecipe.time}
            onChange={(e) => setNewRecipe({ ...newRecipe, time: e.target.value })}
            className="px-4 py-2.5 rounded-xl border text-sm"
          />
          <select
            value={newRecipe.difficulty}
            onChange={(e) =>
              setNewRecipe({ ...newRecipe, difficulty: e.target.value })
            }
            className="px-4 py-2.5 rounded-xl border text-sm"
          >
            <option value="Dễ">Dễ</option>
            <option value="Trung bình">Trung bình</option>
            <option value="Khó">Khó</option>
          </select>
        </div>

        <input
          placeholder="Link ảnh món ăn (URL)"
          value={newRecipe.image}
          onChange={(e) => setNewRecipe({ ...newRecipe, image: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border text-sm"
        />

        <textarea
          rows={3}
          placeholder="Nguyên liệu (mỗi dòng 1 nguyên liệu)"
          value={newRecipe.ingredients}
          onChange={(e) =>
            setNewRecipe({ ...newRecipe, ingredients: e.target.value })
          }
          className="w-full px-4 py-2.5 rounded-xl border text-sm"
        />

        <textarea
          rows={3}
          placeholder="Các bước làm (mỗi dòng 1 bước)"
          value={newRecipe.steps}
          onChange={(e) => setNewRecipe({ ...newRecipe, steps: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border text-sm"
        />

        <button
          type="submit"
          className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-bold text-sm"
        >
          Lưu món ăn
        </button>
      </form>
    </div>
  );
}