import React from "react";

const DIFFICULTY_LEVELS = ["Tất cả", "Dễ", "Trung bình", "Khó"];
const CATEGORIES = [
  "Tất cả",
  "Món mặn",
  "Món canh",
  "Món xào",
  "Ăn sáng",
  "Tráng miệng",
];
const TIME_FILTERS = [
  { label: "Mọi thời gian", value: "all" },
  { label: "≤ 15 phút", value: "15" },
  { label: "≤ 30 phút", value: "30" },
  { label: "≤ 60 phút", value: "60" },
];

export default function DifficultyFilterBar({
  difficultyFilter = "Tất cả",
  onSelectDifficulty,
  categoryFilter = "Tất cả",
  onSelectCategory,
  maxTimeFilter = "all",
  onSelectMaxTime,
  totalCount = 0,
}) {
  return (
    <div className="space-y-3 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {DIFFICULTY_LEVELS.map((level) => {
            const isActive = difficultyFilter === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => onSelectDifficulty?.(level)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-orange-600 text-white shadow-md shadow-orange-200"
                    : "bg-white text-stone-600 border border-stone-200 hover:border-orange-300 hover:text-orange-600"
                }`}
              >
                {level === "Tất cả" ? "🍽 Tất cả độ khó" : `🔥 ${level}`}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-bold text-stone-400">
          Hiển thị {totalCount} công thức
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/80 border border-stone-200/80 rounded-2xl p-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory?.(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  active
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {cat === "Tất cả" ? "Mọi loại món" : cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-stone-500 pl-1">
            Thời gian:
          </span>
          <select
            value={maxTimeFilter}
            onChange={(e) => onSelectMaxTime?.(e.target.value)}
            className="border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-bold text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {TIME_FILTERS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
