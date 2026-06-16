import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Mail, Lock, User, Calendar, Phone, Activity } from 'lucide-react';
import { loginSchema, signupSchema, getPasswordStrength } from '../utils/validators';
import useAuthStore from '../store/authStore';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { toast } from 'react-hot-toast';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('login'); // login or signup
  const { login, signup } = useAuthStore();
  const navigate = useNavigate();

  // 1. Login Form Setup
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isSubmitting: isLoginSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: false },
  });

  // 2. Signup Form Setup
  const {
    register: registerSignup,
    handleSubmit: handleSignupSubmit,
    watch: watchSignup,
    formState: { errors: signupErrors, isSubmitting: isSignupSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', dob: '', phone: '', email: '', password: '', role: 'patient', terms: false },
  });

  const signupPassword = watchSignup('password', '');
  const passwordStrength = getPasswordStrength(signupPassword);

  const onLogin = async (data) => {
    try {
      await login(data);
      toast.success('Successfully logged in!');
      navigate('/');
    } catch (e) {
      toast.error('Invalid credentials or sign in failed.');
    }
  };

  const onSignup = async (data) => {
    try {
      await signup(data);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (e) {
      toast.error('Sign up failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col md:flex-row">
      {/* Left Column — Branding and Aesthetic (ECG draw) */}
      <div className="md:w-1/2 bg-[var(--color-primary)] text-white p-8 flex flex-col justify-between items-center text-center relative overflow-hidden">
        {/* Abstract background blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--color-primary-light)]/20 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[var(--color-primary-dark)]/30 rounded-full filter blur-3xl pointer-events-none" />

        <div className="my-auto z-10 flex flex-col items-center">
          <HeartPulse className="w-16 h-16 text-[var(--color-accent)] animate-float" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-display mt-4 tracking-tight">
            MediCare
          </h1>
          <p className="text-sm md:text-base text-slate-200 mt-2 max-w-sm font-medium leading-relaxed">
            Your intelligent health companion. Manage prescriptions, track vitals, chat with AI, and consult doctors on a single screen.
          </p>

          {/* ECG Line Drawing SVG */}
          <div className="w-full max-w-xs mt-10">
            <svg
              className="w-full h-16 text-white/50"
              viewBox="0 0 100 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                d="M0,10 L30,10 L35,2 L40,18 L45,10 L50,10 L53,6 L56,14 L59,10 L100,10"
                style={{
                  strokeDasharray: 200,
                  strokeDashoffset: 200,
                  animation: 'ecg-draw 3s linear infinite',
                }}
              />
            </svg>
          </div>
        </div>

        <div className="text-[10px] text-white/40 mt-8 font-semibold tracking-wider uppercase z-10">
          © 2026 MediCare Inc. All Rights Reserved
        </div>
      </div>

      {/* Right Column — Forms */}
      <div className="md:w-1/2 flex items-center justify-center p-6 bg-[var(--color-surface)]">
        <Card className="w-full max-w-md p-8 border border-[var(--color-border)] shadow-[var(--shadow-lg)]">
          {/* Sign In / Sign Up tabs */}
          <div className="flex border-b border-[var(--color-border)] mb-6">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 pb-3 text-sm font-extrabold font-display border-b-2 transition-all ${
                activeTab === 'login'
                  ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                  : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('signup')}
              className={`flex-1 pb-3 text-sm font-extrabold font-display border-b-2 transition-all ${
                activeTab === 'signup'
                  ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                  : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Login Form Panel */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                leftIcon={<Mail className="w-4 h-4 text-[var(--color-muted)]" />}
                error={loginErrors.email?.message}
                {...registerLogin('email')}
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••"
                leftIcon={<Lock className="w-4 h-4 text-[var(--color-muted)]" />}
                error={loginErrors.password?.message}
                {...registerLogin('password')}
              />

              <div className="flex items-center justify-between py-1 text-xs">
                <label className="flex items-center gap-1.5 font-semibold text-[var(--color-text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    {...registerLogin('remember')}
                  />
                  Remember me
                </label>
                <a href="#forgot" className="text-[var(--color-primary)] font-bold hover:underline">
                  Forgot Password?
                </a>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full mt-4"
                isLoading={isLoginSubmitting}
              >
                Sign In
              </Button>
            </form>
          )}

          {/* Signup Form Panel */}
          {activeTab === 'signup' && (
            <form onSubmit={handleSignupSubmit(onSignup)} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="Rajesh Kumar"
                leftIcon={<User className="w-4 h-4 text-[var(--color-muted)]" />}
                error={signupErrors.name?.message}
                {...registerSignup('name')}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Date of Birth"
                  type="date"
                  error={signupErrors.dob?.message}
                  {...registerSignup('dob')}
                />
                <Input
                  label="Phone Number"
                  placeholder="98765 43210"
                  leftIcon={<Phone className="w-4 h-4 text-[var(--color-muted)]" />}
                  error={signupErrors.phone?.message}
                  {...registerSignup('phone')}
                />
              </div>

              <Input
                label="Email Address"
                type="email"
                placeholder="rajesh@example.com"
                leftIcon={<Mail className="w-4 h-4 text-[var(--color-muted)]" />}
                error={signupErrors.email?.message}
                {...registerSignup('email')}
              />

              <div>
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  leftIcon={<Lock className="w-4 h-4 text-[var(--color-muted)]" />}
                  error={signupErrors.password?.message}
                  {...registerSignup('password')}
                />
                {/* Strength Meter */}
                {signupPassword && (
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider mb-1">
                      <span className="text-[var(--color-muted)]">Password Strength:</span>
                      <span style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-0.5">
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="h-full flex-1 transition-colors duration-300"
                          style={{
                            backgroundColor:
                              idx < passwordStrength.level ? passwordStrength.color : 'var(--color-border)',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Role Select Card */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Join As</span>
                <div className="grid grid-cols-2 gap-3">
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      value="patient"
                      className="peer sr-only"
                      {...registerSignup('role')}
                    />
                    <div className="p-3 border border-[var(--color-border)] rounded-xl text-center peer-checked:border-[var(--color-primary)] peer-checked:bg-[var(--color-primary-light)]/5 peer-checked:text-[var(--color-primary)] font-bold text-xs hover:bg-[var(--color-surface)] transition-all">
                      Patient
                    </div>
                  </label>
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      value="doctor"
                      className="peer sr-only"
                      {...registerSignup('role')}
                    />
                    <div className="p-3 border border-[var(--color-border)] rounded-xl text-center peer-checked:border-[var(--color-primary)] peer-checked:bg-[var(--color-primary-light)]/5 peer-checked:text-[var(--color-primary)] font-bold text-xs hover:bg-[var(--color-surface)] transition-all">
                      Doctor / Provider
                    </div>
                  </label>
                </div>
                {signupErrors.role && (
                  <p className="text-[10px] text-[var(--color-danger)] font-bold mt-1">{signupErrors.role.message}</p>
                )}
              </div>

              <div className="py-1">
                <label className="flex items-start gap-2 text-xs text-[var(--color-text-secondary)] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    {...registerSignup('terms')}
                  />
                  <span>
                    I agree to the{' '}
                    <a href="#terms" className="text-[var(--color-primary)] font-bold hover:underline">
                      Terms of Service
                    </a>{' '}
                    and{' '}
                    <a href="#privacy" className="text-[var(--color-primary)] font-bold hover:underline">
                      Privacy Policy
                    </a>
                  </span>
                </label>
                {signupErrors.terms && (
                  <p className="text-[10px] text-[var(--color-danger)] font-bold mt-1">{signupErrors.terms.message}</p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full mt-2"
                isLoading={isSignupSubmitting}
              >
                Create Account
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
