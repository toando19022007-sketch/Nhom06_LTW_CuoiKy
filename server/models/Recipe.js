const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, required: true },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    time: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["Dễ", "Trung bình", "Khó"],
      default: "Trung bình",
    },
    ingredients: [{ type: String, required: true }],
    steps: [{ type: String, required: true }],
    image: { type: String },
    rating: { type: Number, default: 5.0 },
    averageRating: { type: Number, default: 5.0 },
    reviewsCount: { type: Number, default: 0 },
    reviews: [reviewSchema],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Recipe", recipeSchema);
