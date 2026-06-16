import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function VitalsRing({
  activityScore = 72,
  adherenceScore = 85,
  vitalsScore = 78,
  overallScore = 76,
}) {
  const [animatedScore, setAnimatedScore] = useState(0);

  // Animate the overall score number ticking up on mount
  useEffect(() => {
    let start = 0;
    const end = overallScore;
    if (start === end) return;

    const totalDuration = 1500; // 1.5s
    const incrementTime = Math.abs(Math.floor(totalDuration / end));

    const timer = setInterval(() => {
      start += 1;
      setAnimatedScore(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [overallScore]);

  // SVG parameters
  const size = 220;
  const strokeWidth = 12;
  const center = size / 2;

  // Ring radii
  const r1 = 90; // Outer (Activity - Blue)
  const r2 = 72; // Middle (Adherence - Teal)
  const r3 = 54; // Inner (Vitals/Compliance - Coral)

  // Circumferences
  const c1 = 2 * Math.PI * r1;
  const c2 = 2 * Math.PI * r2;
  const c3 = 2 * Math.PI * r3;

  // Offsets based on score percentage
  const offset1 = c1 - (activityScore / 100) * c1;
  const offset2 = c2 - (adherenceScore / 100) * c2;
  const offset3 = c3 - (vitalsScore / 100) * c3;

  return (
    <div className="flex flex-col items-center justify-center bg-[var(--color-card)] rounded-[var(--radius-card)] p-6 shadow-[var(--shadow-md)] border border-[var(--color-border)] relative overflow-hidden">
      <div className="relative w-[220px] h-[220px]">
        {/* Glow Filters */}
        <svg className="w-0 h-0 absolute">
          <defs>
            <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glow-teal" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glow-coral" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>

        {/* SVG Drawing */}
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Track 1 (Outer - Blue) */}
          <circle
            cx={center}
            cy={center}
            r={r1}
            fill="none"
            stroke="var(--color-primary-light)"
            strokeWidth={strokeWidth}
            opacity="0.1"
          />
          {/* Fill 1 (Activity) */}
          <motion.circle
            cx={center}
            cy={center}
            r={r1}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth={strokeWidth}
            strokeDasharray={c1}
            initial={{ strokeDashoffset: c1 }}
            animate={{ strokeDashoffset: offset1 }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.1 }}
            strokeLinecap="round"
            filter="url(#glow-blue)"
          />

          {/* Track 2 (Middle - Teal) */}
          <circle
            cx={center}
            cy={center}
            r={r2}
            fill="none"
            stroke="var(--color-secondary)"
            strokeWidth={strokeWidth}
            opacity="0.1"
          />
          {/* Fill 2 (Adherence) */}
          <motion.circle
            cx={center}
            cy={center}
            r={r2}
            fill="none"
            stroke="var(--color-secondary)"
            strokeWidth={strokeWidth}
            strokeDasharray={c2}
            initial={{ strokeDashoffset: c2 }}
            animate={{ strokeDashoffset: offset2 }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
            strokeLinecap="round"
            filter="url(#glow-teal)"
          />

          {/* Track 3 (Inner - Coral) */}
          <circle
            cx={center}
            cy={center}
            r={r3}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth={strokeWidth}
            opacity="0.1"
          />
          {/* Fill 3 (Vitals/Compliance) */}
          <motion.circle
            cx={center}
            cy={center}
            r={r3}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth={strokeWidth}
            strokeDasharray={c3}
            initial={{ strokeDashoffset: c3 }}
            animate={{ strokeDashoffset: offset3 }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.5 }}
            strokeLinecap="round"
            filter="url(#glow-coral)"
          />
        </svg>

        {/* Center score text (Absolute positioned) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold text-[var(--color-text)] font-display">
            {animatedScore}
          </span>
          <span className="text-[10px] text-[var(--color-muted)] font-bold uppercase tracking-wider mt-0.5">
            Health Score
          </span>
          <div className="mt-1.5 px-2.5 py-0.5 bg-[var(--color-success-light)] text-[var(--color-success)] text-[10px] font-bold rounded-full uppercase tracking-wider border border-[var(--color-success)]/10">
            Optimal
          </div>
        </div>
      </div>

      {/* Legend below the ring */}
      <div className="grid grid-cols-3 gap-4 w-full mt-6 text-center border-t border-[var(--color-border)] pt-4">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-primary)] inline-block" />
            <span className="text-xs font-bold text-[var(--color-text)]">{activityScore}%</span>
          </div>
          <span className="text-[10px] font-semibold text-[var(--color-muted)] uppercase tracking-wider">Activity</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-secondary)] inline-block" />
            <span className="text-xs font-bold text-[var(--color-text)]">{adherenceScore}%</span>
          </div>
          <span className="text-[10px] font-semibold text-[var(--color-muted)] uppercase tracking-wider">Adherence</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent)] inline-block" />
            <span className="text-xs font-bold text-[var(--color-text)]">{vitalsScore}%</span>
          </div>
          <span className="text-[10px] font-semibold text-[var(--color-muted)] uppercase tracking-wider">Vitals</span>
        </div>
      </div>
    </div>
  );
}
