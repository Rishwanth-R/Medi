import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bell, Shield, Eye, Heart, LogOut, Moon, Sun, ShieldAlert } from 'lucide-react';
import useAuthStore from '../store/authStore';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { toast } from 'react-hot-toast';

export default function SettingsPage() {
  const navigate = useNavigate();
  const {
    user,
    theme,
    elderlyMode,
    reduceMotion,
    fontSize,
    updateProfile,
    setTheme,
    setElderlyMode,
    setReduceMotion,
    setFontSize,
    logout,
  } = useAuthStore();

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const [emergencyName, setEmergencyName] = useState(user?.emergencyContacts?.[0]?.name || '');
  const [emergencyPhone, setEmergencyPhone] = useState(user?.emergencyContacts?.[0]?.phone || '');

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile({ name, phone });
    setEditProfileOpen(false);
    toast.success('Profile details updated!');
  };

  const handleEmergencySave = (e) => {
    e.preventDefault();
    const contacts = [...(user?.emergencyContacts || [])];
    if (contacts.length > 0) {
      contacts[0] = { ...contacts[0], name: emergencyName, phone: emergencyPhone };
    } else {
      contacts.push({ name: emergencyName, phone: emergencyPhone, relationship: 'Primary' });
    }
    updateProfile({ emergencyContacts: contacts });
    toast.success('Emergency contact updated!');
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      {/* 1. Profile Detail Panel */}
      <Card className="p-5 border border-[var(--color-border)]">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[var(--color-primary-light)]/15 text-[var(--color-primary)] font-bold text-lg flex items-center justify-center font-display">
              {user?.name?.[0]}
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[var(--color-text)] font-display">{user?.name}</h3>
              <p className="text-xs text-[var(--color-muted)] font-semibold mt-0.5">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => setEditProfileOpen(!editProfileOpen)}
            className="text-xs font-bold text-[var(--color-primary)] hover:underline"
          >
            {editProfileOpen ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editProfileOpen ? (
          <form onSubmit={handleProfileSave} className="space-y-4 pt-2 border-t border-[var(--color-border)]">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Button variant="secondary" size="sm" type="submit">
              Save Profile
            </Button>
          </form>
        ) : (
          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-[var(--color-text-secondary)] border-t border-[var(--color-border)] pt-4">
            <div>
              <span className="text-[10px] text-[var(--color-muted)] block uppercase font-bold">Mobile</span>
              <span className="text-[var(--color-text)]">{user?.phone}</span>
            </div>
            <div>
              <span className="text-[10px] text-[var(--color-muted)] block uppercase font-bold">Blood Group</span>
              <span className="text-red-600 font-bold">{user?.bloodType || 'B+'}</span>
            </div>
          </div>
        )}
      </Card>

      {/* 2. Theme & Styling Mode Panel */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Theme Appearance</h3>
        <Card className="p-4 border border-[var(--color-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Moon className="w-5 h-5 text-[var(--color-muted)]" />
            <span className="text-xs font-bold text-[var(--color-text)]">Theme Mode</span>
          </div>

          <div className="flex bg-[var(--color-surface)] border border-[var(--color-border)] p-1 rounded-xl">
            <button
              onClick={() => setTheme('light')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 ${
                theme === 'light' ? 'bg-[var(--color-card)] text-[var(--color-primary)] shadow-sm' : 'text-[var(--color-muted)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 ${
                theme === 'dark' ? 'bg-[var(--color-card)] text-[var(--color-primary)] shadow-sm' : 'text-[var(--color-muted)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark
            </button>
          </div>
        </Card>
      </section>

      {/* 3. Accessibility Controls */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Accessibility Settings</h3>
        <Card className="p-5 border border-[var(--color-border)] space-y-5">
          {/* Elderly mode switch */}
          <div className="flex justify-between items-center">
            <div>
              <span className="text-xs font-bold text-[var(--color-text)] block">Elderly / Easy-Read Mode</span>
              <span className="text-[10px] text-[var(--color-muted)] font-semibold mt-0.5 block">
                Enlarges text and buttons for optimal digital readability.
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer touch-target">
              <input
                type="checkbox"
                checked={elderlyMode}
                onChange={(e) => setElderlyMode(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-[var(--color-primary)] peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-primary)]" />
            </label>
          </div>

          {/* Font Size Selector */}
          <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
            <div className="flex justify-between text-xs font-bold text-[var(--color-text)]">
              <span>Text Font Size</span>
              <span className="capitalize text-[var(--color-primary)]">{fontSize}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['small', 'normal', 'large', 'extra-large'].map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`py-1.5 border rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    fontSize === size
                      ? 'bg-[var(--color-primary-light)]/10 border-[var(--color-primary)] text-[var(--color-primary)]'
                      : 'border-[var(--color-border)] bg-[var(--color-card)] hover:bg-[var(--color-surface)] text-[var(--color-text-secondary)]'
                  }`}
                >
                  {size.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Reduce motion switcher */}
          <div className="flex justify-between items-center border-t border-[var(--color-border)] pt-4">
            <div>
              <span className="text-xs font-bold text-[var(--color-text)] block">Reduce Motion Animations</span>
              <span className="text-[10px] text-[var(--color-muted)] font-semibold mt-0.5 block">
                Disables screen transitions and visual pulse animations.
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer touch-target">
              <input
                type="checkbox"
                checked={reduceMotion}
                onChange={(e) => setReduceMotion(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-[var(--color-primary)] peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-primary)]" />
            </label>
          </div>
        </Card>
      </section>

      {/* 4. Emergency Contacts Panel */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Primary Emergency Contact</h3>
        <Card className="p-5 border border-[var(--color-border)]">
          <form onSubmit={handleEmergencySave} className="space-y-4">
            <Input
              label="Contact Full Name"
              value={emergencyName}
              onChange={(e) => setEmergencyName(e.target.value)}
              placeholder="e.g. Priya Kumar"
            />
            <Input
              label="Contact Phone Number"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              placeholder="e.g. +91 98765 43211"
            />
            <Button variant="secondary" size="sm" type="submit">
              Update Emergency Contact
            </Button>
          </form>
        </Card>
      </section>

      {/* 5. Logout Box */}
      <div className="pt-2">
        <Button
          variant="danger"
          className="w-full flex justify-center items-center gap-2 py-4"
          leftIcon={<LogOut className="w-4.5 h-4.5" />}
          onClick={handleLogout}
        >
          Sign Out of Account
        </Button>
      </div>
    </div>
  );
}
