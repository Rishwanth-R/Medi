import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const defaultMedicines = [
  {
    id: 'med_001',
    name: 'Metformin',
    genericName: 'Metformin Hydrochloride',
    dosage: 500,
    unit: 'mg',
    frequency: 'twice',
    times: ['08:00', '20:00'],
    startDate: '2024-01-15',
    endDate: null,
    foodInstruction: 'after',
    category: 'tablet',
    color: '#1B6CA8',
    notes: 'Take with a full glass of water',
    isActive: true,
    adherenceLog: generateAdherenceLog(30),
  },
  {
    id: 'med_002',
    name: 'Amlodipine',
    genericName: 'Amlodipine Besylate',
    dosage: 5,
    unit: 'mg',
    frequency: 'once',
    times: ['09:00'],
    startDate: '2024-02-01',
    endDate: null,
    foodInstruction: 'before',
    category: 'tablet',
    color: '#27AE8F',
    notes: 'For blood pressure control',
    isActive: true,
    adherenceLog: generateAdherenceLog(30),
  },
  {
    id: 'med_003',
    name: 'Atorvastatin',
    genericName: 'Atorvastatin Calcium',
    dosage: 20,
    unit: 'mg',
    frequency: 'once',
    times: ['21:00'],
    startDate: '2024-01-20',
    endDate: null,
    foodInstruction: 'after',
    category: 'tablet',
    color: '#F4845F',
    notes: 'Take at bedtime for best results',
    isActive: true,
    adherenceLog: generateAdherenceLog(30),
  },
  {
    id: 'med_004',
    name: 'Vitamin D3',
    genericName: 'Cholecalciferol',
    dosage: 60000,
    unit: 'IU',
    frequency: 'once',
    times: ['10:00'],
    startDate: '2024-03-01',
    endDate: '2024-06-01',
    foodInstruction: 'with',
    category: 'capsule',
    color: '#F39C12',
    notes: 'Weekly dose — take with fatty meal',
    isActive: true,
    adherenceLog: generateAdherenceLog(30),
  },
  {
    id: 'med_005',
    name: 'Pantoprazole',
    genericName: 'Pantoprazole Sodium',
    dosage: 40,
    unit: 'mg',
    frequency: 'once',
    times: ['07:30'],
    startDate: '2024-04-10',
    endDate: null,
    foodInstruction: 'before',
    category: 'tablet',
    color: '#9B59B6',
    notes: 'Take 30 minutes before breakfast',
    isActive: true,
    adherenceLog: generateAdherenceLog(30),
  },
];

function generateAdherenceLog(days) {
  const log = [];
  const statuses = ['taken', 'taken', 'taken', 'taken', 'taken', 'taken', 'late', 'missed', 'taken', 'taken'];
  const now = new Date();
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    log.push({
      date: dateStr,
      time: '08:00',
      status,
    });
  }
  return log;
}

const useMedicineStore = create(
  persist(
    (set, get) => ({
      medicines: defaultMedicines,

      get todayReminders() {
        return get().getTodayReminders();
      },

      getTodayReminders: () => {
        const today = new Date().toISOString().split('T')[0];
        const medicines = get().medicines.filter(m => m.isActive);
        const reminders = [];

        medicines.forEach(med => {
          med.times.forEach(time => {
            const todayLog = med.adherenceLog.find(
              l => l.date === today && l.time === time
            );
            reminders.push({
              medicineId: med.id,
              medicineName: med.name,
              dosage: `${med.dosage}${med.unit}`,
              time,
              foodInstruction: med.foodInstruction,
              category: med.category,
              color: med.color,
              status: todayLog?.status || 'upcoming',
            });
          });
        });

        return reminders.sort((a, b) => a.time.localeCompare(b.time));
      },

      addMedicine: (medicine) => {
        const newMed = {
          ...medicine,
          id: 'med_' + Date.now(),
          adherenceLog: [],
          isActive: true,
        };
        set((state) => ({
          medicines: [...state.medicines, newMed],
        }));
      },

      updateMedicine: (id, updates) => {
        set((state) => ({
          medicines: state.medicines.map(m =>
            m.id === id ? { ...m, ...updates } : m
          ),
        }));
      },

      deleteMedicine: (id) => {
        set((state) => ({
          medicines: state.medicines.filter(m => m.id !== id),
        }));
      },

      markTaken: (id, time) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => ({
          medicines: state.medicines.map(m => {
            if (m.id !== id) return m;
            const logIndex = m.adherenceLog.findIndex(
              l => l.date === today && l.time === time
            );
            const newLog = [...m.adherenceLog];
            if (logIndex >= 0) {
              newLog[logIndex] = { ...newLog[logIndex], status: 'taken' };
            } else {
              newLog.push({ date: today, time, status: 'taken' });
            }
            return { ...m, adherenceLog: newLog };
          }),
        }));
      },

      snooze: (id, minutes) => {
        // In a real app, this would reschedule the notification
        console.log(`Snoozed medicine ${id} for ${minutes} minutes`);
      },

      skip: (id, time) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => ({
          medicines: state.medicines.map(m => {
            if (m.id !== id) return m;
            const newLog = [...m.adherenceLog];
            newLog.push({ date: today, time, status: 'skipped' });
            return { ...m, adherenceLog: newLog };
          }),
        }));
      },

      getAdherenceScore: (days = 7) => {
        const medicines = get().medicines.filter(m => m.isActive);
        if (medicines.length === 0) return 100;

        const now = new Date();
        let totalDoses = 0;
        let takenDoses = 0;

        medicines.forEach(med => {
          const recentLog = med.adherenceLog.filter(l => {
            const logDate = new Date(l.date);
            const diffDays = (now - logDate) / (1000 * 60 * 60 * 24);
            return diffDays <= days;
          });
          totalDoses += days * med.times.length;
          takenDoses += recentLog.filter(l => l.status === 'taken').length;
        });

        return totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 100;
      },

      getWeeklyAdherence: () => {
        const medicines = get().medicines.filter(m => m.isActive);
        const now = new Date();
        const weekData = [];

        for (let i = 6; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const dayName = date.toLocaleDateString('en', { weekday: 'short' });

          let taken = 0, missed = 0, late = 0;
          medicines.forEach(med => {
            med.adherenceLog.forEach(log => {
              if (log.date === dateStr) {
                if (log.status === 'taken') taken++;
                else if (log.status === 'missed') missed++;
                else if (log.status === 'late') late++;
              }
            });
          });

          weekData.push({ day: dayName, date: dateStr, taken, missed, late });
        }

        return weekData;
      },

      getMonthlyHeatmap: (year, month) => {
        const medicines = get().medicines.filter(m => m.isActive);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const heatmap = [];

        for (let d = 1; d <= daysInMonth; d++) {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          let taken = 0, total = 0, missed = 0, late = 0;

          medicines.forEach(med => {
            med.times.forEach(() => {
              total++;
              const log = med.adherenceLog.find(l => l.date === dateStr);
              if (log) {
                if (log.status === 'taken') taken++;
                else if (log.status === 'missed') missed++;
                else if (log.status === 'late') late++;
              }
            });
          });

          let status = 'none';
          if (total > 0) {
            if (taken === total) status = 'taken';
            else if (missed > 0) status = 'missed';
            else if (late > 0) status = 'late';
            else status = 'partial';
          }

          heatmap.push({ date: dateStr, day: d, status, taken, total });
        }

        return heatmap;
      },
    }),
    {
      name: 'medicare-medicines',
    }
  )
);

export default useMedicineStore;
