import React from "react";
import { Clock, Star } from "lucide-react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80";

export default function RecipeCard({ recipe, onSelect }) {
  const ratingValue = Number(recipe.rating ?? recipe.averageRating ?? 0);
  const reviewsCount = recipe.reviewsCount ?? recipe.reviews?.length ?? 0;

  return (
    <div
      onClick={() => onSelect(recipe)}
      className="group bg-white rounded-3xl overflow-hidden border border-stone-100 shadow-sm hover:shadow-xl hover:shadow-orange-100/70 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
    >
      <div className="relative h-52 overflow-hidden bg-stone-100">
        <img
          src={recipe.image || FALLBACK_IMAGE}
          alt={recipe.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-xs font-extrabold text-orange-600 shadow-xs">
          {recipe.difficulty || "Dễ"}
        </span>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-bold">
          <span className="flex items-center gap-1.5 bg-black/50 backdrop-blur-xs px-3 py-1 rounded-full">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            {recipe.time || `${recipe.cookingTime || 30} phút`}
          </span>
          <span className="flex items-center gap-1 bg-black/50 backdrop-blur-xs px-3 py-1 rounded-full">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {ratingValue.toFixed(1)} ({reviewsCount})
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between text-center">
        <div>
          <h3 className="text-lg font-extrabold text-orange-600 group-hover:text-orange-700 transition line-clamp-1 mb-1.5">
            {recipe.title}
          </h3>
          <p className="text-xs sm:text-sm text-stone-500 line-clamp-2 mb-4 leading-relaxed">
            {recipe.description ||
              "Công thức gia truyền dễ làm, nguyên liệu quen thuộc giúp bữa cơm thêm tròn vị."}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3.5 border-t border-stone-100 text-left">
          <span className="text-xs font-bold text-stone-400">
            {recipe.ingredients?.length || 0} nguyên liệu
          </span>
          <span className="text-xs font-extrabold text-orange-600">
            Xem cách nấu →
          </span>
        </div>
      </div>
    </div>
  );
}
