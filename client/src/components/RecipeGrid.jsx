import React from "react";
import { Plus, ChefHat } from "lucide-react";
import RecipeCard from "./RecipeCard";

export default function RecipeGrid({
  loading,
  recipes,
  onSelectRecipe,
  onOpenCreateModal,
}) {
  const list = Array.isArray(recipes) ? recipes : [];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-80 rounded-3xl bg-white animate-pulse border border-stone-100 shadow-xs"
          />
        ))}
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-stone-200">
        <ChefHat className="w-12 h-12 text-orange-300 mx-auto mb-3" />
        <h3 className="text-lg font-extrabold text-stone-800 mb-1">
          Chưa tìm thấy món ăn nào
        </h3>
        <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto">
          Thử đổi từ khóa tìm kiếm, mức độ khó hoặc thêm một công thức mới vào
          sổ tay.
        </p>
        <button
          type="button"
          onClick={onOpenCreateModal}
          className="mt-4 inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-sm shadow-orange-200 transition"
        >
          <Plus className="w-4 h-4" /> Thêm công thức đầu tiên
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
      {list.map((recipe, index) => (
        <RecipeCard
          key={recipe._id || recipe.id || index}
          recipe={recipe}
          onSelect={onSelectRecipe}
        />
      ))}
    </div>
  );
}
