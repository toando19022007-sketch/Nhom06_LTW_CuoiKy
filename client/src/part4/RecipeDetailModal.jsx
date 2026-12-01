        import { useState } from 'react';
import { useApp } from '../part2/AppContext';

export default function RecipeDetailModal() {
  const {
    api,
    selectedRecipe,
    setSelectedRecipe,
    setActiveTab,
    user,
    setIsAuthModalOpen,
    fetchRecipes,
    fetchMealPlans,
    notify,
  } = useApp();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState('Thứ 2');
  const [mealType, setMealType] = useState('Trưa');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [addingPlan, setAddingPlan] = useState(false);

  if (!selectedRecipe) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center space-y-3">
        <p className="text-gray-600 font-medium">
          Chưa có món ăn nào được chọn để xem chi tiết.
        </p>
        <p className="text-sm text-gray-500">
          Hãy chọn một món ăn từ danh sách để xem hướng dẫn nấu, đánh giá hoặc lên lịch thực đơn tuần.
        </p>
        <button
          type="button"
          onClick={() => setActiveTab('discovery')}
          className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-medium hover:bg-orange-700 transition"
        >
          Quay lại khám phá món
        </button>
      </div>
    );
  }

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await api.post(`/reviews/${selectedRecipe._id}`, {
        rating: Number(rating),
        comment,
      });
      if (res.data?.recipe) {
        setSelectedRecipe(res.data.recipe);
      }
      notify('Đã gửi đánh giá món ăn!');
      setComment('');
      fetchRecipes();
    } catch (err) {
      notify(err.response?.data?.message || 'Lỗi khi gửi đánh giá', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAddMealPlan = async () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setAddingPlan(true);
    try {
      await api.post('/meal-plans', {
        recipeId: selectedRecipe._id,
        dayOfWeek,
        mealType,
      });
      notify(`Đã thêm vào bữa ${mealType} (${dayOfWeek})`);
      fetchMealPlans();
    } catch (err) {
      notify(err.response?.data?.message || 'Không thể thêm vào thực đơn', 'error');
    } finally {
      setAddingPlan(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-700">
              {selectedRecipe.category || 'Món chính'}
            </span>
            <span className="text-xs text-gray-500">
              ⏱ {selectedRecipe.cookingTime || 30} phút
            </span>
            <span className="text-xs text-amber-600 font-medium">
              ⭐ {selectedRecipe.averageRating ? selectedRecipe.averageRating.toFixed(1) : 'Chưa có đánh giá'}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">{selectedRecipe.title}</h2>
          {selectedRecipe.description && (
            <p className="text-sm text-gray-600 mt-1">{selectedRecipe.description}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('discovery')}
          className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition"
        >
          ← Chọn món khác
        </button>
      </div>

      {selectedRecipe.image && (
        <img
          src={selectedRecipe.image}
          alt={selectedRecipe.title}
          className="w-full h-64 object-cover rounded-xl"
        />
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-4 rounded-xl">
          <h3 className="font-bold text-gray-800 mb-2.5">Nguyên liệu chuẩn bị</h3>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-gray-700">
            {selectedRecipe.ingredients?.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="bg-gray-50 p-4 rounded-xl">
          <h3 className="font-bold text-gray-800 mb-2.5">Các bước thực hiện</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
            {selectedRecipe.steps?.map((step, idx) => (
              <li key={idx} className="leading-relaxed">{step}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-gray-800">
          Lên lịch nấu món này:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
          >
            {['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
          >
            {['Sáng', 'Trưa', 'Tối'].map((m) => (
              <option key={m} value={m}>Bữa {m}</option>
            ))}
          </select>

          <button
            type="button"
            disabled={addingPlan}
            onClick={handleAddMealPlan}
            className="px-4 py-1.5 rounded-lg bg-orange-600 text-white text-sm font-medium hover:bg-orange-700 disabled:opacity-60 transition"
          >
            {addingPlan ? 'Đang lưu...' : '+ Thêm vào thực đơn'}
          </button>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-5 space-y-4">
        <h3 className="font-bold text-gray-800">Đánh giá & Bình luận</h3>

        <form onSubmit={handleReview} className="flex flex-col sm:flex-row gap-2.5">
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>{s} sao</option>
            ))}
          </select>

          <input
            type="text"
            required
            placeholder="Chia sẻ cảm nhận của bạn về món ăn..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />

          <button
            type="submit"
            disabled={submittingReview}
            className="px-5 py-2 rounded-lg bg-gray-800 text-white text-sm font-medium hover:bg-gray-900 disabled:opacity-60 transition"
          >
            {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
          </button>
        </form>

        {selectedRecipe.reviews?.length > 0 && (
          <div className="space-y-2.5 pt-2">
            {selectedRecipe.reviews.map((rev, idx) => (
              <div key={rev._id || idx} className="p-3 rounded-lg bg-gray-50 text-sm">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-gray-800">
                    {rev.user?.name || 'Người dùng'}
                  </span>
                  <span className="text-xs text-amber-600 font-medium">
                    {'⭐'.repeat(rev.rating || 5)}
                  </span>
                </div>
                <p className="text-gray-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}