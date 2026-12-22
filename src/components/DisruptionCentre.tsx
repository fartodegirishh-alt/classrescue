'use client';

import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Cpu,
  Loader2,
  RotateCcw,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { DEMO_SCENARIOS, formatSlotLabel } from '@/lib/initial-data';
import { ActiveDisruption, AnalysisApiResponse } from '@/types/timetable';

interface DisruptionCentreProps {
  message: string;
  onMessageChange: (val: string) => void;
  onSubmit: (overrideMessage?: string) => void;
  onResetDemo: () => void;
  isAnalysing: boolean;
  lastApiResponse: AnalysisApiResponse | null;
  activeDisruptions: ActiveDisruption[];
}

export function DisruptionCentre({
  message,
  onMessageChange,
  onSubmit,
  onResetDemo,
  isAnalysing,
  lastApiResponse,
  activeDisruptions,
}: DisruptionCentreProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isAnalysing) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric-50 text-electric-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Disruption Centre
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Describe the disruption in plain English. Parsed locally with zero
            external APIs while preserving prior timetable fixes.
          </p>
        </div>

        {/* Quick Demo Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isAnalysing}
            onClick={() => onSubmit(DEMO_SCENARIOS.patilLeave)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-electric-200 bg-electric-50 px-3 py-1.5 text-xs font-semibold text-electric-700 transition-colors hover:bg-electric-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Zap className="h-3.5 w-3.5" />
            Simulate Patil Sir Leave
          </button>
          <button
            type="button"
            disabled={isAnalysing}
            onClick={() => onSubmit(DEMO_SCENARIOS.lab2Failure)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Wrench className="h-3.5 w-3.5" />
            Simulate Lab 2 Failure
          </button>
          <button
            type="button"
            disabled={isAnalysing}
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </button>
        </div>
      </div>

      {/* Natural Language Input */}
      <div className="mt-4">
        <label
          htmlFor="disruption-input"
          className="sr-only"
        >
          Describe what went wrong
        </label>
        <textarea
          id="disruption-input"
          rows={3}
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe what went wrong... e.g. Patil sir is on leave after 11"
          className="w-full resize-none rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-slate-400">
            Tip: Press <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">Ctrl</kbd> + <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">Enter</kbd> to submit. Ambiguous inputs ask for clarification.
          </p>

          <button
            type="button"
            disabled={isAnalysing || !message.trim()}
            onClick={() => onSubmit()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-electric-600/25 transition-all hover:bg-electric-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAnalysing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analysing &amp; Validating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyse &amp; Rescue Timetable
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active Unavailable Resource Badges */}
      {activeDisruptions.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Active Constraints:
          </span>
          {activeDisruptions.map((d) => (
            <span
              key={d.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-200"
            >
              <AlertTriangle className="h-3 w-3" />
              {d.analysis.resource} unavailable ({d.unavailableSlots.map(formatSlotLabel).join(', ')})
            </span>
          ))}
        </div>
      )}

      {/* Clarification Banner */}
      {lastApiResponse?.status === 'clarification_needed' && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold text-amber-900">
                  Clarification Needed (No changes applied)
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200">
                  <Cpu className="h-2.5 w-2.5" /> Local NLP Parser
                </span>
              </div>
              <p className="mt-1 text-xs text-amber-800">
                {lastApiResponse.clarificationQuestion}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Structured Error Banner */}
      {lastApiResponse?.status === 'error' && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          <span className="font-semibold">Error:</span>{' '}
          {lastApiResponse.error || 'Unable to analyse disruption.'}
        </div>
      )}

      {/* Structured JSON Output Viewer */}
      {lastApiResponse?.status === 'parsed' && lastApiResponse.disruption && (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-navy-950 text-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-navy-900/90 px-4 py-2 text-xs">
            <span className="font-medium text-slate-300">
              Structured Disruption JSON
            </span>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-electric-600/20 px-2.5 py-0.5 text-[11px] font-semibold text-electric-200 ring-1 ring-electric-500/40">
                <Cpu className="h-3 w-3" />
                Local NLP Engine
              </span>
            </div>
          </div>
          <pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-relaxed text-emerald-300">
            {JSON.stringify(lastApiResponse.disruption, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
