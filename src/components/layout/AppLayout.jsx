import React, { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import TopBar from './TopBar';
import BottomNav from './BottomNav';
import AIChat from '../features/AIChat';

export default function AppLayout() {
  const {
    isAuthenticated,
    theme,
    elderlyMode,
    reduceMotion,
    fontSize,
    setTheme,
    setElderlyMode,
    setReduceMotion,
    setFontSize
  } = useAuthStore();

  // Initialize and keep settings synced with document attributes
  useEffect(() => {
    // Sync Theme
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else if (theme === 'light') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    }

    // Sync Elderly Mode
    if (elderlyMode) {
      document.body.setAttribute('data-elderly', 'true');
    } else {
      document.body.removeAttribute('data-elderly');
    }

    // Sync Reduce Motion
    if (reduceMotion) {
      document.body.setAttribute('data-reduce-motion', 'true');
    } else {
      document.body.removeAttribute('data-reduce-motion');
    }

    // Sync Font Size
    const sizeMap = { small: '14px', normal: '16px', large: '18px', 'extra-large': '20px' };
    document.documentElement.style.fontSize = sizeMap[fontSize] || '16px';
  }, [theme, elderlyMode, reduceMotion, fontSize]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col pb-[76px] transition-colors duration-200">
      {/* Top Bar Navigation */}
      <TopBar />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 py-4 md:py-6 overflow-x-hidden">
        <Outlet />
      </main>

      {/* Floating AI chat copilot */}
      <AIChat />

      {/* Navigation Tabs Bar */}
      <BottomNav />
    </div>
  );
}
