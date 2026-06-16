import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';

export default function VitalSparkline({ data = [], color = '#1B6CA8' }) {
  const chartData = useMemo(() => {
    return {
      labels: data.map((_, index) => index.toString()),
      datasets: [
        {
          data,
          borderColor: color,
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.3,
          fill: false,
        },
      ],
    };
  }, [data, color]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    scales: {
      x: { display: false },
      y: { display: false },
    },
    layout: {
      padding: {
        top: 2,
        bottom: 2,
        left: 2,
        right: 2,
      },
    },
  };

  return (
    <div className="w-16 h-8 relative">
      <Line data={chartData} options={options} />
    </div>
  );
}
