import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock, MessageCircle } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export default function Footer() {
  const { settings } = useSiteData();
  const whatsappClean = String(settings?.whatsapp || '919876543210').replace(/[^0-9]/g, '');

  return (
    <footer className="bg-navy-950 text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Link to="/" className="inline-block mb-4">
            <img
              src="/images/crownway-logo.jpg"
              alt="Crownway International Pvt. Ltd."
              className="h-20 sm:h-24 w-auto object-contain rounded-xl"
            />
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed mb-5">
            {settings?.about_summary ||
              'Your trusted partner for Gulf recruitment, visa processing, passport support, and overseas travel coordination.'}
          </p>
          <a
            href={`https://wa.me/${whatsappClean}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold transition"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>Contact on WhatsApp</span>
          </a>
        </div>

        <div>
          <h3 className="text-white font-semibold text-sm mb-4">Navigation</h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li><Link to="/" className="hover:text-white transition">Home</Link></li>
            <li><Link to="/about" className="hover:text-white transition">About Company</Link></li>
            <li><Link to="/about#certifications" className="hover:text-white transition">MSME / COI / GST Docs</Link></li>
            <li><Link to="/services" className="hover:text-white transition">Our Services</Link></li>
            <li><Link to="/vacancies" className="hover:text-white transition">Gulf Vacancies</Link></li>
            <li><Link to="/track" className="hover:text-white transition">Track Serial ID</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-semibold text-sm mb-4">
            Countries ({(settings?.countries || []).length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {(settings?.countries || []).map((country) => (
              <Link
                key={country}
                to={`/vacancies?country=${encodeURIComponent(country)}`}
                className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 hover:bg-gold-500 hover:text-navy-950 hover:border-gold-500 font-medium transition"
              >
                {country}
              </Link>
            ))}
          </div>
          <div className="mt-5 space-y-1.5 text-xs text-slate-400">
            <Link to="/apply/visa" className="inline-flex items-center gap-2 hover:text-gold-400">
              <span>Apply Visa Online</span>
              <span className="px-1.5 py-0.5 rounded bg-gold-500 text-navy-950 text-[10px] font-bold">NEW</span>
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-white font-semibold text-sm mb-4">Office & Support</h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
              <span>{settings?.address || 'Office Address'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gold-400 shrink-0" />
              <span>{settings?.phone || '+91 98765 43210'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gold-400 shrink-0" />
              <span>{settings?.email || 'info@crownwayinternational.com'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-gold-400 shrink-0" />
              <span>{settings?.office_hours || 'Mon – Sat: 10:00 AM – 7:00 PM'}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            © {new Date().getFullYear()} {settings?.company_name || 'Crown Way International'}. All rights reserved.
          </span>
          {settings?.license_number && <span>{settings.license_number}</span>}
        </div>
      </div>
    </footer>
  );
}
