import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  Crown,
  LayoutDashboard,
  Briefcase,
  FileText,
  MessageSquare,
  Layers,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  FileCheck2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/tracking', label: 'Visa / Passport / Travel Tracker', icon: FileCheck2 },
  { to: '/admin/jobs', label: 'Gulf Vacancies', icon: Briefcase },
  { to: '/admin/applications', label: 'Candidate CVs', icon: FileText },
  { to: '/admin/enquiries', label: 'Contact & Service Leads', icon: MessageSquare },
  { to: '/admin/services', label: 'Services Manager', icon: Layers },
  { to: '/admin/cms', label: 'Website, Countries & CMS', icon: Settings },
];

export default function AdminLayout() {
  const { admin, checking, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Verifying session...</div>;
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 text-slate-700">
      <div className="p-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center shrink-0 shadow-sm">
          <Crown className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="font-extrabold text-navy-900 text-sm truncate">Crown Way CMS</p>
          <p className="text-[11px] text-slate-500 truncate">{admin.email}</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-navy-900 text-gold-400 font-semibold shadow-sm border-r-4 border-gold-500'
                    : 'text-slate-600 hover:bg-navy-50 hover:text-navy-900'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-[#F4F7FC] hover:text-slate-900"
        >
          <ExternalLink className="w-4 h-4 text-brand-600" />
          <span>View Live Website</span>
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between lg:justify-end sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="text-xs text-slate-500">
            Logged in as <span className="font-semibold text-navy-900">{admin.name}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
