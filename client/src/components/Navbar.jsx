import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Shield } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/vacancies', label: 'Vacancies' },
  { to: '/track', label: 'Track Status' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-navy-900/95 backdrop-blur-md border-b border-gold-500/25 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center shrink-0 py-1">
          <img
            src="/images/crownway-logo.jpg"
            alt="Crownway International Pvt. Ltd."
            className="h-14 sm:h-16 w-auto object-contain rounded-lg"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'text-gold-400 font-bold bg-white/10 border border-gold-400/25'
                    : 'text-slate-200 hover:text-gold-300 hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 hover:text-gold-400 px-2.5 py-2 rounded-lg hover:bg-white/5 transition"
          >
            <Shield className="w-3.5 h-3.5 text-gold-400" />
            <span>Admin</span>
          </Link>
          <Link
            to="/apply/visa"
            className="px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-xs sm:text-sm shadow-sm transition"
          >
            Apply Visa
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-white/10 bg-navy-950 px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-white/10 text-gold-400 font-bold' : 'text-slate-200 hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 flex gap-2">
            <Link
              to="/apply/visa"
              onClick={() => setOpen(false)}
              className="flex-1 py-2.5 rounded-lg text-sm font-bold bg-gold-500 text-navy-950 text-center"
            >
              Apply Visa
            </Link>
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold border border-white/20 text-gold-300"
            >
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
