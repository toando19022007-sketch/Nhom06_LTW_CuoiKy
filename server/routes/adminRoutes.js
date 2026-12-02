const router = require("express").Router();
const Recipe = require("../models/Recipe");
const Category = require("../models/Category");
const { verifyToken } = require("../middleware/authMiddleware");

const requireAdmin = (req, res, next) => {
  if (!req.user || String(req.user.role).toUpperCase() !== "ADMIN") {
    return res
      .status(403)
      .json({ message: "Chỉ quản trị viên (ADMIN) mới có quyền truy cập!" });
  }
  next();
};

router.use(verifyToken, requireAdmin);

// Tổng quan + Top món đánh giá cao nhất + Danh sách công thức để kiểm duyệt
router.get("/overview", async (_req, res) => {
  try {
    const recipes = await Recipe.find()
      .sort({ createdAt: -1 })
      .populate("author", "username email")
      .populate("reviews.user", "username email");

    const topRatedRecipes = [...recipes]
      .filter((r) => (r.reviewsCount || r.reviews?.length || 0) > 0)
      .sort((a, b) => {
        const scoreA = Number(a.averageRating ?? a.rating ?? 0);
        const scoreB = Number(b.averageRating ?? b.rating ?? 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return (
          (b.reviewsCount || b.reviews?.length || 0) -
          (a.reviewsCount || a.reviews?.length || 0)
        );
      })
      .slice(0, 5);

    const categories = await Category.find().sort({ name: 1 });

    res.status(200).json({
      totalRecipes: recipes.length,
      pendingCount: recipes.filter((r) => r.status === "pending").length,
      approvedCount: recipes.filter(
        (r) => (r.status || "approved") === "approved",
      ).length,
      recipes,
      topRatedRecipes,
      categories,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Lỗi tải dữ liệu quản trị", error: err.message });
  }
});

// Cập nhật trạng thái công thức (approved / hidden / pending)
router.patch("/recipes/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "approved", "hidden"].includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ!" });
    }

    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    ).populate("author", "username email");

    if (!recipe) {
      return res.status(404).json({ message: "Không tìm thấy công thức!" });
    }

    res.status(200).json({ message: "Đã cập nhật trạng thái món ăn!", recipe });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ẩn / hiện hoặc xóa bình luận vi phạm trên một công thức
router.patch("/recipes/:recipeId/reviews/:reviewId/hide", async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) {
      return res.status(404).json({ message: "Không tìm thấy công thức!" });
    }

    const review = recipe.reviews.id(req.params.reviewId);
    if (!review) {
      return res.status(404).json({ message: "Không tìm thấy bình luận!" });
    }

    review.isHidden =
      typeof req.body.isHidden === "boolean"
        ? req.body.isHidden
        : !review.isHidden;

    const activeReviews = recipe.reviews.filter((r) => !r.isHidden);
    recipe.reviewsCount = activeReviews.length;
    const sum = activeReviews.reduce(
      (acc, item) => acc + Number(item.rating || 0),
      0,
    );
    const avg = activeReviews.length
      ? Number((sum / activeReviews.length).toFixed(1))
      : 0;
    recipe.averageRating = avg;
    recipe.rating = avg;

    await recipe.save();
    await recipe.populate("reviews.user", "username email");

    res.status(200).json({
      message: review.isHidden
        ? "Đã ẩn bình luận vi phạm!"
        : "Đã khôi phục bình luận!",
      recipe,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Quản lý loại món (Thêm / Xóa)
router.get("/categories", async (_req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/categories", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) {
      return res
        .status(400)
        .json({ message: "Tên loại món không được trống!" });
    }
    const existed = await Category.findOne({
      name: { $regex: `^${name}$`, $options: "i" },
    });
    if (existed) {
      return res.status(400).json({ message: "Loại món này đã tồn tại!" });
    }
    const created = await Category.create({ name });
    res.status(201).json({ message: "Đã thêm loại món!", category: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/categories/:id", async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Đã xóa loại món!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
