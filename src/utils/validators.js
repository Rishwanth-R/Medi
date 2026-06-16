import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email or phone is required').email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
});

export const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60, 'Name is too long'),
  dob: z.string().min(1, 'Date of birth is required'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').max(15, 'Phone number is too long'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must include an uppercase letter')
    .regex(/[0-9]/, 'Must include a number'),
  role: z.enum(['patient', 'doctor'], { errorMap: () => ({ message: 'Please select a role' }) }),
  terms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
});

export const addMedicineSchema = z.object({
  name: z.string().min(1, 'Medicine name is required'),
  genericName: z.string().optional(),
  dosage: z.number().min(0.1, 'Dosage is required'),
  unit: z.enum(['mg', 'ml', 'mcg', 'units', 'drops', 'IU']),
  frequency: z.enum(['once', 'twice', 'thrice', 'custom']),
  times: z.array(z.string()).min(1, 'At least one time is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().nullable().optional(),
  foodInstruction: z.enum(['before', 'after', 'with']),
  category: z.enum(['tablet', 'capsule', 'syrup', 'injection', 'drops']),
  color: z.string().optional(),
  notes: z.string().optional(),
});

export const appointmentSchema = z.object({
  symptoms: z.string().optional(),
  notes: z.string().optional(),
  type: z.enum(['in-person', 'video', 'home']),
  duration: z.number().min(15).max(60),
  paymentMethod: z.enum(['card', 'upi', 'cash']).optional(),
});

export const vitalReadingSchema = z.object({
  systolic: z.number().min(60).max(250).optional(),
  diastolic: z.number().min(40).max(150).optional(),
  pulse: z.number().min(40).max(200).optional(),
  fasting: z.number().min(30).max(500).optional(),
  postMeal: z.number().min(30).max(500).optional(),
  weight: z.number().min(20).max(300).optional(),
  notes: z.string().optional(),
});

export function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  
  if (score <= 1) return { level: 1, label: 'Weak', color: '#E74C3C' };
  if (score <= 2) return { level: 2, label: 'Fair', color: '#F39C12' };
  if (score <= 3) return { level: 3, label: 'Good', color: '#1B6CA8' };
  return { level: 4, label: 'Strong', color: '#2ECC71' };
}
