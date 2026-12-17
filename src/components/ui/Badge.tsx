import React from 'react';
import {
  AnnouncementPriority,
  ApplicationStatus,
  DemoRole,
  EnrollmentStatus,
  TaskPriority,
  TaskStatus,
} from '../../types';

type BadgeTone = 'navy' | 'teal' | 'amber' | 'blue' | 'slate' | 'red' | 'emerald';

const TONE_STYLES: Record<BadgeTone, string> = {
  navy: 'bg-slate-900/10 text-slate-800 border-slate-300/70',
  teal: 'bg-teal-50 text-teal-800 border-teal-200',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  blue: 'bg-sky-50 text-sky-800 border-sky-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  red: 'bg-rose-50 text-rose-800 border-rose-200',
};

const DOT_STYLES: Record<BadgeTone, string> = {
  navy: 'bg-slate-700',
  teal: 'bg-teal-600',
  emerald: 'bg-emerald-600',
  amber: 'bg-amber-500',
  blue: 'bg-sky-600',
  slate: 'bg-slate-400',
  red: 'bg-rose-600',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}> = ({ children, tone = 'slate', dot = false, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONE_STYLES[tone]} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[tone]}`} />}
      {children}
    </span>
  );
};

export function statusTone(status: ApplicationStatus): BadgeTone {
  switch (status) {
    case 'Accepted':
      return 'teal';
    case 'Under Review':
      return 'navy';
    case 'Documents Pending':
      return 'amber';
    case 'New':
      return 'blue';
    case 'Waitlisted':
      return 'slate';
    case 'Rejected':
      return 'red';
  }
}

export function enrollmentTone(status: EnrollmentStatus): BadgeTone {
  switch (status) {
    case 'Enrolled':
      return 'emerald';
    case 'Admitted':
      return 'teal';
    case 'Applicant':
      return 'blue';
    case 'Waitlisted':
      return 'slate';
  }
}

export function priorityTone(priority: TaskPriority | AnnouncementPriority): BadgeTone {
  if (priority === 'High' || priority === 'Urgent') return 'red';
  if (priority === 'Medium' || priority === 'Important') return 'amber';
  return 'slate';
}

export function taskStatusTone(status: TaskStatus): BadgeTone {
  if (status === 'Completed') return 'teal';
  if (status === 'In Progress') return 'blue';
  return 'amber';
}

export function roleTone(role: DemoRole): BadgeTone {
  if (role === 'Administrator') return 'navy';
  if (role === 'Admissions Staff') return 'teal';
  return 'blue';
}
