import React from 'react';
import clsx from 'clsx';

const statusConfig = {
  // Lead statuses
  'New Lead':          { bg: 'bg-slate-700/60',   text: 'text-slate-300',  dot: 'bg-slate-400' },
  'Contacted':         { bg: 'bg-blue-500/20',    text: 'text-blue-300',   dot: 'bg-blue-400' },
  'Meeting Scheduled': { bg: 'bg-violet-500/20',  text: 'text-violet-300', dot: 'bg-violet-400' },
  'Proposal Sent':     { bg: 'bg-amber-500/20',   text: 'text-amber-300',  dot: 'bg-amber-400' },
  'Negotiation':       { bg: 'bg-orange-500/20',  text: 'text-orange-300', dot: 'bg-orange-400' },
  'Closed Won':        { bg: 'bg-emerald-500/20', text: 'text-emerald-300',dot: 'bg-emerald-400' },
  'Closed Lost':       { bg: 'bg-rose-500/20',    text: 'text-rose-300',   dot: 'bg-rose-400' },
  // Priority
  'High':              { bg: 'bg-rose-500/20',    text: 'text-rose-300',   dot: 'bg-rose-400' },
  'Medium':            { bg: 'bg-amber-500/20',   text: 'text-amber-300',  dot: 'bg-amber-400' },
  'Low':               { bg: 'bg-slate-700/60',   text: 'text-slate-400',  dot: 'bg-slate-500' },
  // Proposal statuses
  'Draft':             { bg: 'bg-slate-700/60',   text: 'text-slate-300',  dot: 'bg-slate-400' },
  'Sent':              { bg: 'bg-blue-500/20',    text: 'text-blue-300',   dot: 'bg-blue-400' },
  'Under Review':      { bg: 'bg-amber-500/20',   text: 'text-amber-300',  dot: 'bg-amber-400' },
  'Accepted':          { bg: 'bg-emerald-500/20', text: 'text-emerald-300',dot: 'bg-emerald-400' },
  'Rejected':          { bg: 'bg-rose-500/20',    text: 'text-rose-300',   dot: 'bg-rose-400' },
  // Follow-up statuses
  'Pending':           { bg: 'bg-amber-500/20',   text: 'text-amber-300',  dot: 'bg-amber-400' },
  'Completed':         { bg: 'bg-emerald-500/20', text: 'text-emerald-300',dot: 'bg-emerald-400' },
  'Missed':            { bg: 'bg-rose-500/20',    text: 'text-rose-300',   dot: 'bg-rose-400' },
  'Rescheduled':       { bg: 'bg-violet-500/20',  text: 'text-violet-300', dot: 'bg-violet-400' },
  // Meeting statuses
  'Upcoming':          { bg: 'bg-brand-500/20',   text: 'text-brand-300',  dot: 'bg-brand-400' },
  'Cancelled':         { bg: 'bg-rose-500/20',    text: 'text-rose-300',   dot: 'bg-rose-400' },
};

/**
 * Status badge component with colored dot indicator.
 * @param {string} status - The status label
 * @param {boolean} dot - Show colored dot
 * @param {string} className - Extra classes
 */
export default function Badge({ status, dot = true, className = '' }) {
  const cfg = statusConfig[status] || { bg: 'bg-slate-700', text: 'text-slate-300', dot: 'bg-slate-400' };

  return (
    <span className={clsx('badge', cfg.bg, cfg.text, className)}>
      {dot && <span className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', cfg.dot)} />}
      {status}
    </span>
  );
}
