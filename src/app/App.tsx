import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from '../features/auth/AuthContext';
import { Shell } from '../components/layout/Shell';
import { NotFoundPage } from '../components/layout/NotFoundPage';
import { HomePage } from '../features/home/HomePage';
import { DiagnosePage } from '../features/diagnosis/DiagnosePage';
import { CropsPage } from '../features/knowledge/CropsPage';
import { ShopsPage } from '../features/shops/ShopsPage';
import { ShopDetailPage } from '../features/shops/ShopDetailPage';
import { LearnPage } from '../features/knowledge/LearnPage';
import { ExpertsPage } from '../features/knowledge/ExpertsPage';
import { AboutAiPage } from '../features/knowledge/AboutAiPage';
import { LoginPage } from '../features/auth/LoginPage';
import { SignupPage } from '../features/auth/SignupPage';
import { FarmerDashboardPage } from '../features/farmer/FarmerDashboardPage';
import { ShopkeeperDashboardPage } from '../features/shopkeeper/ShopkeeperDashboardPage';
import { RecoveryPage } from '../features/recovery/RecoveryPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/diagnose" element={<DiagnosePage />} />
            <Route path="/crops" element={<CropsPage />} />
            <Route path="/shops" element={<ShopsPage />} />
            <Route path="/shops/:id" element={<ShopDetailPage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/experts" element={<ExpertsPage />} />
            <Route path="/about-ai" element={<AboutAiPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRole="farmer">
                  <FarmerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recovery"
              element={
                <ProtectedRoute allowedRole="farmer">
                  <RecoveryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/shopkeeper"
              element={
                <ProtectedRoute allowedRole="shopkeeper">
                  <ShopkeeperDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
