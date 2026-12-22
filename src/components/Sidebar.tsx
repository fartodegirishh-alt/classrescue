'use client';

import React from 'react';
import {
  Building2,
  CalendarClock,
  CalendarOff,
  History,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { APP_META } from '@/lib/initial-data';
import { NavSection, UserAccount } from '@/types/timetable';

interface SidebarProps {
  currentUser: UserAccount;
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  activeDisruptionsCount: number;
  pendingLeavesCount: number;
  historyCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSignOut: () => void;
}

const ALL_NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'timetable', label: 'Weekly Timetable', icon: CalendarClock },
  { id: 'spaces', label: 'Labs & Classrooms', icon: Building2 },
  { id: 'leaves', label: 'Leave Requests', icon: CalendarOff },
  {
    id: 'disruption',
    label: 'Disruption Centre',
    icon: ShieldAlert,
    adminOnly: true,
  },
  { id: 'history', label: 'Resolution History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  currentUser,
  activeSection,
  onSelectSection,
  activeDisruptionsCount,
  pendingLeavesCount,
  historyCount,
  mobileOpen,
  onCloseMobile,
  onSignOut,
}: SidebarProps) {
  const isAdmin = currentUser.role === 'admin';
  const navItems = ALL_NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-navy-950 text-slate-300">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric-600 text-white shadow-sm shadow-electric-600/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-semibold tracking-tight text-white">
              {APP_META.name}
            </div>
            <div className="text-[11px] font-medium text-slate-400">
              {APP_META.tagline}
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Menu */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Main Menu
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-electric-600 text-white shadow-sm shadow-electric-600/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                {item.id === 'leaves' && !isAdmin
                  ? 'Request Leave'
                  : item.label}
              </span>
              {item.id === 'leaves' && pendingLeavesCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {pendingLeavesCount}
                </span>
              )}
              {item.id === 'disruption' && activeDisruptionsCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {activeDisruptionsCount}
                </span>
              )}
              {item.id === 'history' && historyCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {historyCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Signed-in User Card + Sign Out */}
      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-navy-900/90 p-3.5 ring-1 ring-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-electric-600/25 text-xs font-bold text-electric-200 ring-1 ring-electric-500/30">
              {currentUser.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                {currentUser.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {currentUser.roleLabel}
              </p>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400">
            {APP_META.department} · {APP_META.college}
          </p>
          <button
            type="button"
            onClick={onSignOut}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out / Switch Profile
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
