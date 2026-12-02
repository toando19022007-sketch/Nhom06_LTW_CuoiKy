import React from "react";
import { Search, Plus, Sparkles, Utensils, X, Leaf } from "lucide-react";

export default function RecipeHeroSearch({
  searchQuery = "",
  onSearchChange,
  ingredientQuery = "",
  onIngredientChange,
  onOpenCreateModal,
}) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-stone-900 via-stone-800 to-orange-950 p-7 sm:p-12 text-white mb-8 shadow-xl">
      <div className="max-w-3xl relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/20 border border-orange-400/30 text-amber-300 text-xs font-bold mb-4">
          <Sparkles className="w-3.5 h-3.5" /> Bộ sưu tập món ngon chuẩn vị Việt
        </div>
        <h2 className="text-3xl sm:text-5xl font-black leading-tight mb-4 tracking-tight">
          Nấu ngon hơn mỗi ngày cùng{" "}
          <span className="text-amber-400">Sổ Tay Bếp</span>
        </h2>
        <p className="text-stone-300 text-sm sm:text-base mb-7 leading-relaxed">
          Tìm kiếm công thức theo tên hoặc nguyên liệu có sẵn trong tủ lạnh, lọc
          nhanh theo loại món, thời gian, độ khó và lên thực đơn cả tuần.
        </p>

        <div className="space-y-3 bg-white/10 backdrop-blur-md p-2.5 rounded-2xl border border-white/15">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Tên món ăn (Phở, Bún chả, Thịt kho...)"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="w-full pl-12 pr-10 py-3 rounded-xl bg-white text-stone-800 placeholder-stone-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.("")}
                  aria-label="Xóa tên món tìm kiếm"
                  className="w-7 h-7 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenCreateModal?.()}
              className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-xl text-sm font-bold shadow-sm transition shrink-0"
            >
              <Plus className="w-4 h-4" /> Đăng món mới
            </button>
          </div>

          <div className="relative">
            <Leaf className="w-4 h-4 text-emerald-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Tìm theo nguyên liệu có sẵn, cách nhau dấu phẩy (ví dụ: thịt ba chỉ, trứng, hành tím)"
              value={ingredientQuery}
              onChange={(e) => onIngredientChange?.(e.target.value)}
              className="w-full pl-11 pr-10 py-2.5 rounded-xl bg-white/95 text-stone-800 placeholder-stone-400 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            {ingredientQuery && (
              <button
                type="button"
                onClick={() => onIngredientChange?.("")}
                aria-label="Xóa nguyên liệu tìm kiếm"
                className="w-7 h-7 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
      <Utensils className="w-72 h-72 text-orange-500/10 absolute -right-10 -bottom-12 rotate-12 pointer-events-none" />
    </div>
  );
}
