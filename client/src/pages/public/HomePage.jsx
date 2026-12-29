import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Globe,
  ShieldCheck,
  Star,
  ChevronDown,
  MessageCircle,
  FileCheck,
  BookOpen,
  Plane,
  Search,
  Award,
  Briefcase,
  KeyRound,
  MapPin,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import ServiceIcon from '../../components/ServiceIcon';
import JobCard from '../../components/JobCard';
import ApplyModal from '../../components/ApplyModal';
import { COMPANY_INFO } from '../../config/companyInfo';

const TRADE_PILLS = [
  'Worker / Helper',
  'Fitter',
  'Electrician',
  'Carpenter',
  'Plumber',
  'Mason',
  'Welder',
  'HVAC / AC Technician',
  'Driver',
  'Cleaner / Housekeeping',
];

const POPULAR_CITIES = ['Dubai', 'Abu Dhabi', 'Riyadh', 'Doha'];

export default function HomePage() {
  const navigate = useNavigate();
  const { settings, services, featuredJobs, faqs, testimonials, companyDocuments, loading } = useSiteData();
  const [selectedJob, setSelectedJob] = useState(null);
  const [showGeneralApply, setShowGeneralApply] = useState(false);
  const [heroSearch, setHeroSearch] = useState('');
  const [openFaq, setOpenFaq] = useState(faqs?.[0]?.id || 1);
  const [testOffset, setTestOffset] = useState(0);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/vacancies?search=${encodeURIComponent(q)}` : '/vacancies');
  };

  if (loading && !settings) {
    return <div className="py-24 text-center text-slate-500">Loading Crown Way International...</div>;
  }

  const whatsappClean = COMPANY_INFO.whatsappDigits;
  const countries = settings?.countries || [];
  const visibleTestimonials = testimonials.length
    ? testimonials.slice(testOffset, testOffset + 3).concat(
        testOffset + 3 > testimonials.length ? testimonials.slice(0, (testOffset + 3) % testimonials.length) : []
      )
    : [];

  return (
    <div className="bg-white text-navy-900">
      {/* 1. NAUKRIGULF-STYLE TRUSTED BLUE + GOLDEN YELLOW HERO */}
      <div className="bg-navy-950 text-gold-300 text-xs font-semibold text-center py-2 px-4 tracking-wide">
        Trusted Gulf Recruitment, Visa & Passport Consultancy • <span className="text-gold-500 font-bold">MSME • COI • GST Verified</span>
      </div>

      <section className="relative bg-white text-navy-950 pt-10 pb-28 lg:pt-16 lg:pb-32 overflow-hidden">
        <img
          src="/images/hero-bg.png"
          alt="Crownway International Gulf skyline and global flight network"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          {/* Left: Search Headline + White Pill Search Bar + Quick Service Pills */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-gold-500/70 text-navy-800 text-xs font-bold shadow-sm">
              <span>{settings?.hero_badge || 'Trusted Overseas Recruitment & Travel Consultancy'}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-navy-950 leading-tight tracking-tight [text-shadow:0_1px_12px_rgba(255,255,255,0.95),0_0_4px_rgba(255,255,255,0.9)]">
              {settings?.hero_title || 'Search Gulf Jobs, Worker Trades, Visa & Passport Services'}
            </h1>
            <p className="text-navy-900 font-semibold text-sm sm:text-base max-w-2xl leading-relaxed [text-shadow:0_1px_10px_rgba(255,255,255,0.95),0_0_3px_rgba(255,255,255,0.95)]">
              {settings?.hero_subtitle}
            </p>

            {/* Naukri-Style Pill Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="bg-white rounded-full p-1.5 shadow-xl flex items-center gap-2 max-w-2xl border-2 border-navy-200/80"
            >
              <Search className="w-5 h-5 text-navy-700 ml-3 shrink-0" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search by Worker, Fitter, Electrician, Carpenter, UAE..."
                className="flex-1 bg-transparent text-slate-800 placeholder-slate-400 text-sm px-2 py-2 focus:outline-none min-w-0"
              />
              <button
                type="submit"
                className="px-5 sm:px-7 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold text-xs sm:text-sm shadow transition shrink-0"
              >
                Search Jobs
              </button>
            </form>

            {/* Quick Service Links */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <Link
                to="/apply/visa"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold shadow-sm transition"
              >
                <FileCheck className="w-3.5 h-3.5 text-navy-950" />
                <span>Apply Visa</span>
              </Link>
              <Link
                to="/apply/passport"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-navy-800 border border-navy-200 text-navy-900 hover:text-gold-400 font-semibold shadow-sm transition"
              >
                <BookOpen className="w-3.5 h-3.5 text-gold-600" />
                <span>Passport Support</span>
              </Link>
              <Link
                to="/apply/travel"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-navy-800 border border-navy-200 text-navy-900 hover:text-gold-400 font-semibold shadow-sm transition"
              >
                <Plane className="w-3.5 h-3.5 text-gold-600" />
                <span>Travel & Tickets</span>
              </Link>
              <Link
                to="/track"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-navy-800 border border-navy-200 text-navy-900 hover:text-gold-400 font-semibold shadow-sm transition"
              >
                <KeyRound className="w-3.5 h-3.5 text-gold-600" />
                <span>Track Serial ID</span>
              </Link>
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right: Floating White Employer / CV Card (NaukriGulf Style) */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl shadow-2xl border border-gold-200/80 overflow-hidden text-navy-900">
              <div className="p-6 space-y-3">
                <h2 className="text-xl font-extrabold text-navy-900">Let Gulf Employers Find You!</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Get discovered by verified Gulf employers & apply to Worker, Fitter, Electrician, Carpenter & technical jobs in one click.
                </p>
                <button
                  type="button"
                  onClick={() => setShowGeneralApply(true)}
                  className="w-full py-3 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold text-sm shadow-md transition"
                >
                  Register / Submit CV Free
                </button>
              </div>
              <div className="bg-gradient-to-r from-navy-50 to-gold-50 border-t border-slate-100 px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold text-navy-900">Applied for Visa or Passport?</p>
                  <Link to="/track?serial=CW-V-2026-0001" className="text-brand-600 font-bold hover:underline">
                    Track Live Status & 2-Step OTP →
                  </Link>
                </div>
                <Link
                  to="/contact"
                  className="px-3 py-1.5 rounded-full bg-white border border-navy-200 text-navy-900 font-bold hover:border-gold-500 transition"
                >
                  Custom Country
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Floating Twin Cards: Jobs By Location + Jobs By Category */}
      <section className="bg-[#F2F6FF] pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-14 relative z-20 grid lg:grid-cols-12 gap-6">
          {/* Card 1: Jobs By Location */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base sm:text-lg font-extrabold text-navy-900">Jobs By Location</h2>
              <span className="text-xs font-bold text-gold-700 bg-gold-50 px-2.5 py-0.5 rounded-full border border-gold-200">
                {countries.length} Countries
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {countries.map((c) => (
                <Link
                  key={c}
                  to={`/vacancies?country=${encodeURIComponent(c)}`}
                  className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-navy-900 hover:text-white hover:border-navy-900 text-xs font-semibold text-slate-700 transition"
                >
                  {c}
                </Link>
              ))}
              {POPULAR_CITIES.map((city) => (
                <Link
                  key={city}
                  to={`/vacancies?country=${encodeURIComponent(city)}`}
                  className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-navy-50/60 hover:bg-navy-900 hover:text-white text-xs font-medium text-navy-900 transition"
                >
                  {city}
                </Link>
              ))}
              <Link
                to="/contact"
                className="px-3.5 py-1.5 rounded-full border border-gold-500 bg-gold-50 hover:bg-gold-500 text-navy-900 font-bold text-xs transition"
              >
                + Other Country
              </Link>
            </div>
          </div>

          {/* Card 2: Jobs By Category (Worker, Fitter, Electrician, Carpenter & 4th-Class Trades) */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base sm:text-lg font-extrabold text-navy-900">
                Jobs By Category (Trades & 4th-Class)
              </h2>
              <span className="text-xs font-bold text-navy-900 bg-navy-50 px-2.5 py-0.5 rounded-full">
                Direct Hiring
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TRADE_PILLS.map((trade) => (
                <Link
                  key={trade}
                  to={`/vacancies?category=${encodeURIComponent(trade)}`}
                  className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-gold-500 hover:text-navy-950 hover:border-gold-500 text-xs font-semibold text-slate-700 transition"
                >
                  {trade}
                </Link>
              ))}
              <Link
                to="/vacancies"
                className="px-3.5 py-1.5 rounded-full border border-brand-500 text-navy-900 hover:bg-navy-900 hover:text-white font-bold text-xs transition"
              >
                + All Trades
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FULL-WIDTH LOGO DARK BLUE & GOLD STATS BAR */}
      <section className="bg-navy-900 text-white border-y-2 border-gold-500/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {(settings?.stats || []).map((st, i) => (
            <div
              key={i}
              className="lg:border-l lg:border-white/15 first:border-l-0 px-3"
            >
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gold-400">{st.value}</div>
              <div className="text-xs sm:text-sm text-navy-100 font-medium mt-1">{st.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Company Registrations Ribbon */}
      {(companyDocuments || []).length > 0 && (
        <section className="bg-white border-b border-slate-200/80 py-3.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <Award className="w-4 h-4 text-brand-600" />
              <span>Verified Company Documentation:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {companyDocuments.map((doc) => (
                <Link
                  key={doc.id}
                  to="/about#certifications"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-100 text-brand-700 font-semibold hover:bg-brand-600 hover:text-white transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{doc.doc_type} Registered</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. 2+3 BENTO GRID SERVICES SECTION */}
      <section className="bg-[#F2F6FF] py-20 border-b border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
              Our Services
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2 tracking-tight">
              Complete Gulf Recruitment, Visa & Passport Operations
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3">
              Apply online, track live processing by Serial Number, and download approved documents with 2-step Email OTP protection.
            </p>
          </div>

          {/* Top 2 Wide Bento Cards + Bottom 3 Bento Cards */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            {services.map((svc, idx) => {
              const isWide = idx < 2;
              const targetUrl =
                svc.category === 'Visa'
                  ? '/apply/visa'
                  : svc.category === 'Passport'
                  ? '/apply/passport'
                  : svc.category === 'Travel'
                  ? '/apply/travel'
                  : '/vacancies';
              const ctaText =
                svc.category === 'Recruitment' ? 'Explore Vacancies' : `Apply ${svc.category} Form`;

              return (
                <div
                  key={svc.id}
                  className={`${
                    isWide ? 'md:col-span-3' : 'md:col-span-2'
                  } bg-white rounded-2xl border border-[#D9E2F5] p-7 shadow-sm hover:shadow-md transition flex flex-col justify-between`}
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center mb-5 shadow-sm">
                      <ServiceIcon name={svc.icon} className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-navy-900 mb-2">{svc.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">{svc.short_desc}</p>

                    {/* Mini Bento UI Preview Widget inside Card */}
                    <div className="rounded-xl bg-navy-50 border border-navy-100 p-4 mb-5 space-y-2">
                      {(svc.features || []).slice(0, 3).map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-gold-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <Link
                      to={`/services/${svc.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 hover:text-gold-700"
                    >
                      <span>View Service</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to={targetUrl}
                      className="px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-semibold transition"
                    >
                      Apply Now
                    </Link>
                  </div>
                </div>
              );
            })}

            {/* 5th Bento Card: 2-Step OTP & Verified Compliance */}
            <div className="md:col-span-2 bg-white rounded-2xl border border-[#D9E2F5] p-7 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center mb-5 shadow-sm">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-2">
                  2-Step OTP Tracking & Certs
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  Real-time Serial Number status updates for Visa, Passport & Travel with secure Email OTP document download.
                </p>
                <div className="rounded-xl bg-navy-50 border border-navy-100 p-4 mb-5 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full border-4 border-navy-900 border-t-gold-500 flex items-center justify-center text-xs font-extrabold text-navy-900 shrink-0">
                    OTP
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-navy-900">Protected Downloads</div>
                    <div className="text-slate-500">MSME • COI • GST Verified</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <Link
                  to="/track"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 hover:text-gold-700"
                >
                  <span>Open Live Tracker</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link to="/about#certifications" className="text-xs font-semibold text-slate-500 hover:text-navy-900">
                  Certificates
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ALTERNATING ROW 1: ACTIVE GULF VACANCIES */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 space-y-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="rounded-3xl bg-gradient-to-br from-[#E8EEFF] to-[#F5F8FF] border border-brand-100 p-5 sm:p-6 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-md">
                <img
                  src="/images/row1-man.jpg"
                  alt="Gulf Career & Travel Support"
                  className="w-full h-72 sm:h-80 object-cover object-top"
                />
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-navy-900 text-white text-xs font-bold shadow-lg border border-gold-500/40">
                  <Briefcase className="w-3.5 h-3.5 text-gold-400" />
                  <span>Direct Client Interviews</span>
                </div>
              </div>

              {featuredJobs[0] && (
                <div className="mt-4 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-md flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-brand-600">{featuredJobs[0].country}</span>
                      {featuredJobs[0].status === 'urgent' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          Urgent
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-navy-900 text-sm mt-0.5">{featuredJobs[0].title}</h4>
                    <p className="text-xs text-slate-500">{featuredJobs[0].salary_range}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedJob(featuredJobs[0])}
                    className="px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-semibold transition shrink-0"
                  >
                    Apply CV
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
              Gulf Manpower & Interviews
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900 tracking-tight">
              Find verified Gulf jobs, your way.
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Browse active openings across {countries.slice(0, 4).join(', ')} and more. Attend direct client interviews or submit your CV online in seconds.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Verified employers & transparent offer letters</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Direct trade tests, walk-in & video interviews</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Can't find your country? Submit a custom country enquiry</span>
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/vacancies"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold border-b-2 border-gold-500 transition"
              >
                <span>View All Vacancies</span>
                <ArrowRight className="w-4 h-4 text-gold-400" />
              </Link>
              <button
                type="button"
                onClick={() => setShowGeneralApply(true)}
                className="px-5 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-bold transition"
              >
                Submit General CV
              </button>
            </div>
          </div>
        </div>

        {/* Full Grid of Active Vacancies */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gold-700">Latest Openings</span>
              <h3 className="text-2xl font-extrabold text-navy-900 mt-1">Featured Gulf Vacancies</h3>
            </div>
            <Link to="/vacancies" className="text-sm font-bold text-navy-900 hover:text-gold-700 inline-flex items-center gap-1">
              <span>See all jobs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} onApply={(j) => setSelectedJob(j)} />
            ))}
          </div>
        </div>

        {/* 5. ALTERNATING ROW 2: ABOUT COMPANY & MSME/COI/GST CERTIFICATIONS */}
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
              About Crown Way International
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900 tracking-tight">
              {settings?.about_title || 'About Crown Way International'}
            </h2>
            <p className="text-slate-700 font-medium">{settings?.about_summary}</p>
            <p className="text-sm text-slate-600 leading-relaxed">{settings?.about_description}</p>

            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-2xl bg-navy-50 border border-navy-100">
                <h4 className="font-bold text-xs uppercase tracking-wider mb-1 text-navy-900">
                  Our Mission
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">{settings?.mission_text}</p>
              </div>
              <div className="p-4 rounded-2xl bg-gold-50 border border-gold-200">
                <h4 className="font-bold text-xs uppercase tracking-wider mb-1 text-gold-700">
                  Our Vision
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">{settings?.vision_text}</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 border-b-2 border-gold-500"
              >
                <span>About & Certifications</span>
                <ArrowRight className="w-4 h-4 text-gold-400" />
              </Link>
              <Link
                to="/contact"
                className="px-5 py-2.5 rounded-lg border border-navy-200 text-navy-900 text-sm font-semibold hover:bg-navy-50"
              >
                Contact Us
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-gradient-to-br from-[#E8EEFF] to-[#F5F8FF] border border-brand-100 p-5 sm:p-6 space-y-4">
              <div className="relative rounded-2xl overflow-hidden shadow-md">
                <img
                  src="/images/row2-consultant.jpg"
                  alt="Crown Way Visa & Documentation Desk"
                  className="w-full h-64 sm:h-72 object-cover object-top"
                />
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-navy-900 text-white text-xs font-bold shadow-lg border border-gold-500/40">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
                  <span>Legal Company Documents</span>
                </div>
                <Link
                  to="/about#certifications"
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white/95 text-navy-900 text-xs font-bold shadow hover:bg-gold-500 hover:text-navy-950 transition"
                >
                  View All →
                </Link>
              </div>
              <div className="space-y-2.5">
                {(companyDocuments || []).map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-sm flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded bg-navy-900 text-gold-400 text-[10px] font-bold uppercase">
                        {doc.doc_type}
                      </span>
                      <h4 className="font-bold text-navy-900 text-sm mt-1">{doc.title}</h4>
                      {doc.registration_number && (
                        <p className="text-xs font-mono text-slate-500 mt-0.5">{doc.registration_number}</p>
                      )}
                    </div>
                    {doc.file_path && (
                      <a
                        href={doc.file_path}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-navy-50 hover:bg-navy-900 hover:text-white text-xs font-semibold text-navy-900 transition shrink-0"
                      >
                        View PDF
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 6. ALTERNATING ROW 3: 4-STEP PROCESS + FAQS ACCORDION */}
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-gradient-to-br from-navy-50 to-[#F5F8FF] border border-navy-100 p-6 sm:p-8 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-navy-900 text-white text-xs font-bold shadow-md border border-gold-500/40">
                <FileCheck className="w-3.5 h-3.5 text-gold-400" />
                <span>4-Step Deployment Process</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                {(settings?.process_steps || []).map((st, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
                    <div className="text-sm font-extrabold text-gold-700 mb-1">Step {st.step}</div>
                    <h4 className="font-bold text-navy-900 text-sm mb-1">{st.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{st.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
              How It Works & Answers
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900 tracking-tight">
              Embark on a transparent Gulf & visa journey
            </h2>
            <p className="text-sm text-slate-600">
              Everything from CV submission and interviews to GAMCA medical, visa stamping, and 2-step OTP tracking.
            </p>

            <div className="space-y-3 pt-2">
              {faqs.map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900 hover:bg-slate-50"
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
        </div>
      </section>

      {/* 7. TESTIMONIALS 3-COLUMN SECTION WITH DARK BLUE & GOLD ARROWS */}
      <section className="bg-navy-50 py-20 border-y border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight max-w-md">
              See how Crown Way has helped candidates & travelers
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setTestOffset((o) => (testimonials.length ? (o - 1 + testimonials.length) % testimonials.length : 0))
                }
                className="w-10 h-10 rounded-full bg-white border border-navy-200 text-navy-900 hover:border-gold-500 flex items-center justify-center shadow-sm transition"
                aria-label="Previous testimonials"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTestOffset((o) => (testimonials.length ? (o + 1) % testimonials.length : 0))}
                className="w-10 h-10 rounded-full bg-navy-900 hover:bg-navy-800 text-gold-400 flex items-center justify-center shadow-sm transition"
                aria-label="Next testimonials"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleTestimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl border border-[#D9E2F5] p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gold-500 text-gold-500" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed mb-6">"{t.quote}"</p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-navy-900 text-gold-400 flex items-center justify-center text-xs font-bold shrink-0">
                    {String(t.author_name || 'C').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-navy-900">{t.author_name}</div>
                    <div className="text-[11px] text-slate-500">{t.role_or_country}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BOTTOM SPLIT CTA WITH WORLD MAP & TILTED TABLET */}
      <section className="relative overflow-hidden bg-white py-20">
        <div className="absolute inset-0 world-dots-bg opacity-50 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
              Start Today
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight leading-tight">
              Streamline, track, and complete your Gulf career & visa process
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Apply online for Work/Visit Visas, Passport Support, or Travel Tickets — get an instant Serial Number and download approved documents with 2-step Email OTP security.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/apply/visa"
                className="px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm shadow border-b-2 border-gold-500 transition"
              >
                Apply Visa Now
              </Link>
              <Link
                to="/track"
                className="px-6 py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm shadow transition"
              >
                Track Serial Number
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-navy-950 rounded-[28px] p-3 shadow-2xl border-4 border-navy-800 lg:rotate-[2deg]">
              <div className="bg-navy-50 rounded-[20px] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gold-700">2-Step OTP Secured</span>
                    <h4 className="font-extrabold text-navy-900 text-base">Live Visa & Passport Tracker</h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    Ready
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">Sample Serial Number</div>
                    <div className="font-mono font-extrabold text-navy-900">CW-V-2026-0001</div>
                  </div>
                  <Link
                    to="/track?serial=CW-V-2026-0001"
                    className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition"
                  >
                    Verify & Download
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {selectedJob && <ApplyModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
      {showGeneralApply && <ApplyModal job={null} onClose={() => setShowGeneralApply(false)} />}
    </div>
  );
}
