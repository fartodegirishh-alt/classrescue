import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClassRescue — Rescue your timetable. Instantly.',
  description:
    "Self-contained college timetable disruption recovery and clash-free rescheduling dashboard for JSPM's RSCOE, Pune.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
