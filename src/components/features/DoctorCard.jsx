import React from 'react';
import { Star, MapPin, Calendar, Award, DollarSign } from 'lucide-react';
import Card from '../ui/Card';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';

export default function DoctorCard({
  doctor,
  onClick,
  isSelected = false,
  className = '',
}) {
  const {
    name,
    specialty,
    hospital,
    rating,
    reviews,
    experience,
    fee,
    verified,
    availableToday,
  } = doctor;

  return (
    <Card
      onClick={onClick}
      hoverable
      className={`cursor-pointer transition-all relative ${
        isSelected
          ? 'border-2 border-[var(--color-primary)] bg-[var(--color-primary-light)]/5 ring-1 ring-[var(--color-primary)]'
          : 'border border-[var(--color-border)]'
      } ${className}`}
    >
      <div className="flex gap-4 items-start">
        {/* Doctor Avatar */}
        <Avatar name={name} size="lg" isOnline={availableToday} />

        {/* Doctor Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 justify-between flex-wrap">
            <h4 className="text-base font-extrabold text-[var(--color-text)] font-display truncate">
              {name}
            </h4>
            {verified && (
              <span className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-600 font-bold rounded-md uppercase tracking-wider">
                Verified
              </span>
            )}
          </div>

          <p className="text-xs text-[var(--color-primary)] font-bold uppercase tracking-wider mt-0.5">
            {specialty}
          </p>

          <p className="text-xs text-[var(--color-text-secondary)] font-medium flex items-center gap-1 mt-1.5">
            <MapPin className="w-3.5 h-3.5 text-[var(--color-muted)] flex-shrink-0" />
            <span className="truncate">{hospital}</span>
          </p>

          <div className="flex items-center gap-4 mt-3 flex-wrap">
            {/* Rating */}
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-xs font-bold text-[var(--color-text)]">{rating}</span>
              <span className="text-[10px] text-[var(--color-muted)] font-semibold">({reviews})</span>
            </div>

            {/* Experience */}
            <div className="flex items-center gap-1 text-[var(--color-text-secondary)]">
              <Award className="w-3.5 h-3.5 text-[var(--color-muted)]" />
              <span className="text-xs font-bold">{experience} Yrs Exp</span>
            </div>

            {/* Fee */}
            <div className="flex items-center gap-0.5 text-[var(--color-text)]">
              <span className="text-xs font-bold">₹{fee}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Available Indicator */}
      {availableToday && (
        <div className="absolute top-4 right-4">
          <Badge variant="success" size="sm">Available Today</Badge>
        </div>
      )}
    </Card>
  );
}
