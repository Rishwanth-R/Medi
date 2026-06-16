import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import MedicinePage from './pages/MedicinePage';
import AppointmentPage from './pages/AppointmentPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import HealthReportsPage from './pages/HealthReportsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      {/* react-hot-toast notification engine */}
      <Toaster
        position="top-center"
        toastOptions={{
          className: 'font-semibold text-xs font-body rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)] shadow-[var(--shadow-md)]',
          duration: 3500,
        }}
      />

      <Routes>
        {/* Auth Page */}
        <Route path="/login" element={<LoginPage />} />

        {/* Authenticated Dashboard Core */}
        <Route path="/" element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="home" element={<Navigate to="/" replace />} />
          <Route path="medicine" element={<MedicinePage />} />
          <Route path="appointments" element={<AppointmentPage />} />
          <Route path="doctor/:id" element={<DoctorProfilePage />} />
          <Route path="reports" element={<HealthReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
