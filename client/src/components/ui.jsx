import { AlertTriangle, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { STATUS_STYLE, relativeDue } from '../lib/format';

export function StatusBadge({ status }) {
  const s = STATUS_STYLE[status] || STATUS_STYLE.New;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${s.chip}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

const DUE_TONE = {
  overdue: 'text-rust font-semibold',
  today: 'text-pine-dark font-semibold',
  soon: 'text-ink',
  later: 'text-muted',
  done: 'text-muted line-through',
  muted: 'text-muted',
};
export function DueText({ date, done }) {
  const r = relativeDue(date, done);
  return <span className={`text-xs ${DUE_TONE[r.tone]}`}>{r.label}</span>;
}

export function ClaudeMark({ source, className = '' }) {
  if (source !== 'claude') return null;
  return (
    <span title="Created or changed by Claude through MCP" className={`inline-flex items-center gap-1 rounded-md bg-ink/5 px-1.5 py-0.5 text-[11px] font-semibold text-ink-soft ${className}`}>
      <Sparkles className="h-3 w-3" /> via Claude
    </span>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted" role="status">
      <Loader2 className="h-4 w-4 animate-spin" /> {label}
    </div>
  );
}

export function Skeleton({ rows = 5 }) {
  return (
    <div className="divide-y divide-line" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4">
          <div className="h-8 w-8 animate-pulse rounded-full bg-line" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-line" />
          <div className="ml-auto h-3 w-20 animate-pulse rounded bg-line" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-12 text-center">
      <AlertTriangle className="h-6 w-6 text-rust" />
      <p className="font-semibold">{error?.status === 404 ? 'This record doesn’t exist anymore.' : 'Couldn’t load this data.'}</p>
      <p className="max-w-md text-sm text-muted">{error?.message}</p>
      {onRetry && <button className="btn-ghost" onClick={() => onRetry()}><RefreshCw className="h-4 w-4" /> Try again</button>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      {Icon && <Icon className="mb-1 h-7 w-7 text-muted" />}
      <p className="font-semibold">{title}</p>
      <div className="max-w-md text-sm text-muted">{children}</div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Avatar({ name }) {
  const initials = (name || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  let h = 0;
  for (const ch of name || '') h = (h * 31 + ch.charCodeAt(0)) % 360;
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: `hsl(${h} 32% 38%)` }}>
      {initials}
    </span>
  );
}
