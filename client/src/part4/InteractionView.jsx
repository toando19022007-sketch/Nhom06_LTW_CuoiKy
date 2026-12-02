import MealPlanner from "./MealPlanner";

export default function InteractionView() {
  return (
    <section
      aria-label="Thực đơn tuần và danh sách đi chợ"
      className="max-w-3xl mx-auto space-y-6"
    >
      <MealPlanner />
    </section>
  );
}
