import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import PortalLayout from "./components/layout/PortalLayout";
import { ErrorBoundary } from "./components/layout/ErrorBoundary";
import { NotificationProvider } from "./context/NotificationContext";
import { ROUTES } from "./utils/routes";

// Eagerly loaded (always needed)
import LoginPage from "./pages/errors/LoginPage";

// Lazy loaded pages (only loaded when the student navigates to them)
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));
const GradesPage = lazy(() => import("./pages/grades/GradesPage"));
const FeesPage = lazy(() => import("./pages/fees/FeesPage"));
const TimetablePage = lazy(() => import("./pages/timetable/TimetablePage"));
const RegistrationPage = lazy(
  () => import("./pages/registration/RegistrationPage"),
);
const AssistantPage = lazy(() => import("./pages/assistant/AssistantPage"));
const LibraryPage = lazy(() => import("./pages/library/LibraryPage"));
const ServicesPage = lazy(() => import("./pages/services/ServicesPage"));
const ProfilePage = lazy(() => import("./pages/profile/ProfilePage"));
const SettingsPage = lazy(() => import("./pages/profile/SettingsPage"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));

// Error pages
const UnauthorizedPage = lazy(() => import("./pages/errors/UnauthorizedPage"));
const NotFoundPage = lazy(() => import("./pages/errors/NotFoundPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-usiu-navy border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <AuthProvider>
          <BrowserRouter>
            <NotificationProvider>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public */}
                  <Route path={ROUTES.LOGIN} element={<LoginPage />} />

                  {/* Student routes */}
                  <Route
                    path={ROUTES.DASHBOARD}
                    element={
                      <ProtectedRoute allowedRoles={["student", "lecturer", "admin"]}>
                        <PortalLayout>
                          <DashboardPage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.GRADES}
                    element={
                      <ProtectedRoute allowedRoles={["student"]}>
                        <PortalLayout>
                          <GradesPage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.FEES}
                    element={
                      <ProtectedRoute allowedRoles={["student"]}>
                        <PortalLayout>
                          <FeesPage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.TIMETABLE}
                    element={
                      <ProtectedRoute allowedRoles={["student", "lecturer"]}>
                        <PortalLayout>
                          <TimetablePage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.REGISTRATION}
                    element={
                      <ProtectedRoute allowedRoles={["student"]}>
                        <PortalLayout>
                          <RegistrationPage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.ASSISTANT}
                    element={
                      <ProtectedRoute allowedRoles={["student", "lecturer"]}>
                        <PortalLayout>
                          <AssistantPage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.LIBRARY}
                    element={
                      <ProtectedRoute allowedRoles={["student", "lecturer"]}>
                        <PortalLayout>
                          <LibraryPage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.SERVICES}
                    element={
                      <ProtectedRoute allowedRoles={["student"]}>
                        <PortalLayout>
                          <ServicesPage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.PROFILE}
                    element={
                      <ProtectedRoute allowedRoles={["student", "lecturer", "admin"]}>
                        <PortalLayout>
                          <ProfilePage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.SETTINGS}
                    element={
                      <ProtectedRoute allowedRoles={["student", "lecturer", "admin"]}>
                        <PortalLayout>
                          <SettingsPage />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin only */}
                  <Route
                    path={ROUTES.ADMIN}
                    element={
                      <ProtectedRoute allowedRoles={["admin"]}>
                        <PortalLayout>
                          <AdminDashboard />
                        </PortalLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Error pages */}
                  <Route path={ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
                  <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </NotificationProvider>
          </BrowserRouter>
        </AuthProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}