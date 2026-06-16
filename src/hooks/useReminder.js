import { useState, useEffect } from 'react';
import useMedicineStore from '../store/medicineStore';
import { parse, isAfter, addMinutes, format } from 'date-fns';
import { toast } from 'react-hot-toast';

export default function useReminder() {
  const { medicines, getTodayReminders, markTaken } = useMedicineStore();
  const [reminders, setReminders] = useState([]);
  const [nextDose, setNextDose] = useState(null);

  useEffect(() => {
    const checkReminders = () => {
      const todayReminders = getTodayReminders();
      setReminders(todayReminders);

      const now = new Date();
      const currentTimeStr = format(now, 'HH:mm');

      let soonest = null;
      let minDiff = Infinity;

      todayReminders.forEach((reminder) => {
        if (reminder.status === 'upcoming') {
          const [hours, minutes] = reminder.time.split(':').map(Number);
          const doseTime = new Date();
          doseTime.setHours(hours, minutes, 0, 0);

          if (isAfter(doseTime, now)) {
            const diff = doseTime - now;
            if (diff < minDiff) {
              minDiff = diff;
              soonest = reminder;
            }
          } else {
            // It's late! If the dose was due in the past 2 hours and still upcoming, notify
            const hoursPast = (now - doseTime) / (1000 * 60 * 60);
            if (hoursPast < 2 && !reminder.notified) {
              toast.error(`Medication Alert: It is time to take ${reminder.medicineName} (${reminder.dosage})!`, {
                id: `reminder-${reminder.medicineId}-${reminder.time}`,
                duration: 6000,
              });
              reminder.notified = true; // Temporary in-memory flag
            }
          }
        }
      });

      setNextDose(soonest);
    };

    checkReminders();
    const interval = setInterval(checkReminders, 15000); // Check every 15 seconds
    return () => clearInterval(interval);
  }, [medicines, getTodayReminders]);

  return {
    reminders,
    nextDose,
  };
}
