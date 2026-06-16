import React, { useState, useMemo } from 'react';
import useHealthStore from '../store/healthStore';
import useMedicineStore from '../store/medicineStore';
import HealthTrendChart from '../components/charts/HealthTrendChart';
import AdherenceBar from '../components/charts/AdherenceBar';
import VitalSparkline from '../components/charts/VitalSparkline';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { UploadCloud, Plus, Award, Activity, Heart, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function HealthReportsPage() {
  const {
    vitals,
    labReports,
    goals,
    uploadLabReport,
    updateGoal,
    addGoal,
  } = useHealthStore();

  const { getWeeklyAdherence } = useMedicineStore();

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [reportName, setReportName] = useState('');
  const [labName, setLabName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Goal adding modal state
  const [addGoalModalOpen, setAddGoalModalOpen] = useState(false);
  const [goalType, setGoalType] = useState('steps');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalUnit, setGoalUnit] = useState('steps/day');
  const [goalIcon, setGoalIcon] = useState('🦶');

  // Extracts data for sparklines (last 8 readings)
  const bpSparklineData = useMemo(() => {
    return vitals.bloodPressure.slice(-8).map(d => d.systolic);
  }, [vitals]);

  const sugarSparklineData = useMemo(() => {
    return vitals.bloodSugar.slice(-8).map(d => d.fasting);
  }, [vitals]);

  const weightSparklineData = useMemo(() => {
    return vitals.weight.slice(-8).map(d => d.value);
  }, [vitals]);

  const latestVitals = useMemo(() => {
    const bp = vitals.bloodPressure[vitals.bloodPressure.length - 1];
    const sugar = vitals.bloodSugar[vitals.bloodSugar.length - 1];
    const weight = vitals.weight[vitals.weight.length - 1];

    return {
      bp: bp ? `${bp.systolic}/${bp.diastolic}` : '120/80',
      sugar: sugar ? `${sugar.fasting} mg/dL` : '95 mg/dL',
      weight: weight ? `${weight.value} kg` : '75 kg',
    };
  }, [vitals]);

  const weeklyAdherence = useMemo(() => {
    return getWeeklyAdherence();
  }, [getWeeklyAdherence]);

  const handleUploadReport = async (e) => {
    e.preventDefault();
    if (!reportName || !labName) {
      toast.error('Please fill in report name and lab name.');
      return;
    }
    setIsUploading(true);
    try {
      await uploadLabReport({
        name: reportName,
        labName,
        extractedData: {
          thyroidTsh: { value: 2.4, unit: 'uIU/mL', normalRange: '0.4-4.0', status: 'normal' },
        },
      });
      toast.success('Lab report uploaded & scanned successfully!');
      setUploadModalOpen(false);
      setReportName('');
      setLabName('');
    } catch (err) {
      toast.error('Failed to upload lab report.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (!goalTarget || parseFloat(goalTarget) <= 0) {
      toast.error('Please enter a target value.');
      return;
    }

    addGoal({
      type: goalType,
      target: parseFloat(goalTarget),
      current: 0,
      unit: goalUnit,
      icon: goalIcon,
    });
    toast.success('Health Goal created successfully!');
    setAddGoalModalOpen(false);
    setGoalTarget('');
  };

  const handleIncrementGoal = (id, current, target) => {
    if (current >= target) {
      toast.success("Goal already achieved! Outstanding work.");
      return;
    }
    const nextVal = current + (target / 5); // Add 20% increments
    updateGoal(id, { current: parseFloat(Math.min(nextVal, target).toFixed(1)) });
  };

  return (
    <div className="space-y-6">
      {/* 4 Sparkline Summary Cards grid */}
      <section className="grid grid-cols-2 gap-4">
        <Card className="p-4 border border-[var(--color-border)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-[var(--color-muted)] uppercase tracking-wider block">BP Systolic</span>
            <span className="text-lg font-extrabold text-[var(--color-text)] font-display block mt-1">{latestVitals.bp}</span>
          </div>
          <VitalSparkline data={bpSparklineData} color="#E74C3C" />
        </Card>

        <Card className="p-4 border border-[var(--color-border)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-[var(--color-muted)] uppercase tracking-wider block">Blood Sugar</span>
            <span className="text-lg font-extrabold text-[var(--color-text)] font-display block mt-1">{latestVitals.sugar}</span>
          </div>
          <VitalSparkline data={sugarSparklineData} color="#2ECC71" />
        </Card>

        <Card className="p-4 border border-[var(--color-border)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-[var(--color-muted)] uppercase tracking-wider block">Body Weight</span>
            <span className="text-lg font-extrabold text-[var(--color-text)] font-display block mt-1">{latestVitals.weight}</span>
          </div>
          <VitalSparkline data={weightSparklineData} color="#9B59B6" />
        </Card>

        <Card className="p-4 border border-[var(--color-border)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-[var(--color-muted)] uppercase tracking-wider block">Lab Tests</span>
            <span className="text-xs font-bold text-[var(--color-primary)] font-display block mt-1 leading-snug truncate max-w-[80px]">
              {labReports[0]?.name || 'No reports'}
            </span>
          </div>
          <Eye className="w-5 h-5 text-[var(--color-muted)]" />
        </Card>
      </section>

      {/* Line Chart */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Vitals Trends</h3>
        <HealthTrendChart vitals={vitals} />
      </section>

      {/* Adherence stacked Bar chart */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Medication Adherence</h3>
        <AdherenceBar weeklyAdherence={weeklyAdherence} />
      </section>

      {/* Lab Reports Grid */}
      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Lab Records</h3>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<UploadCloud className="w-4 h-4" />}
            onClick={() => setUploadModalOpen(true)}
          >
            Upload Report
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {labReports.map((report) => (
            <Card key={report.id} className="p-4 border border-[var(--color-border)]">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-extrabold text-[var(--color-text)] font-display">
                    {report.name}
                  </h4>
                  <p className="text-[10px] text-[var(--color-muted)] font-semibold mt-0.5">
                    {report.labName} • Scanned {report.date}
                  </p>
                </div>
                <Badge variant="success" size="sm">Scanned ✓</Badge>
              </div>

              {/* Extracted Key/Values summary */}
              <div className="grid grid-cols-2 gap-4 mt-3 bg-[var(--color-surface)] p-2.5 rounded-lg border border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-secondary)]">
                {Object.entries(report.extractedData).slice(0, 2).map(([key, val]) => (
                  <div key={key}>
                    <span className="text-[9px] text-[var(--color-muted)] block uppercase font-bold">{key}</span>
                    <span className={`font-bold ${val.status === 'high' ? 'text-[var(--color-danger)]' : 'text-[var(--color-text)]'}`}>
                      {val.value} {val.unit}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Goals with Progress Bars */}
      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Active Goals</h3>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setAddGoalModalOpen(true)}
          >
            Create Goal
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {goals.map((goal) => {
            const pct = Math.min((goal.current / goal.target) * 100, 100);
            return (
              <Card key={goal.id} className="p-4 border border-[var(--color-border)] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="text-2xl w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    {goal.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-extrabold text-[var(--color-text)] font-display capitalize">
                      {goal.type} Goal
                    </h4>
                    <p className="text-[10px] text-[var(--color-muted)] font-semibold mt-0.5">
                      Progress: {goal.current} / {goal.target} {goal.unit}
                    </p>
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-2 border border-[var(--color-border)]/50">
                      <div
                        className="bg-[var(--color-secondary)] h-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  className="px-2"
                  onClick={() => handleIncrementGoal(goal.id, goal.current, goal.target)}
                  aria-label="Increment goal progress"
                >
                  <Plus className="w-4.5 h-4.5" />
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Upload Lab Report Modal */}
      <Modal isOpen={uploadModalOpen} onClose={() => setUploadModalOpen(false)} title="Upload Lab Diagnostic PDF">
        <form onSubmit={handleUploadReport} className="space-y-4">
          <Input
            label="Report Title"
            placeholder="e.g. Thyroid Panel (TSH)"
            value={reportName}
            onChange={(e) => setReportName(e.target.value)}
          />
          <Input
            label="Diagnostic Lab / Provider Name"
            placeholder="e.g. Dr. Lal PathLabs"
            value={labName}
            onChange={(e) => setLabName(e.target.value)}
          />

          <div className="border-2 border-dashed border-[var(--color-border)] hover:border-[var(--color-primary)] p-8 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
            <UploadCloud className="w-10 h-10 text-[var(--color-muted)] mb-2" />
            <span className="text-xs font-bold text-[var(--color-text)]">Select Lab PDF File</span>
            <span className="text-[10px] text-[var(--color-muted)] font-semibold mt-0.5">Max size 8MB</span>
          </div>

          <div className="flex gap-3 justify-end pt-3 border-t border-[var(--color-border)]">
            <Button variant="ghost" type="button" onClick={() => setUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" type="submit" isLoading={isUploading}>
              Analyze Report
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Goal Modal */}
      <Modal isOpen={addGoalModalOpen} onClose={() => setAddGoalModalOpen(false)} title="Create New Health Goal">
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[var(--color-text-secondary)]">Goal Type</label>
              <select
                className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none"
                value={goalType}
                onChange={(e) => {
                  const val = e.target.value;
                  setGoalType(val);
                  if (val === 'steps') { setGoalUnit('steps/day'); setGoalIcon('🦶'); }
                  else if (val === 'water') { setGoalUnit('L/day'); setGoalIcon('💧'); }
                  else if (val === 'sleep') { setGoalUnit('hours'); setGoalIcon('😴'); }
                  else { setGoalUnit('kg'); setGoalIcon('⚖️'); }
                }}
              >
                <option value="steps">Steps Tracker</option>
                <option value="water">Water Intake</option>
                <option value="sleep">Sleep Target</option>
                <option value="weight">Body Weight</option>
              </select>
            </div>
            <Input
              label="Target Threshold"
              type="number"
              placeholder="e.g. 10000"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
            />
          </div>

          <div className="flex gap-3 justify-end pt-3 border-t border-[var(--color-border)]">
            <Button variant="ghost" type="button" onClick={() => setAddGoalModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" type="submit">
              Start Goal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
