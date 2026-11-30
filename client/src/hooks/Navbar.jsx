import { useApp } from './AppContext';

export default function Navbar() {
  const { user, logout, activeTab, setActiveTab, setIsAuthModalOpen } = useApp();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('discovery')}
          className="flex items-center gap-2 text-lg font-bold text-orange-600 hover:opacity-90 transition"
        >
          <span className="text-2xl leading-none">🍲</span>
          <span>Sổ Tay Nấu Ăn</span>
        </button>

        <nav className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('discovery')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === 'discovery'
                ? 'bg-orange-600 text-white'
                : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
            }`}
          >
            Khám phá món
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('interaction')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === 'interaction'
                ? 'bg-orange-600 text-white'
                : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
            }`}
          >
            Thực đơn & Đánh giá
          </button>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden sm:inline text-sm font-medium text-gray-700">
                Xin chào, {user.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="px-3.5 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-orange-600 text-white hover:bg-orange-700 transition"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </div>
    </header>
  );
}