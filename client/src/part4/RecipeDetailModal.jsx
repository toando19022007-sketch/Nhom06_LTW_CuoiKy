import { useEffect, useState } from "react";
import { X, Pencil, Trash2, Plus } from "lucide-react";
import { useApp } from "../hooks/AppContext";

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

export default function RecipeDetailModal({ onClose }) {
  const {
    api,
    selectedRecipe,
    setSelectedRecipe,
    user,
    setIsAuthModalOpen,
    fetchRecipes,
    fetchMealPlans,
    notify,
  } = useApp();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState("Thứ 2");
  const [mealType, setMealType] = useState("Trưa");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [addingPlan, setAddingPlan] = useState(false);

  // Chế độ sửa công thức của chủ sở hữu
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIngredients, setEditIngredients] = useState([""]);
  const [editSteps, setEditSteps] = useState([""]);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingRecipe, setDeletingRecipe] = useState(false);

  useEffect(() => {
    if (selectedRecipe) {
      setIsEditing(false);
      setEditTitle(selectedRecipe.title || "");
      setEditDescription(selectedRecipe.description || "");
      setEditIngredients(
        selectedRecipe.ingredients?.length
          ? [...selectedRecipe.ingredients]
          : [""],
      );
      setEditSteps(
        selectedRecipe.steps?.length ? [...selectedRecipe.steps] : [""],
      );
    }
  }, [selectedRecipe]);

  if (!selectedRecipe) return null;

  const ownerId =
    selectedRecipe.author?._id ||
    selectedRecipe.author ||
    selectedRecipe.userId ||
    selectedRecipe.createdBy;
  const currentUserId = user?._id || user?.id;
  const canManageRecipe =
    Boolean(
      user &&
      currentUserId &&
      ownerId &&
      String(ownerId) === String(currentUserId),
    ) || user?.role === "admin";

  const avgRating = Number(
    selectedRecipe.averageRating ?? selectedRecipe.rating ?? 0,
  );
  const reviewsCount =
    selectedRecipe.reviewsCount ?? selectedRecipe.reviews?.length ?? 0;
  const activeStar = hoverRating || rating;

  const handleClose = () => {
    setSelectedRecipe(null);
    if (onClose) onClose();
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const cleanIngs = editIngredients.map((i) => i.trim()).filter(Boolean);
    const cleanSteps = editSteps.map((s) => s.trim()).filter(Boolean);

    if (
      !editTitle.trim() ||
      cleanIngs.length === 0 ||
      cleanSteps.length === 0
    ) {
      notify("Cần đủ tên món, ít nhất 1 nguyên liệu và 1 bước làm", "error");
      return;
    }

    setSavingEdit(true);
    try {
      const res = await api.put(`/recipes/${selectedRecipe._id}`, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        ingredients: cleanIngs,
        steps: cleanSteps,
      });
      const updated = res.data?.recipe ||
        res.data || {
          ...selectedRecipe,
          title: editTitle.trim(),
          description: editDescription.trim(),
          ingredients: cleanIngs,
          steps: cleanSteps,
        };
      setSelectedRecipe(updated);
      setIsEditing(false);
      notify("Đã cập nhật công thức!");
      fetchRecipes();
    } catch (err) {
      notify(
        err.response?.data?.message || "Không thể cập nhật công thức",
        "error",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteRecipe = async () => {
    setDeletingRecipe(true);
    try {
      await api.delete(`/recipes/${selectedRecipe._id}`);
      notify("Đã xóa công thức");
      fetchRecipes();
      handleClose();
    } catch (err) {
      notify(err.response?.data?.message || "Không thể xóa công thức", "error");
    } finally {
      setDeletingRecipe(false);
    }
  };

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
      notify("Đã gửi đánh giá món ăn!");
      setComment("");
      setRating(5);
      setHoverRating(0);
      fetchRecipes();
    } catch (err) {
      notify(err.response?.data?.message || "Lỗi khi gửi đánh giá", "error");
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
      await api.post("/meal-plans", {
        recipeId: selectedRecipe._id,
        dayOfWeek,
        mealType,
      });
      notify(`Đã thêm vào bữa ${mealType} (${dayOfWeek})`);
      fetchMealPlans();
    } catch (err) {
      notify(
        err.response?.data?.message || "Không thể thêm vào thực đơn",
        "error",
      );
    } finally {
      setAddingPlan(false);
    }
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-stone-100 max-h-[90vh] overflow-y-auto relative"
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-10 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-orange-100 text-orange-700">
                {selectedRecipe.category || "Món chính"}
              </span>
              <span className="text-xs font-medium text-stone-500">
                ⏱{" "}
                {selectedRecipe.time ||
                  `${selectedRecipe.cookingTime || 30} phút`}
              </span>
              <span className="text-xs font-semibold text-amber-600">
                ★ {avgRating > 0 ? avgRating.toFixed(1) : "Mới"} ({reviewsCount}
                )
              </span>
            </div>
            <h2 className="text-2xl font-black text-stone-900">
              {selectedRecipe.title}
            </h2>
            {selectedRecipe.description && !isEditing && (
              <p className="text-sm text-stone-600 mt-1">
                {selectedRecipe.description}
              </p>
            )}
          </div>

          {canManageRecipe && !isEditing && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-orange-600 transition"
              >
                <Pencil className="w-3.5 h-3.5" /> Sửa
              </button>
              <button
                type="button"
                disabled={deletingRecipe}
                onClick={handleDeleteRecipe}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deletingRecipe ? "Đang xóa..." : "Xóa"}
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <form
            onSubmit={handleSaveEdit}
            className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3.5"
          >
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Tên món ăn
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-3 py-2 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Mô tả
              </label>
              <textarea
                rows={2}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-3 py-2 text-sm bg-white"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-800">
                  Nguyên liệu
                </span>
                <button
                  type="button"
                  onClick={() => setEditIngredients((p) => [...p, ""])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-600"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm
                </button>
              </div>
              {editIngredients.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) =>
                      setEditIngredients((p) =>
                        p.map((v, i) => (i === idx ? e.target.value : v)),
                      )
                    }
                    className="flex-1 border border-stone-200 rounded-xl px-3 py-1.5 text-sm bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditIngredients((p) =>
                        p.length > 1 ? p.filter((_, i) => i !== idx) : [""],
                      )
                    }
                    className="px-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl"
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-800">
                  Các bước thực hiện
                </span>
                <button
                  type="button"
                  onClick={() => setEditSteps((p) => [...p, ""])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-600"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm bước
                </button>
              </div>
              {editSteps.map((st, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={st}
                    onChange={(e) =>
                      setEditSteps((p) =>
                        p.map((v, i) => (i === idx ? e.target.value : v)),
                      )
                    }
                    className="flex-1 border border-stone-200 rounded-xl px-3 py-1.5 text-sm bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditSteps((p) =>
                        p.length > 1 ? p.filter((_, i) => i !== idx) : [""],
                      )
                    }
                    className="px-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl"
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 bg-white"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 disabled:opacity-60"
              >
                {savingEdit ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        ) : (
          <>
            {selectedRecipe.image && (
              <img
                src={selectedRecipe.image}
                alt={selectedRecipe.title}
                className="w-full h-56 object-cover rounded-2xl"
              />
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-stone-50/90 p-4 rounded-2xl border border-stone-100">
                <h3 className="font-bold text-stone-900 mb-2.5 text-sm">
                  Nguyên liệu chuẩn bị
                </h3>
                <ul className="space-y-1.5 text-sm text-stone-700">
                  {selectedRecipe.ingredients?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-stone-50/90 p-4 rounded-2xl border border-stone-100">
                <h3 className="font-bold text-stone-900 mb-2.5 text-sm">
                  Các bước thực hiện
                </h3>
                <ol className="space-y-2 text-sm text-stone-700">
                  {selectedRecipe.steps?.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </>
        )}

        {/* Lên lịch nấu món */}
        <div className="p-4 bg-gradient-to-r from-orange-50/90 to-amber-50/70 border border-orange-200/70 rounded-2xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-stone-900">
              Lên lịch nấu món này
            </span>
            <span className="text-xs font-semibold text-orange-700 bg-white/80 px-2.5 py-1 rounded-full border border-orange-200/60">
              {dayOfWeek} · Bữa {mealType}
            </span>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Chọn ngày trong tuần"
          >
            {DAYS_OF_WEEK.map((day) => {
              const selected = dayOfWeek === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setDayOfWeek(day)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    selected
                      ? "bg-orange-600 text-white shadow-xs"
                      : "bg-white text-stone-600 border border-stone-200 hover:border-orange-300 hover:text-orange-600"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
            <div
              className="inline-flex p-1 rounded-xl bg-white border border-stone-200/90 w-fit"
              role="group"
              aria-label="Chọn bữa ăn"
            >
              {MEAL_TYPES.map((meal) => {
                const selected = mealType === meal;
                return (
                  <button
                    key={meal}
                    type="button"
                    onClick={() => setMealType(meal)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                      selected
                        ? "bg-stone-900 text-white shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    Bữa {meal}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={addingPlan}
              onClick={handleAddMealPlan}
              className="px-4 py-2 rounded-xl bg-orange-600 text-white text-sm font-bold hover:bg-orange-700 disabled:opacity-60 shadow-sm shadow-orange-200 transition shrink-0"
            >
              {addingPlan ? "Đang lưu..." : "+ Thêm vào thực đơn"}
            </button>
          </div>
        </div>

        {/* Đánh giá & Bình luận */}
        <div className="border-t border-stone-100 pt-4 space-y-3.5">
          <h3 className="font-bold text-stone-900 text-sm">
            Đánh giá & Bình luận
          </h3>

          <form
            onSubmit={handleReview}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <div
              onMouseLeave={() => setHoverRating(0)}
              className="flex items-center justify-between sm:justify-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50/80 shrink-0"
              role="radiogroup"
              aria-label="Chọn số sao đánh giá"
            >
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const filled = starValue <= activeStar;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setRating(starValue)}
                      onMouseEnter={() => setHoverRating(starValue)}
                      aria-label={`${starValue} sao`}
                      className={`text-lg leading-none transition transform hover:scale-110 ${
                        filled ? "text-amber-400" : "text-stone-300"
                      }`}
                    >
                      ★
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-bold text-stone-600 pl-1">
                {rating}.0
              </span>
            </div>

            <input
              type="text"
              required
              placeholder="Chia sẻ cảm nhận của bạn về món ăn..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="flex-1 border border-stone-200 rounded-xl px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
            />

            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-stone-800 disabled:opacity-60 transition shrink-0"
            >
              {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
            </button>
          </form>

          {selectedRecipe.reviews?.length > 0 && (
            <div className="space-y-2 pt-1">
              {selectedRecipe.reviews.map((rev, idx) => (
                <div
                  key={rev._id || idx}
                  className="p-3 rounded-xl bg-stone-50 text-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-stone-800">
                      {rev.user?.name || "Người dùng"}
                    </span>
                    <span className="text-xs text-amber-600 font-medium">
                      {"⭐".repeat(rev.rating || 5)}
                    </span>
                  </div>
                  <p className="text-stone-600">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
