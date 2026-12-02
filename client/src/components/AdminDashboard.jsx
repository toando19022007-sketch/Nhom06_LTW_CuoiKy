import React, { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  Trophy,
  EyeOff,
  Eye,
  CheckCircle2,
  Plus,
  Trash2,
  Tags,
} from "lucide-react";
import { useApp } from "../hooks/AppContext";

export default function AdminDashboard() {
  const { api, user, notify, fetchRecipes } = useApp();

  const [loading, setLoading] = useState(true);
  const [recipes, setRecipes] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedRecipeId, setExpandedRecipeId] = useState(null);

  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await api.get("/admin/overview");
      setRecipes(res.data?.recipes || []);
      setTopRated(res.data?.topRatedRecipes || []);
      setCategories(res.data?.categories || []);
    } catch (err) {
      notify(
        err.response?.data?.message || "Không tải được dữ liệu quản trị!",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [api, isAdmin, notify]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-stone-200 text-center space-y-2">
        <p className="text-lg font-extrabold text-stone-900">
          Khu vực dành riêng cho Quản trị viên
        </p>
        <p className="text-sm text-stone-500">
          Vui lòng đăng nhập bằng tài khoản có quyền ADMIN để kiểm duyệt nội
          dung.
        </p>
      </div>
    );
  }

  const handleRecipeStatus = async (recipeId, status) => {
    try {
      await api.patch(`/admin/recipes/${recipeId}/status`, { status });
      notify(
        status === "approved" ? "Đã duyệt hiển thị món ăn!" : "Đã ẩn món ăn!",
      );
      await loadAdminData();
      fetchRecipes?.();
    } catch (err) {
      notify(
        err.response?.data?.message || "Lỗi cập nhật trạng thái!",
        "error",
      );
    }
  };

  const handleToggleHideReview = async (recipeId, reviewId, currentHidden) => {
    try {
      await api.patch(`/admin/recipes/${recipeId}/reviews/${reviewId}/hide`, {
        isHidden: !currentHidden,
      });
      notify(
        !currentHidden ? "Đã ẩn bình luận vi phạm!" : "Đã hiện lại bình luận!",
      );
      await loadAdminData();
      fetchRecipes?.();
    } catch (err) {
      notify(err.response?.data?.message || "Lỗi xử lý bình luận!", "error");
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await api.post("/admin/categories", { name: newCategory.trim() });
      setNewCategory("");
      notify("Đã thêm loại món mới!");
      await loadAdminData();
    } catch (err) {
      notify(
        err.response?.data?.message || "Không thêm được loại món!",
        "error",
      );
    }
  };

  const handleDeleteCategory = async (catId) => {
    try {
      await api.delete(`/admin/categories/${catId}`);
      notify("Đã xóa loại món!");
      await loadAdminData();
    } catch (err) {
      notify(
        err.response?.data?.message || "Không xóa được loại món!",
        "error",
      );
    }
  };

  const filteredRecipes = recipes.filter((r) => {
    if (statusFilter === "all") return true;
    return (r.status || "approved") === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-stone-900">
              Bảng điều khiển Quản trị viên
            </h2>
            <p className="text-xs sm:text-sm text-stone-500">
              Duyệt công thức, ẩn bình luận vi phạm, quản lý loại món và theo
              dõi món nổi bật.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-stone-100 text-stone-700">
            Tổng món: {recipes.length}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/70">
            Chờ duyệt: {recipes.filter((r) => r.status === "pending").length}
          </span>
        </div>
      </div>

      {/* Top món đánh giá cao nhất + Quản lý loại món */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Món đánh giá cao nhất */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-orange-600" />
            <h3 className="font-extrabold text-stone-900 text-base">
              Món có đánh giá cao nhất
            </h3>
          </div>

          {loading ? (
            <p className="text-sm text-stone-400">Đang tải...</p>
          ) : topRated.length === 0 ? (
            <p className="text-sm text-stone-400">
              Chưa có món ăn nào được đánh giá.
            </p>
          ) : (
            <div className="space-y-2.5">
              {topRated.map((item, index) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 border border-stone-100"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-orange-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                      #{index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-stone-900 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-stone-500">
                        {item.category} ·{" "}
                        {item.reviewsCount || item.reviews?.length || 0} lượt
                        đánh giá
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-amber-600 shrink-0 ml-2">
                    ★{" "}
                    {Number(item.averageRating ?? item.rating ?? 0).toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quản lý loại món */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 space-y-4">
          <div className="flex items-center gap-2">
            <Tags className="w-5 h-5 text-orange-600" />
            <h3 className="font-extrabold text-stone-900 text-base">
              Quản lý loại món
            </h3>
          </div>

          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              placeholder="Tên loại món mới (VD: Món chay, Hải sản...)"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 border border-stone-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition shrink-0"
            >
              <Plus className="w-4 h-4" /> Thêm
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat._id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 text-stone-800 text-xs font-bold"
              >
                {cat.name}
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat._id)}
                  aria-label={`Xóa ${cat.name}`}
                  className="text-stone-400 hover:text-red-600 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Duyệt món & Ẩn bình luận vi phạm */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-extrabold text-stone-900 text-base">
            Kiểm duyệt công thức & Bình luận
          </h3>

          <div className="flex items-center gap-1.5">
            {[
              { key: "all", label: "Tất cả" },
              { key: "pending", label: "Chờ duyệt" },
              { key: "approved", label: "Đã duyệt" },
              { key: "hidden", label: "Đã ẩn" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  statusFilter === tab.key
                    ? "bg-orange-600 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredRecipes.map((recipe) => {
            const currentStatus = recipe.status || "approved";
            const isExpanded = expandedRecipeId === recipe._id;
            const reviews = recipe.reviews || [];

            return (
              <div
                key={recipe._id}
                className="p-4 rounded-2xl border border-stone-200/80 bg-stone-50/50 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-stone-900 text-sm sm:text-base">
                        {recipe.title}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          currentStatus === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : currentStatus === "hidden"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {currentStatus}
                      </span>
                      <span className="text-xs text-stone-500">
                        · {recipe.category} · ★{" "}
                        {Number(
                          recipe.averageRating ?? recipe.rating ?? 0,
                        ).toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Tác giả: {recipe.author?.username || "Thành viên"} ·{" "}
                      {reviews.length} bình luận
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRecipeStatus(recipe._id, "approved")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Duyệt
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRecipeStatus(recipe._id, "hidden")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-bold transition"
                    >
                      <EyeOff className="w-3.5 h-3.5" /> Ẩn món
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRecipeId(isExpanded ? null : recipe._id)
                      }
                      className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition"
                    >
                      {isExpanded ? "Thu gọn" : `Bình luận (${reviews.length})`}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-2 border-t border-stone-200/70 space-y-2">
                    {reviews.length === 0 ? (
                      <p className="text-xs text-stone-400">
                        Món này chưa có bình luận nào.
                      </p>
                    ) : (
                      reviews.map((rev, idx) => (
                        <div
                          key={rev._id || idx}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-stone-100 text-xs"
                        >
                          <div
                            className={
                              rev.isHidden ? "opacity-45 line-through" : ""
                            }
                          >
                            <span className="font-bold text-stone-800">
                              {rev.user?.username || "Người dùng"}:
                            </span>{" "}
                            <span className="text-stone-600">
                              {rev.comment}
                            </span>
                            <span className="ml-2 text-amber-600 font-semibold">
                              ({rev.rating}★)
                            </span>
                          </div>

                          {rev._id && (
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleHideReview(
                                  recipe._id,
                                  rev._id,
                                  Boolean(rev.isHidden),
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-200 hover:border-orange-300 font-bold text-stone-700 shrink-0"
                            >
                              {rev.isHidden ? (
                                <>
                                  <Eye className="w-3.5 h-3.5" /> Hiện lại
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" /> Ẩn vi phạm
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
