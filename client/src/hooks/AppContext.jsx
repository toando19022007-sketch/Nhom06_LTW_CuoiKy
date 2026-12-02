import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AppContext = createContext(null);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && token !== "null" && token !== "undefined") {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function normalizeUser(raw) {
  if (!raw) return null;
  if (raw.user && (raw.user.name || raw.user.email)) return raw.user;
  if (raw.data && (raw.data.name || raw.data.email)) return raw.data;
  return raw;
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mealPlans, setMealPlans] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [activeTab, setActiveTab] = useState("recipes");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const fetchRecipes = async (keyword = "", category = "") => {
    setLoading(true);
    try {
      const res = await api.get("/recipes", {
        params: { keyword, category },
      });
      setRecipes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      notify("Không tải được danh sách công thức", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchMealPlans = async () => {
    const token = localStorage.getItem("token");
    if (!user || !token || token === "null" || token === "undefined") {
      setMealPlans([]);
      return;
    }

    try {
      const res = await api.get("/meal-plans");
      setMealPlans(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err.response?.status === 400 || err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setMealPlans([]);
        notify("Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại", "error");
      } else {
        notify("Không tải được thực đơn tuần", "error");
      }
    }
  };

  const handleSelectRecipe = (recipe) => {
    setSelectedRecipe(recipe);
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");
    if (
      savedUser &&
      savedToken &&
      savedToken !== "null" &&
      savedToken !== "undefined"
    ) {
      try {
        setUser(normalizeUser(JSON.parse(savedUser)));
      } catch {
        localStorage.removeItem("user");
      }
    } else {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
    fetchRecipes();
  }, []);

  useEffect(() => {
    if (user) {
      fetchMealPlans();
    } else {
      setMealPlans([]);
    }
  }, [user]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMealPlans([]);
    notify("Đã đăng xuất");
  };

  const value = {
    api,
    user,
    setUser: (u) => setUser(normalizeUser(u)),
    logout,
    recipes,
    loading,
    fetchRecipes,
    mealPlans,
    fetchMealPlans,
    selectedRecipe,
    setSelectedRecipe,
    handleSelectRecipe,
    activeTab,
    setActiveTab,
    isAuthModalOpen,
    setIsAuthModalOpen,
    toast,
    notify,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
