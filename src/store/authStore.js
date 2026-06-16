import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      token: null,
      theme: 'light',
      elderlyMode: false,
      reduceMotion: false,
      fontSize: 'normal',

      login: async (credentials) => {
        // Mock login — simulate API call
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const mockUser = {
          id: 'usr_001',
          name: credentials.email === 'doctor@medicare.com' ? 'Dr. Sarah Mitchell' : 'Rajesh Kumar',
          email: credentials.email,
          phone: '+91 98765 43210',
          avatar: null,
          dob: '1965-03-15',
          bloodType: 'B+',
          allergies: ['Penicillin', 'Sulfa drugs'],
          conditions: ['Type 2 Diabetes', 'Hypertension'],
          role: credentials.email === 'doctor@medicare.com' ? 'doctor' : 'patient',
          elderlyMode: false,
          emergencyContacts: [
            { name: 'Priya Kumar', relationship: 'Spouse', phone: '+91 98765 43211' },
            { name: 'Amit Kumar', relationship: 'Son', phone: '+91 98765 43212' },
          ],
          primaryHospital: 'Apollo Hospital, Delhi',
        };

        // Auto-detect elderly mode
        const age = new Date().getFullYear() - new Date(mockUser.dob).getFullYear();
        if (age > 60) {
          mockUser.elderlyMode = true;
        }

        set({
          user: mockUser,
          isAuthenticated: true,
          token: 'mock_jwt_token_' + Date.now(),
          elderlyMode: mockUser.elderlyMode,
        });

        return mockUser;
      },

      signup: async (data) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const age = new Date().getFullYear() - new Date(data.dob).getFullYear();
        const isElderly = age > 60;

        const newUser = {
          id: 'usr_' + Date.now(),
          name: data.name,
          email: data.email,
          phone: data.phone,
          avatar: null,
          dob: data.dob,
          bloodType: '',
          allergies: [],
          conditions: [],
          role: data.role || 'patient',
          elderlyMode: isElderly,
          emergencyContacts: [],
          primaryHospital: '',
        };

        set({
          user: newUser,
          isAuthenticated: true,
          token: 'mock_jwt_token_' + Date.now(),
          elderlyMode: isElderly,
        });

        return newUser;
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          token: null,
        });
      },

      updateProfile: (data) => {
        set((state) => ({
          user: { ...state.user, ...data },
        }));
      },

      setTheme: (theme) => {
        set({ theme });
        if (theme === 'dark') {
          document.documentElement.setAttribute('data-theme', 'dark');
        } else if (theme === 'light') {
          document.documentElement.removeAttribute('data-theme');
        } else {
          // System preference
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          if (prefersDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
          } else {
            document.documentElement.removeAttribute('data-theme');
          }
        }
      },

      setElderlyMode: (enabled) => {
        set({ elderlyMode: enabled });
        if (enabled) {
          document.body.setAttribute('data-elderly', 'true');
        } else {
          document.body.removeAttribute('data-elderly');
        }
      },

      setReduceMotion: (enabled) => {
        set({ reduceMotion: enabled });
        if (enabled) {
          document.body.setAttribute('data-reduce-motion', 'true');
        } else {
          document.body.removeAttribute('data-reduce-motion');
        }
      },

      setFontSize: (size) => {
        set({ fontSize: size });
        const sizeMap = { small: '14px', normal: '16px', large: '18px', 'extra-large': '20px' };
        document.documentElement.style.fontSize = sizeMap[size] || '16px';
      },
    }),
    {
      name: 'medicare-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        token: state.token,
        theme: state.theme,
        elderlyMode: state.elderlyMode,
        reduceMotion: state.reduceMotion,
        fontSize: state.fontSize,
      }),
    }
  )
);

export default useAuthStore;
