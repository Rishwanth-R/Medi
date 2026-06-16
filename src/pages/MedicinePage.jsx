import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Search, Calendar, Plus, Trash2, Check, AlertCircle, Clock, Info, ShieldAlert } from 'lucide-react';
import useMedicineStore from '../store/medicineStore';
import ReminderTimeline from '../components/features/ReminderTimeline';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import BottomSheet from '../components/ui/BottomSheet';
import { mockMedicinesDatabase } from '../data/mockMedicines';
import { addMedicineSchema } from '../utils/validators';
import Fuse from 'fuse.js';
import { toast } from 'react-hot-toast';

export default function MedicinePage() {
  const [activeTab, setActiveTab] = useState('today'); // today, schedule, history, search
  const {
    medicines,
    getTodayReminders,
    addMedicine,
    deleteMedicine,
    getAdherenceScore,
    getWeeklyAdherence,
    getMonthlyHeatmap,
  } = useMedicineStore();

  const [todayReminders, setTodayReminders] = useState([]);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [addStep, setAddStep] = useState(1); // 1: Info, 2: Dosage, 3: Timing

  // Search tab state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  // Heatmap state
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [selectedDayDetail, setSelectedDayDetail] = useState(null);

  // Fuse search configuration
  const fuse = useMemo(() => {
    return new Fuse(mockMedicinesDatabase, {
      keys: ['name', 'genericName', 'brandNames'],
      threshold: 0.3,
    });
  }, []);

  // Update lists
  useEffect(() => {
    setTodayReminders(getTodayReminders());
  }, [medicines, getTodayReminders]);

  // Handle fuzzy search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults(mockMedicinesDatabase);
    } else {
      const results = fuse.search(searchQuery).map(r => r.item);
      setSearchResults(results);
    }
  }, [searchQuery, fuse]);

  // React Hook Form for Add Medicine
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addMedicineSchema),
    defaultValues: {
      name: '',
      genericName: '',
      dosage: 0,
      unit: 'mg',
      frequency: 'once',
      times: ['09:00'],
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      foodInstruction: 'after',
      category: 'tablet',
      color: '#1B6CA8',
      notes: '',
    },
  });

  const watchName = watch('name', '');
  const watchCategory = watch('category', 'tablet');
  const watchFrequency = watch('frequency', 'once');
  const watchTimes = watch('times', ['09:00']);

  // Auto-fill form values from search results selection
  const handleSelectMockMed = (med) => {
    setValue('name', med.name);
    setValue('genericName', med.genericName || '');
    setValue('category', med.category || 'tablet');
    setValue('unit', med.defaultUnit || 'mg');
    setValue('dosage', med.defaultDosage || 1);
    toast.success(`Pre-filled ${med.name} details!`);
    setActiveTab('schedule');
    setAddSheetOpen(true);
    setAddStep(1);
  };

  // Adjust frequency times inputs
  useEffect(() => {
    if (watchFrequency === 'once') {
      setValue('times', ['09:00']);
    } else if (watchFrequency === 'twice') {
      setValue('times', ['08:00', '20:00']);
    } else if (watchFrequency === 'thrice') {
      setValue('times', ['08:00', '14:00', '20:00']);
    }
  }, [watchFrequency, setValue]);

  const onAddMedSubmit = (data) => {
    addMedicine(data);
    toast.success(`${data.name} added to schedule!`);
    setAddSheetOpen(false);
    reset();
    setAddStep(1);
  };

  const handleNextStep = () => {
    if (addStep === 1 && !watchName) {
      toast.error('Medicine name is required');
      return;
    }
    if (addStep === 2) {
      // Validate dosage
      const dosageVal = watch('dosage');
      if (!dosageVal || parseFloat(dosageVal) <= 0) {
        toast.error('Please enter a valid dosage');
        return;
      }
    }
    setAddStep(s => s + 1);
  };

  const handleDeleteMed = (id, name) => {
    if (window.confirm(`Are you sure you want to remove ${name}?`)) {
      deleteMedicine(id);
      toast.success(`${name} removed.`);
    }
  };

  // Heatmap generation
  const heatmapData = useMemo(() => {
    return getMonthlyHeatmap(currentYear, currentMonth);
  }, [currentYear, currentMonth, medicines, getMonthlyHeatmap]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  return (
    <div className="space-y-6">
      {/* 4 Tabs switcher */}
      <div className="flex bg-[var(--color-surface)] border border-[var(--color-border)] p-1.5 rounded-2xl">
        {['today', 'schedule', 'history', 'search'].map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl capitalize transition-colors ${
              activeTab === t
                ? 'bg-[var(--color-card)] text-[var(--color-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* 1. Today Tab */}
      {activeTab === 'today' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-[var(--color-text)] font-display uppercase tracking-wider">
              Today's Meds
            </h3>
            <span className="text-xs text-[var(--color-muted)] font-bold">
              {todayReminders.filter(r => r.status === 'taken').length}/{todayReminders.length} Taken
            </span>
          </div>
          <ReminderTimeline reminders={todayReminders} />
        </div>
      )}

      {/* 2. Schedule Tab */}
      {activeTab === 'schedule' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-[var(--color-text)] font-display uppercase tracking-wider">
              Medications List
            </h3>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setAddSheetOpen(true);
                setAddStep(1);
              }}
            >
              Add Med
            </Button>
          </div>

          <div className="space-y-3">
            {medicines.map((med) => (
              <Card key={med.id} className="relative overflow-hidden p-4 border border-[var(--color-border)]">
                <div
                  className="absolute top-0 bottom-0 left-0 w-1.5"
                  style={{ backgroundColor: med.color || 'var(--color-primary)' }}
                />
                <div className="pl-3 flex justify-between items-start">
                  <div>
                    <h4 className="text-base font-extrabold text-[var(--color-text)] font-display flex items-center gap-2">
                      {med.name}
                      <span className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[var(--color-text-secondary)] font-bold rounded-full uppercase tracking-wider">
                        {med.category}
                      </span>
                    </h4>
                    <p className="text-xs text-[var(--color-muted)] font-semibold mt-0.5 italic">
                      {med.genericName || 'No generic name listed'}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)] font-bold mt-2">
                      Dosage: {med.dosage}{med.unit} • {med.frequency} daily ({med.times.join(', ')})
                    </p>
                    <p className="text-[10px] text-[var(--color-muted)] font-semibold mt-1">
                      Start: {med.startDate} {med.notes ? `• ${med.notes}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteMed(med.id, med.name)}
                    className="text-[var(--color-muted)] hover:text-[var(--color-danger)] p-1 rounded-full transition-colors"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4 border border-[var(--color-border)] text-center">
              <span className="text-[10px] font-bold text-[var(--color-muted)] uppercase tracking-wider">7-Day Adherence</span>
              <div className="text-2xl font-extrabold text-[var(--color-success)] font-display mt-1">
                {getAdherenceScore(7)}%
              </div>
            </Card>
            <Card className="p-4 border border-[var(--color-border)] text-center">
              <span className="text-[10px] font-bold text-[var(--color-muted)] uppercase tracking-wider">Overall Status</span>
              <div className="text-2xl font-extrabold text-[var(--color-primary)] font-display mt-1">
                {getAdherenceScore(7) > 80 ? 'Optimal' : 'Needs Work'}
              </div>
            </Card>
          </div>

          {/* Calendar Heatmap Container */}
          <Card className="p-4 border border-[var(--color-border)]">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xs font-bold text-[var(--color-text)] font-display uppercase tracking-wider">
                {monthNames[currentMonth]} {currentYear}
              </h4>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (currentMonth === 0) {
                      setCurrentMonth(11);
                      setCurrentYear(y => y - 1);
                    } else {
                      setCurrentMonth(m => m - 1);
                    }
                  }}
                  className="px-2 py-1 bg-[var(--color-surface)] border border-[var(--color-border)] text-xs font-bold rounded-lg"
                >
                  Prev
                </button>
                <button
                  onClick={() => {
                    if (currentMonth === 11) {
                      setCurrentMonth(0);
                      setCurrentYear(y => y + 1);
                    } else {
                      setCurrentMonth(m => m + 1);
                    }
                  }}
                  className="px-2 py-1 bg-[var(--color-surface)] border border-[var(--color-border)] text-xs font-bold rounded-lg"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Days grid headers */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] uppercase text-[var(--color-muted)] tracking-wider mb-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i}>{d}</div>
              ))}
            </div>

            {/* Calendar grid cells */}
            <div className="grid grid-cols-7 gap-1.5">
              {/* Empty placeholder cells for offset */}
              {Array.from({ length: firstDayIndex }).map((_, idx) => (
                <div key={`empty-${idx}`} />
              ))}

              {heatmapData.map((day) => {
                let cellColor = 'bg-slate-100 dark:bg-slate-800 text-[var(--color-text-secondary)]';
                if (day.status === 'taken') cellColor = 'bg-[var(--color-success)] text-white';
                else if (day.status === 'missed') cellColor = 'bg-[var(--color-danger)] text-white';
                else if (day.status === 'late') cellColor = 'bg-[var(--color-warning)] text-white';
                else if (day.status === 'partial') cellColor = 'bg-[var(--color-primary-light)] text-white';

                return (
                  <button
                    key={day.date}
                    onClick={() => setSelectedDayDetail(day)}
                    className={`h-8 w-full rounded-md font-bold text-xs flex items-center justify-center transition-all hover:scale-105 ${cellColor}`}
                  >
                    {day.day}
                  </button>
                );
              })}
            </div>

            {/* Heatmap Legend */}
            <div className="flex justify-center gap-3 mt-4 pt-3 border-t border-[var(--color-border)] text-[9px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[var(--color-success)] inline-block" /> Taken</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[var(--color-warning)] inline-block" /> Late</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[var(--color-danger)] inline-block" /> Missed</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-slate-200 inline-block" /> None</span>
            </div>
          </Card>

          {/* Selected Day Details Bottom Sheet popup */}
          {selectedDayDetail && (
            <Card className="p-4 border border-[var(--color-border)]">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-sm font-extrabold text-[var(--color-text)] font-display">
                  Logs for {selectedDayDetail.date}
                </h4>
                <button
                  onClick={() => setSelectedDayDetail(null)}
                  className="text-xs text-[var(--color-muted)] hover:text-[var(--color-text)] font-bold"
                >
                  Close
                </button>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] font-semibold">
                Doses Taken: {selectedDayDetail.taken} / {selectedDayDetail.total}
              </p>
            </Card>
          )}
        </div>
      )}

      {/* 4. Search & Autocomplete Tab */}
      {activeTab === 'search' && (
        <div className="space-y-4">
          <Input
            placeholder="Search drugs database (e.g. Metformin)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-[var(--color-muted)]" />}
          />

          <div className="space-y-3">
            {searchResults.map((med) => (
              <Card
                key={med.name}
                className="p-4 border border-[var(--color-border)] cursor-pointer hover:border-[var(--color-primary)]"
                onClick={() => handleSelectMockMed(med)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--color-text)] font-display flex items-center gap-2">
                      {med.name}
                      <span className="text-[10px] font-bold text-[var(--color-primary)] uppercase">
                        {med.category}
                      </span>
                    </h4>
                    <p className="text-xs text-[var(--color-muted)] italic font-semibold">{med.genericName}</p>
                    <p className="text-xs text-[var(--color-text-secondary)] font-medium mt-2 leading-relaxed">
                      <strong>Uses:</strong> {med.uses}
                    </p>
                    {med.warnings && (
                      <p className="text-[10px] text-[var(--color-warning)] font-bold mt-1 flex items-start gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" /> {med.warnings}
                      </p>
                    )}
                  </div>
                  <Plus className="w-5 h-5 text-[var(--color-muted)] hover:text-[var(--color-primary)]" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3-Step Add Med Sheet */}
      <BottomSheet
        isOpen={addSheetOpen}
        onClose={() => setAddSheetOpen(false)}
        title={
          <div className="flex items-center gap-2">
            <span className="font-display font-bold">Add New Medication</span>
            <Badge variant="info" size="sm">Step {addStep} of 3</Badge>
          </div>
        }
      >
        <form onSubmit={handleSubmit(onAddMedSubmit)} className="space-y-4">
          {/* STEP 1: Basic Info */}
          {addStep === 1 && (
            <div className="space-y-4">
              <Input
                label="Medicine Name"
                placeholder="e.g. Metformin"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Generic Name (Optional)"
                placeholder="e.g. Metformin Hydrochloride"
                error={errors.genericName?.message}
                {...register('genericName')}
              />
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[var(--color-text-secondary)]">Category</label>
                  <select
                    className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)]"
                    {...register('category')}
                  >
                    <option value="tablet">Tablet</option>
                    <option value="capsule">Capsule</option>
                    <option value="syrup">Syrup</option>
                    <option value="injection">Injection</option>
                    <option value="drops">Drops</option>
                  </select>
                </div>
                {/* Color select strip */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[var(--color-text-secondary)]">Label Color</label>
                  <div className="flex items-center gap-2 mt-1">
                    {['#1B6CA8', '#27AE8F', '#F4845F', '#F39C12', '#9B59B6'].map((colorCode) => (
                      <button
                        key={colorCode}
                        type="button"
                        onClick={() => setValue('color', colorCode)}
                        className={`w-6 h-6 rounded-full border-2 ${
                          watch('color') === colorCode ? 'border-[var(--color-text)]' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: colorCode }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <Button variant="secondary" onClick={handleNextStep}>
                  Next: Dosage Details
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: Dosage Info */}
          {addStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Dosage Quantity"
                  type="number"
                  placeholder="e.g. 500"
                  error={errors.dosage?.message}
                  {...register('dosage', { valueAsNumber: true })}
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[var(--color-text-secondary)]">Dosage Unit</label>
                  <select
                    className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)]"
                    {...register('unit')}
                  >
                    <option value="mg">mg</option>
                    <option value="ml">ml</option>
                    <option value="mcg">mcg</option>
                    <option value="units">units</option>
                    <option value="drops">drops</option>
                    <option value="IU">IU</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[var(--color-text-secondary)]">Food Instruction</label>
                <select
                  className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)]"
                  {...register('foodInstruction')}
                >
                  <option value="before">Before meal</option>
                  <option value="after">After meal</option>
                  <option value="with">With meal</option>
                </select>
              </div>

              <Input
                label="Special Instructions / Notes"
                placeholder="Take with a full glass of water..."
                error={errors.notes?.message}
                {...register('notes')}
              />

              <div className="pt-4 flex justify-between">
                <Button variant="ghost" onClick={() => setAddStep(1)}>
                  Back
                </Button>
                <Button variant="secondary" onClick={handleNextStep}>
                  Next: Schedule Timing
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Timing Info */}
          {addStep === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Start Date"
                  type="date"
                  error={errors.startDate?.message}
                  {...register('startDate')}
                />
                <Input
                  label="End Date (Optional)"
                  type="date"
                  error={errors.endDate?.message}
                  {...register('endDate')}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[var(--color-text-secondary)]">Frequency</label>
                <select
                  className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)]"
                  {...register('frequency')}
                >
                  <option value="once">Once daily</option>
                  <option value="twice">Twice daily</option>
                  <option value="thrice">Three times daily</option>
                </select>
              </div>

              {/* Times input selectors */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Reminders Schedule</span>
                <div className="grid grid-cols-3 gap-3">
                  {watchTimes.map((time, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-[var(--color-muted)] uppercase">Dose {idx + 1}</span>
                      <input
                        type="time"
                        value={time}
                        onChange={(e) => {
                          const updated = [...watchTimes];
                          updated[idx] = e.target.value;
                          setValue('times', updated);
                        }}
                        className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-2.5 py-1.5 text-xs text-[var(--color-text)] focus:outline-none font-semibold text-center"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="ghost" onClick={() => setAddStep(2)}>
                  Back
                </Button>
                <Button variant="primary" type="submit">
                  Save Medication
                </Button>
              </div>
            </div>
          )}
        </form>
      </BottomSheet>
    </div>
  );
}
