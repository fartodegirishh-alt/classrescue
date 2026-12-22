'use client';

import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

interface StatsCardsProps {
  totalClasses: number;
  activeDisruptions: number;
  resolvedClasses: number;
  timetableConflicts: number;
}

export function StatsCards({
  totalClasses,
  activeDisruptions,
  resolvedClasses,
  timetableConflicts,
}: StatsCardsProps) {
  const cards = [
    {
      label: 'Total Classes',
      value: totalClasses,
      hint: 'Scheduled for today (10 AM – 1 PM)',
      icon: BookOpen,
      iconBg: 'bg-electric-50 text-electric-600',
      valueColor: 'text-slate-900',
      borderAccent: 'hover:border-electric-200',
    },
    {
      label: 'Active Disruptions',
      value: activeDisruptions,
      hint:
        activeDisruptions === 0
          ? 'No unavailable resources reported'
          : 'Enforced across all subsequent updates',
      icon: AlertTriangle,
      iconBg:
        activeDisruptions > 0
          ? 'bg-red-50 text-red-600'
          : 'bg-slate-100 text-slate-600',
      valueColor: activeDisruptions > 0 ? 'text-red-600' : 'text-slate-900',
      borderAccent:
        activeDisruptions > 0
          ? 'border-red-200/80'
          : 'hover:border-slate-300',
    },
    {
      label: 'Resolved Classes',
      value: resolvedClasses,
      hint:
        resolvedClasses === 0
          ? 'Awaiting disruption updates'
          : 'Automatically rescheduled & verified',
      icon: CheckCircle2,
      iconBg:
        resolvedClasses > 0
          ? 'bg-emerald-50 text-emerald-600'
          : 'bg-slate-100 text-slate-600',
      valueColor: resolvedClasses > 0 ? 'text-emerald-700' : 'text-slate-900',
      borderAccent:
        resolvedClasses > 0
          ? 'border-emerald-200/80'
          : 'hover:border-slate-300',
    },
    {
      label: 'Timetable Conflicts',
      value: timetableConflicts,
      hint:
        timetableConflicts === 0
          ? 'Faculty, class & room checks passed'
          : 'Action required to resolve clashes',
      icon: ShieldCheck,
      iconBg:
        timetableConflicts === 0
          ? 'bg-emerald-50 text-emerald-600'
          : 'bg-red-50 text-red-600',
      valueColor:
        timetableConflicts === 0 ? 'text-emerald-700' : 'text-red-600',
      borderAccent:
        timetableConflicts === 0
          ? 'border-emerald-200/80'
          : 'border-red-200/80',
    },
  ];

  return (
    <section
      aria-label="Timetable statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all hover:shadow-card-hover ${card.borderAccent}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p
                  className={`mt-2 text-3xl font-bold tracking-tight tabular-nums ${card.valueColor}`}
                >
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">{card.hint}</p>
          </div>
        );
      })}
    </section>
  );
}
