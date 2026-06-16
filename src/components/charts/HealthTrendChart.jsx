import React, { useState, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';
import Button from '../ui/Button';

export default function HealthTrendChart({ vitals }) {
  const [selectedVital, setSelectedVital] = useState('bloodPressure'); // bloodPressure, bloodSugar, weight
  const [timeRange, setTimeRange] = useState(30); // 7, 30, 90 days

  // Filter vitals data based on time range
  const filteredData = useMemo(() => {
    const data = vitals[selectedVital] || [];
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - timeRange);
    return data.filter(d => new Date(d.date) >= cutoff).sort((a, b) => a.date.localeCompare(b.date));
  }, [vitals, selectedVital, timeRange]);

  // Format date helper
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const chartData = useMemo(() => {
    const labels = filteredData.map(d => formatDate(d.date));

    if (selectedVital === 'bloodPressure') {
      return {
        labels,
        datasets: [
          {
            label: 'Systolic (BP)',
            data: filteredData.map(d => d.systolic),
            borderColor: '#E74C3C',
            backgroundColor: 'rgba(231, 76, 60, 0.1)',
            borderWidth: 2,
            tension: 0.3,
            fill: false,
          },
          {
            label: 'Diastolic (BP)',
            data: filteredData.map(d => d.diastolic),
            borderColor: '#1B6CA8',
            backgroundColor: 'rgba(27, 108, 168, 0.1)',
            borderWidth: 2,
            tension: 0.3,
            fill: false,
          },
        ],
      };
    }

    if (selectedVital === 'bloodSugar') {
      return {
        labels,
        datasets: [
          {
            label: 'Fasting Sugar',
            data: filteredData.map(d => d.fasting),
            borderColor: '#27AE8F',
            backgroundColor: 'rgba(39, 174, 143, 0.1)',
            borderWidth: 2,
            tension: 0.3,
            fill: false,
          },
          {
            label: 'Post-Meal Sugar',
            data: filteredData.map(d => d.postMeal),
            borderColor: '#F39C12',
            backgroundColor: 'rgba(243, 156, 18, 0.1)',
            borderWidth: 2,
            tension: 0.3,
            fill: false,
          },
        ],
      };
    }

    // Weight
    return {
      labels,
      datasets: [
        {
          label: 'Weight (kg)',
          data: filteredData.map(d => d.value),
          borderColor: '#9B59B6',
          backgroundColor: 'rgba(155, 89, 182, 0.1)',
          borderWidth: 2,
          tension: 0.3,
          fill: true,
        },
      ],
    };
  }, [filteredData, selectedVital]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'var(--color-text-secondary)',
          font: {
            family: 'Inter',
            size: 11,
            weight: 'bold',
          },
          boxWidth: 12,
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        padding: 12,
        backgroundColor: 'rgba(26, 37, 56, 0.95)',
        titleFont: { family: 'Nunito', size: 12, weight: 'bold' },
        bodyFont: { family: 'Inter', size: 12 },
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: 'var(--color-muted)',
          font: { family: 'Inter', size: 10 },
          maxRotation: 45,
          autoSkip: true,
          maxTicksLimit: 8,
        },
      },
      y: {
        grid: {
          color: 'rgba(226, 232, 240, 0.2)',
        },
        ticks: {
          color: 'var(--color-muted)',
          font: { family: 'Inter', size: 10 },
        },
      },
    },
  };

  return (
    <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-sm)] flex flex-col gap-4">
      {/* Selector Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 bg-[var(--color-surface)] p-1 rounded-xl border border-[var(--color-border)]">
          <button
            onClick={() => setSelectedVital('bloodPressure')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              selectedVital === 'bloodPressure'
                ? 'bg-[var(--color-card)] text-[var(--color-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
            }`}
          >
            BP
          </button>
          <button
            onClick={() => setSelectedVital('bloodSugar')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              selectedVital === 'bloodSugar'
                ? 'bg-[var(--color-card)] text-[var(--color-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
            }`}
          >
            Sugar
          </button>
          <button
            onClick={() => setSelectedVital('weight')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              selectedVital === 'weight'
                ? 'bg-[var(--color-card)] text-[var(--color-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
            }`}
          >
            Weight
          </button>
        </div>

        {/* Time filters */}
        <div className="flex gap-1">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              onClick={() => setTimeRange(days)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                timeRange === days
                  ? 'bg-[var(--color-primary-light)]/10 text-[var(--color-primary)] font-bold'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-text-secondary)]'
              }`}
            >
              {days === 7 ? '1W' : days === 30 ? '1M' : '3M'}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="h-64 w-full relative">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
