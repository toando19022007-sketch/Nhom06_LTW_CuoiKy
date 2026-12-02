import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const fetchMealPlansThunk = createAsyncThunk(
  "mealPlans/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${API_BASE}/meal-plans`, {
        headers: getAuthHeaders(),
      });
      const data = res.data?.mealPlans ?? res.data?.data ?? res.data ?? [];
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Không thể tải thực đơn tuần",
      );
    }
  },
);

export const addMealPlanThunk = createAsyncThunk(
  "mealPlans/add",
  async ({ recipeId, dayOfWeek, mealType }, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.post(
        `${API_BASE}/meal-plans`,
        { recipeId, dayOfWeek, mealType },
        { headers: getAuthHeaders() },
      );
      await dispatch(fetchMealPlansThunk());
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Không thể thêm vào thực đơn",
      );
    }
  },
);

export const deleteMealPlanThunk = createAsyncThunk(
  "mealPlans/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_BASE}/meal-plans/${id}`, {
        headers: getAuthHeaders(),
      });
      return id;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Lỗi khi xóa khỏi thực đơn",
      );
    }
  },
);

const mealPlanSlice = createSlice({
  name: "mealPlans",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearMealPlans(state) {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMealPlansThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMealPlansThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMealPlansThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteMealPlanThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item._id !== action.payload);
      });
  },
});

export const { clearMealPlans } = mealPlanSlice.actions;
export default mealPlanSlice.reducer;
