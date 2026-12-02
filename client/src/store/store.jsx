import { configureStore } from "@reduxjs/toolkit";
import mealPlanReducer from "./mealPlanSlice.jsx";

export const store = configureStore({
  reducer: {
    mealPlans: mealPlanReducer,
  },
});

export default store;
