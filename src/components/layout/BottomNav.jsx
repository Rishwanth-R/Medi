import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Pill, Calendar, Activity, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { id: 'home', label: 'Home', path: '/', icon: Home },
    { id: 'medicine', label: 'Medicine', path: '/medicine', icon: Pill },
    { id: 'appointments', label: 'Appointments', path: '/appointments', icon: Calendar },
    { id: 'reports', label: 'Reports', path: '/reports', icon: Activity },
    { id: 'settings', label: 'Settings', path: '/settings', icon: Settings },
  ];

  // Helper to determine if path is active
  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '/home';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-card)]/95 backdrop-blur-md border-t border-[var(--color-border)] px-2 py-1 flex items-center justify-around pb-safe">
      {tabs.map((tab) => {
        const active = isActive(tab.path);
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            onClick={() => navigate(tab.path)}
            className="relative flex flex-col items-center justify-center py-2 px-3 min-w-[64px] min-h-[56px] text-center focus:outline-none touch-target"
          >
            {/* Active Tab Background Highlight using Framer Motion layoutId */}
            {active && (
              <motion.div
                layoutId="activeTabGlow"
                className="absolute inset-0 bg-[var(--color-primary)]/5 rounded-2xl -z-10"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}

            <div className="relative">
              <Icon
                className={`w-5.5 h-5.5 transition-colors duration-200 ${
                  active ? 'text-[var(--color-primary)] fill-[var(--color-primary)]/10' : 'text-[var(--color-text-secondary)]'
                }`}
              />
              {tab.id === 'medicine' && (
                // Little red indicator for upcoming medicine
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[var(--color-accent)] rounded-full border-2 border-[var(--color-card)]" />
              )}
            </div>

            <span
              className={`text-[10px] mt-1 font-semibold tracking-wide transition-colors duration-200 ${
                active ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-secondary)]'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
