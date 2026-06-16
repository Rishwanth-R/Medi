import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function generateVitalsData(days = 90) {
  const data = { bloodPressure: [], bloodSugar: [], weight: [], cholesterol: [] };
  const now = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // Blood Pressure — slight trend variation
    const bpBase = 128 + Math.sin(i * 0.1) * 8;
    data.bloodPressure.push({
      date: dateStr,
      systolic: Math.round(bpBase + (Math.random() * 12 - 6)),
      diastolic: Math.round(78 + Math.sin(i * 0.1) * 5 + (Math.random() * 8 - 4)),
      pulse: Math.round(72 + (Math.random() * 10 - 5)),
    });

    // Blood Sugar
    data.bloodSugar.push({
      date: dateStr,
      fasting: Math.round(105 + Math.sin(i * 0.08) * 15 + (Math.random() * 10 - 5)),
      postMeal: Math.round(155 + Math.sin(i * 0.08) * 20 + (Math.random() * 15 - 7)),
    });

    // Weight — gradual decrease trend
    if (i % 7 === 0) {
      data.weight.push({
        date: dateStr,
        value: parseFloat((82 - (days - i) * 0.02 + (Math.random() * 0.5 - 0.25)).toFixed(1)),
      });
    }

    // Cholesterol — monthly
    if (i % 30 === 0) {
      data.cholesterol.push({
        date: dateStr,
        total: Math.round(210 - (days - i) * 0.1 + (Math.random() * 10 - 5)),
        ldl: Math.round(130 - (days - i) * 0.06 + (Math.random() * 8 - 4)),
        hdl: Math.round(52 + (days - i) * 0.02 + (Math.random() * 4 - 2)),
      });
    }
  }

  return data;
}

const vitalsData = generateVitalsData(90);

const defaultLabReports = [
  {
    id: 'lab_001',
    name: 'Complete Blood Count (CBC)',
    labName: 'SRL Diagnostics',
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 15); return d.toISOString().split('T')[0]; })(),
    fileUrl: null,
    extractedData: {
      hemoglobin: { value: 13.5, unit: 'g/dL', normalRange: '13.0-17.0', status: 'normal' },
      wbc: { value: 7200, unit: '/mcL', normalRange: '4500-11000', status: 'normal' },
      platelets: { value: 245000, unit: '/mcL', normalRange: '150000-400000', status: 'normal' },
      rbc: { value: 4.8, unit: 'million/mcL', normalRange: '4.5-5.5', status: 'normal' },
    },
  },
  {
    id: 'lab_002',
    name: 'HbA1c Test',
    labName: 'Thyrocare',
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 30); return d.toISOString().split('T')[0]; })(),
    fileUrl: null,
    extractedData: {
      hba1c: { value: 7.2, unit: '%', normalRange: '< 5.7 (normal), 5.7-6.4 (pre-diabetes)', status: 'high' },
      avgBloodGlucose: { value: 160, unit: 'mg/dL', normalRange: '< 100', status: 'high' },
    },
  },
  {
    id: 'lab_003',
    name: 'Lipid Profile',
    labName: 'Dr. Lal PathLabs',
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 45); return d.toISOString().split('T')[0]; })(),
    fileUrl: null,
    extractedData: {
      totalCholesterol: { value: 205, unit: 'mg/dL', normalRange: '< 200', status: 'high' },
      ldl: { value: 128, unit: 'mg/dL', normalRange: '< 100', status: 'high' },
      hdl: { value: 52, unit: 'mg/dL', normalRange: '> 40', status: 'normal' },
      triglycerides: { value: 150, unit: 'mg/dL', normalRange: '< 150', status: 'normal' },
    },
  },
];

const defaultGoals = [
  { id: 'goal_001', type: 'weight', target: 78, current: 81.2, unit: 'kg', icon: '⚖️' },
  { id: 'goal_002', type: 'steps', target: 10000, current: 8234, unit: 'steps/day', icon: '🦶' },
  { id: 'goal_003', type: 'water', target: 3, current: 1.8, unit: 'L/day', icon: '💧' },
  { id: 'goal_004', type: 'sleep', target: 8, current: 7.2, unit: 'hours', icon: '😴' },
];

const useHealthStore = create(
  persist(
    (set, get) => ({
      vitals: vitalsData,
      labReports: defaultLabReports,
      healthScore: 76,
      goals: defaultGoals,
      activityScore: 72,
      steps: 8234,
      sleep: 7.2,
      water: 1.8,

      addVitalReading: (type, data) => {
        set((state) => ({
          vitals: {
            ...state.vitals,
            [type]: [...state.vitals[type], { date: new Date().toISOString().split('T')[0], ...data }],
          },
        }));
      },

      uploadLabReport: async (report) => {
        await new Promise(resolve => setTimeout(resolve, 1500));
        const newReport = {
          id: 'lab_' + Date.now(),
          ...report,
          date: new Date().toISOString().split('T')[0],
        };
        set((state) => ({
          labReports: [...state.labReports, newReport],
        }));
        return newReport;
      },

      updateGoal: (id, updates) => {
        set((state) => ({
          goals: state.goals.map(g => g.id === id ? { ...g, ...updates } : g),
        }));
      },

      addGoal: (goal) => {
        set((state) => ({
          goals: [...state.goals, { ...goal, id: 'goal_' + Date.now() }],
        }));
      },

      getHealthScore: () => {
        // Composite score from multiple factors
        const state = get();
        const adherenceWeight = 0.35;
        const vitalsWeight = 0.35;
        const goalsWeight = 0.30;

        // Mock calculation
        const goalsProgress = state.goals.reduce((acc, g) => {
          return acc + Math.min((g.current / g.target) * 100, 100);
        }, 0) / state.goals.length;

        return Math.round(state.healthScore * (adherenceWeight + vitalsWeight) + goalsProgress * goalsWeight);
      },

      getLatestVitals: () => {
        const { vitals } = get();
        return {
          bp: vitals.bloodPressure[vitals.bloodPressure.length - 1],
          sugar: vitals.bloodSugar[vitals.bloodSugar.length - 1],
          weight: vitals.weight[vitals.weight.length - 1],
          cholesterol: vitals.cholesterol[vitals.cholesterol.length - 1],
        };
      },

      getVitalsForRange: (type, days) => {
        const { vitals } = get();
        const data = vitals[type] || [];
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        return data.filter(d => new Date(d.date) >= cutoff);
      },
    }),
    {
      name: 'medicare-health',
      partialize: (state) => ({
        goals: state.goals,
        labReports: state.labReports,
      }),
    }
  )
);

export default useHealthStore;
