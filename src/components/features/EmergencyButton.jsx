import React, { useState, useEffect } from 'react';
import { Phone, ShieldAlert, X } from 'lucide-react';
import Modal from '../ui/Modal';
import useAuthStore from '../../store/authStore';
import { toast } from 'react-hot-toast';

export default function EmergencyButton() {
  const { user } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [isCounting, setIsCounting] = useState(false);

  useEffect(() => {
    let timer;
    if (isCounting && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown((c) => c - 1);
      }, 1000);
    } else if (isCounting && countdown === 0) {
      setIsCounting(false);
      handleCallTrigger();
    }
    return () => clearTimeout(timer);
  }, [isCounting, countdown]);

  const handleOpen = () => {
    setIsOpen(true);
    setCountdown(5);
    setIsCounting(true);
  };

  const handleCancel = () => {
    setIsCounting(false);
    setIsOpen(false);
    toast.success('Emergency call aborted.');
  };

  const handleCallTrigger = () => {
    const primaryContact = user?.emergencyContacts?.[0];
    const phoneNum = primaryContact?.phone || '+919876543211';
    toast.error(`Emergency Triggered! Calling ${primaryContact?.name || 'Emergency Services'}...`, {
      duration: 5000,
    });
    // Trigger real tel link
    window.location.href = `tel:${phoneNum}`;
    setIsOpen(false);
  };

  const primaryContact = user?.emergencyContacts?.[0];

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-red-50 dark:bg-red-950/20 rounded-[var(--radius-card)] border border-red-200 dark:border-red-900/30">
      <div className="text-center mb-4">
        <h3 className="text-base font-extrabold text-red-700 dark:text-red-400 font-display">
          Need Urgent Assistance?
        </h3>
        <p className="text-xs text-red-600 dark:text-red-300 font-medium mt-1">
          Tap below to call your emergency contact and display your medical card.
        </p>
      </div>

      {/* Pulsing Emergency Red FAB */}
      <button
        onClick={handleOpen}
        className="w-20 h-20 bg-[var(--color-danger)] text-white hover:bg-red-700 rounded-full shadow-[0_0_20px_rgba(231,76,60,0.5)] flex items-center justify-center animate-pulse-emergency border-4 border-white/20 select-none touch-target"
        aria-label="Emergency button"
      >
        <Phone className="w-9 h-9 fill-white" />
      </button>

      <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider mt-3">
        Hold or Tap to Activate
      </span>

      {/* Countdown Modal */}
      <Modal isOpen={isOpen} onClose={handleCancel} showClose={false} title={null}>
        <div className="flex flex-col items-center text-center p-2">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600 animate-ping">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <h3 className="text-xl font-extrabold text-red-600 font-display">
            Emergency Triggered
          </h3>

          <div className="my-6">
            <span className="text-5xl font-extrabold text-red-600 font-display block mb-1">
              {countdown}
            </span>
            <p className="text-xs text-[var(--color-text-secondary)] font-semibold">
              Calling **{primaryContact?.name || 'Primary Contact'}** in {countdown} seconds...
            </p>
          </div>

          {/* Medical Info Summary Card */}
          <div className="w-full text-left bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-[var(--color-border)] text-xs mb-6 space-y-2.5">
            <div className="font-extrabold text-[var(--color-text)] uppercase tracking-wider text-[10px] border-b pb-1 mb-2 border-[var(--color-border)]">
              Digital Medical Passport
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-muted)] font-semibold">Patient Name:</span>
              <span className="font-bold text-[var(--color-text)]">{user?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-muted)] font-semibold">Blood Group:</span>
              <span className="font-bold text-red-600">{user?.bloodType || 'B+'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-muted)] font-semibold">Critical Allergies:</span>
              <span className="font-bold text-[var(--color-text)] truncate max-w-[150px]">
                {user?.allergies?.join(', ') || 'None'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-muted)] font-semibold">Hospital Reference:</span>
              <span className="font-bold text-[var(--color-text)] truncate max-w-[150px]">
                {user?.primaryHospital || 'Apollo Hospital'}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 w-full">
            <button
              onClick={handleCancel}
              className="flex-1 py-3 border border-[var(--color-border)] hover:bg-[var(--color-surface)] text-xs font-extrabold rounded-xl transition-colors font-display text-[var(--color-text-secondary)]"
            >
              Cancel Call
            </button>
            <button
              onClick={handleCallTrigger}
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold rounded-xl transition-colors font-display shadow-md flex items-center justify-center gap-1.5"
            >
              <Phone className="w-4 h-4 fill-white" /> Call Now
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
