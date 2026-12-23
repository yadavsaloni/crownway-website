import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Globe,
  HardHat,
  Headphones,
  KeyRound,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
  Zap,
} from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';

const TRUST_HIGHLIGHTS = [
  { icon: ShieldCheck, title: 'Verified Gulf Jobs' },
  { icon: Plane, title: 'Fast Visa & Passport' },
  { icon: KeyRound, title: '2-Step OTP Security' },
  { icon: Headphones, title: 'Dedicated Support' },
];

const TRADE_BADGES = [
  'Worker / Helper',
  'Fitter',
  'Electrician',
  'Carpenter',
  'Plumber',
  'Mason',
  'Welder',
  'Driver',
];

function JobImageFrame({ src, alt, label, icon: Icon, side = 'left' }) {
  return (
    <div
      className={`p-3 sm:p-4 bg-white border-navy-900 shadow-sm ${
        side === 'left'
          ? 'border-y-[6px] border-l-[6px] rounded-l-[36px] sm:rounded-l-[120px] rounded-r-2xl'
          : 'border-y-[6px] border-r-[6px] rounded-r-[36px] sm:rounded-r-[120px] rounded-l-2xl'
      }`}
    >
      <div
        className={`relative h-52 sm:h-60 overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-brand-600 ${
          side === 'left'
            ? 'rounded-l-[26px] sm:rounded-l-[104px] rounded-r-xl'
            : 'rounded-r-[26px] sm:rounded-r-[104px] rounded-l-xl'
        }`}
      >
        {src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover object-top" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center relative">
            <div className="absolute inset-0 world-dots-bg opacity-30" />
            <div className="w-16 h-16 rounded-2xl bg-gold-500/20 border border-gold-400/40 text-gold-400 flex items-center justify-center mb-3 relative z-10">
              {Icon && <Icon className="w-8 h-8" />}
            </div>
            <p className="text-white font-extrabold text-base relative z-10">{label}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AboutPage() {
  const { settings, companyDocuments, testimonials, featuredJobs } = useSiteData();
  const [testIdx, setTestIdx] = useState(0);
  const [vacancyCount, setVacancyCount] = useState(featuredJobs?.length || 0);

  useEffect(() => {
    api
      .get('/public/jobs')
      .then((res) => {
        if (typeof res.data?.counts?.total === 'number') {
          setVacancyCount(res.data.counts.total);
        } else if (Array.isArray(res.data?.jobs)) {
          setVacancyCount(res.data.jobs.length);
        }
      })
      .catch(() => {});
  }, []);

  const activeTestimonials = testimonials || [];
  const primaryTestimonial = activeTestimonials[testIdx] || null;
  const secondaryTestimonial =
    activeTestimonials.length > 1 ? activeTestimonials[(testIdx + 1) % activeTestimonials.length] : null;

  const countries = settings?.countries || ['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain'];

  // Map uploaded certification badges to Admin-editable registration numbers
  const findDoc = (type) => (companyDocuments || []).find((d) => String(d.doc_type).toUpperCase() === type);
  const msmeDoc = findDoc('MSME');
  const gstDoc = findDoc('GST');
  const isoDoc = findDoc('ISO');

  const certBadges = [
    {
      key: 'MSME',
      title: 'MSME Registered',
      img: '/images/certs/msme-logo.png',
      number: msmeDoc?.registration_number || 'UDYAM-MH-19-0000000',
      filePath: msmeDoc?.file_path || '',
      circular: false,
    },
    {
      key: 'GST',
      title: 'GST Registered',
      img: '/images/certs/gst-logo.jpg',
      number: gstDoc?.registration_number || 'GSTIN: 27AAAAA0000A1Z5',
      filePath: gstDoc?.file_path || '',
      circular: false,
    },
    {
      key: 'ISO',
      title: 'ISO 9001 Certified',
      img: '/images/certs/iso-9001-logo.png',
      number: isoDoc?.registration_number || 'ISO-9001:2015',
      filePath: isoDoc?.file_path || '',
      circular: true,
    },
  ];

  return (
    <div className="bg-white text-navy-900">
      {/* 1. CLEAN DARK BLUE BANNER (HEADING ONLY) */}
      <section className="relative bg-navy-900 text-white py-14 sm:py-16 overflow-hidden border-b-4 border-gold-500">
        <div className="absolute inset-0 world-dots-bg opacity-20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 text-xs text-gold-300 font-semibold mb-2">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span>About Us</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">About Us</h1>
        </div>
      </section>

      {/* 2. CENTERED HEADING + WIDE JOB IMAGE (NO DESCRIPTION) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-10 text-center space-y-6">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-navy-900 tracking-tight leading-tight max-w-3xl mx-auto">
          {settings?.about_title || 'About Crown Way International'}
        </h2>
        <div className="rounded-3xl overflow-hidden shadow-xl border border-navy-100">
          <img
            src="/images/row1-man.jpg"
            alt="Crown Way International Gulf Careers"
            className="w-full h-64 sm:h-96 object-cover object-top"
          />
        </div>
      </section>

      {/* 3. CLEAN S-CURVE JOURNEY TIMELINE (HEADINGS + IMAGES ONLY, NO TEAM SECTION) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10 sm:space-y-12">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            The Crown Way Story
          </h2>
        </div>

        {/* Step 1 */}
        <div className="grid md:grid-cols-12 gap-6 sm:gap-10 items-center">
          <div className="md:col-span-6">
            <JobImageFrame
              src=""
              alt="General Worker & Construction Jobs"
              label="General Worker & Helper"
              icon={HardHat}
              side="left"
            />
          </div>
          <div className="md:col-span-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-2xl font-extrabold text-navy-900">Who We Are</h3>
          </div>
        </div>

        {/* Step 2 */}
        <div className="grid md:grid-cols-12 gap-6 sm:gap-10 items-center">
          <div className="md:col-span-6 order-2 md:order-1 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-2xl font-extrabold text-navy-900">Milestones & Achievements</h3>
            <div className="grid grid-cols-2 gap-3">
              {(settings?.stats || []).map((st, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-navy-50 border border-navy-100">
                  <div className="text-lg font-extrabold text-navy-900">{st.value}</div>
                  <div className="text-[11px] text-slate-600 font-semibold">{st.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="md:col-span-6 order-1 md:order-2">
            <JobImageFrame
              src="/images/row2-consultant.jpg"
              alt="Visa & Recruitment Desk"
              label="Visa & Placement Desk"
              icon={ShieldCheck}
              side="right"
            />
          </div>
        </div>

        {/* Step 3 */}
        <div className="grid md:grid-cols-12 gap-6 sm:gap-10 items-center">
          <div className="md:col-span-6">
            <JobImageFrame
              src=""
              alt="Skilled & 4th-Class Trade Jobs"
              label="Fitter • Electrician • Carpenter"
              icon={Wrench}
              side="left"
            />
          </div>
          <div className="md:col-span-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-2xl font-extrabold text-navy-900">Skilled & 4th-Class Workforce</h3>
            <div className="flex flex-wrap gap-2">
              {TRADE_BADGES.map((trade) => (
                <Link
                  key={trade}
                  to={`/vacancies?category=${encodeURIComponent(trade)}`}
                  className="px-3 py-1 rounded-full bg-navy-50 hover:bg-gold-500 hover:text-navy-950 border border-navy-100 text-xs font-semibold text-navy-900 transition"
                >
                  {trade}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Step 4 */}
        <div className="grid md:grid-cols-12 gap-6 sm:gap-10 items-center">
          <div className="md:col-span-6 order-2 md:order-1 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-2xl font-extrabold text-navy-900">Our Global Reach</h3>
            <div className="flex flex-wrap gap-2">
              {countries.map((c) => (
                <Link
                  key={c}
                  to={`/vacancies?country=${encodeURIComponent(c)}`}
                  className="px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-navy-900 text-xs font-semibold text-navy-900 transition"
                >
                  {c}
                </Link>
              ))}
            </div>
          </div>
          <div className="md:col-span-6 order-1 md:order-2">
            <JobImageFrame
              src=""
              alt="Global Reach & Travel"
              label="Visa • Passport • Flights"
              icon={Plane}
              side="right"
            />
          </div>
        </div>

        {/* Step 5 */}
        <div className="grid md:grid-cols-12 gap-6 sm:gap-10 items-center">
          <div className="md:col-span-6">
            <JobImageFrame
              src="/images/about-candidate.jpg"
              alt="Placed Gulf Candidate"
              label="Looking Ahead"
              icon={CheckCircle2}
              side="left"
            />
          </div>
          <div className="md:col-span-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-2xl font-extrabold text-navy-900">Looking Ahead</h3>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/vacancies"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold border-b-2 border-gold-500 transition"
              >
                <span>Browse Jobs</span>
                <ArrowRight className="w-3.5 h-3.5 text-gold-400" />
              </Link>
              <Link
                to="/apply/visa"
                className="px-5 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-extrabold transition"
              >
                Apply Visa
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MSME • GST • ISO 9001 CERTIFICATION BADGES (REPLACING TEAM SECTION) + CLEAN 'ONLY VACANCY' NUMBER */}
      <section id="certifications" className="bg-navy-50 border-y border-navy-100 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 text-center">
            Certified & Registered
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {certBadges.map((badge) => (
              <div
                key={badge.key}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col items-center text-center justify-between hover:shadow-md transition"
              >
                <div className="w-full h-36 flex items-center justify-center mb-4">
                  <img
                    src={badge.img}
                    alt={badge.title}
                    className={`max-h-32 w-auto object-contain ${
                      badge.circular ? 'rounded-full overflow-hidden bg-white p-1' : ''
                    }`}
                  />
                </div>
                <div className="space-y-2 w-full">
                  <h3 className="text-base font-extrabold text-navy-900">{badge.title}</h3>
                  <div className="px-3 py-1.5 rounded-xl bg-navy-50 border border-navy-100 text-xs font-mono font-bold text-navy-900 truncate">
                    {badge.number}
                  </div>
                  {badge.filePath && (
                    <a
                      href={badge.filePath}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 text-[11px] font-bold text-brand-600 hover:text-gold-700 pt-1"
                    >
                      <span>View Certificate</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Clean Minimal 'Only Vacancy' Number Strip */}
          <Link
            to="/vacancies"
            className="mx-auto max-w-md bg-navy-900 hover:bg-navy-800 border-b-4 border-gold-500 rounded-2xl px-8 py-5 flex items-center justify-center gap-5 shadow-lg transition group"
          >
            <span className="text-4xl sm:text-5xl font-extrabold text-gold-400 tracking-tight leading-none">
              {vacancyCount}
            </span>
            <span className="h-9 w-px bg-white/20" />
            <span className="text-lg sm:text-xl font-extrabold text-white tracking-wide flex items-center gap-2">
              <span>Only Vacancy</span>
              <ArrowRight className="w-5 h-5 text-gold-400 group-hover:translate-x-1 transition" />
            </span>
          </Link>
        </div>
      </section>

      {/* 5. TESTIMONIALS CAROUSEL (CLEAN) */}
      {primaryTestimonial && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 max-w-md leading-tight">
              Don't take our word, see what candidates say
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTestIdx((i) => (i - 1 + activeTestimonials.length) % activeTestimonials.length)}
                className="w-10 h-10 rounded-full bg-white border border-navy-200 text-navy-900 hover:border-gold-500 flex items-center justify-center shadow-sm transition"
                aria-label="Previous testimonial"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTestIdx((i) => (i + 1) % activeTestimonials.length)}
                className="w-10 h-10 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 flex items-center justify-center shadow-sm transition"
                aria-label="Next testimonial"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 bg-navy-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl grid sm:grid-cols-12 gap-6 items-center border-b-4 border-gold-500">
              <div className="sm:col-span-5">
                <div className="rounded-2xl bg-navy-800 border border-gold-400/30 p-6 flex flex-col items-center justify-center text-center h-48">
                  <div className="w-14 h-14 rounded-full bg-gold-500 text-navy-950 flex items-center justify-center font-extrabold text-lg mb-3">
                    {String(primaryTestimonial.author_name || 'C').slice(0, 2).toUpperCase()}
                  </div>
                  <p className="font-bold text-white text-sm">{primaryTestimonial.author_name}</p>
                  <p className="text-[11px] text-gold-300 mt-1">{primaryTestimonial.role_or_country}</p>
                </div>
              </div>
              <div className="sm:col-span-7 space-y-4">
                <div className="flex gap-1">
                  {Array.from({ length: primaryTestimonial.rating || 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-gold-400 text-gold-400" />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-navy-100 leading-relaxed italic">
                  "{primaryTestimonial.quote}"
                </p>
              </div>
            </div>

            {secondaryTestimonial && (
              <div className="lg:col-span-4 bg-navy-50 rounded-3xl border border-navy-100 p-6 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex gap-1">
                    {Array.from({ length: secondaryTestimonial.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-gold-500 text-gold-500" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed italic">
                    "{secondaryTestimonial.quote}"
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 mt-4 border-t border-navy-100">
                  <div className="w-9 h-9 rounded-full bg-navy-900 text-gold-400 flex items-center justify-center text-xs font-bold">
                    {String(secondaryTestimonial.author_name || 'C').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-navy-900">{secondaryTestimonial.author_name}</p>
                    <p className="text-[11px] text-slate-500">{secondaryTestimonial.role_or_country}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. 4-ICON TRUST STRIP (HEADINGS ONLY) */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {TRUST_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="space-y-2.5">
                <div className="w-11 h-11 rounded-xl bg-gold-50 border border-gold-200 text-gold-600 flex items-center justify-center mx-auto">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-extrabold text-navy-900">{item.title}</h3>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
