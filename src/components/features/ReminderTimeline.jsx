import React from 'react';
import { Clock } from 'lucide-react';
import MedCard from './MedCard';
import useMedicineStore from '../../store/medicineStore';

export default function ReminderTimeline({ reminders }) {
  const { markTaken, skip, snooze } = useMedicineStore();

  if (reminders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-[var(--color-card)] rounded-[var(--radius-card)] border border-[var(--color-border)] text-center text-[var(--color-muted)] font-medium">
        <Clock className="w-10 h-10 mb-2.5 opacity-40 text-[var(--color-primary)]" />
        <p className="text-sm">No medication reminders set for today.</p>
      </div>
    );
  }

  const getDotColor = (status) => {
    switch (status) {
      case 'taken':
        return 'bg-[var(--color-success)] ring-4 ring-[var(--color-success-light)]/30';
      case 'skipped':
        return 'bg-slate-400 ring-4 ring-slate-200';
      case 'missed':
        return 'bg-[var(--color-danger)] ring-4 ring-[var(--color-danger-light)]/30';
      case 'late':
        return 'bg-[var(--color-warning)] ring-4 ring-[var(--color-warning-light)]/30';
      case 'upcoming':
      default:
        return 'bg-[var(--color-primary)] ring-4 ring-[var(--color-primary-light)]/20';
    }
  };

  return (
    <div className="relative pl-6 border-l-2 border-[var(--color-border)] ml-3 space-y-6 py-2">
      {reminders.map((reminder, idx) => {
        const isLast = idx === reminders.length - 1;

        return (
          <div key={`${reminder.medicineId}-${reminder.time}`} className="relative">
            {/* Timeline Dot */}
            <span
              className={`absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full z-10 transition-all ${getDotColor(
                reminder.status
              )}`}
            />

            {/* MedCard Content */}
            <MedCard
              reminder={reminder}
              onTake={markTaken}
              onSnooze={snooze}
              onSkip={skip}
            />
          </div>
        );
      })}
    </div>
  );
}
