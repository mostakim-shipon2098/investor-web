import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './components/ui/toast';
import { ErrorBoundary } from './components/ErrorBoundary';
import PublicLayout from './layouts/PublicLayout';
import InvestorLayout from './layouts/InvestorLayout';
import AdminLayout from './layouts/AdminLayout';
import { ProtectedRoute, AdminRoute, InvestorRoute } from './components/ProtectedRoute';

// Pages
import Home from './pages/public/Home';
import Projects from './pages/public/Projects';
import ProjectDetails from './pages/public/ProjectDetails';
import Statistics from './pages/public/Statistics';
import HowItWorks from './pages/public/HowItWorks';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';

import Dashboard from './pages/investor/Dashboard';
import Investments from './pages/investor/Investments';
import InvestmentDetails from './pages/investor/InvestmentDetails';
import InvestmentFlow from './pages/investor/InvestmentFlow';
import Documents from './pages/investor/Documents';
import Notifications from './pages/investor/Notifications';
import Profile from './pages/investor/Profile';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProjects from './pages/admin/AdminProjects';
import AdminProjectForm from './pages/admin/AdminProjectForm';
import AdminInvestors from './pages/admin/AdminInvestors';
import AdminInvestments from './pages/admin/AdminInvestments';
import AdminKYC from './pages/admin/AdminKYC';
import AdminReturns from './pages/admin/AdminReturns';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';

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
          </Router>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
