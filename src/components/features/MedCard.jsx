import React from 'react';
import { Check, AlertCircle, Clock, FastForward, HelpCircle } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

export default function MedCard({
  reminder,
  onTake,
  onSnooze,
  onSkip,
  className = '',
}) {
  const {
    medicineId,
    medicineName,
    dosage,
    time,
    foodInstruction,
    category,
    color,
    status,
  } = reminder;

  const getStatusConfig = () => {
    switch (status) {
      case 'taken':
        return {
          bg: 'bg-[var(--color-success-light)] text-[var(--color-success)]',
          label: 'Taken',
          icon: Check,
        };
      case 'skipped':
        return {
          bg: 'bg-slate-100 text-slate-500 border border-slate-200',
          label: 'Skipped',
          icon: HelpCircle,
        };
      case 'missed':
        return {
          bg: 'bg-[var(--color-danger-light)] text-[var(--color-danger)]',
          label: 'Missed',
          icon: AlertCircle,
        };
      case 'late':
        return {
          bg: 'bg-[var(--color-warning-light)] text-[var(--color-warning)]',
          label: 'Late',
          icon: Clock,
        };
      case 'upcoming':
      default:
        return {
          bg: 'bg-[var(--color-primary-light)]/10 text-[var(--color-primary)]',
          label: 'Upcoming',
          icon: Clock,
        };
    }
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

  const foodInstructions = {
    before: 'Before meal',
    after: 'After meal',
    with: 'With meal',
  };

  return (
    <Card className={`overflow-hidden relative flex flex-col justify-between ${className}`} hoverable>
      {/* Category Strip */}
      <div
        className="absolute top-0 left-0 bottom-0 w-1.5"
        style={{ backgroundColor: color || 'var(--color-primary)' }}
      />

      <div className="pl-4">
        {/* Header (Time + Status) */}
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-extrabold text-[var(--color-text)] font-display flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[var(--color-muted)]" />
            {time}
          </span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 ${statusConfig.bg}`}>
            <StatusIcon className="w-3 h-3" />
            {statusConfig.label}
          </span>
        </div>

        {/* Info */}
        <div className="mb-4">
          <h4 className="text-base font-extrabold text-[var(--color-text)] font-display leading-tight">
            {medicineName}
          </h4>
          <p className="text-xs text-[var(--color-text-secondary)] font-medium mt-1">
            {dosage} • {foodInstructions[foodInstruction] || foodInstruction}
          </p>
        </div>

        {/* Actions (Only if not taken or skipped) */}
        {status !== 'taken' && status !== 'skipped' && (
          <div className="flex gap-2 mt-auto pt-2 border-t border-[var(--color-border)]">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              leftIcon={<Check className="w-3.5 h-3.5" />}
              onClick={() => onTake(medicineId, time)}
            >
              Take
            </Button>
            {onSnooze && (
              <Button
                variant="ghost"
                size="sm"
                className="px-2"
                aria-label="Snooze reminder"
                onClick={() => onSnooze(medicineId, 15)}
              >
                <Clock className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 text-[var(--color-muted)]"
              leftIcon={<FastForward className="w-3.5 h-3.5" />}
              onClick={() => onSkip(medicineId, time)}
            >
              Skip
            </Button>
          </div>
        )}

        {/* Already logged message */}
        {(status === 'taken' || status === 'skipped') && (
          <div className="text-[10px] text-[var(--color-muted)] font-semibold mt-2 text-right">
            Logged
          </div>
        )}
      </div>
    </Card>
  );
}
