import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Mail, Phone, Building2, Briefcase, CheckCircle2, Loader2, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { useData } from '../lib/useData';
import { STATUSES, formatDate, timeAgo } from '../lib/format';
import { Loading, ErrorState, StatusBadge, DueText, Avatar, ClaudeMark } from '../components/ui';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

function Info({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <div className="break-words text-sm font-medium">{children || <span className="text-muted">Not set</span>}</div>
      </div>
    </div>
  );
}

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: c, error, loading, reload, setData } = useData(() => api.customer(id), [id]);
  const [saving, setSaving] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [date, setDate] = useState('');

  async function patch(body, key, msg) {
    setSaving(key);
    try {
      await api.updateCustomer(id, body);
      const fresh = await api.customer(id);
      setData(fresh);
      toast(msg);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving('');
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api.deleteCustomer(id);
      toast(`Deleted ${c.name}`);
      navigate('/customers');
    } catch (e) {
      toast(e.message, 'error');
      setDeleting(false);
    }
  }

  if (loading && !c) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  return (
    <>
      <Link to="/customers" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Customers</Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={c.name} />
          <div>
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-extrabold tracking-tight">{c.name} <ClaudeMark source={c.source} /></h1>
            <p className="text-sm text-muted">Added {formatDate(c.createdAt)}, updated {timeAgo(c.updatedAt)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/customers/${id}/edit`} className="btn-ghost"><Pencil className="h-4 w-4" /> Edit</Link>
          <button className="btn-ghost text-rust hover:bg-rust-soft" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" /> Delete</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section className="panel p-5" aria-labelledby="status-h">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="status-h" className="font-bold">Status</h2>
              <StatusBadge status={c.status} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Change status">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => s !== c.status && patch({ status: s }, `status-${s}`, `Status changed to ${s}`)}
                  disabled={!!saving}
                  aria-pressed={s === c.status}
                  className={`btn border text-xs ${s === c.status ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:bg-paper'}`}
                >
                  {saving === `status-${s}` && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {s}
                </button>
              ))}
            </div>
          </section>

          <section className="panel grid gap-5 p-5 sm:grid-cols-2" aria-label="Contact details">
            <Info icon={Mail} label="Email">{c.email && <a href={`mailto:${c.email}`} className="text-pine hover:underline">{c.email}</a>}</Info>
            <Info icon={Phone} label="Phone">{c.phone && <a href={`tel:${c.phone}`} className="text-pine hover:underline">{c.phone}</a>}</Info>
            <Info icon={Building2} label="Company">{c.company}</Info>
            <Info icon={Briefcase} label="Service interested in">{c.service}</Info>
          </section>

          <section className="panel p-5" aria-labelledby="notes-h">
            <h2 id="notes-h" className="font-bold">Notes</h2>
            {c.notes ? <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{c.notes}</p> : <p className="mt-3 text-sm text-muted">No notes yet. <Link to={`/customers/${id}/edit`} className="font-semibold text-pine hover:underline">Add notes</Link></p>}
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section className="panel p-5" aria-labelledby="fu-h">
            <h2 id="fu-h" className="font-bold">Follow-up</h2>
            {c.followUpDate ? (
              <div className="mt-3">
                <p className="text-lg font-bold">{formatDate(c.followUpDate)}</p>
                <DueText date={c.followUpDate} done={c.followUpDone} />
                {c.followUpDone && c.followUpCompletedAt && <p className="mt-1 text-xs text-muted">Completed {timeAgo(c.followUpCompletedAt)}</p>}
                <div className="mt-4">
                  {c.followUpDone ? (
                    <button className="btn-ghost w-full" disabled={!!saving} onClick={() => patch({ followUpDone: false }, 'reopen', 'Follow-up reopened')}>
                      {saving === 'reopen' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />} Reopen
                    </button>
                  ) : (
                    <button className="btn-primary w-full" disabled={!!saving} onClick={() => patch({ followUpDone: true }, 'done', 'Follow-up marked as done')}>
                      {saving === 'done' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Mark as done
                    </button>
                  )}
                </div>
              </div>
            ) : <p className="mt-3 text-sm text-muted">Nothing scheduled.</p>}
            <form className="mt-4 flex gap-2 border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); if (date) patch({ followUpDate: date }, 'date', `Follow-up set for ${formatDate(date)}`).then(() => setDate('')); }}>
              <label className="flex-1"><span className="sr-only">New follow-up date</span><input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></label>
              <button className="btn-ghost" disabled={!date || !!saving}>{saving === 'date' && <Loader2 className="h-4 w-4 animate-spin" />}{c.followUpDate ? 'Reschedule' : 'Schedule'}</button>
            </form>
          </section>

          <section className="panel p-5" aria-labelledby="hist-h">
            <h2 id="hist-h" className="font-bold">History</h2>
            {c.activities?.length ? (
              <ol className="mt-4 flex flex-col gap-4 border-l border-line pl-4">
                {c.activities.map((a) => (
                  <li key={a.id} className="relative text-sm">
                    <span className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white ${a.source === 'claude' ? 'bg-ink' : 'bg-pine'}`} />
                    <p>{a.message}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">{timeAgo(a.createdAt)} <ClaudeMark source={a.source} /></p>
                  </li>
                ))}
              </ol>
            ) : <p className="mt-3 text-sm text-muted">No history yet.</p>}
          </section>
        </div>
      </div>

      <ConfirmDialog open={confirm} busy={deleting} title={`Delete ${c.name}?`} body="This removes the customer, their notes and follow-up. You can’t undo this." onConfirm={remove} onCancel={() => setConfirm(false)} />
    </>
  );
}
