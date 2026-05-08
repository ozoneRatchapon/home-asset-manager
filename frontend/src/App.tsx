import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "./stores/authStore";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import MainLayout from "./components/layout/MainLayout";
import CategoryList from "./pages/categories/CategoryList";
import AssetList from "./pages/assets/AssetList";
import AddAsset from "./pages/assets/AddAsset";
import Dashboard from "./pages/dashboard/Dashboard";

const queryClient = new QueryClient();

// Placeholder pages (จะเพิ่มจริงใน Phase ต่อไป)
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  return token ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/assets" element={<AssetList />} />
                    <Route path="/assets/add" element={<AddAsset />} />
                    <Route path="/categories" element={<CategoryList />} />
                    <Route
                      path="/maintenance"
                      element={
                        <div className="text-2xl font-bold">
                          🛠️ Maintenance Log
                        </div>
                      }
                    />
                  </Routes>
                </MainLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
