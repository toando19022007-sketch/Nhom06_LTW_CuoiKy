import React from "react";
import { Plus, ChefHat } from "lucide-react";
import RecipeCard from "./RecipeCard";

export default function RecipeGrid({
  loading,
  recipes,
  onSelectRecipe,
  onOpenCreateModal,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-80 rounded-3xl bg-white animate-pulse border border-stone-100"
          />
        ))}
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-stone-200">
        <ChefHat className="w-12 h-12 text-orange-300 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-stone-800 mb-1">
          Chưa tìm thấy món ăn nào
        </h3>
        <button
          onClick={onOpenCreateModal}
          className="mt-3 inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-2xl text-sm font-bold"
        >
          <Plus className="w-4 h-4" /> Thêm công thức đầu tiên
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe._id}
          recipe={recipe}
          onSelect={onSelectRecipe}
        />
      ))}
    </div>
  );
}