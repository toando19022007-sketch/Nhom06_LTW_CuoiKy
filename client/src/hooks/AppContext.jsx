import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AppContext = createContext(null);

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [mealPlans, setMealPlans] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [activeTab, setActiveTab] = useState('discovery');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const fetchRecipes = async (keyword = '', category = '') => {
    try {
      const res = await api.get('/recipes', {
        params: { keyword, category },
      });
      setRecipes(res.data);
    } catch (err) {
      notify('Không tải được danh sách công thức', 'error');
    }
  };

  const fetchMealPlans = async () => {
    if (!user) return;
    try {
      const res = await api.get('/meal-plans');
      setMealPlans(res.data);
    } catch (err) {
      notify('Không tải được thực đơn tuần', 'error');
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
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
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setMealPlans([]);
    notify('Đã đăng xuất');
  };

  const value = {
    api,
    user,
    setUser,
    logout,
    recipes,
    fetchRecipes,
    mealPlans,
    fetchMealPlans,
    selectedRecipe,
    setSelectedRecipe,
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
