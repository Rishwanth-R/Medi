import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Search, Calendar, ChevronRight, Stethoscope, Star, Check, Sparkles, Video, User } from 'lucide-react';
import useAppointmentStore from '../store/appointmentStore';
import DoctorCard from '../components/features/DoctorCard';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { appointmentSchema } from '../utils/validators';
import { toast } from 'react-hot-toast';

export default function AppointmentPage() {
  const {
    bookingStep,
    selectedDoctor,
    selectedSlot,
    searchFilters,
    setBookingStep,
    selectDoctor,
    selectSlot,
    setSearchFilters,
    searchDoctors,
    bookAppointment,
    resetBooking,
  } = useAppointmentStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeSpecialty, setActiveSpecialty] = useState('');
  const [successApt, setSuccessApt] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form for confirming booking
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      symptoms: '',
      notes: '',
      type: 'in-person',
      duration: 30,
      paymentMethod: 'upi',
    },
  });

  const watchConsultationType = watch('type', 'in-person');
  const watchSymptoms = watch('symptoms', '');

  // Fetch doctors list based on query and filter chips
  const filteredDoctors = useMemo(() => {
    return searchDoctors(searchQuery);
  }, [searchQuery, searchFilters]);

  // Set specialty search filter when chips clicked
  const handleSpecialtyClick = (specialty) => {
    const nextSpecialty = activeSpecialty === specialty ? '' : specialty;
    setActiveSpecialty(nextSpecialty);
    setSearchFilters({ specialty: nextSpecialty });
  };

  const specialties = [
    'General Physician', 'Cardiologist', 'Dermatologist', 'Orthopedic',
    'Neurologist', 'Pediatrician', 'Psychiatrist', 'Gynecologist'
  ];

  // Calendar dates strip generator (7 days starting today)
  const calendarDates = useMemo(() => {
    const dates = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      dates.push({
        dateStr: d.toISOString().split('T')[0],
        dayName: d.toLocaleDateString('en', { weekday: 'short' }),
        dayNum: d.getDate(),
      });
    }
    return dates;
  }, []);

  const [selectedDate, setSelectedDate] = useState(calendarDates[0].dateStr);

  const availableSlots = useMemo(() => {
    if (!selectedDoctor) return [];
    // Map dateStr day to doctor availability keys (mon, tue...)
    const dateObj = new Date(selectedDate);
    const dayKey = dateObj.toLocaleDateString('en', { weekday: 'short' }).toLowerCase();
    return selectedDoctor.availability[dayKey] || [];
  }, [selectedDoctor, selectedDate]);

  const handleConfirmSubmit = async (data) => {
    if (!selectedDoctor || !selectedSlot) {
      toast.error('Booking state is incomplete.');
      return;
    }
    setIsSubmitting(true);
    try {
      const aptDetails = {
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        specialty: selectedDoctor.specialty,
        clinic: selectedDoctor.hospital,
        date: selectedSlot.date,
        time: selectedSlot.time,
        fee: selectedDoctor.fee,
        ...data,
      };
      const newApt = await bookAppointment(aptDetails);
      setSuccessApt(newApt);
      setBookingStep(4); // Advance to Success Screen
      toast.success('Appointment booked successfully!');
    } catch (e) {
      toast.error('Failed to book appointment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSymptomChip = (symptom) => {
    const current = watchSymptoms;
    if (current.includes(symptom)) {
      setValue('symptoms', current.split(', ').filter(s => s !== symptom).join(', '));
    } else {
      setValue('symptoms', current ? `${current}, ${symptom}` : symptom);
    }
  };

  const symptomChipsList = [
    'Fever', 'Cough', 'Chest discomfort', 'Joint stiffness',
    'Skin rash', 'Migraine / Headache', 'Insomnia', 'Fatigue'
  ];

  return (
    <div className="space-y-6">
      {/* Wizard Header Progress Bar */}
      {bookingStep <= 3 && (
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4 mb-4">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center gap-2">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-display transition-colors ${
                  bookingStep >= step
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-surface)] text-[var(--color-muted)] border border-[var(--color-border)]'
                }`}
              >
                {step}
              </span>
              <span
                className={`text-xs font-bold transition-colors ${
                  bookingStep >= step ? 'text-[var(--color-text)]' : 'text-[var(--color-muted)]'
                }`}
              >
                {step === 1 ? 'Doctor' : step === 2 ? 'Schedule' : 'Confirm'}
              </span>
              {step < 3 && <ChevronRight className="w-3.5 h-3.5 text-[var(--color-muted)]" />}
            </div>
          ))}
        </div>
      )}

      {/* STEP 1: Find Doctor */}
      {bookingStep === 1 && (
        <div className="space-y-4">
          <Input
            placeholder="Search specialties, doctors, hospitals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-[var(--color-muted)]" />}
          />

          {/* Specialty filter chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scroll-smooth hide-scrollbar">
            {specialties.map((spec) => (
              <button
                key={spec}
                onClick={() => handleSpecialtyClick(spec)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all flex-shrink-0 ${
                  activeSpecialty === spec
                    ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-sm'
                    : 'bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>

          {/* Doctors listing */}
          <div className="space-y-4">
            {filteredDoctors.map((doc) => (
              <DoctorCard
                key={doc.id}
                doctor={doc}
                onClick={() => selectDoctor(doc)}
              />
            ))}
            {filteredDoctors.length === 0 && (
              <div className="text-center py-10 text-[var(--color-muted)] font-medium">
                No doctors matching that filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: Select Date & Time Slot */}
      {bookingStep === 2 && selectedDoctor && (
        <div className="space-y-6">
          {/* Back button */}
          <button
            onClick={() => setBookingStep(1)}
            className="text-xs text-[var(--color-primary)] font-bold hover:underline"
          >
            ← Back to Doctors List
          </button>

          {/* Selected Doctor Summary Card */}
          <Card className="p-4 border border-[var(--color-border)] flex gap-4">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center font-bold text-lg text-[var(--color-primary)]">
              {selectedDoctor.name.split(' ').slice(-1)[0][0]}
            </div>
            <div>
              <h4 className="text-base font-extrabold text-[var(--color-text)] font-display">{selectedDoctor.name}</h4>
              <p className="text-xs text-[var(--color-primary)] font-bold uppercase tracking-wider">{selectedDoctor.specialty}</p>
              <p className="text-[10px] text-[var(--color-muted)] font-semibold mt-0.5">{selectedDoctor.hospital}</p>
            </div>
          </Card>

          {/* Calendar Day strip */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Select Date</span>
            <div className="flex gap-2.5 overflow-x-auto pb-2 -mx-4 px-4 hide-scrollbar">
              {calendarDates.map((day) => {
                const isDaySelected = selectedDate === day.dateStr;
                return (
                  <button
                    key={day.dateStr}
                    onClick={() => setSelectedDate(day.dateStr)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl min-w-[56px] min-h-[64px] border transition-all ${
                      isDaySelected
                        ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-sm'
                        : 'bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wide opacity-80">{day.dayName}</span>
                    <span className="text-base font-extrabold mt-1 font-display">{day.dayNum}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slot Grid */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Select Slot</span>
            {availableSlots.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {availableSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => selectSlot(selectedDate, time)}
                    className="py-2.5 bg-[var(--color-card)] border border-[var(--color-border)] hover:border-[var(--color-primary)] rounded-xl font-bold text-xs text-[var(--color-text)] transition-colors text-center"
                  >
                    {time}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-[var(--color-surface)] rounded-xl border border-dashed text-xs text-[var(--color-muted)] font-medium">
                No slots available on this day. Please select another date.
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Confirm Booking Form */}
      {bookingStep === 3 && selectedDoctor && selectedSlot && (
        <form onSubmit={handleSubmit(handleConfirmSubmit)} className="space-y-6">
          {/* Back button */}
          <button
            type="button"
            onClick={() => setBookingStep(2)}
            className="text-xs text-[var(--color-primary)] font-bold hover:underline"
          >
            ← Back to Slot Selection
          </button>

          {/* Booking Summary Box */}
          <Card className="bg-[var(--color-surface)] p-4 border border-[var(--color-border)] space-y-3 text-xs font-semibold text-[var(--color-text-secondary)]">
            <h4 className="text-sm font-extrabold text-[var(--color-text)] font-display border-b pb-2">Booking Summary</h4>
            <div className="flex justify-between">
              <span>Doctor:</span>
              <span className="font-bold text-[var(--color-text)]">{selectedDoctor.name} ({selectedDoctor.specialty})</span>
            </div>
            <div className="flex justify-between">
              <span>Hospital:</span>
              <span className="font-bold text-[var(--color-text)]">{selectedDoctor.hospital}</span>
            </div>
            <div className="flex justify-between">
              <span>Consultation Slot:</span>
              <span className="font-bold text-[var(--color-primary)]">{selectedSlot.date} at {selectedSlot.time}</span>
            </div>
            <div className="flex justify-between border-t pt-2 mt-1">
              <span>Consultation Fee:</span>
              <span className="font-extrabold text-base text-[var(--color-text)]">₹{selectedDoctor.fee}</span>
            </div>
          </Card>

          {/* Consultation Type Selector */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Consultation Type</span>
            <div className="grid grid-cols-2 gap-3">
              <label className="cursor-pointer">
                <input
                  type="radio"
                  value="in-person"
                  className="peer sr-only"
                  {...register('type')}
                />
                <div className="p-3.5 border border-[var(--color-border)] rounded-xl text-center peer-checked:border-[var(--color-primary)] peer-checked:bg-[var(--color-primary-light)]/5 peer-checked:text-[var(--color-primary)] font-bold text-xs hover:bg-[var(--color-surface)] transition-all flex items-center justify-center gap-1.5">
                  <User className="w-4.5 h-4.5" /> In-Person Visit
                </div>
              </label>
              <label className="cursor-pointer">
                <input
                  type="radio"
                  value="video"
                  className="peer sr-only"
                  {...register('type')}
                />
                <div className="p-3.5 border border-[var(--color-border)] rounded-xl text-center peer-checked:border-[var(--color-primary)] peer-checked:bg-[var(--color-primary-light)]/5 peer-checked:text-[var(--color-primary)] font-bold text-xs hover:bg-[var(--color-surface)] transition-all flex items-center justify-center gap-1.5">
                  <Video className="w-4.5 h-4.5" /> Video Consult
                </div>
              </label>
            </div>
          </div>

          {/* Symptoms chips selections */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Select Symptoms (Optional)</span>
            <div className="flex flex-wrap gap-2">
              {symptomChipsList.map((symp) => {
                const active = watchSymptoms.includes(symp);
                return (
                  <button
                    key={symp}
                    type="button"
                    onClick={() => toggleSymptomChip(symp)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                      active
                        ? 'bg-[var(--color-accent)]/10 border-[var(--color-accent)] text-[var(--color-accent)] font-bold'
                        : 'bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
                    }`}
                  >
                    {symp}
                  </button>
                );
              })}
            </div>
            <Input
              placeholder="Or describe other symptoms..."
              {...register('symptoms')}
            />
          </div>

          <Input
            label="Additional Notes / Patient Remarks"
            placeholder="e.g. Follow-up consultation for sugar checks..."
            {...register('notes')}
          />

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Payment Mode</span>
            <select
              className="w-full bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl px-3 py-3 text-xs font-semibold text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)]"
              {...register('paymentMethod')}
            >
              <option value="upi">UPI App (GPAY / PhonePe)</option>
              <option value="card">Credit / Debit Card</option>
              <option value="cash">Pay at Clinic Counter</option>
            </select>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full py-4 text-sm"
            isLoading={isSubmitting}
          >
            Confirm & Pay ₹{selectedDoctor.fee}
          </Button>
        </form>
      )}

      {/* STEP 4: Success Screen (Confetti + checkmark animation) */}
      {bookingStep === 4 && successApt && (
        <div className="flex flex-col items-center justify-center text-center p-8 bg-[var(--color-card)] rounded-[var(--radius-card)] border border-[var(--color-border)] shadow-[var(--shadow-md)] my-6">
          {/* Confetti drop effect overlay */}
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-[var(--color-success)] mb-6 animate-pulse-glow">
            <Check className="w-9 h-9" />
          </div>

          <h3 className="text-2xl font-extrabold text-[var(--color-text)] font-display">
            Booking Confirmed!
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)] font-medium mt-1 max-w-sm">
            Your appointment has been successfully booked. An SMS check-in details card is sent to your phone.
          </p>

          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-4 rounded-2xl w-full my-6 text-xs font-semibold text-[var(--color-text-secondary)] text-left space-y-2.5">
            <div className="flex justify-between">
              <span>Appointment ID:</span>
              <span className="font-extrabold text-[var(--color-text)]">{successApt.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Doctor:</span>
              <span className="font-bold text-[var(--color-text)]">{successApt.doctorName}</span>
            </div>
            <div className="flex justify-between">
              <span>Consultation Type:</span>
              <span className="font-bold uppercase text-[var(--color-primary)]">{successApt.type}</span>
            </div>
            <div className="flex justify-between">
              <span>Date & Time:</span>
              <span className="font-bold text-[var(--color-text)]">{successApt.date} at {successApt.time}</span>
            </div>
            <div className="flex justify-between">
              <span>Hospital:</span>
              <span className="font-bold text-[var(--color-text)]">{successApt.clinic}</span>
            </div>
          </div>

          <Button
            variant="primary"
            className="w-full"
            onClick={() => {
              resetBooking();
              navigate('/home');
            }}
          >
            Go to Dashboard
          </Button>
        </div>
      )}
    </div>
  );
}
