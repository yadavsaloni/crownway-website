import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock, MessageCircle } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { COMPANY_INFO } from '../config/companyInfo';

export default function Footer() {
  const { settings } = useSiteData();
  const whatsappClean = COMPANY_INFO.whatsappDigits;

  return (
    <footer className="bg-gradient-to-b from-[#1A43AD] via-[#0C2F8E] to-[#061542] text-[#DCE6FF] mt-auto border-t-2 border-gold-500/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Link to="/" className="inline-block mb-4">
            <img
              src={COMPANY_INFO.logoSrc}
              alt={COMPANY_INFO.name}
              className="h-20 sm:h-24 w-auto object-contain"
            />
          </Link>
          <p className="text-sm text-[#DCE6FF]/90 leading-relaxed mb-5">
            {settings?.about_summary ||
              'Your trusted partner for Gulf recruitment, visa processing, passport support, and overseas travel coordination.'}
          </p>
          <a
            href={`https://wa.me/${whatsappClean}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 hover:bg-gold-300 text-xs font-extrabold shadow-sm transition"
          >
            <MessageCircle className="w-4 h-4 text-navy-950" />
            <span>Contact on WhatsApp</span>
          </a>
        </div>

        <div>
          <h3 className="text-gold-400 font-bold text-sm mb-4">Navigation</h3>
          <ul className="space-y-2.5 text-sm text-[#DCE6FF]/90">
            <li><Link to="/" className="hover:text-gold-400 transition">Home</Link></li>
            <li><Link to="/about" className="hover:text-gold-400 transition">About Company</Link></li>
            <li><Link to="/about#certifications" className="hover:text-gold-400 transition">MSME / COI / GST Docs</Link></li>
            <li><Link to="/services" className="hover:text-gold-400 transition">Our Services</Link></li>
            <li><Link to="/vacancies" className="hover:text-gold-400 transition">Gulf Vacancies</Link></li>
            <li><Link to="/track" className="hover:text-gold-400 transition">Track Serial ID</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-gold-400 font-bold text-sm mb-4">
            Countries ({(settings?.countries || []).length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {(settings?.countries || []).map((country) => (
              <Link
                key={country}
                to={`/vacancies?country=${encodeURIComponent(country)}`}
                className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs text-white hover:bg-gold-500 hover:text-navy-950 hover:border-gold-500 font-medium transition"
              >
                {country}
              </Link>
            ))}
          </div>
          <div className="mt-5 space-y-1.5 text-xs text-[#DCE6FF]">
            <Link to="/apply/visa" className="inline-flex items-center gap-2 hover:text-gold-400 font-medium">
              <span>Apply Visa Online</span>
              <span className="px-1.5 py-0.5 rounded bg-gold-500 text-navy-950 text-[10px] font-extrabold">NEW</span>
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-gold-400 font-bold text-sm mb-4">Office & Support</h3>
          <ul className="space-y-3 text-sm text-[#DCE6FF]/95">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
              <span>{COMPANY_INFO.address}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
              <div className="flex flex-col space-y-1">
                {COMPANY_INFO.phones.map((p) => (
                  <a key={p.href} href={p.href} className="hover:text-gold-400 transition font-medium">
                    {p.display}
                  </a>
                ))}
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gold-500 shrink-0" />
              <span>{settings?.email || 'info@crownwayinternational.com'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-gold-500 shrink-0" />
              <span>{settings?.office_hours || 'Mon – Sat: 10:00 AM – 7:00 PM'}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#061542]/70 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C4D7FF]/80">
          <span>
            © {new Date().getFullYear()} {COMPANY_INFO.name}. All rights reserved.
          </span>
          {settings?.license_number && <span>{settings.license_number}</span>}
        </div>
      </div>
    </footer>
  );
}
