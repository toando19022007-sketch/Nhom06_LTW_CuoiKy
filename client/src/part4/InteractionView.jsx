import RecipeDetailModal from './RecipeDetailModal';
import MealPlanner from './MealPlanner';

export default function InteractionView() {
  return (
    <div className="grid lg:grid-cols-3 gap-6 items-start">
      <div className="lg:col-span-2">
        <RecipeDetailModal />
      </div>
      <div>
        <MealPlanner />
      </div>
    </div>
  );
}