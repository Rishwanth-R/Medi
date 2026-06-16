import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, MapPin, Award, Check, Calendar, Heart, Shield } from 'lucide-react';
import useAppointmentStore from '../store/appointmentStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';

export default function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { doctors, selectDoctor } = useAppointmentStore();

  const doctor = useMemo(() => {
    return doctors.find(d => d.id === id);
  }, [doctors, id]);

  if (!doctor) {
    return (
      <div className="text-center py-12 text-[var(--color-muted)]">
        Doctor profile not found.
      </div>
    );
  }

  const handleBookClick = () => {
    selectDoctor(doctor);
    navigate('/appointments');
  };

  return (
    <div className="space-y-6 pb-20 relative">
      {/* 1. Header Profile Box */}
      <Card className="p-6 border border-[var(--color-border)] relative overflow-hidden">
        {/* Background decorative blob */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary-light)]/5 rounded-full filter blur-xl pointer-events-none" />

        <div className="flex flex-col items-center text-center">
          <Avatar name={doctor.name} size="xl" isOnline={doctor.availableToday} />
          
          <h2 className="text-xl font-extrabold text-[var(--color-text)] font-display mt-3 flex items-center gap-1.5 justify-center">
            {doctor.name}
            {doctor.verified && <Shield className="w-5 h-5 text-blue-500 fill-blue-500/10" />}
          </h2>
          <p className="text-xs text-[var(--color-primary)] font-bold uppercase tracking-wider mt-0.5">{doctor.specialty}</p>
          <p className="text-xs text-[var(--color-text-secondary)] font-semibold flex items-center gap-1 mt-2 justify-center">
            <MapPin className="w-4 h-4 text-[var(--color-muted)]" />
            {doctor.hospital}
          </p>

          <div className="flex gap-4 justify-center mt-4 border-t border-[var(--color-border)] pt-4 w-full">
            <div className="text-center flex-1">
              <span className="text-[10px] text-[var(--color-muted)] font-bold uppercase tracking-wider block">Rating</span>
              <div className="flex items-center justify-center gap-1 mt-0.5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-sm font-extrabold text-[var(--color-text)]">{doctor.rating}</span>
              </div>
            </div>
            <div className="text-center flex-1 border-x border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-muted)] font-bold uppercase tracking-wider block">Experience</span>
              <span className="text-sm font-extrabold text-[var(--color-text)]">{doctor.experience} Years</span>
            </div>
            <div className="text-center flex-1">
              <span className="text-[10px] text-[var(--color-muted)] font-bold uppercase tracking-wider block">Fee</span>
              <span className="text-sm font-extrabold text-[var(--color-text)]">₹{doctor.fee}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. Biography */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">About Doctor</h3>
        <Card className="p-4 border border-[var(--color-border)]">
          <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed font-semibold">
            {doctor.bio}
          </p>
        </Card>
      </section>

      {/* 3. Qualifications */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Education & Degrees</h3>
        <Card className="p-4 border border-[var(--color-border)] space-y-2.5">
          {doctor.qualifications.map((qual, idx) => (
            <div key={idx} className="flex gap-2 items-start text-xs font-semibold text-[var(--color-text-secondary)]">
              <Award className="w-4 h-4 text-[var(--color-primary)] flex-shrink-0 mt-0.5" />
              <span>{qual}</span>
            </div>
          ))}
        </Card>
      </section>

      {/* 4. Patient Reviews */}
      {doctor.patientReviews && doctor.patientReviews.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Patient Feedback</h3>
          <div className="space-y-3">
            {doctor.patientReviews.map((review, idx) => (
              <Card key={idx} className="p-4 border border-[var(--color-border)] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-extrabold text-[var(--color-text)]">{review.name}</span>
                  <div className="flex items-center gap-1 font-bold text-amber-500">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed italic font-medium">
                  "{review.text}"
                </p>
                <span className="text-[9px] text-[var(--color-muted)] font-semibold block text-right">{review.date}</span>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Sticky Bottom Booking CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-[var(--color-card)] border-t border-[var(--color-border)] p-4 shadow-[var(--shadow-xl)] max-w-lg mx-auto pb-safe">
        <Button variant="primary" className="w-full py-4 text-sm" onClick={handleBookClick}>
          Schedule Consultation Slot
        </Button>
      </div>
    </div>
  );
}
