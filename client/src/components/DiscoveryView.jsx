import React, { useMemo, useState } from "react";
import { useApp } from "../hooks/AppContext";
import useDebounce from "../hooks/useDebounce";
import RecipeHeroSearch from "./RecipeHeroSearch";
import DifficultyFilterBar from "./DifficultyFilterBar";
import RecipeGrid from "./RecipeGrid";
import CreateRecipeModal from "./CreateRecipeModal";

function extractMinutes(recipe) {
  if (typeof recipe.cookingTime === "number") return recipe.cookingTime;
  if (typeof recipe.time === "number") return recipe.time;
  const match = String(recipe.time || "").match(/\d+/);
  return match ? Number(match[0]) : 30;
}

export default function DiscoveryView({ onSelectRecipe }) {
  const { recipes, loading, fetchRecipes, handleSelectRecipe } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [ingredientQuery, setIngredientQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("Tất cả");
  const [categoryFilter, setCategoryFilter] = useState("Tất cả");
  const [maxTimeFilter, setMaxTimeFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 300);
  const debouncedIngredients = useDebounce(ingredientQuery, 300);

  const selectRecipeHandler = onSelectRecipe || handleSelectRecipe;
  const recipeList = Array.isArray(recipes) ? recipes : [];

  const filteredRecipes = useMemo(() => {
    const normalizedName = debouncedSearch.trim().toLowerCase();
    const targetIngredients = debouncedIngredients
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const maxMinutes = maxTimeFilter === "all" ? null : Number(maxTimeFilter);

    const scored = recipeList
      .map((recipe) => {
        const matchName =
          !normalizedName ||
          recipe.title?.toLowerCase().includes(normalizedName) ||
          recipe.description?.toLowerCase().includes(normalizedName);

        const matchDiff =
          difficultyFilter === "Tất cả" ||
          recipe.difficulty === difficultyFilter;

        const matchCategory =
          categoryFilter === "Tất cả" ||
          (recipe.category || "Món mặn") === categoryFilter;

        const minutes = extractMinutes(recipe);
        const matchTime = maxMinutes === null || minutes <= maxMinutes;

        const recipeIngredients = (recipe.ingredients || []).map((ing) =>
          String(ing).toLowerCase(),
        );

        const matchCount = targetIngredients.reduce((count, target) => {
          const found = recipeIngredients.some((ing) => ing.includes(target));
          return found ? count + 1 : count;
        }, 0);

        const matchIngredients =
          targetIngredients.length === 0 || matchCount > 0;

        return {
          recipe,
          visible:
            matchName &&
            matchDiff &&
            matchCategory &&
            matchTime &&
            matchIngredients,
          matchCount,
        };
      })
      .filter((item) => item.visible);

    if (targetIngredients.length > 0) {
      scored.sort((a, b) => b.matchCount - a.matchCount);
    }

    return scored.map((item) => item.recipe);
  }, [
    recipeList,
    debouncedSearch,
    debouncedIngredients,
    difficultyFilter,
    categoryFilter,
    maxTimeFilter,
  ]);

  return (
    <>
      <RecipeHeroSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        ingredientQuery={ingredientQuery}
        onIngredientChange={setIngredientQuery}
        onOpenCreateModal={() => setShowCreateModal(true)}
      />

      <DifficultyFilterBar
        difficultyFilter={difficultyFilter}
        onSelectDifficulty={setDifficultyFilter}
        categoryFilter={categoryFilter}
        onSelectCategory={setCategoryFilter}
        maxTimeFilter={maxTimeFilter}
        onSelectMaxTime={setMaxTimeFilter}
        totalCount={filteredRecipes.length}
      />

      <RecipeGrid
        loading={loading}
        recipes={filteredRecipes}
        onSelectRecipe={selectRecipeHandler}
        onOpenCreateModal={() => setShowCreateModal(true)}
      />

      {showCreateModal && (
        <CreateRecipeModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchRecipes}
        />
      )}
    </>
  );
}
