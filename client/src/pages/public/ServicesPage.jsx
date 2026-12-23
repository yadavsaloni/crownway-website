import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Search, ChevronDown } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import ServiceIcon from '../../components/ServiceIcon';

export default function ServicesPage() {
  const { services, faqs } = useSiteData();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-white to-navy-50 border-b border-navy-100 py-16 world-dots-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700">Our Expertise</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2 tracking-tight">
              Recruitment, Visa, Passport & Travel Services
            </h1>
            <p className="text-slate-600 mt-3 max-w-3xl">
              Explore full details on each service landing page, or click Apply Now to start your application and receive a Tracking Serial Number.
            </p>
          </div>
          <Link
            to="/track"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm shadow-sm border-b-2 border-gold-500 transition"
          >
            <Search className="w-4 h-4 text-gold-400" />
            <span>Track Visa / Passport / Travel</span>
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        {services.map((svc) => {
          const isTrackedService = ['Visa', 'Passport', 'Travel'].includes(svc.category);
          const applyUrl = isTrackedService
            ? `/apply/${svc.category.toLowerCase()}`
            : svc.category === 'Recruitment'
            ? '/vacancies'
            : `/contact?service=${encodeURIComponent(svc.title)}`;

          return (
            <div
              key={svc.id}
              className="bg-white rounded-3xl border border-[#E5EAF2] p-8 shadow-sm grid lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center shadow-sm">
                    <ServiceIcon name={svc.icon} className="w-5 h-5" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-gold-50 border border-gold-200 text-gold-700 text-xs font-bold uppercase">
                    {svc.category}
                  </span>
                </div>
                <h2 className="text-2xl font-extrabold text-navy-900">{svc.title}</h2>
                <p className="text-slate-600 leading-relaxed">{svc.full_desc || svc.short_desc}</p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to={`/services/${svc.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold border-b-2 border-gold-500 transition"
                  >
                    <span>View Service</span>
                    <ArrowRight className="w-4 h-4 text-gold-400" />
                  </Link>
                  <Link
                    to={applyUrl}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-bold transition"
                  >
                    <span>Apply Now</span>
                  </Link>
                  {isTrackedService && (
                    <Link
                      to={`/track?type=${encodeURIComponent(svc.category)}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-navy-200 text-navy-900 text-sm font-semibold hover:bg-navy-50 transition"
                    >
                      <Search className="w-4 h-4 text-gold-700" />
                      <span>Track Status</span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 bg-navy-50 rounded-2xl border border-navy-100 p-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-4">
                  Key Highlights Included
                </h3>
                <ul className="space-y-3">
                  {(svc.features || []).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </section>

      {/* Services FAQs */}
      {(faqs || []).length > 0 && (
        <section className="bg-navy-50 border-t border-navy-100 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-gold-700">FAQs</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
                Common Service Questions
              </h2>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-navy-900 hover:bg-slate-50"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 text-slate-500 transition ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
