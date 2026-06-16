import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const mockDoctors = [
  {
    id: 'doc_001', name: 'Dr. Priya Sharma', specialty: 'Cardiologist', hospital: 'Apollo Hospital, Delhi',
    rating: 4.8, reviews: 234, experience: 15, fee: 800, gender: 'female',
    avatar: null, verified: true, availableToday: true,
    bio: 'Dr. Priya Sharma is a renowned cardiologist with over 15 years of experience in treating complex heart conditions. She specializes in interventional cardiology and preventive heart care.',
    qualifications: ['MBBS - AIIMS Delhi', 'MD - Cardiology, PGI Chandigarh', 'DM - Interventional Cardiology'],
    languages: ['English', 'Hindi', 'Punjabi'],
    specializations: ['Interventional Cardiology', 'Heart Failure', 'Preventive Cardiology', 'Echocardiography'],
    education: [
      { year: '2005', degree: 'MBBS', institution: 'AIIMS, New Delhi' },
      { year: '2009', degree: 'MD Cardiology', institution: 'PGI, Chandigarh' },
      { year: '2012', degree: 'DM Interventional Cardiology', institution: 'AIIMS, New Delhi' },
    ],
    availability: {
      mon: ['09:00', '09:30', '10:00', '10:30', '14:00', '14:30', '15:00'],
      tue: ['09:00', '09:30', '10:00', '14:00', '14:30'],
      wed: ['09:00', '09:30', '10:00', '10:30', '11:00'],
      thu: ['14:00', '14:30', '15:00', '15:30'],
      fri: ['09:00', '09:30', '10:00', '10:30', '14:00'],
      sat: ['10:00', '10:30', '11:00'],
      sun: [],
    },
    patientReviews: [
      { name: 'Amit P.', rating: 5, date: '2024-05-10', text: 'Excellent doctor. Very thorough and caring. Explained everything clearly.' },
      { name: 'Sunita R.', rating: 5, date: '2024-04-22', text: 'Dr. Sharma saved my father\'s life. Forever grateful.' },
      { name: 'Rahul K.', rating: 4, date: '2024-03-15', text: 'Good consultation but had to wait a bit longer than expected.' },
    ],
  },
  {
    id: 'doc_002', name: 'Dr. Arjun Patel', specialty: 'General Physician', hospital: 'Max Healthcare, Mumbai',
    rating: 4.6, reviews: 567, experience: 10, fee: 500, gender: 'male',
    avatar: null, verified: true, availableToday: true,
    bio: 'Dr. Arjun Patel is a trusted general physician known for his patient-centric approach and expertise in managing chronic conditions.',
    qualifications: ['MBBS - Grant Medical College', 'MD - Internal Medicine'],
    languages: ['English', 'Hindi', 'Gujarati', 'Marathi'],
    specializations: ['Internal Medicine', 'Diabetes Management', 'Hypertension', 'Preventive Health'],
    education: [
      { year: '2010', degree: 'MBBS', institution: 'Grant Medical College, Mumbai' },
      { year: '2014', degree: 'MD Internal Medicine', institution: 'KEM Hospital, Mumbai' },
    ],
    availability: {
      mon: ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00'],
      tue: ['09:00', '09:30', '10:00', '10:30', '14:00', '14:30', '15:00'],
      wed: ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00'],
      thu: ['09:00', '09:30', '10:00', '14:00', '14:30', '15:00', '15:30'],
      fri: ['09:00', '09:30', '10:00', '10:30', '14:00', '14:30'],
      sat: ['10:00', '10:30', '11:00', '11:30'],
      sun: [],
    },
    patientReviews: [
      { name: 'Neha S.', rating: 5, date: '2024-05-15', text: 'Very patient and attentive. Best GP I\'ve visited.' },
      { name: 'Vikram M.', rating: 4, date: '2024-04-20', text: 'Good diagnosis. Medicines worked well.' },
    ],
  },
  {
    id: 'doc_003', name: 'Dr. Meera Reddy', specialty: 'Dermatologist', hospital: 'Fortis Hospital, Bangalore',
    rating: 4.9, reviews: 189, experience: 12, fee: 700, gender: 'female',
    avatar: null, verified: true, availableToday: false,
    bio: 'Dr. Meera Reddy is a leading dermatologist specializing in cosmetic dermatology and skin cancer treatment.',
    qualifications: ['MBBS - Bangalore Medical College', 'MD Dermatology - NIMHANS'],
    languages: ['English', 'Hindi', 'Telugu', 'Kannada'],
    specializations: ['Cosmetic Dermatology', 'Skin Cancer', 'Hair Loss Treatment', 'Acne Management'],
    education: [
      { year: '2008', degree: 'MBBS', institution: 'Bangalore Medical College' },
      { year: '2012', degree: 'MD Dermatology', institution: 'NIMHANS, Bangalore' },
    ],
    availability: {
      mon: ['10:00', '10:30', '11:00', '15:00', '15:30'],
      tue: ['10:00', '10:30', '11:00'],
      wed: [],
      thu: ['10:00', '10:30', '11:00', '15:00', '15:30', '16:00'],
      fri: ['10:00', '10:30', '11:00'],
      sat: [],
      sun: [],
    },
    patientReviews: [
      { name: 'Ananya K.', rating: 5, date: '2024-05-01', text: 'Amazing results for my skin. Highly recommend!' },
    ],
  },
  {
    id: 'doc_004', name: 'Dr. Rajesh Gupta', specialty: 'Orthopedic', hospital: 'Medanta Hospital, Gurugram',
    rating: 4.7, reviews: 312, experience: 20, fee: 1000, gender: 'male',
    avatar: null, verified: true, availableToday: true,
    bio: 'Dr. Rajesh Gupta is one of India\'s top orthopedic surgeons, specializing in joint replacement and sports injuries.',
    qualifications: ['MBBS - Maulana Azad Medical College', 'MS Orthopedics - AIIMS', 'Fellowship - Royal College, UK'],
    languages: ['English', 'Hindi'],
    specializations: ['Joint Replacement', 'Sports Medicine', 'Spine Surgery', 'Trauma'],
    education: [
      { year: '2000', degree: 'MBBS', institution: 'Maulana Azad Medical College, Delhi' },
      { year: '2004', degree: 'MS Orthopedics', institution: 'AIIMS, New Delhi' },
      { year: '2007', degree: 'Fellowship', institution: 'Royal College of Surgeons, UK' },
    ],
    availability: {
      mon: ['09:00', '09:30', '10:00'],
      tue: ['09:00', '09:30', '14:00', '14:30'],
      wed: ['09:00', '09:30', '10:00', '10:30'],
      thu: [],
      fri: ['14:00', '14:30', '15:00'],
      sat: ['10:00', '10:30'],
      sun: [],
    },
    patientReviews: [
      { name: 'Suresh T.', rating: 5, date: '2024-04-28', text: 'Knee replacement was a success. Walking without pain now!' },
      { name: 'Kavita D.', rating: 5, date: '2024-03-10', text: 'Best orthopedic surgeon in Delhi NCR.' },
    ],
  },
  {
    id: 'doc_005', name: 'Dr. Aisha Khan', specialty: 'Neurologist', hospital: 'AIIMS, New Delhi',
    rating: 4.9, reviews: 145, experience: 18, fee: 1200, gender: 'female',
    avatar: null, verified: true, availableToday: false,
    bio: 'Dr. Aisha Khan is a distinguished neurologist at AIIMS, specializing in epilepsy, stroke, and neurodegenerative diseases.',
    qualifications: ['MBBS - JNMC, AMU', 'MD Neurology - AIIMS', 'DM Neurology - NIMHANS'],
    languages: ['English', 'Hindi', 'Urdu'],
    specializations: ['Epilepsy', 'Stroke', 'Parkinson\'s Disease', 'Headache Disorders'],
    education: [
      { year: '2002', degree: 'MBBS', institution: 'JNMC, AMU, Aligarh' },
      { year: '2006', degree: 'MD Medicine', institution: 'AIIMS, New Delhi' },
      { year: '2009', degree: 'DM Neurology', institution: 'NIMHANS, Bangalore' },
    ],
    availability: {
      mon: ['10:00', '10:30', '11:00', '11:30'],
      tue: [],
      wed: ['10:00', '10:30', '11:00', '15:00', '15:30'],
      thu: ['10:00', '10:30', '11:00'],
      fri: [],
      sat: ['10:00', '10:30'],
      sun: [],
    },
    patientReviews: [],
  },
  {
    id: 'doc_006', name: 'Dr. Vikram Singh', specialty: 'Pediatrician', hospital: 'Rainbow Children\'s Hospital, Hyderabad',
    rating: 4.8, reviews: 423, experience: 14, fee: 600, gender: 'male',
    avatar: null, verified: true, availableToday: true,
    bio: 'Dr. Vikram Singh is a caring pediatrician with expertise in neonatal care and childhood developmental disorders.',
    qualifications: ['MBBS - Osmania Medical College', 'MD Pediatrics - NIMS'],
    languages: ['English', 'Hindi', 'Telugu'],
    specializations: ['Neonatal Care', 'Child Development', 'Vaccination', 'Asthma in Children'],
    education: [
      { year: '2006', degree: 'MBBS', institution: 'Osmania Medical College, Hyderabad' },
      { year: '2010', degree: 'MD Pediatrics', institution: 'NIMS, Hyderabad' },
    ],
    availability: {
      mon: ['09:00', '09:30', '10:00', '10:30', '11:00', '16:00', '16:30', '17:00'],
      tue: ['09:00', '09:30', '10:00', '16:00', '16:30'],
      wed: ['09:00', '09:30', '10:00', '10:30'],
      thu: ['09:00', '09:30', '16:00', '16:30', '17:00'],
      fri: ['09:00', '09:30', '10:00'],
      sat: ['10:00', '10:30', '11:00', '11:30'],
      sun: [],
    },
    patientReviews: [
      { name: 'Lakshmi N.', rating: 5, date: '2024-05-12', text: 'So gentle with kids. My daughter loves visiting Dr. Vikram!' },
    ],
  },
  {
    id: 'doc_007', name: 'Dr. Sneha Joshi', specialty: 'Psychiatrist', hospital: 'Nanavati Hospital, Mumbai',
    rating: 4.7, reviews: 98, experience: 8, fee: 900, gender: 'female',
    avatar: null, verified: true, availableToday: true,
    bio: 'Dr. Sneha Joshi is a compassionate psychiatrist focusing on anxiety, depression, and stress management.',
    qualifications: ['MBBS - Seth GS Medical College', 'MD Psychiatry - KEM Hospital'],
    languages: ['English', 'Hindi', 'Marathi'],
    specializations: ['Anxiety Disorders', 'Depression', 'OCD', 'Stress Management'],
    education: [
      { year: '2012', degree: 'MBBS', institution: 'Seth GS Medical College, Mumbai' },
      { year: '2016', degree: 'MD Psychiatry', institution: 'KEM Hospital, Mumbai' },
    ],
    availability: {
      mon: ['11:00', '11:30', '14:00', '14:30', '15:00'],
      tue: ['11:00', '11:30', '14:00', '14:30'],
      wed: ['11:00', '11:30'],
      thu: ['14:00', '14:30', '15:00', '15:30'],
      fri: ['11:00', '11:30', '14:00'],
      sat: [],
      sun: [],
    },
    patientReviews: [],
  },
  {
    id: 'doc_008', name: 'Dr. Sanjay Verma', specialty: 'Gynecologist', hospital: 'Sir Ganga Ram Hospital, Delhi',
    rating: 4.6, reviews: 278, experience: 16, fee: 750, gender: 'male',
    avatar: null, verified: true, availableToday: false,
    bio: 'Dr. Sanjay Verma specializes in high-risk pregnancies and laparoscopic gynecological procedures.',
    qualifications: ['MBBS - MAMC, Delhi', 'MS OBG - Lady Hardinge Medical College'],
    languages: ['English', 'Hindi'],
    specializations: ['High-Risk Pregnancy', 'Laparoscopic Surgery', 'Infertility Treatment', 'PCOS'],
    education: [
      { year: '2004', degree: 'MBBS', institution: 'MAMC, New Delhi' },
      { year: '2008', degree: 'MS OBG', institution: 'Lady Hardinge Medical College' },
    ],
    availability: {
      mon: ['09:00', '09:30', '10:00', '10:30'],
      tue: ['09:00', '09:30'],
      wed: ['09:00', '09:30', '10:00', '14:00', '14:30'],
      thu: ['09:00', '09:30', '10:00'],
      fri: ['14:00', '14:30', '15:00'],
      sat: [],
      sun: [],
    },
    patientReviews: [],
  },
];

