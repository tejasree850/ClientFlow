import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Users, Pencil, Trash2, ArrowUpDown, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import { useData } from '../lib/useData';
import { STATUSES, formatDate } from '../lib/format';
import { PageHeader, Skeleton, ErrorState, EmptyState, StatusBadge, DueText, Avatar, ClaudeMark } from '../components/ui';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

const SORTS = [
  { v: 'createdAt:desc', l: 'Newest first' },
  { v: 'createdAt:asc', l: 'Oldest first' },
  { v: 'name:asc', l: 'Name A–Z' },
  { v: 'name:desc', l: 'Name Z–A' },
  { v: 'followUpDate:asc', l: 'Follow-up date' },
  { v: 'updatedAt:desc', l: 'Recently updated' },
];

export default function Customers() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const status = params.get('status') || '';
  const sortKey = params.get('sort') || 'createdAt:desc';
  const page = Number(params.get('page')) || 1;
  const [search, setSearch] = useState(params.get('q') || '');
  const q = params.get('q') || '';
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  };

  // Debounce the search box into the URL
  useEffect(() => {
    const t = setTimeout(() => search !== q && update({ q: search.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const [sort, order] = sortKey.split(':');
  const { data, error, loading, reload } = useData(() => api.customers({ search: q, status, sort, order, page, limit: 20 }), [q, status, sortKey, page]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api.deleteCustomer(toDelete.id);
      toast(`Deleted ${toDelete.name}`);
      setToDelete(null);
      reload(true);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  const filtered = q || status;

  return (
    <>
      <PageHeader
        title="Customers"
        description="Everyone you’re working with or talking to. Records Claude adds show up here automatically."
        actions={<>
          <button className="btn-ghost" onClick={() => reload()} aria-label="Refresh"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /></button>
          <Link to="/customers/new" className="btn-primary"><Plus className="h-4 w-4" /> Add customer</Link>
        </>}
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search customers</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className="field pl-9" placeholder="Search name, email, company, phone or service" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <div className="flex gap-3">
          <label className="flex-1 md:w-44 md:flex-none">
            <span className="sr-only">Filter by status</span>
            <select className="field" value={status} onChange={(e) => update({ status: e.target.value })}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="relative flex-1 md:w-48 md:flex-none">
            <span className="sr-only">Sort</span>
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <select className="field pl-9" value={sortKey} onChange={(e) => update({ sort: e.target.value })}>
              {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
            </select>
          </label>
        </div>
      </div>

      {error ? <ErrorState error={error} onRetry={reload} /> : (
        <div className="panel overflow-hidden">
          {loading && !data ? <Skeleton /> : data.items.length === 0 ? (
            filtered ? (
              <EmptyState icon={Search} title="No customers match" action={<button className="btn-ghost" onClick={() => { setSearch(''); update({ q: '', status: '' }); }}>Clear filters</button>}>
                Try a different search or status.
              </EmptyState>
            ) : (
              <EmptyState icon={Users} title="No customers yet" action={<Link to="/customers/new" className="btn-primary"><Plus className="h-4 w-4" /> Add customer</Link>}>
                Add someone here, or ask Claude to do it once it’s connected.
              </EmptyState>
            )
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-paper/60 text-xs font-semibold text-muted">
                    <tr>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Service</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Follow-up</th>
                      <th className="px-4 py-3">Added</th>
                      <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.items.map((c) => (
                      <tr key={c.id} className="cursor-pointer hover:bg-paper/70" onClick={() => navigate(`/customers/${c.id}`)}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={c.name} />
                            <div className="min-w-0">
                              <Link to={`/customers/${c.id}`} className="flex items-center gap-2 font-semibold hover:underline" onClick={(e) => e.stopPropagation()}>{c.name} <ClaudeMark source={c.source} /></Link>
                              <p className="truncate text-xs text-muted">{[c.company !== c.name && c.company, c.email].filter(Boolean).join(', ') || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3 text-muted">{c.service || '—'}</td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                        <td className="px-4 py-3">
                          <p className="text-xs">{formatDate(c.followUpDate)}</p>
                          {c.followUpDate && <DueText date={c.followUpDate} done={c.followUpDone} />}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{formatDate(c.createdAt)}</td>
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1">
                            <Link to={`/customers/${c.id}/edit`} className="rounded-md p-2 text-muted hover:bg-line/60 hover:text-ink" aria-label={`Edit ${c.name}`}><Pencil className="h-4 w-4" /></Link>
                            <button onClick={() => setToDelete(c)} className="rounded-md p-2 text-muted hover:bg-rust-soft hover:text-rust" aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Mobile cards */}
              <ul className="divide-y divide-line md:hidden">
                {data.items.map((c) => (
                  <li key={c.id}>
                    <Link to={`/customers/${c.id}`} className="flex items-start gap-3 px-4 py-4">
                      <Avatar name={c.name} />
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 font-semibold">{c.name} <ClaudeMark source={c.source} /></p>
                        <p className="truncate text-xs text-muted">{c.service || c.company || c.email || '—'}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-3"><StatusBadge status={c.status} />{c.followUpDate && <DueText date={c.followUpDate} done={c.followUpDone} />}</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
                <span>{data.total} customer{data.total === 1 ? '' : 's'}</span>
                {data.pages > 1 && (
                  <div className="flex items-center gap-2">
                    <button className="btn-ghost px-2 py-1" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
                    <span>Page {data.page} of {data.pages}</span>
                    <button className="btn-ghost px-2 py-1" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete} busy={deleting}
        title={`Delete ${toDelete?.name}?`}
        body="This removes the customer and their follow-up. You can’t undo this."
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)}
      />
    </>
  );
}
