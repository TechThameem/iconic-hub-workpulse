import React from 'react';

const STATUS_STYLES = {
  ON_TIME: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  SUBMITTED: 'bg-[#E8FAF9] text-[#123F46] border-[#20CFCB]/40',
  COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  APPROVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  ACTIVE: 'bg-[#E8FAF9] text-[#123F46] border-[#20CFCB]/40',
  DRAFT: 'bg-amber-50 text-amber-800 border-amber-200',
  IN_PROGRESS: 'bg-sky-50 text-sky-800 border-sky-200',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  NOT_STARTED: 'bg-slate-100 text-slate-700 border-slate-200',
  LATE: 'bg-orange-100 text-orange-800 border-orange-200',
  MISSED: 'bg-rose-100 text-rose-800 border-rose-200',
  NOT_COMPLETED: 'bg-rose-50 text-rose-700 border-rose-200',
  REJECTED: 'bg-rose-100 text-rose-800 border-rose-200',
  HIGH: 'bg-rose-100 text-rose-800 border-rose-200',
  MEDIUM: 'bg-amber-100 text-amber-800 border-amber-200',
  LOW: 'bg-[#E8FAF9] text-[#123F46] border-[#20CFCB]/40',
};

export default function StatusBadge({ status }) {
  const key = (status || '').toUpperCase();
  const classes = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${classes}`}
    >
      {key.replaceAll('_', ' ')}
    </span>
  );
}
