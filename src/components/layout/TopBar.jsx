import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, ShieldAlert, Sparkles, User } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import Avatar from '../ui/Avatar';
import Card from '../ui/Card';

export default function TopBar() {
  const { user, logout, elderlyMode } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  // Determine page title based on path
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
      case '/home':
        return 'Overview';
      case '/medicine':
        return 'My Medications';
      case '/appointments':
        return 'Book Appointment';
      case '/reports':
        return 'Health Reports';
      case '/settings':
        return 'Settings';
      default:
        if (location.pathname.startsWith('/doctor/')) return 'Doctor Profile';
        return 'MediCare';
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const mockNotifications = [
    { id: 1, text: 'Take Metformin in 15 minutes', time: '15m ago', type: 'reminder' },
    { id: 2, text: 'Dr. Sarah Mitchell confirmed your slot', time: '2h ago', type: 'appointment' },
    { id: 3, text: 'Weekly Health Adherence report is ready', time: '1d ago', type: 'report' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--color-card)]/80 backdrop-blur-md border-b border-[var(--color-border)] px-4 py-3 flex items-center justify-between">
      {/* Brand / Left Info */}
      <div className="flex items-center gap-3">
        {location.pathname === '/' || location.pathname === '/home' ? (
          <div>
            <span className="text-xs text-[var(--color-muted)] block font-semibold uppercase tracking-wider">
              {getGreeting()}
            </span>
            <span className="text-lg font-extrabold text-[var(--color-text)] font-display flex items-center gap-1.5">
              {user?.name || 'Guest'}
              {elderlyMode && <span className="text-sm px-1.5 py-0.5 bg-[var(--color-primary-light)]/10 text-[var(--color-primary)] rounded">Elderly Mode</span>}
            </span>
          </div>
        ) : (
          <h1 className="text-xl font-extrabold text-[var(--color-text)] font-display">
            {getPageTitle()}
          </h1>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 relative">
        {/* Notification Bell */}
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface)] p-2.5 rounded-full transition-colors touch-target flex items-center justify-center border border-[var(--color-border)] bg-[var(--color-card)]"
          aria-label="Toggle notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[var(--color-accent)] rounded-full ring-2 ring-[var(--color-card)]" />
        </button>

        {/* Profile Avatar / Quick Profile */}
        <button
          onClick={() => navigate('/settings')}
          className="flex items-center gap-2 text-left hover:opacity-85 transition-opacity"
        >
          <Avatar name={user?.name || 'Guest'} size="md" isOnline={true} />
        </button>

        {/* Notifications Dropdown */}
        {showNotifications && (
          <div className="absolute right-0 top-14 w-80 bg-[var(--color-card)] rounded-[var(--radius-card)] shadow-[var(--shadow-xl)] border border-[var(--color-border)] overflow-hidden z-50 animate-slide-up">
            <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] flex justify-between items-center">
              <span className="font-bold text-sm text-[var(--color-text)] font-display">Notifications</span>
              <button
                onClick={() => setShowNotifications(false)}
                className="text-xs text-[var(--color-primary)] hover:underline font-semibold"
              >
                Dismiss all
              </button>
            </div>
            <div className="divide-y divide-[var(--color-border)] max-h-72 overflow-y-auto">
              {mockNotifications.map((notif) => (
                <div key={notif.id} className="p-3 hover:bg-[var(--color-surface)] transition-colors flex gap-2.5 items-start">
                  <div className="mt-0.5">
                    {notif.type === 'reminder' ? (
                      <div className="w-2 h-2 rounded-full bg-[var(--color-accent)] mt-1.5" />
                    ) : notif.type === 'appointment' ? (
                      <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] mt-1.5" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-[var(--color-success)] mt-1.5" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-[var(--color-text)] leading-snug">{notif.text}</p>
                    <span className="text-[10px] text-[var(--color-muted)] mt-1 block font-semibold">{notif.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