const defaultAppointments = [
  {
    id: 'apt_001', doctorId: 'doc_001', doctorName: 'Dr. Priya Sharma',
    specialty: 'Cardiologist', clinic: 'Apollo Hospital, Delhi',
    date: (() => { const d = new Date(); d.setDate(d.getDate() + 2); return d.toISOString().split('T')[0]; })(),
    time: '10:00', duration: 30,
    type: 'in-person', status: 'upcoming',
    symptoms: 'Regular checkup, mild chest discomfort',
    notes: '', attachments: [], fee: 800, paymentStatus: 'paid',
  },
  {
    id: 'apt_002', doctorId: 'doc_002', doctorName: 'Dr. Arjun Patel',
    specialty: 'General Physician', clinic: 'Max Healthcare, Mumbai',
    date: (() => { const d = new Date(); d.setDate(d.getDate() + 5); return d.toISOString().split('T')[0]; })(),
    time: '14:30', duration: 15,
    type: 'video', status: 'upcoming',
    symptoms: 'Follow-up for diabetes management',
    notes: 'Bring latest HbA1c report', attachments: [], fee: 500, paymentStatus: 'pending',
  },
];

const useAppointmentStore = create(
  persist(
    (set, get) => ({
      appointments: defaultAppointments,
      doctors: mockDoctors,
      bookingStep: 1,
      selectedDoctor: null,
      selectedSlot: null,
      bookingDetails: {},
      searchFilters: {
        specialty: '',
        availability: 'any',
        consultationType: 'all',
        rating: 0,
        gender: 'any',
      },

      setBookingStep: (step) => set({ bookingStep: step }),

      selectDoctor: (doctor) => set({ selectedDoctor: doctor, bookingStep: 2 }),

      selectSlot: (date, time) => set({
        selectedSlot: { date, time },
        bookingStep: 3,
      }),

      setBookingDetails: (details) => set({ bookingDetails: details }),

      setSearchFilters: (filters) => set((state) => ({
        searchFilters: { ...state.searchFilters, ...filters },
      })),

      searchDoctors: (query = '') => {
        const { searchFilters, doctors } = get();
        let filtered = [...doctors];

        if (query) {
          const q = query.toLowerCase();
          filtered = filtered.filter(d =>
            d.name.toLowerCase().includes(q) ||
            d.specialty.toLowerCase().includes(q) ||
            d.hospital.toLowerCase().includes(q)
          );
        }

        if (searchFilters.specialty) {
          filtered = filtered.filter(d =>
            d.specialty.toLowerCase() === searchFilters.specialty.toLowerCase()
          );
        }

        if (searchFilters.availability === 'today') {
          filtered = filtered.filter(d => d.availableToday);
        }

        if (searchFilters.rating > 0) {
          filtered = filtered.filter(d => d.rating >= searchFilters.rating);
        }

        if (searchFilters.gender !== 'any') {
          filtered = filtered.filter(d => d.gender === searchFilters.gender);
        }

        return filtered;
      },

      bookAppointment: async (details) => {
        await new Promise(resolve => setTimeout(resolve, 1200));

        const newAppointment = {
          id: 'apt_' + Date.now(),
          doctorId: details.doctorId,
          doctorName: details.doctorName,
          specialty: details.specialty,
          clinic: details.clinic,
          date: details.date,
          time: details.time,
          duration: details.duration || 30,
          type: details.type || 'in-person',
          status: 'upcoming',
          symptoms: details.symptoms || '',
          notes: details.notes || '',
          attachments: [],
          fee: details.fee,
          paymentStatus: 'paid',
        };

        set((state) => ({
          appointments: [...state.appointments, newAppointment],
          bookingStep: 1,
          selectedDoctor: null,
          selectedSlot: null,
          bookingDetails: {},
        }));

        return newAppointment;
      },

      cancelAppointment: (id, reason) => {
        set((state) => ({
          appointments: state.appointments.map(a =>
            a.id === id ? { ...a, status: 'cancelled', cancelReason: reason } : a
          ),
        }));
      },

      getUpcoming: () => {
        return get().appointments
          .filter(a => a.status === 'upcoming')
          .sort((a, b) => new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time));
      },

      resetBooking: () => set({
        bookingStep: 1,
        selectedDoctor: null,
        selectedSlot: null,
        bookingDetails: {},
      }),
    }),
    {
      name: 'medicare-appointments',
      partialize: (state) => ({
        appointments: state.appointments,
      }),
    }
  )
);

export default useAppointmentStore;
