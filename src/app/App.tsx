import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from '../features/auth/AuthContext';
import { Shell } from '../components/layout/Shell';
import { HomePage } from '../features/home/HomePage';

const DiagnosePage = lazy(() =>
  import('../features/diagnosis/DiagnosePage').then((m) => ({ default: m.DiagnosePage })),
);
const CropsPage = lazy(() =>
  import('../features/knowledge/CropsPage').then((m) => ({ default: m.CropsPage })),
);
const ShopsPage = lazy(() =>
  import('../features/shops/ShopsPage').then((m) => ({ default: m.ShopsPage })),
);
const ShopDetailPage = lazy(() =>
  import('../features/shops/ShopDetailPage').then((m) => ({ default: m.ShopDetailPage })),
);
const LearnPage = lazy(() =>
  import('../features/knowledge/LearnPage').then((m) => ({ default: m.LearnPage })),
);
const ExpertsPage = lazy(() =>
  import('../features/knowledge/ExpertsPage').then((m) => ({ default: m.ExpertsPage })),
);
const AboutAiPage = lazy(() =>
  import('../features/knowledge/AboutAiPage').then((m) => ({ default: m.AboutAiPage })),
);
const LoginPage = lazy(() =>
  import('../features/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const SignupPage = lazy(() =>
  import('../features/auth/SignupPage').then((m) => ({ default: m.SignupPage })),
);
const FarmerDashboardPage = lazy(() =>
  import('../features/farmer/FarmerDashboardPage').then((m) => ({
    default: m.FarmerDashboardPage,
  })),
);
const ShopkeeperDashboardPage = lazy(() =>
  import('../features/shopkeeper/ShopkeeperDashboardPage').then((m) => ({
    default: m.ShopkeeperDashboardPage,
  })),
);
const RecoveryPage = lazy(() =>
  import('../features/recovery/RecoveryPage').then((m) => ({ default: m.RecoveryPage })),
);
const NotFoundPage = lazy(() =>
  import('../components/layout/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] bg-[#F5F5ED] pt-28 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-[#D9DFCE]" />
        <div className="h-44 animate-pulse rounded-2xl bg-white border border-[#D9DFCE]" />
      </div>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoadingFallback />}>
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
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
