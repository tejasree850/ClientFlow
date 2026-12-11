import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarClock, Plug, Menu, X, Plus } from 'lucide-react';
import { useEffect } from 'react';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock },
  { to: '/connect', label: 'Connect Claude', icon: Plug },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden><rect width="32" height="32" rx="8" fill="#12715B" /><path d="M9 20.5c3.5 0 4-9 7.5-9S20 20.5 23.5 20.5" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
      <span className="text-lg font-extrabold tracking-tight text-white">ClientFlow</span>
    </div>
  );
}

function NavItems({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to} to={to} end={end} onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white'}`
          }
        >
          <Icon className="h-4 w-4" /> {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-ink px-4 py-6 lg:flex">
        <Logo />
        <NavLink to="/customers/new" className="btn mt-8 mb-6 bg-pine text-white hover:bg-pine-dark"><Plus className="h-4 w-4" /> Add customer</NavLink>
        <NavItems />
        <p className="mt-auto px-3 text-xs leading-relaxed text-white/45">Claude does the thinking. ClientFlow keeps the record.</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between bg-ink px-4 py-3 lg:hidden">
          <Logo />
          <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 text-white" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>
        {open && (
          <div className="sticky top-[60px] z-20 bg-ink px-4 pb-4 lg:hidden">
            <NavItems />
            <NavLink to="/customers/new" className="btn mt-3 w-full bg-pine text-white"><Plus className="h-4 w-4" /> Add customer</NavLink>
          </div>
        )}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
