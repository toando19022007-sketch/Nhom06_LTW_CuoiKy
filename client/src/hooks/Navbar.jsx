import { BookOpen, Calendar, ChefHat, LogOut } from "lucide-react";
import { useApp } from "./AppContext";

export default function Navbar() {
  const { user, logout, activeTab, setActiveTab, setIsAuthModalOpen } =
    useApp();
  const displayName =
    user?.name || user?.fullName || user?.username || user?.email || "User";
  const avatarLetter =
    String(displayName).trim().charAt(0).toUpperCase() || "T";

  return (
    <header className="bg-white/95 backdrop-blur border-b border-stone-200/80 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveTab("recipes")}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm shadow-orange-200">
            <ChefHat className="w-5 h-5" />
          </span>
          <div>
            <div className="text-sm sm:text-base font-black text-stone-900 leading-tight group-hover:text-orange-600 transition">
              Sổ Tay <span className="text-orange-600">Nấu Ăn</span>
            </div>
            <div className="hidden md:block text-[11px] text-stone-400 font-medium">
              Bếp nhà ấm lửa mỗi ngày
            </div>
          </div>
        </button>

        <nav className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab("recipes")}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeTab === "recipes"
                ? "bg-white text-orange-600 shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Công thức</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("meal-plan")}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeTab === "meal-plan"
                ? "bg-white text-orange-600 shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Thực đơn tuần</span>
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <div
                title={displayName}
                className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300 text-amber-800 font-black text-xs flex items-center justify-center"
              >
                {avatarLetter}
              </div>
              <button
                type="button"
                onClick={logout}
                title="Đăng xuất"
                aria-label="Đăng xuất"
                className="p-2 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-orange-600 text-white hover:bg-orange-700 transition"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
