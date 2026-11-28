import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import OAuthCallback from './pages/OAuthCallback';
import Overview from './pages/Overview';
import AllActivity from './pages/AllActivity';
import Important from './pages/Important';
import Unread from './pages/Unread';
import CategoryPage from './pages/CategoryPage';
import IntegrationsPage from './pages/IntegrationsPage';
import SettingsPage from './pages/SettingsPage';
import TasksPage from './pages/TasksPage';
import CalendarPage from './pages/CalendarPage';
import SearchPage from './pages/SearchPage';
import ExperiencesPage from './pages/ExperiencesPage';
import SubscriptionPage from './pages/SubscriptionPage';
import DeveloperPage from './pages/DeveloperPage';

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              {/* Public Marketing Landing Page */}
              <Route path="/" element={<LandingPage />} />

              {/* Public Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/login-success" element={<OAuthCallback />} />

              {/* Protected Application Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<Overview />} />
                  <Route path="/overview" element={<Overview />} />
                  <Route path="/activities" element={<AllActivity />} />
                  <Route path="/inbox" element={<AllActivity />} />
                  <Route path="/important" element={<Important />} />
                  <Route path="/saved" element={<Important />} />
                  <Route path="/unread" element={<Unread />} />
                  <Route path="/tasks" element={<TasksPage />} />
                  <Route path="/calendar" element={<CalendarPage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/developer" element={<DeveloperPage />} />
                  <Route path="/experiences" element={<ExperiencesPage />} />
                  <Route path="/subscription" element={<SubscriptionPage />} />
                  <Route path="/category/:category" element={<CategoryPage />} />
                  <Route path="/integrations" element={<IntegrationsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/settings/:section" element={<SettingsPage />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
