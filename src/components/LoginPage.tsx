'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { USER_ACCOUNTS, authenticateUser } from '@/lib/auth';
import { APP_META } from '@/lib/initial-data';
import { UserAccount } from '@/types/timetable';

interface LoginPageProps {
  onLogin: (user: UserAccount) => void;
  adminDisplayName: string;
}

export function LoginPage({ onLogin, adminDisplayName }: LoginPageProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim() || !password) {
      setError('Please enter both your email/username and password.');
      return;
    }

    const user = authenticateUser(identifier, password);
    if (!user) {
      setError(
        'Invalid email/username or password. Please check your credentials or select a demo profile below.'
      );
      return;
    }

    if (rememberMe) {
      try {
        localStorage.setItem('classrescue_last_email', user.email);
      } catch {
        // ignore storage errors
      }
    }

    onLogin(
      user.role === 'admin' ? { ...user, name: adminDisplayName } : user
    );
  };

  const quickFill = (account: UserAccount) => {
    setIdentifier(account.email);
    setPassword(account.password);
    setError(null);
  };

  const roleBadgeStyle = (role: UserAccount['role']) => {
    if (role === 'admin') {
      return 'bg-electric-50 text-electric-700 ring-electric-200';
    }
    if (role === 'faculty') {
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    }
    return 'bg-amber-50 text-amber-800 ring-amber-200';
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-12">
      {/* Left Branded Panel */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-navy-950 p-8 text-white lg:col-span-5 lg:p-12">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-electric-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-600 text-white shadow-lg shadow-electric-600/30">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xl font-bold tracking-tight">
                {APP_META.name}
              </div>
              <div className="text-xs font-medium text-slate-400">
                {APP_META.tagline}
              </div>
            </div>
          </div>

          <h1 className="mt-10 text-3xl font-bold leading-tight tracking-tight text-white lg:text-4xl">
            Smart timetable rescue &amp; leave management for your college.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            Role-based portal for administrators, senior faculty, and teachers
            to request absences, flag crucial days with no substitutes, and
            approve clash-free substitutions instantly.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-electric-200">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Admin Approval &amp; Crucial-Day Alerts
                </p>
                <p className="text-xs text-slate-400">
                  Instant alerts when no substitute teacher is available, with
                  approve/reject controls.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-emerald-300">
                <UserCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Explainable Teacher Substitution
                </p>
                <p className="text-xs text-slate-400">
                  Automatically selects the best free substitute and explains
                  why that teacher was chosen.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-300">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Multi-Profile Workspace
                </p>
                <p className="text-xs text-slate-400">
                  Dedicated views for Admin ({adminDisplayName}), Faculty, and
                  Teachers — 100% local engine.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-10 flex items-center gap-2.5 border-t border-white/10 pt-5 text-xs text-slate-400">
          <GraduationCap className="h-4 w-4 text-electric-500" />
          <span>
            {APP_META.department} · {APP_META.college}
          </span>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex flex-col items-center justify-center px-6 py-10 lg:col-span-7 lg:px-12">
        <div className="w-full max-w-md">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Sign in to ClassRescue
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Enter your institutional email and password to access your portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Email or Name
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError(null);
                  }}
                  placeholder="admin@classrescue.edu"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-500"
                />
                Remember my email on this device
              </label>
              <span className="font-medium text-slate-400">
                Local Demo Auth
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-electric-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-electric-600/25 transition-colors hover:bg-electric-700"
            >
              Sign In
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Quick Demo Accounts (Click to Fill)
              </h3>
              <span className="text-[11px] text-slate-400">
                Password included
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {USER_ACCOUNTS.map((account) => {
                const displayName =
                  account.role === 'admin' ? adminDisplayName : account.name;
                return (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => quickFill(account)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-left transition-colors hover:border-electric-200 hover:bg-electric-50/60"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
                        {account.initials}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {displayName}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${roleBadgeStyle(
                              account.role
                            )}`}
                          >
                            {account.roleLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {account.email} ·{' '}
                          <span className="font-mono text-slate-600">
                            {account.password}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-electric-600">
                      Fill
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
