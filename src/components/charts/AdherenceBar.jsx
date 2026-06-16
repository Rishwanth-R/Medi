import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import 'chart.js/auto';

export default function AdherenceBar({ weeklyAdherence }) {
  const chartData = useMemo(() => {
    const labels = weeklyAdherence.map(d => d.day);

    return {
      labels,
      datasets: [
        {
          label: 'Taken',
          data: weeklyAdherence.map(d => d.taken),
          backgroundColor: '#27AE8F', // Teal
          borderRadius: 4,
        },
        {
          label: 'Late',
          data: weeklyAdherence.map(d => d.late),
          backgroundColor: '#F39C12', // Amber
          borderRadius: 4,
        },
        {
          label: 'Missed',
          data: weeklyAdherence.map(d => d.missed),
          backgroundColor: '#E74C3C', // Red
          borderRadius: 4,
        },
      ],
    };
  }, [weeklyAdherence]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'var(--color-text-secondary)',
          font: { family: 'Inter', size: 11, weight: 'bold' },
          boxWidth: 12,
        },
      },
      tooltip: {
        padding: 12,
        backgroundColor: 'rgba(26, 37, 56, 0.95)',
        titleFont: { family: 'Nunito', size: 12, weight: 'bold' },
        bodyFont: { family: 'Inter', size: 12 },
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: {
          color: 'var(--color-muted)',
          font: { family: 'Inter', size: 10, weight: 'bold' },
        },
      },
      y: {
        stacked: true,
        grid: { color: 'rgba(226, 232, 240, 0.2)' },
        ticks: {
          color: 'var(--color-muted)',
          font: { family: 'Inter', size: 10 },
          stepSize: 1,
        },
      },
    },
  };

  return (
    <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-sm)] flex flex-col gap-2">
      <h3 className="text-sm font-extrabold text-[var(--color-text)] font-display uppercase tracking-wider mb-2">
        Medication History (7 Days)
      </h3>
      <div className="h-64 w-full relative">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
