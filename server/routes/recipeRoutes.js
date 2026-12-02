const router = require("express").Router();
const Recipe = require("../models/Recipe");
const { verifyToken } = require("../middleware/authMiddleware");

router.get("/", async (req, res) => {
  try {
    const searchKeyword = String(
      req.query.search ?? req.query.keyword ?? "",
    ).trim();
    const category = String(req.query.category ?? "").trim();

    const query = {};

    if (searchKeyword) {
      query.title = { $regex: searchKeyword, $options: "i" };
    }
    if (category && category !== "Tất cả" && category !== "Mọi loại món") {
      query.category = category;
    }

    const recipes = await Recipe.find(query)
      .sort({ createdAt: -1 })
      .populate("author", "username email")
      .populate("reviews.user", "username");

    res.status(200).json(recipes);
  } catch (err) {
    console.error("LOI GET /api/recipes:", err);
    res.status(500).json({ error: err.message });
  }
});

router.post("/search-by-ingredients", async (req, res) => {
  try {
    const { ingredients } = req.body;
    const list = Array.isArray(ingredients)
      ? ingredients.map((i) => String(i).trim()).filter(Boolean)
      : [];

    if (!list.length) {
      return res
        .status(400)
        .json({ message: "Vui lòng cung cấp danh sách nguyên liệu!" });
    }

    const regexList = list.map((i) => new RegExp(i, "i"));
    const recipes = await Recipe.find({
      ingredients: { $in: regexList },
    })
      .populate("author", "username")
      .populate("reviews.user", "username");

    const sorted = recipes
      .map((recipe) => {
        const matchCount = regexList.reduce((count, rx) => {
          const hit = (recipe.ingredients || []).some((ing) => rx.test(ing));
          return hit ? count + 1 : count;
        }, 0);
        return { recipe, matchCount };
      })
      .sort((a, b) => b.matchCount - a.matchCount)
      .map((item) => item.recipe);

    res.status(200).json(sorted);
  } catch (err) {
    console.error("LOI POST /api/recipes/search-by-ingredients:", err);
    res.status(500).json({ error: err.message });
  }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    const { title, category, time, difficulty, ingredients, steps, image } =
      req.body;
    const authorId = req.user?.id || req.user?._id;

    if (!authorId) {
      return res
        .status(401)
        .json({ message: "Vui lòng đăng nhập lại trước khi đăng món!" });
    }

    const normalizedIngredients = Array.isArray(ingredients)
      ? ingredients.map((item) => String(item).trim()).filter(Boolean)
      : String(ingredients || "")
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean);

    const normalizedSteps = Array.isArray(steps)
      ? steps.map((item) => String(item).trim()).filter(Boolean)
      : String(steps || "")
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean);

    if (!title || !title.trim()) {
      return res
        .status(400)
        .json({ message: "Tên món ăn không được để trống!" });
    }

    if (normalizedIngredients.length === 0 || normalizedSteps.length === 0) {
      return res.status(400).json({
        message: "Vui lòng nhập ít nhất 1 nguyên liệu và 1 bước thực hiện!",
      });
    }

    const newRecipe = new Recipe({
      title: title.trim(),
      category:
        category && String(category).trim()
          ? String(category).trim()
          : "Món mặn",
      time:
        time !== undefined && time !== null && String(time).trim() !== ""
          ? String(time).trim()
          : "30 phút",
      difficulty: ["Dễ", "Trung bình", "Khó"].includes(difficulty)
        ? difficulty
        : "Trung bình",
      ingredients: normalizedIngredients,
      steps: normalizedSteps,
      image: image && String(image).trim() ? String(image).trim() : undefined,
      author: authorId,
    });

    const savedRecipe = await newRecipe.save();
    await savedRecipe.populate("author", "username email");

    res.status(201).json({
      message: "Tạo công thức thành công!",
      recipe: savedRecipe,
    });
  } catch (err) {
    console.error("LOI POST /api/recipes:", err);
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ message: err.message });
    }
    res
      .status(500)
      .json({ message: "Không thể lưu công thức", error: err.message });
  }
});

// Đánh giá 1-5 sao + bình luận (chặn đánh giá lần 2 của cùng 1 người)
router.post("/:id/reviews", verifyToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: "Không tìm thấy công thức!" });
    }

    const userId = req.user?.id || req.user?._id;
    const ratingValue = Number(req.body.rating);
    const commentText = String(req.body.comment || "").trim();

    if (!ratingValue || ratingValue < 1 || ratingValue > 5) {
      return res
        .status(400)
        .json({ message: "Số sao đánh giá phải từ 1 đến 5!" });
    }
    if (!commentText) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập nội dung bình luận!" });
    }

    recipe.reviews = recipe.reviews || [];
    const alreadyReviewed = recipe.reviews.some(
      (rev) => String(rev.user?._id || rev.user) === String(userId),
    );
    if (alreadyReviewed) {
      return res
        .status(400)
        .json({ message: "Bạn đã đánh giá món ăn này rồi!" });
    }

    recipe.reviews.push({
      user: userId,
      rating: ratingValue,
      comment: commentText,
    });

    recipe.reviewsCount = recipe.reviews.length;
    const totalStars = recipe.reviews.reduce(
      (sum, item) => sum + Number(item.rating || 0),
      0,
    );
    const avg = recipe.reviewsCount
      ? Number((totalStars / recipe.reviewsCount).toFixed(1))
      : 0;
    recipe.averageRating = avg;
    recipe.rating = avg;

    await recipe.save();
    await recipe.populate("author", "username email");
    await recipe.populate("reviews.user", "username");

    res.status(201).json({
      message: "Đã gửi đánh giá thành công!",
      recipe,
    });
  } catch (err) {
    console.error("LOI POST /api/recipes/:id/reviews:", err);
    res
      .status(500)
      .json({ message: "Lỗi khi gửi đánh giá", error: err.message });
  }
});

router.put("/:id", verifyToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe)
      return res.status(404).json({ message: "Không tìm thấy công thức!" });

    if (req.user.role !== "ADMIN" && recipe.author.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Bạn không có quyền sửa công thức này!" });
    }

    const updatedRecipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true },
    )
      .populate("author", "username email")
      .populate("reviews.user", "username");

    res
      .status(200)
      .json({ message: "Cập nhật thành công!", recipe: updatedRecipe });
  } catch (err) {
    console.error("LOI PUT /api/recipes/:id:", err);
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe)
      return res.status(404).json({ message: "Không tìm thấy công thức!" });

    if (req.user.role !== "ADMIN" && recipe.author.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Bạn không có quyền xóa công thức này!" });
    }

    await Recipe.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Xóa công thức thành công!" });
  } catch (err) {
    console.error("LOI DELETE /api/recipes/:id:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
