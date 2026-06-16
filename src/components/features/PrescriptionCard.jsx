import React from 'react';
import { FileText, Printer, ShieldCheck, QrCode } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { toast } from 'react-hot-toast';

export default function PrescriptionCard({
  prescriptionId = 'PRE-48201',
  doctorName = 'Dr. Priya Sharma',
  specialty = 'Cardiologist',
  hospital = 'Apollo Hospital, Delhi',
  patientName = 'Rajesh Kumar',
  patientAge = 61,
  patientGender = 'Male',
  date = new Date().toISOString().split('T')[0],
  medications = [
    { name: 'Metformin', dosage: '500mg', instruction: 'Twice daily - After meals', duration: '3 months' },
    { name: 'Amlodipine', dosage: '5mg', instruction: 'Once daily - Before breakfast', duration: '3 months' },
  ],
}) {
  const handlePrint = () => {
    toast.success('Preparing prescription print queue...', { icon: '🖨️' });
  };

  return (
    <Card className="border border-[var(--color-border)] bg-[var(--color-card)] relative overflow-hidden flex flex-col p-6 max-w-lg mx-auto shadow-[var(--shadow-md)]">
      {/* Visual RX watermark */}
      <div className="absolute top-10 right-8 text-[120px] font-extrabold text-slate-100 dark:text-slate-800 select-none pointer-events-none font-display">
        Rx
      </div>

      {/* Hospital / Doctor Header */}
      <div className="flex justify-between items-start border-b-2 border-[var(--color-primary)] pb-4 mb-4">
        <div>
          <h3 className="text-lg font-extrabold text-[var(--color-text)] font-display">{doctorName}</h3>
          <p className="text-xs text-[var(--color-primary)] font-bold uppercase tracking-wider">{specialty}</p>
          <p className="text-[10px] text-[var(--color-muted)] font-semibold mt-0.5">{hospital}</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] px-2 py-0.5 bg-green-100 text-green-700 font-bold rounded-md uppercase tracking-wider flex items-center gap-1 border border-green-200">
            <ShieldCheck className="w-3.5 h-3.5" /> Digitally Signed
          </span>
          <p className="text-xs font-bold text-[var(--color-text-secondary)] mt-2">ID: {prescriptionId}</p>
          <p className="text-[10px] text-[var(--color-muted)] font-semibold">Date: {date}</p>
        </div>
      </div>

      {/* Patient Details */}
      <div className="bg-[var(--color-surface)] p-3 rounded-lg border border-[var(--color-border)] grid grid-cols-3 gap-2 text-xs mb-5 font-semibold text-[var(--color-text-secondary)]">
        <div>
          <span className="text-[10px] text-[var(--color-muted)] block uppercase font-bold">Patient</span>
          <span className="text-[var(--color-text)] font-bold">{patientName}</span>
        </div>
        <div>
          <span className="text-[10px] text-[var(--color-muted)] block uppercase font-bold">Age / Sex</span>
          <span className="text-[var(--color-text)] font-bold">{patientAge} yrs / {patientGender}</span>
        </div>
        <div>
          <span className="text-[10px] text-[var(--color-muted)] block uppercase font-bold">Ref No.</span>
          <span className="text-[var(--color-text)] font-bold">REF-89402</span>
        </div>
      </div>

      {/* Rx Symbol & Medication List */}
      <div className="flex-1 mb-6">
        <span className="text-2xl font-extrabold text-[var(--color-primary)] font-display block mb-3">Rx</span>
        
        <div className="space-y-4">
          {medications.map((med, index) => (
            <div key={index} className="flex justify-between items-start border-b border-[var(--color-border)]/50 pb-3">
              <div>
                <span className="font-bold text-sm text-[var(--color-text)] flex items-center gap-2">
                  <span className="text-[10px] text-[var(--color-muted)] font-semibold">{index + 1}.</span>
                  {med.name}
                </span>
                <p className="text-xs text-[var(--color-text-secondary)] font-medium mt-1 pl-4">
                  {med.instruction}
                </p>
              </div>
              <div className="text-right text-xs">
                <span className="font-bold text-[var(--color-text)]">{med.dosage}</span>
                <p className="text-[10px] text-[var(--color-muted)] font-semibold mt-1">{med.duration}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom QR Code & Signature Footer */}
      <div className="flex items-end justify-between border-t border-[var(--color-border)] pt-4 mt-auto">
        <div className="flex items-center gap-3">
          <div className="p-1 bg-slate-100 rounded border border-slate-200">
            <QrCode className="w-12 h-12 text-slate-700" />
          </div>
          <div className="text-[9px] text-[var(--color-muted)] font-semibold max-w-[120px]">
            Scan to verify prescription validity on the secure health portal.
          </div>
        </div>

        <div className="text-right">
          <div className="h-8 flex items-center justify-end">
            {/* Signature Doodle */}
            <svg className="w-24 h-6 text-[var(--color-primary)]" viewBox="0 0 100 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M5 15 C 20 5, 40 18, 50 10 C 60 2, 70 8, 80 5 C 90 2, 95 10, 99 8" />
            </svg>
          </div>
          <span className="text-[9px] text-[var(--color-muted)] block font-bold uppercase tracking-wider border-t border-slate-300 pt-1">
            Authorized Signature
          </span>
        </div>
      </div>

      {/* Action CTA */}
      <div className="mt-6 flex gap-3">
        <Button variant="secondary" className="flex-1" leftIcon={<Printer className="w-4 h-4" />} onClick={handlePrint}>
          Print Prescription
        </Button>
      </div>
    </Card>
  );
}
