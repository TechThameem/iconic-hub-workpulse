
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/Login/LoginPage';
import RegisterRequestPage from './pages/RegisterRequest/RegisterRequestPage';
import ForceChangePasswordPage from './pages/Auth/ForceChangePasswordPage';
import UserDashboardPage from './pages/UserDashboard/UserDashboardPage';
import SodPage from './pages/SOD/SodPage';
import EodPage from './pages/EOD/EodPage';
import MyReportsPage from './pages/MyReports/MyReportsPage';
import CandidateProfilePage from './pages/CandidateProfile/CandidateProfilePage';
import GroupChatPage from './pages/GroupChat/GroupChatPage';
import SettingsPage from './pages/Settings/SettingsPage';
import AdminDashboardPage from './pages/AdminDashboard/AdminDashboardPage';
import UserManagementPage from './pages/UserManagement/UserManagementPage';
import AdminRequestsPage from './pages/AdminRequests/AdminRequestsPage';
import AdminDailyReportPage from './pages/AdminDailyReport/AdminDailyReportPage';

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChangePassword) return <Navigate to="/change-password" replace />;

  return (
    <Navigate
      to={user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'}
      replace
    />
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register-request" element={<RegisterRequestPage />} />

            <Route
              path="/change-password"
              element={
                <ProtectedRoute>
                  <ForceChangePasswordPage />
                </ProtectedRoute>
              }
            />

            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              {/* User Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['USER']}>
                    <UserDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/sod"
                element={
                  <ProtectedRoute allowedRoles={['USER']}>
                    <SodPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/eod"
                element={
                  <ProtectedRoute allowedRoles={['USER']}>
                    <EodPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/reports"
                element={
                  <ProtectedRoute allowedRoles={['USER']}>
                    <MyReportsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['USER']}>
                    <CandidateProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Shared Routes */}
              <Route path="/chat" element={<GroupChatPage />} />
              <Route path="/settings" element={<SettingsPage />} />

              {/* Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* NEW: Daily SOD/EOD Tracker */}
              <Route
                path="/admin/daily-reports"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDailyReportPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/employees"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <UserManagementPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/requests"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminRequestsPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<HomeRedirect />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
