import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Calendar, ShoppingCart, Trash2 } from "lucide-react";
import { useApp } from "../hooks/AppContext";
import {
  fetchMealPlansThunk,
  deleteMealPlanThunk,
} from "../store/mealPlanSlice";

const DAYS_OF_WEEK = [
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
  "Chủ nhật",
];
const MEAL_TYPES = ["Sáng", "Trưa", "Tối"];

/**
 * Tách chuỗi nguyên liệu dạng:
 * "200g thịt ba chỉ", "0.5 kg sườn non", "2 quả trứng gà", "hành lá"
 * -> { quantity: number | null, unit: string, name: string }
 */
function parseIngredient(raw) {
  const cleaned = String(raw || "")
    .trim()
    .replace(/\s+/g, " ");
  const match = cleaned.match(
    /^(\d+(?:[.,]\d+)?)\s*(kg|g|gr|gram|ml|l|lít|muỗng|thìa|quả|trái|củ|nhánh|bó|tép|lá|gói|hộp)?\s+(.+)$/i,
  );

  if (!match) {
    return {
      quantity: null,
      unit: "",
      name: cleaned,
    };
  }

  const quantity = Number(match[1].replace(",", "."));
  const rawUnit = (match[2] || "").toLowerCase().trim();
  const unitMap = {
    gr: "g",
    gram: "g",
    lít: "l",
  };
  const unit = unitMap[rawUnit] || rawUnit;
  const name = match[3].trim();

  return {
    quantity: Number.isNaN(quantity) ? null : quantity,
    unit,
    name,
  };
}

function formatNumber(num) {
  return Number.isInteger(num)
    ? String(num)
    : num.toFixed(1).replace(/\.0$/, "");
}

export default function MealPlanner() {
  const dispatch = useDispatch();
  const { items: mealPlans, loading } = useSelector((state) => state.mealPlans);

  const {
    user,
    setIsAuthModalOpen,
    setActiveTab,
    recipes = [],
    handleSelectRecipe,
    notify,
  } = useApp();

  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (user) {
      dispatch(fetchMealPlansThunk());
    }
  }, [user, dispatch]);

  const planList = Array.isArray(mealPlans) ? mealPlans : [];
  const recipeList = Array.isArray(recipes) ? recipes : [];

  const shoppingList = useMemo(() => {
    const grouped = planList.reduce((acc, plan) => {
      const recipe = plan.recipe?.ingredients
        ? plan.recipe
        : recipeList.find((r) => r._id === (plan.recipe?._id || plan.recipeId));

      (recipe?.ingredients || []).forEach((raw) => {
        const parsed = parseIngredient(raw);
        if (!parsed.name) return;

        const normName = parsed.name.toLowerCase();
        const normUnit = parsed.unit.toLowerCase();
        const key = `${normName}__${normUnit}`;

        if (!acc[key]) {
          acc[key] = {
            key,
            name: parsed.name,
            unit: parsed.unit,
            totalQuantity: parsed.quantity ?? 0,
            hasNumericQuantity: parsed.quantity !== null,
            count: 1,
          };
        } else {
          acc[key].count += 1;
          if (parsed.quantity !== null) {
            acc[key].totalQuantity += parsed.quantity;
            acc[key].hasNumericQuantity = true;
          }
        }
      });

      return acc;
    }, {});

    return Object.values(grouped);
  }, [planList, recipeList]);

  const handleOpenRecipe = (plan) => {
    const resolvedRecipe = plan.recipe?.title
      ? plan.recipe
      : recipeList.find((r) => r._id === (plan.recipe?._id || plan.recipeId));
    if (!resolvedRecipe) return;
    handleSelectRecipe(resolvedRecipe);
    setActiveTab("recipes");
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await dispatch(deleteMealPlanThunk(id)).unwrap();
      notify("Đã xóa món khỏi thực đơn");
    } catch (err) {
      notify(
        typeof err === "string" ? err : "Lỗi khi xóa khỏi thực đơn",
        "error",
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (!user) {
    return (
      <div className="bg-white p-7 sm:p-8 rounded-3xl border border-stone-200/90 shadow-sm text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
          <Calendar className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-black text-stone-900">
          Thực đơn tuần của bạn
        </h3>
        <p className="text-sm text-stone-500 max-w-md mx-auto">
          Đăng nhập để lưu và theo dõi lịch nấu ăn theo từng ngày trong tuần.
        </p>
        <button
          type="button"
          onClick={() => setIsAuthModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-bold hover:bg-orange-700 shadow-sm shadow-orange-200 transition"
        >
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-black text-stone-900">Thực đơn tuần</h3>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-orange-100 text-orange-700">
            {planList.length} bữa
          </span>
        </div>

        {loading && planList.length === 0 ? (
          <p className="text-sm text-stone-500 py-6 text-center">
            Đang tải thực đơn tuần...
          </p>
        ) : planList.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <p className="text-sm text-stone-500">
              Chưa có món nào trong lịch tuần này. Sang tab Công thức để chọn
              món và thêm vào thực đơn nhé!
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("recipes")}
              className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs sm:text-sm font-bold hover:bg-orange-700 transition"
            >
              Khám phá công thức
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {DAYS_OF_WEEK.map((day) => {
              const dayPlans = planList.filter((p) => p.dayOfWeek === day);
              if (dayPlans.length === 0) return null;
              return (
                <div
                  key={day}
                  className="rounded-2xl border border-stone-100 bg-stone-50/50 p-4 space-y-2.5"
                >
                  <div className="text-sm font-extrabold text-stone-900">
                    {day}
                  </div>
                  {MEAL_TYPES.map((meal) => {
                    const items = dayPlans.filter((p) => p.mealType === meal);
                    if (items.length === 0) return null;
                    return (
                      <div key={meal} className="space-y-1.5">
                        <div className="text-xs font-bold text-orange-600">
                          Bữa {meal}
                        </div>
                        {items.map((plan) => {
                          const title =
                            plan.recipe?.title ||
                            recipeList.find(
                              (r) =>
                                r._id === (plan.recipe?._id || plan.recipeId),
                            )?.title ||
                            "Món ăn đã lưu";
                          return (
                            <div
                              key={plan._id}
                              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-stone-100 hover:border-orange-200 transition"
                            >
                              <button
                                type="button"
                                onClick={() => handleOpenRecipe(plan)}
                                className="flex-1 min-w-0 text-left text-sm font-bold text-stone-800 hover:text-orange-600 truncate transition"
                              >
                                {title}
                              </button>
                              <button
                                type="button"
                                disabled={deletingId === plan._id}
                                onClick={() => handleDelete(plan._id)}
                                className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50 font-bold transition shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>
                                  {deletingId === plan._id
                                    ? "Đang xóa..."
                                    : "Xóa"}
                                </span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-black text-stone-900">
              Danh sách đi chợ
            </h3>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-stone-100 text-stone-600">
            {shoppingList.length} nguyên liệu
          </span>
        </div>

        {shoppingList.length === 0 ? (
          <p className="text-sm text-stone-500 py-2">
            Chưa có nguyên liệu nào từ thực đơn tuần.
          </p>
        ) : (
          <ul className="space-y-2">
            {shoppingList.map((item) => {
              const amountLabel = item.hasNumericQuantity
                ? `${formatNumber(item.totalQuantity)}${item.unit ? ` ${item.unit}` : ""}`
                : `x${item.count}`;

              return (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-100 text-sm"
                >
                  <span className="text-stone-700 font-medium">
                    {item.name}
                  </span>
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 shrink-0">
                    {amountLabel}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
