import { lazy, Suspense } from 'react';

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from './contexts/AuthContext';

import { ToastProvider } from './components/ui/toast';

import { ErrorBoundary } from './components/ErrorBoundary';

import PublicLayout from './layouts/PublicLayout';
import InvestorLayout from './layouts/InvestorLayout';
import AdminLayout from './layouts/AdminLayout';
import { AdminRoute, InvestorRoute } from './components/ProtectedRoute';

// Pages
const Home = lazy(() => import('./pages/public/Home'));
const Projects = lazy(() => import('./pages/public/Projects'));
const ProjectDetails = lazy(() => import('./pages/public/ProjectDetails'));
const Statistics = lazy(() => import('./pages/public/Statistics'));
const HowItWorks = lazy(() => import('./pages/public/HowItWorks'));
const Login = lazy(() => import('./pages/public/Login'));
const Register = lazy(() => import('./pages/public/Register'));
const ForgotPassword = lazy(() => import('./pages/public/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/public/ResetPassword'));

const Dashboard = lazy(() => import('./pages/investor/Dashboard'));
const Investments = lazy(() => import('./pages/investor/Investments'));
const InvestmentDetails = lazy(() => import('./pages/investor/InvestmentDetails'));
const InvestmentFlow = lazy(() => import('./pages/investor/InvestmentFlow'));
const Documents = lazy(() => import('./pages/investor/Documents'));
const Notifications = lazy(() => import('./pages/investor/Notifications'));
const Profile = lazy(() => import('./pages/investor/Profile'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects'));
const AdminProjectForm = lazy(() => import('./pages/admin/AdminProjectForm'));
const AdminInvestors = lazy(() => import('./pages/admin/AdminInvestors'));
const AdminInvestments = lazy(() => import('./pages/admin/AdminInvestments'));
const AdminKYC = lazy(() => import('./pages/admin/AdminKYC'));
const AdminReturns = lazy(() => import('./pages/admin/AdminReturns'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <Suspense
              fallback={<div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>}
            >
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="projects" element={<Projects />} />
                <Route path="projects/:id" element={<ProjectDetails />} />
                <Route path="statistics" element={<Statistics />} />
                <Route path="how-it-works" element={<HowItWorks />} />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
                <Route path="forgot-password" element={<ForgotPassword />} />
                <Route path="reset-password/:token" element={<ResetPassword />} />
              </Route>

              {/* Investor Routes */}
              <Route
                element={
                  <InvestorRoute>
                    <InvestorLayout />
                  </InvestorRoute>
                }
              >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/investments" element={<Investments />} />
                <Route path="/investments/:id" element={<InvestmentDetails />} />
                <Route path="/invest" element={<InvestmentFlow />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/profile" element={<Profile />} />
              </Route>

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="projects" element={<AdminProjects />} />
                <Route path="projects/new" element={<AdminProjectForm />} />
                <Route path="projects/:id/edit" element={<AdminProjectForm />} />
                <Route path="investors" element={<AdminInvestors />} />
                <Route path="investments" element={<AdminInvestments />} />
                <Route path="kyc" element={<AdminKYC />} />
                <Route path="returns" element={<AdminReturns />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
