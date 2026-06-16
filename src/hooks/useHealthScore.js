import { useMemo } from 'react';
import useMedicineStore from '../store/medicineStore';
import useHealthStore from '../store/healthStore';
import { determineVitalStatus } from '../utils/healthCalculators';

export default function useHealthScore() {
  const { getAdherenceScore } = useMedicineStore();
  const { goals, vitals } = useHealthStore();

  const scoreDetails = useMemo(() => {
    // 1. Medicine Adherence Score (0 - 100)
    const adherenceScore = getAdherenceScore(7); // Last 7 days

    // 2. Goals Completion Score (0 - 100)
    let goalsScore = 100;
    if (goals.length > 0) {
      const totalProgress = goals.reduce((acc, g) => {
        // Handle normal progress (higher is better e.g. steps) vs weight (closer to target is better)
        if (g.type === 'weight') {
          const diff = Math.abs(g.current - g.target);
          const pct = Math.max(0, 100 - (diff / g.target) * 100);
          return acc + pct;
        } else {
          return acc + Math.min((g.current / g.target) * 100, 100);
        }
      }, 0);
      goalsScore = Math.round(totalProgress / goals.length);
    }

    // 3. Vitals Compliance Score (0 - 100)
    // We check the latest readings of Blood Pressure, Blood Sugar, Weight, Cholesterol
    let vitalsScore = 100;
    const latestReadings = [];
    
    if (vitals.bloodPressure.length > 0) {
      const bp = vitals.bloodPressure[vitals.bloodPressure.length - 1];
      latestReadings.push(determineVitalStatus('bloodPressure', bp));
    }
    if (vitals.bloodSugar.length > 0) {
      const sugar = vitals.bloodSugar[vitals.bloodSugar.length - 1];
      latestReadings.push(determineVitalStatus('bloodSugar', sugar));
    }
    if (vitals.weight.length > 0) {
      const weight = vitals.weight[vitals.weight.length - 1];
      latestReadings.push(determineVitalStatus('weight', weight));
    }

    if (latestReadings.length > 0) {
      const normalCount = latestReadings.filter(status => status === 'Normal' || status === 'Optimal').length;
      const warningCount = latestReadings.filter(status => status === 'Warning' || status === 'Elevated').length;
      
      // Normal = 100pts, Warning = 70pts, Danger = 40pts
      const totalPoints = latestReadings.reduce((sum, status) => {
        if (status === 'Normal' || status === 'Optimal') return sum + 100;
        if (status === 'Warning' || status === 'Elevated' || status === 'High' || status === 'Pre-diabetes') return sum + 70;
        return sum + 40; // High/Danger
      }, 0);
      vitalsScore = Math.round(totalPoints / latestReadings.length);
    }

    // Composite Calculation: Adherence (40%), Vitals (30%), Goals (30%)
    const finalScore = Math.round(
      adherenceScore * 0.4 +
      vitalsScore * 0.3 +
      goalsScore * 0.3
    );

    // Grade assignment
    let grade = 'C';
    let color = 'var(--color-warning)';
    let message = 'Keep monitoring your health markers.';

    if (finalScore >= 90) {
      grade = 'A+';
      color = 'var(--color-success)';
      message = 'Excellent health status! Your vitals and adherence are top-tier.';
    } else if (finalScore >= 80) {
      grade = 'A';
      color = 'var(--color-success)';
      message = 'Great job! Keep up the consistent medication and goals.';
    } else if (finalScore >= 70) {
      grade = 'B';
      color = 'var(--color-primary)';
      message = 'Good overall health. Some habits could be optimized.';
    } else if (finalScore >= 60) {
      grade = 'C';
      color = 'var(--color-warning)';
      message = 'Your health scores show room for improvement. Take doses on time.';
    } else {
      grade = 'D';
      color = 'var(--color-danger)';
      message = 'Action required. Please review your adherence and talk to your GP.';
    }

    return {
      score: finalScore,
      grade,
      color,
      message,
      breakdown: {
        adherence: adherenceScore,
        vitals: vitalsScore,
        goals: goalsScore
      }
    };
  }, [getAdherenceScore, goals, vitals]);

  return scoreDetails;
}
