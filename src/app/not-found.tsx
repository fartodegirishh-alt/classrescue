import Link from 'next/link';
import { CalendarClock } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
          <CalendarClock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-slate-900">
          Page not found
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          The page you requested does not exist in ClassRescue.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-electric-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-electric-700"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
