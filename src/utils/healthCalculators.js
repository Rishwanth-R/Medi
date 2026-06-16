export function calculateBMI(weightKg, heightCm) {
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  let category;
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Normal';
  else if (bmi < 30) category = 'Overweight';
  else category = 'Obese';
  return { value: parseFloat(bmi.toFixed(1)), category };
}

export function getVitalStatus(type, value) {
  const ranges = {
    systolic: { low: [0, 90], normal: [90, 120], elevated: [120, 130], high: [130, 180], critical: [180, 999] },
    diastolic: { low: [0, 60], normal: [60, 80], elevated: [80, 85], high: [85, 120], critical: [120, 999] },
    fasting: { low: [0, 70], normal: [70, 100], elevated: [100, 126], high: [126, 300], critical: [300, 999] },
    postMeal: { low: [0, 70], normal: [70, 140], elevated: [140, 200], high: [200, 400], critical: [400, 999] },
    totalCholesterol: { normal: [0, 200], elevated: [200, 240], high: [240, 999] },
    ldl: { normal: [0, 100], elevated: [100, 130], high: [130, 999] },
    hdl: { low: [0, 40], normal: [40, 60], good: [60, 999] },
    pulse: { low: [0, 60], normal: [60, 100], high: [100, 999] },
  };

  const typeRanges = ranges[type];
  if (!typeRanges) return { status: 'unknown', color: '#6B7A90' };

  for (const [status, [min, max]] of Object.entries(typeRanges)) {
    if (value >= min && value < max) {
      const colorMap = {
        low: '#1B6CA8',
        normal: '#2ECC71',
        good: '#2ECC71',
        elevated: '#F39C12',
        high: '#E74C3C',
        critical: '#C0392B',
      };
      return { status, color: colorMap[status] || '#6B7A90' };
    }
  }

  return { status: 'unknown', color: '#6B7A90' };
}

export function getTrendDirection(values) {
  if (values.length < 2) return 'stable';
  const recent = values.slice(-3);
  const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const prevAvg = values.slice(-6, -3).reduce((a, b) => a + b, 0) / Math.max(values.slice(-6, -3).length, 1);
  
  const diff = avg - prevAvg;
  if (Math.abs(diff) < 2) return 'stable';
  return diff > 0 ? 'up' : 'down';
}

export function calculateHealthScore({ adherenceScore = 0, vitals = {}, goalsProgress = 0 }) {
  const weights = { adherence: 0.35, vitals: 0.35, goals: 0.30 };
  
  let vitalsScore = 75;
  if (vitals.bp) {
    const bpStatus = getVitalStatus('systolic', vitals.bp.systolic);
    if (bpStatus.status === 'normal') vitalsScore += 10;
    else if (bpStatus.status === 'high' || bpStatus.status === 'critical') vitalsScore -= 15;
  }

  const score = Math.round(
    adherenceScore * weights.adherence +
    vitalsScore * weights.vitals +
    goalsProgress * weights.goals
  );

  return Math.min(100, Math.max(0, score));
}

export function getHealthGrade(score) {
  if (score >= 90) return { grade: 'A', label: 'Excellent', color: '#2ECC71' };
  if (score >= 75) return { grade: 'B', label: 'Good', color: '#27AE8F' };
  if (score >= 60) return { grade: 'C', label: 'Fair', color: '#F39C12' };
  if (score >= 40) return { grade: 'D', label: 'Needs Attention', color: '#E74C3C' };
  return { grade: 'F', label: 'Critical', color: '#C0392B' };
}

export function calculateAdherenceRate(logs, days = 7) {
  const now = new Date();
  const recentLogs = logs.filter(l => {
    const diff = (now - new Date(l.date)) / (1000 * 60 * 60 * 24);
    return diff <= days;
  });
  
  if (recentLogs.length === 0) return 0;
  const taken = recentLogs.filter(l => l.status === 'taken').length;
  return Math.round((taken / recentLogs.length) * 100);
}

export const normalRanges = {
  bloodPressure: { systolic: '90–120 mmHg', diastolic: '60–80 mmHg' },
  bloodSugar: { fasting: '70–100 mg/dL', postMeal: '< 140 mg/dL' },
  cholesterol: { total: '< 200 mg/dL', ldl: '< 100 mg/dL', hdl: '> 40 mg/dL' },
  pulse: '60–100 bpm',
};

export function determineVitalStatus(type, reading) {
  if (!reading) return 'Normal';

  if (type === 'bloodPressure') {
    const sys = getVitalStatus('systolic', reading.systolic).status;
    const dia = getVitalStatus('diastolic', reading.diastolic).status;

    if (sys === 'critical' || dia === 'critical') return 'Danger';
    if (sys === 'high' || dia === 'high') return 'High';
    if (sys === 'elevated' || dia === 'elevated') return 'Elevated';
    if (sys === 'low' || dia === 'low') return 'Warning';
    return 'Normal';
  }

  if (type === 'bloodSugar') {
    const fasting = getVitalStatus('fasting', reading.fasting).status;
    const postMeal = getVitalStatus('postMeal', reading.postMeal).status;

    if (fasting === 'critical' || postMeal === 'critical') return 'Danger';
    if (fasting === 'high' || postMeal === 'high') return 'High';
    if (fasting === 'elevated' || postMeal === 'elevated') return 'Pre-diabetes';
    if (fasting === 'low' || postMeal === 'low') return 'Warning';
    return 'Normal';
  }

  if (type === 'weight') {
    const val = reading.value;
    if (val < 45 || val > 100) return 'Danger';
    if (val < 55 || val > 85) return 'Warning';
    return 'Normal';
  }

  return 'Normal';
}
