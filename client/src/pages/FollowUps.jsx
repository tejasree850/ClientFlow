import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CalendarCheck, Loader2, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { useData } from '../lib/useData';
import { formatDate, timeAgo } from '../lib/format';
import { PageHeader, Skeleton, ErrorState, EmptyState, StatusBadge, DueText, Avatar } from '../components/ui';
import { useToast } from '../components/Toast';

const TABS = [
  { key: 'overdue', label: 'Overdue', empty: 'Nothing overdue. You’re on top of it.' },
  { key: 'upcoming', label: 'Upcoming', empty: 'No upcoming follow-ups. Schedule one from a customer’s page.' },
  { key: 'completed', label: 'Completed', empty: 'Completed follow-ups will appear here.' },
];

function Row({ c, onChanged }) {
  const toast = useToast();
  const [busy, setBusy] = useState('');
  const [date, setDate] = useState(c.followUpDate || '');

  async function patch(body, key, msg) {
    setBusy(key);
    try {
      await api.updateCustomer(c.id, body);
      toast(msg);
      onChanged();
    } catch (e) {
      toast(e.message, 'error');
      setBusy('');
    }
  }

  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
      <Link to={`/customers/${c.id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:underline">
        <Avatar name={c.name} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{c.name}</p>
          <p className="truncate text-xs text-muted">{c.service || c.company || c.email || '—'}</p>
        </div>
      </Link>
      <div className="flex items-center gap-3 sm:w-48">
        <StatusBadge status={c.status} />
      </div>
      <div className="sm:w-36">
        <p className="text-sm font-medium">{formatDate(c.followUpDate)}</p>
        {c.followUpDone ? <p className="text-xs text-muted">Done {c.followUpCompletedAt ? timeAgo(c.followUpCompletedAt) : ''}</p> : <DueText date={c.followUpDate} />}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {c.followUpDone ? (
          <button className="btn-ghost" disabled={!!busy} onClick={() => patch({ followUpDone: false }, 'reopen', `Reopened follow-up with ${c.name}`)}>
            {busy === 'reopen' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />} Reopen
          </button>
        ) : (
          <>
            <label><span className="sr-only">Reschedule {c.name}</span>
              <input type="date" className="field w-40" value={date} onChange={(e) => setDate(e.target.value)} onBlur={() => date && date !== c.followUpDate && patch({ followUpDate: date }, 'date', `Rescheduled ${c.name} to ${formatDate(date)}`)} />
            </label>
            <button className="btn-primary" disabled={!!busy} onClick={() => patch({ followUpDone: true }, 'done', `Follow-up with ${c.name} done`)}>
              {busy === 'done' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Done
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export default function FollowUps() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.key === params.get('tab'))?.key || 'upcoming';
  const { data, error, loading, reload } = useData(() => api.followUps(tab), [tab]);
  const counts = useData(() => api.dashboard(), [tab]);
  const count = { overdue: counts.data?.followUps.overdue, upcoming: counts.data ? counts.data.followUps.pending - counts.data.followUps.overdue : undefined, completed: counts.data?.followUps.completed };
  const refresh = () => { reload(true); counts.reload(true); };

  return (
    <>
      <PageHeader title="Follow-ups" description="Who you need to get back to, and when." />
      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1" role="tablist">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setParams({ tab: t.key })}
            className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold ${tab === t.key ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
            {t.label}
            {count[t.key] != null && <span className={`rounded-full px-1.5 text-xs ${tab === t.key ? 'bg-white/20' : t.key === 'overdue' && count[t.key] ? 'bg-rust-soft text-rust' : 'bg-paper'}`}>{count[t.key]}</span>}
          </button>
        ))}
      </div>
      {error ? <ErrorState error={error} onRetry={reload} /> : (
        <div className="panel overflow-hidden">
          {loading && !data ? <Skeleton /> : data.length === 0 ? (
            <EmptyState icon={CalendarCheck} title={TABS.find((t) => t.key === tab).empty} />
          ) : (
            <ul className="divide-y divide-line">{data.map((c) => <Row key={`${c.id}-${c.updatedAt}`} c={c} onChanged={refresh} />)}</ul>
          )}
        </div>
      )}
    </>
  );
}
