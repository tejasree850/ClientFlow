export const STATUSES = ['New', 'Contacted', 'Interested', 'Converted', 'Not Interested'];

export const STATUS_STYLE = {
  New: { dot: 'bg-sky-500', chip: 'bg-sky-50 text-sky-800 ring-sky-200', bar: 'bg-sky-500' },
  Contacted: { dot: 'bg-amber-500', chip: 'bg-amber-50 text-amber-800 ring-amber-200', bar: 'bg-amber-400' },
  Interested: { dot: 'bg-violet-500', chip: 'bg-violet-50 text-violet-800 ring-violet-200', bar: 'bg-violet-500' },
  Converted: { dot: 'bg-pine', chip: 'bg-pine-soft text-pine-dark ring-pine/25', bar: 'bg-pine' },
  'Not Interested': { dot: 'bg-stone-400', chip: 'bg-stone-100 text-stone-600 ring-stone-200', bar: 'bg-stone-300' },
};

export function todayYmd() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function formatDate(ymd) {
  if (!ymd) return '—';
  const d = new Date(`${ymd.slice(0, 10)}T00:00:00`);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function relativeDue(ymd, done) {
  if (!ymd) return { label: 'No follow-up', tone: 'muted' };
  if (done) return { label: 'Done', tone: 'done' };
  const diff = Math.round((new Date(`${ymd}T00:00:00`) - new Date(`${todayYmd()}T00:00:00`)) / 86400000);
  if (diff < 0) return { label: `${-diff} day${diff === -1 ? '' : 's'} overdue`, tone: 'overdue' };
  if (diff === 0) return { label: 'Due today', tone: 'today' };
  if (diff === 1) return { label: 'Tomorrow', tone: 'soon' };
  return { label: `In ${diff} days`, tone: diff <= 7 ? 'soon' : 'later' };
}

export function timeAgo(iso) {
  const s = Math.round((Date.now() - new Date(iso)) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d} d ago` : new Date(iso).toLocaleDateString();
}
