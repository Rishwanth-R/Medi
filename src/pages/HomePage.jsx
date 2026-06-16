import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Heart, Calendar, FileText, Bot, Settings, Activity } from 'lucide-react';
import useAuthStore from '../store/authStore';
import useMedicineStore from '../store/medicineStore';
import useAppointmentStore from '../store/appointmentStore';
import useHealthStore from '../store/healthStore';
import useHealthScore from '../hooks/useHealthScore';
import VitalsRing from '../components/charts/VitalsRing';
import MedCard from '../components/features/MedCard';
import EmergencyButton from '../components/features/EmergencyButton';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { generateHealthTip } from '../services/aiService';
import { toast } from 'react-hot-toast';

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getTodayReminders, markTaken, snooze, skip } = useMedicineStore();
  const { getUpcoming } = useAppointmentStore();
  const { vitals, addVitalReading, activityScore } = useHealthStore();
  const healthDetails = useHealthScore();

  const [todayReminders, setTodayReminders] = useState([]);
  const [upcomingApts, setUpcomingApts] = useState([]);
  const [healthTip, setHealthTip] = useState('');
  const [logModalOpen, setLogModalOpen] = useState(false);

  // Vitals Log form state
  const [bpSystolic, setBpSystolic] = useState('');
  const [bpDiastolic, setBpDiastolic] = useState('');
  const [sugarFasting, setSugarFasting] = useState('');

  useEffect(() => {
    setTodayReminders(getTodayReminders());
    setUpcomingApts(getUpcoming());
    setHealthTip(generateHealthTip());
  }, [getTodayReminders, getUpcoming]);

  const handleVitalSubmit = (e) => {
    e.preventDefault();
    if (bpSystolic && bpDiastolic) {
      addVitalReading('bloodPressure', {
        systolic: parseInt(bpSystolic),
        diastolic: parseInt(bpDiastolic),
        pulse: 72,
      });
      toast.success('Blood Pressure logged successfully!');
    }
    if (sugarFasting) {
      addVitalReading('bloodSugar', {
        fasting: parseInt(sugarFasting),
        postMeal: 140,
      });
      toast.success('Blood Sugar logged successfully!');
    }
    setLogModalOpen(false);
    setBpSystolic('');
    setBpDiastolic('');
    setSugarFasting('');
  };

  const activeReminders = todayReminders.filter(r => r.status === 'upcoming' || r.status === 'late');

  return (
    <div className="space-y-6">
      {/* 1. VitalsRing Signature Hero */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
          My Health Score
        </h3>
        <VitalsRing
          activityScore={activityScore}
          adherenceScore={healthDetails.breakdown.adherence}
          vitalsScore={healthDetails.breakdown.vitals}
          overallScore={healthDetails.score}
        />
        <p className="text-xs text-[var(--color-text-secondary)] text-center font-medium mt-1">
          {healthDetails.message}
        </p>
      </section>

      {/* 2. Today's Medicines Scroll */}
      <section className="space-y-2">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
            Doses Today ({activeReminders.length})
          </h3>
          <button
            onClick={() => navigate('/medicine')}
            className="text-xs text-[var(--color-primary)] font-bold hover:underline"
          >
            View Schedule
          </button>
        </div>

        {activeReminders.length > 0 ? (
          <div className="flex gap-4 overflow-x-auto pb-3 -mx-4 px-4 scroll-smooth hide-scrollbar snap-x snap-mandatory">
            {activeReminders.map((reminder) => (
              <div key={`${reminder.medicineId}-${reminder.time}`} className="w-72 flex-shrink-0 snap-start">
                <MedCard
                  reminder={reminder}
                  onTake={(id, t) => {
                    markTaken(id, t);
                    setTodayReminders(getTodayReminders());
                  }}
                  onSnooze={snooze}
                  onSkip={(id, t) => {
                    skip(id, t);
                    setTodayReminders(getTodayReminders());
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center justify-center p-6 text-center text-[var(--color-muted)] font-semibold border border-dashed border-[var(--color-border)]">
            <span className="text-2xl mb-1">🎉</span>
            <p className="text-xs text-[var(--color-text-secondary)]">All doses taken! Excellent commitment.</p>
          </Card>
        )}
      </section>

      {/* 3. Upcoming Appointments */}
      {upcomingApts.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
            Upcoming Appointment
          </h3>
          {upcomingApts.slice(0, 1).map((apt) => (
            <Card key={apt.id} className="border border-[var(--color-border)] p-4 flex justify-between items-center">
              <div>
                <h4 className="text-sm font-extrabold text-[var(--color-text)] font-display">
                  {apt.doctorName}
                </h4>
                <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                  {apt.specialty} • {apt.clinic}
                </p>
                <div className="flex items-center gap-1.5 mt-2">
                  <Badge variant="info" size="sm">
                    {apt.date} at {apt.time}
                  </Badge>
                  <span className="text-[10px] uppercase font-bold text-[var(--color-primary)]">
                    {apt.type}
                  </span>
                </div>
              </div>
              <Button size="sm" variant="ghost" onClick={() => navigate('/appointments')}>
                View
              </Button>
            </Card>
          ))}
        </section>
      )}

      {/* 4. AI Health Tip Card */}
      <Card className="bg-gradient-to-br from-[var(--color-secondary-light)]/10 to-[var(--color-primary-light)]/5 border border-[var(--color-secondary)]/10 p-5 flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-[var(--color-secondary)]/10 text-[var(--color-secondary)] flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-extrabold text-[var(--color-text)] font-display">
            MediCare Health Assistant
          </h4>
          <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed mt-1 font-medium italic">
            "{healthTip}"
          </p>
        </div>
      </Card>

      {/* 5. Quick Actions 2x3 Grid */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
          Quick Actions
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => navigate('/medicine')}
            className="flex flex-col items-center justify-center p-4 bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-surface)] hover:scale-102 active:scale-98 transition-all touch-target text-center"
          >
            <Plus className="w-5.5 h-5.5 text-[var(--color-primary)] mb-1.5" />
            <span className="text-[10px] font-bold text-[var(--color-text)] leading-tight font-display">Add Med</span>
          </button>

          <button
            onClick={() => setLogModalOpen(true)}
            className="flex flex-col items-center justify-center p-4 bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-surface)] hover:scale-102 active:scale-98 transition-all touch-target text-center"
          >
            <Activity className="w-5.5 h-5.5 text-[var(--color-accent)] mb-1.5" />
            <span className="text-[10px] font-bold text-[var(--color-text)] leading-tight font-display">Log Vitals</span>
          </button>

          <button
            onClick={() => navigate('/appointments')}
            className="flex flex-col items-center justify-center p-4 bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-surface)] hover:scale-102 active:scale-98 transition-all touch-target text-center"
          >
            <Calendar className="w-5.5 h-5.5 text-[var(--color-secondary)] mb-1.5" />
            <span className="text-[10px] font-bold text-[var(--color-text)] leading-tight font-display">Book Doctor</span>
          </button>

          <button
            onClick={() => navigate('/reports')}
            className="flex flex-col items-center justify-center p-4 bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-surface)] hover:scale-102 active:scale-98 transition-all touch-target text-center"
          >
            <FileText className="w-5.5 h-5.5 text-indigo-500 mb-1.5" />
            <span className="text-[10px] font-bold text-[var(--color-text)] leading-tight font-display">Reports</span>
          </button>

          <button
            onClick={() => {
              // Trigger floating AI bubble to expand
              const fab = document.querySelector('[aria-label="Open AI Assistant"]');
              if (fab) fab.click();
            }}
            className="flex flex-col items-center justify-center p-4 bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-surface)] hover:scale-102 active:scale-98 transition-all touch-target text-center"
          >
            <Bot className="w-5.5 h-5.5 text-amber-500 mb-1.5" />
            <span className="text-[10px] font-bold text-[var(--color-text)] leading-tight font-display">Health AI</span>
          </button>

          <button
            onClick={() => navigate('/settings')}
            className="flex flex-col items-center justify-center p-4 bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-surface)] hover:scale-102 active:scale-98 transition-all touch-target text-center"
          >
            <Settings className="w-5.5 h-5.5 text-slate-500 mb-1.5" />
            <span className="text-[10px] font-bold text-[var(--color-text)] leading-tight font-display">Settings</span>
          </button>
        </div>
      </section>

      {/* 6. Emergency Button Area */}
      <EmergencyButton />

      {/* Log Vitals Modal */}
      <Modal
        isOpen={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        title="Record Daily Vitals"
      >
        <form onSubmit={handleVitalSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="BP Systolic (mmHg)"
              type="number"
              placeholder="e.g. 120"
              value={bpSystolic}
              onChange={(e) => setBpSystolic(e.target.value)}
            />
            <Input
              label="BP Diastolic (mmHg)"
              type="number"
              placeholder="e.g. 80"
              value={bpDiastolic}
              onChange={(e) => setBpDiastolic(e.target.value)}
            />
          </div>
          <Input
            label="Fasting Blood Sugar (mg/dL)"
            type="number"
            placeholder="e.g. 100"
            value={sugarFasting}
            onChange={(e) => setSugarFasting(e.target.value)}
          />

          <div className="flex gap-3 justify-end pt-3 border-t border-[var(--color-border)]">
            <Button variant="ghost" type="button" onClick={() => setLogModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" type="submit">
              Save Readings
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
