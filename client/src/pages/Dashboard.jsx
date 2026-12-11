import { Link } from 'react-router-dom';
import { Plus, Plug, Users, Activity as ActivityIcon, CalendarCheck } from 'lucide-react';
import { api } from '../lib/api';
import { useData } from '../lib/useData';
import { STATUSES, STATUS_STYLE, formatDate, timeAgo } from '../lib/format';
import { PageHeader, Skeleton, ErrorState, EmptyState, DueText, Avatar, ClaudeMark } from '../components/ui';

function Stat({ label, value, tone, to }) {
  return (
    <Link to={to} className="group flex flex-col gap-1 px-5 py-4 hover:bg-paper">
      <span className="text-xs font-semibold text-muted group-hover:text-ink">{label}</span>
      <span className={`text-2xl font-extrabold tracking-tight ${tone || 'text-ink'}`}>{value}</span>
    </Link>
  );
}

function Pipeline({ byStatus, total }) {
  return (
    <section className="panel p-5" aria-labelledby="pipe-h">
      <div className="flex items-baseline justify-between">
        <h2 id="pipe-h" className="font-bold">Pipeline</h2>
        <span className="text-xs text-muted">{total} customer{total === 1 ? '' : 's'}</span>
      </div>
      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-paper" role="img" aria-label={STATUSES.map((s) => `${s}: ${byStatus[s]}`).join(', ')}>
        {STATUSES.map((s) => byStatus[s] > 0 && <div key={s} className={STATUS_STYLE[s].bar} style={{ width: `${(byStatus[s] / total) * 100}%` }} />)}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-5">
        {STATUSES.map((s) => (
          <li key={s}>
            <Link to={`/customers?status=${encodeURIComponent(s)}`} className="flex items-center gap-2 text-sm hover:underline">
              <span className={`h-2 w-2 rounded-full ${STATUS_STYLE[s].dot}`} />
              <span className="text-muted">{s}</span>
              <span className="ml-auto font-bold sm:ml-1">{byStatus[s]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Dashboard() {
  const { data, error, loading, reload } = useData(() => api.dashboard());
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={dateLabel}
        actions={<Link to="/customers/new" className="btn-primary"><Plus className="h-4 w-4" /> Add customer</Link>}
      />
      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && !data && <div className="panel"><Skeleton rows={4} /></div>}
      {data && data.totalCustomers === 0 && (
        <div className="panel">
          <EmptyState icon={Users} title="No customers yet" action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/customers/new" className="btn-primary"><Plus className="h-4 w-4" /> Add your first customer</Link>
              <Link to="/connect" className="btn-ghost"><Plug className="h-4 w-4" /> Connect Claude</Link>
            </div>
          }>
            Add one here, or connect Claude and say “Add ABC Technologies as a new customer, follow up on Monday.”
          </EmptyState>
        </div>
      )}
      {data && data.totalCustomers > 0 && (
        <div className="flex flex-col gap-6">
          <section className="panel grid grid-cols-2 divide-line overflow-hidden sm:grid-cols-3 lg:grid-cols-6 [&>*]:border-line [&>*:not(:last-child)]:border-b sm:[&>*]:border-r lg:[&>*]:border-b-0" aria-label="Key numbers">
            <Stat label="Total customers" value={data.totalCustomers} to="/customers" />
            <Stat label="New" value={data.newCustomers} to="/customers?status=New" />
            <Stat label="Interested" value={data.interestedCustomers} to="/customers?status=Interested" />
            <Stat label="Converted" value={data.convertedCustomers} tone="text-pine" to="/customers?status=Converted" />
            <Stat label="Pending follow-ups" value={data.followUps.pending} to="/follow-ups" />
            <Stat label="Overdue" value={data.followUps.overdue} tone={data.followUps.overdue ? 'text-rust' : 'text-ink'} to="/follow-ups?tab=overdue" />
          </section>

          <Pipeline byStatus={data.byStatus} total={data.totalCustomers} />

          <div className="grid gap-6 lg:grid-cols-5">
            <section className="panel lg:col-span-3" aria-labelledby="due-h">
              <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
                <h2 id="due-h" className="font-bold">Due soon</h2>
                <Link to="/follow-ups" className="text-sm font-semibold text-pine hover:underline">All follow-ups</Link>
              </div>
              {data.nextFollowUps.length === 0 ? (
                <EmptyState icon={CalendarCheck} title="Nothing scheduled">Set a follow-up date on a customer and it shows up here.</EmptyState>
              ) : (
                <ul className="divide-y divide-line">
                  {data.nextFollowUps.map((c) => (
                    <li key={c.id}>
                      <Link to={`/customers/${c.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-paper">
                        <Avatar name={c.name} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{c.name}</p>
                          <p className="truncate text-xs text-muted">{c.service || c.company || c.status}</p>
                        </div>
                        <div className="text-right">
                          <DueText date={c.followUpDate} done={c.followUpDone} />
                          <p className="text-xs text-muted">{formatDate(c.followUpDate)}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel lg:col-span-2" aria-labelledby="act-h">
              <h2 id="act-h" className="border-b border-line px-5 py-4 font-bold">Recent activity</h2>
              {data.recentActivities.length === 0 ? (
                <EmptyState icon={ActivityIcon} title="No activity yet" />
              ) : (
                <ol className="flex flex-col gap-4 px-5 py-4">
                  {data.recentActivities.map((a) => (
                    <li key={a.id} className="flex gap-3 text-sm">
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.type === 'deleted' ? 'bg-rust' : a.source === 'claude' ? 'bg-ink' : 'bg-pine'}`} />
                      <div className="min-w-0">
                        <p><span className="font-semibold">{a.customerName}</span> <span className="text-muted">{a.message.replace(a.customerName, '').trim() || a.message}</span></p>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">{timeAgo(a.createdAt)} <ClaudeMark source={a.source} /></p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      )}
    </>
  );
}
