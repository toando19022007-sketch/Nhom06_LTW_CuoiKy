import { Provider } from "react-redux";
import store from "./store/store";
import { AppProvider, useApp } from "./hooks/AppContext";
import Navbar from "./hooks/Navbar";
import AuthModal from "./hooks/AuthModal";
import DiscoveryView from "./components/DiscoveryView";
import InteractionView from "./part4/InteractionView";
import RecipeDetailModal from "./part4/RecipeDetailModal";

function AppContent() {
  const { activeTab, handleSelectRecipe, toast } = useApp();

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Navbar />

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
        {activeTab === "recipes" ? (
          <DiscoveryView onSelectRecipe={handleSelectRecipe} />
        ) : (
          <InteractionView />
        )}
      </main>

      <RecipeDetailModal />
      <AuthModal />

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl text-sm font-semibold text-white shadow-lg transition ${
            toast.type === "error" ? "bg-red-600" : "bg-stone-900"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </Provider>
  );
}
