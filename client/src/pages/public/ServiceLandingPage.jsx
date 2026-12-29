import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  MessageCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';
import { COMPANY_INFO } from '../../config/companyInfo';
import ServiceIcon from '../../components/ServiceIcon';
import JobCard from '../../components/JobCard';
import ApplyModal from '../../components/ApplyModal';

function getApplyTarget(service) {
  if (!service) return '/contact';
  if (service.category === 'Visa') return '/apply/visa';
  if (service.category === 'Passport') return '/apply/passport';
  if (service.category === 'Travel') return '/apply/travel';
  if (service.category === 'Recruitment') return '/vacancies';
  return `/contact?service=${encodeURIComponent(service.title)}`;
}

export default function ServiceLandingPage() {
  const { slug } = useParams();
  const { settings, services, faqs: globalFaqs } = useSiteData();
  const [service, setService] = useState(null);
  const [relatedJobs, setRelatedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showGeneralCv, setShowGeneralCv] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/public/services/${encodeURIComponent(slug)}`)
      .then((res) => {
        setService(res.data.service);
        setRelatedJobs(res.data.relatedJobs || []);
        setOpenFaq(0);
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Service page not found.');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="py-24 text-center text-slate-500">Loading service details...</div>;
  }

  if (error || !service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Service Not Found</h1>
        <p className="text-sm text-slate-600">{error || 'This service may have been moved or removed.'}</p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold"
        >
          <span>View All Services</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const applyUrl = getApplyTarget(service);
  const isTracked = ['Visa', 'Passport', 'Travel'].includes(service.category);
  const isRecruitment = service.category === 'Recruitment';
  const whatsappClean = COMPANY_INFO.whatsappDigits;
  const serviceFaqs = (service.faqs || []).length > 0 ? service.faqs : globalFaqs || [];

  return (
    <div className="bg-white text-slate-900">
      {/* 1. SERVICE HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F5F8FF] to-navy-50 border-b border-navy-100 py-16 world-dots-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <Link to="/" className="hover:text-navy-900">Home</Link>
              <span>/</span>
              <Link to="/services" className="hover:text-navy-900">Services</Link>
              <span>/</span>
              <span className="font-semibold text-gold-700">{service.category}</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-50 border border-gold-200 text-gold-700 text-xs font-bold uppercase tracking-wider">
              <ServiceIcon name={service.icon} className="w-3.5 h-3.5" />
              <span>{service.category} Service</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-navy-900 tracking-tight leading-[1.15]">
              {service.title}
            </h1>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
              {service.short_desc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {isRecruitment ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowGeneralCv(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm shadow border-b-2 border-gold-500 transition"
                  >
                    <span>Apply Now (Submit CV)</span>
                    <ArrowRight className="w-4 h-4 text-gold-400" />
                  </button>
                  <Link
                    to="/vacancies"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm shadow transition"
                  >
                    <span>Browse Gulf Vacancies</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to={applyUrl}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm shadow border-b-2 border-gold-500 transition"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4 text-gold-400" />
                  </Link>
                  {isTracked && (
                    <Link
                      to={`/track?type=${encodeURIComponent(service.category)}`}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm shadow-sm transition"
                    >
                      <Search className="w-4 h-4" />
                      <span>Track {service.category} Status</span>
                    </Link>
                  )}
                </>
              )}
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 font-semibold text-sm transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>

          {/* Right Quick Summary Card */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-[#D9E2F5] p-6 sm:p-7 shadow-lg space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gold-700">
                    Service Highlights
                  </span>
                  <h2 className="text-lg font-bold text-navy-900 mt-0.5">What Is Included</h2>
                </div>
                <div className="w-10 h-10 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center">
                  <ServiceIcon name={service.icon} className="w-5 h-5" />
                </div>
              </div>

              <ul className="space-y-2.5">
                {(service.features || []).map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Globe className="w-4 h-4 text-brand-600" />
                  <span>{(settings?.countries || []).length} Countries Served</span>
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified Process</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT THIS SERVICE & DOCUMENTS REQUIRED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
            About This Service
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
            How Crown Way Handles Your {service.title}
          </h2>
          <p className="text-slate-700 leading-relaxed text-base">
            {service.full_desc}
          </p>
          {service.about_extra && (
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base whitespace-pre-line">
              {service.about_extra}
            </p>
          )}
          <div className="pt-2">
            {isRecruitment ? (
              <button
                type="button"
                onClick={() => setShowGeneralCv(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm border-b-2 border-gold-500"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-4 h-4 text-gold-400" />
              </button>
            ) : (
              <Link
                to={applyUrl}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm border-b-2 border-gold-500"
              >
                <span>Apply Now for {service.category}</span>
                <ArrowRight className="w-4 h-4 text-gold-400" />
              </Link>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-navy-50 rounded-3xl border border-navy-100 p-7 space-y-4">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-gold-600" />
              <h3 className="text-lg font-bold text-navy-900">Documents & Requirements</h3>
            </div>
            {(service.requirements || []).length > 0 ? (
              <ul className="space-y-3">
                {service.requirements.map((req, idx) => (
                  <li
                    key={idx}
                    className="bg-white rounded-xl border border-slate-200/80 p-3.5 text-sm text-slate-700 flex items-start gap-2.5 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">
                Standard valid passport, photographs, and supporting details are reviewed by our desk after submission.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 3. ACTIVE VACANCIES (For Recruitment) OR 4-STEP PROCESS */}
      {isRecruitment && relatedJobs.length > 0 && (
        <section className="bg-[#F2F6FF] py-16 border-y border-navy-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Live Openings</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  Active Gulf Job Vacancies
                </h2>
              </div>
              <Link to="/vacancies" className="text-sm font-bold text-brand-600 hover:underline inline-flex items-center gap-1">
                <span>View all vacancies</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedJobs.map((job) => (
                <JobCard key={job.id} job={job} onApply={(j) => setSelectedJob(j)} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. SERVICE-SPECIFIC FAQS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
            Service FAQs
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
            Frequently Asked Questions — {service.title}
          </h2>
        </div>

        <div className="space-y-3">
          {serviceFaqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
              >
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
      </section>

      {/* 5. BOTTOM APPLY NOW CTA + OTHER SERVICES */}
      <section className="bg-navy-900 text-white py-14 border-t-2 border-gold-500/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Ready to get started with {service.title}?
            </h2>
            <p className="text-navy-100 text-sm sm:text-base mt-2">
              Submit your application online now or explore our other Recruitment, Visa, Passport, and Travel services.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isRecruitment ? (
              <button
                type="button"
                onClick={() => setShowGeneralCv(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm shadow"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link
                to={applyUrl}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm shadow"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link
              to="/services"
              className="px-5 py-3 rounded-lg bg-white text-navy-900 hover:bg-slate-100 font-semibold text-sm shadow"
            >
              All Services
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Links to Other Services */}
      <section className="bg-[#F2F6FF] py-12 border-t border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
            Explore Other Services
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {services
              .filter((s) => s.slug !== service.slug)
              .map((other) => (
                <Link
                  key={other.id}
                  to={`/services/${other.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-brand-500 transition flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-bold text-brand-600 uppercase">{other.category}</div>
                    <div className="text-sm font-bold text-slate-900">{other.title}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
              ))}
          </div>
        </div>
      </section>

      {selectedJob && <ApplyModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
      {showGeneralCv && <ApplyModal job={null} onClose={() => setShowGeneralCv(false)} />}
    </div>
  );
}
