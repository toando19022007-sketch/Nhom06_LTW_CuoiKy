import { useMemo } from 'react';
import { useApp } from '../part2/AppContext';

const DAYS_OF_WEEK = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
const MEAL_TYPES = ['Sáng', 'Trưa', 'Tối'];

export default function MealPlanner() {
  const {
    api,
    user,
    setIsAuthModalOpen,
    mealPlans = [],
    recipes = [],
    fetchMealPlans,
    setSelectedRecipe,
    notify,
  } = useApp();

  // Danh sách đi chợ: gom nguyên liệu của tất cả món trong thực đơn tuần
  const shoppingList = useMemo(() => {
    return mealPlans.reduce((acc, plan) => {
      const recipe =
        plan.recipe?.ingredients
          ? plan.recipe
          : recipes.find((r) => r._id === (plan.recipe?._id || plan.recipeId));
      (recipe?.ingredients || []).forEach((raw) => {
        const key = String(raw).trim();
        if (!key) return;
        acc[key] = (acc[key] || 0) + 1;
      });
      return acc;
    }, {});
  }, [mealPlans, recipes]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/meal-plans/${id}`);
      notify('Đã xóa món khỏi thực đơn');
      fetchMealPlans();
    } catch (err) {
      notify('Lỗi khi xóa khỏi thực đơn', 'error');
    }
  };

  if (!user) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-center space-y-3">
        <h3 className="text-lg font-bold text-gray-800">Thực đơn tuần của bạn</h3>
        <p className="text-sm text-gray-500">
          Đăng nhập để lưu và theo dõi lịch nấu ăn theo từng ngày trong tuần.
        </p>
        <button
          type="button"
          onClick={() => setIsAuthModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-medium hover:bg-orange-700 transition"
        >
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="text-lg font-bold text-gray-800">Thực đơn tuần</h3>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
            {mealPlans.length} bữa
          </span>
        </div>

        {mealPlans.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">
            Chưa có món nào trong lịch tuần này. Hãy chọn món bên cạnh để thêm vào nhé!
          </p>
        ) : (
          <div className="space-y-3">
            {DAYS_OF_WEEK.map((day) => {
              const dayPlans = mealPlans.filter((p) => p.dayOfWeek === day);
              if (dayPlans.length === 0) return null;
              return (
                <div key={day} className="rounded-xl border border-gray-100 p-3 space-y-2">
                  <div className="text-sm font-bold text-gray-800">{day}</div>
                  {MEAL_TYPES.map((meal) => {
                    const items = dayPlans.filter((p) => p.mealType === meal);
                    if (items.length === 0) return null;
                    return (
                      <div key={meal} className="space-y-1.5">
                        <div className="text-xs font-semibold text-orange-600">Bữa {meal}</div>
                        {items.map((plan) => (
                          <div
                            key={plan._id}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-gray-50 hover:bg-orange-50/50 transition"
                          >
                            <div
                              onClick={() => plan.recipe && setSelectedRecipe(plan.recipe)}
                              className="cursor-pointer flex-1 min-w-0 text-sm font-medium text-gray-800 truncate"
                            >
                              {plan.recipe?.title || 'Món ăn đã lưu'}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDelete(plan._id)}
                              className="text-xs px-2.5 py-1 rounded-md text-red-600 hover:bg-red-50 font-medium transition"
                            >
                              Xóa
                            </button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-3">
        <h3 className="text-lg font-bold text-gray-800">🛒 Danh sách đi chợ</h3>
        {Object.keys(shoppingList).length === 0 ? (
          <p className="text-sm text-gray-500">Chưa có nguyên liệu nào từ thực đơn tuần.</p>
        ) : (
          <ul className="space-y-1.5">
            {Object.entries(shoppingList).map(([name, count]) => (
              <li
                key={name}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 text-sm"
              >
                <span className="text-gray-700">{name}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                  x{count}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}