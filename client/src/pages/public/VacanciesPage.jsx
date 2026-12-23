import { Fragment, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Flame,
  MapPin,
  Pencil,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';
import ApplyModal from '../../components/ApplyModal';

const EMPLOYER_BADGES = [
  { name: 'UAE Projects', code: 'UAE', bg: 'bg-navy-900', text: 'text-gold-400', country: 'UAE' },
  { name: 'Saudi Contracting', code: 'KSA', bg: 'bg-brand-600', text: 'text-gold-300', country: 'Saudi Arabia' },
  { name: 'Qatar MEP Group', code: 'QAT', bg: 'bg-navy-800', text: 'text-white', country: 'Qatar' },
  { name: 'Oman Facilities', code: 'OMN', bg: 'bg-gold-500', text: 'text-navy-950', country: 'Oman' },
  { name: 'Kuwait Oilfield', code: 'KWT', bg: 'bg-navy-950', text: 'text-gold-400', country: 'Kuwait' },
  { name: 'Bahrain Civil Works', code: 'BHR', bg: 'bg-brand-700', text: 'text-white', country: 'Bahrain' },
];

function getInitials(text) {
  const words = String(text || 'CW')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return String(words[0] || 'CW').slice(0, 2).toUpperCase();
}

export default function VacanciesPage() {
  const { settings } = useSiteData();
  const [searchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ countries: [], categories: [] });
  const [counts, setCounts] = useState({ total: 0, urgent: 0, byCategory: {}, byCountry: {} });

  const [selectedCountries, setSelectedCountries] = useState(() => {
    const c = searchParams.get('country');
    return c && c !== 'All' ? [c] : [];
  });
  const [selectedCategories, setSelectedCategories] = useState(() => {
    const cat = searchParams.get('category');
    return cat && cat !== 'All' ? [cat] : [];
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [showModifyBar, setShowModifyBar] = useState(false);
  const [showAllCats, setShowAllCats] = useState(false);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [applyJob, setApplyJob] = useState(null);
  const [generalModal, setGeneralModal] = useState(false);

  useEffect(() => {
    const qCountry = searchParams.get('country');
    const qCategory = searchParams.get('category');
    const qSearch = searchParams.get('search');
    if (qCountry) setSelectedCountries(qCountry === 'All' ? [] : [qCountry]);
    if (qCategory) setSelectedCategories(qCategory === 'All' ? [] : [qCategory]);
    if (qSearch !== null) setSearch(qSearch);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = {
      sort: sortBy,
      status: statusFilter,
    };
    if (selectedCountries.length > 0) params.countries = selectedCountries.join(',');
    if (selectedCategories.length > 0) params.categories = selectedCategories.join(',');
    if (search.trim()) params.search = search.trim();

    api
      .get('/public/jobs', { params })
      .then((res) => {
        setJobs(res.data.jobs || []);
        setFilters(res.data.filters || { countries: [], categories: [] });
        setCounts(res.data.counts || { total: 0, urgent: 0, byCategory: {}, byCountry: {} });
      })
      .finally(() => setLoading(false));
  }, [selectedCountries, selectedCategories, statusFilter, sortBy, search]);

  const toggleItem = (list, setter, value) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const clearAll = () => {
    setSelectedCountries([]);
    setSelectedCategories([]);
    setStatusFilter('all');
    setSearch('');
    setSortBy('relevance');
  };

  const visibleCategories = showAllCats ? filters.categories : filters.categories.slice(0, 7);
  const visibleCountries = showAllCountries ? filters.countries : filters.countries.slice(0, 6);
  const hasFilters = selectedCountries.length > 0 || selectedCategories.length > 0 || statusFilter !== 'all' || search.trim() !== '';

  const bannerLocation =
    selectedCountries.length === 1
      ? selectedCountries[0]
      : selectedCountries.length > 1
      ? `${selectedCountries.length} Locations`
      : 'Gulf Countries';

  const FilterPanel = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-extrabold text-navy-900">Refine Search</h2>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-bold text-gold-700 hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        {/* Sort By */}
        <div className="border-t border-slate-100 pt-4 pb-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-navy-900 mb-3">
            <span>Sort By</span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'relevance', label: 'Relevance' },
              { key: 'date', label: 'Date' },
              { key: 'urgent', label: 'Urgent' },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSortBy(opt.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                  sortBy === opt.key
                    ? 'bg-navy-900 text-gold-400 border-navy-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-navy-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category / Trade Checkboxes */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-navy-900 mb-3">
          <span>Trade / Category</span>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
        <div className="space-y-2.5">
          {visibleCategories.map((cat) => {
            const checked = selectedCategories.includes(cat);
            return (
              <label key={cat} className="flex items-center justify-between gap-2 text-xs text-slate-700 cursor-pointer hover:text-navy-900">
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
                    className="rounded border-slate-300 text-navy-900 focus:ring-navy-700"
                  />
                  <span className={`truncate ${checked ? 'font-bold text-navy-900' : ''}`}>{cat}</span>
                </span>
                <span className="text-slate-400 font-medium shrink-0">({counts.byCategory[cat] || 0})</span>
              </label>
            );
          })}
          {filters.categories.length > 7 && (
            <button
              type="button"
              onClick={() => setShowAllCats((v) => !v)}
              className="text-xs font-bold text-brand-600 hover:text-gold-700 pt-1"
            >
              {showAllCats ? 'Show Less' : 'View More'}
            </button>
          )}
        </div>
      </div>

      {/* Country / Location Checkboxes */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-navy-900 mb-3">
          <span>Location / Country</span>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
        <div className="space-y-2.5">
          {visibleCountries.map((c) => {
            const checked = selectedCountries.includes(c);
            return (
              <label key={c} className="flex items-center justify-between gap-2 text-xs text-slate-700 cursor-pointer hover:text-navy-900">
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(selectedCountries, setSelectedCountries, c)}
                    className="rounded border-slate-300 text-navy-900 focus:ring-navy-700"
                  />
                  <span className={`truncate ${checked ? 'font-bold text-navy-900' : ''}`}>{c}</span>
                </span>
                <span className="text-slate-400 font-medium shrink-0">({counts.byCountry[c] || 0})</span>
              </label>
            );
          })}
          {filters.countries.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllCountries((v) => !v)}
              className="text-xs font-bold text-brand-600 hover:text-gold-700 pt-1"
            >
              {showAllCountries ? 'Show Less' : 'View More'}
            </button>
          )}
        </div>
      </div>

      {/* Job Status */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-3">Job Status</h3>
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: `All (${counts.total})` },
            { key: 'urgent', label: `Urgent (${counts.urgent})` },
            { key: 'open', label: 'Open' },
          ].map((st) => (
            <button
              key={st.key}
              type="button"
              onClick={() => setStatusFilter(st.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                statusFilter === st.key
                  ? 'bg-gold-500 text-navy-950 border-gold-500'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-navy-600'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-navy-50 min-h-screen">
      {/* Top Dark Blue Banner (NaukriGulf Style) */}
      <section className="bg-gradient-to-r from-navy-900 via-brand-600 to-navy-800 text-white pt-8 pb-16 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-gold-500/15 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Showing {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'} in{' '}
                <span className="text-gold-400">{bannerLocation}</span>
              </h1>
              <button
                type="button"
                onClick={() => setShowModifyBar((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gold-300 hover:text-gold-400 underline underline-offset-4"
              >
                <span>Modify Search</span>
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setGeneralModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold text-xs sm:text-sm shadow-lg transition"
            >
              <Upload className="w-4 h-4" />
              <span>Drop General CV</span>
            </button>
          </div>

          {/* Expandable Inline Search Bar */}
          {(showModifyBar || search) && (
            <div className="mt-5 bg-white rounded-2xl p-2 shadow-xl max-w-3xl flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search trade (Worker, Fitter, Electrician, Carpenter, Driver)..."
                  className="w-full pl-10 pr-4 py-2.5 text-slate-900 rounded-xl text-sm focus:outline-none"
                />
              </div>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowModifyBar(false)}
                className="px-5 py-2 rounded-xl bg-navy-900 text-gold-400 text-xs font-bold hover:bg-navy-800"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3-Column NaukriGulf Body */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 pb-16 relative z-20">
        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-slate-200 shadow-sm text-sm font-bold text-navy-900"
          >
            <SlidersHorizontal className="w-4 h-4 text-gold-600" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Refine Search & Filters'}</span>
          </button>
          {mobileFiltersOpen && <div className="mt-3">{FilterPanel()}</div>}
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* LEFT SIDEBAR: Refine Search */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">
            {FilterPanel()}
          </aside>

          {/* CENTER COLUMN: Horizontal Job Feed */}
          <div className="lg:col-span-6 space-y-4">
            {/* Top Quick Chips Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                  statusFilter === 'all'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Easy Apply ({counts.total})</span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === 'urgent' ? 'all' : 'urgent')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                  statusFilter === 'urgent'
                    ? 'bg-gold-50 text-gold-800 border-gold-400'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-gold-400'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-gold-600" />
                <span>Urgent Hiring ({counts.urgent})</span>
              </button>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy-900"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Active Filter Pills */}
            {(selectedCountries.length > 0 || selectedCategories.length > 0) && (
              <div className="flex flex-wrap gap-2">
                {selectedCountries.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleItem(selectedCountries, setSelectedCountries, c)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-navy-900 text-gold-400 text-xs font-semibold"
                  >
                    <span>{c}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold-500 text-navy-950 text-xs font-bold"
                  >
                    <span>{cat}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            {/* Job Cards */}
            {loading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                Loading Gulf vacancies...
              </div>
            ) : jobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3 shadow-sm">
                <p className="text-lg font-bold text-navy-900">No matching vacancies right now</p>
                <p className="text-sm text-slate-600">
                  Clear filters or drop your CV so our recruitment desk can match you to upcoming interviews.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      Clear Filters
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setGeneralModal(true)}
                    className="px-5 py-2 rounded-xl bg-navy-900 text-gold-400 text-sm font-bold"
                  >
                    Submit General CV
                  </button>
                </div>
              </div>
            ) : (
              jobs.map((job, idx) => (
                <Fragment key={job.id}>
                  <article className="bg-white rounded-2xl border border-slate-200 hover:border-navy-200 hover:shadow-md shadow-sm p-5 sm:p-6 transition">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-extrabold text-navy-900 leading-snug">
                          {job.title}
                        </h3>
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mt-0.5 truncate">
                          {job.company_sector || job.category}
                        </p>
                      </div>

                      {/* Right Employer / Poster Thumbnail */}
                      {job.poster_url ? (
                        <img
                          src={job.poster_url}
                          alt={job.title}
                          className="w-20 h-14 object-cover rounded-xl border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-20 h-14 rounded-xl bg-navy-900 border border-gold-500/40 flex flex-col items-center justify-center shrink-0 text-center px-1">
                          <span className="text-sm font-extrabold text-gold-400 leading-none">
                            {getInitials(job.company_sector || job.category)}
                          </span>
                          <span className="text-[9px] text-navy-100 uppercase tracking-wider mt-1 truncate max-w-full">
                            {job.country}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Meta Row */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-semibold text-navy-900">
                        <Briefcase className="w-3.5 h-3.5 text-gold-600" />
                        <span>{job.salary_range}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.country}</span>
                      </span>
                      {job.openings_count > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{job.openings_count} Openings • {job.category}</span>
                        </span>
                      )}
                    </div>

                    {/* 2-line Description */}
                    <p className="text-xs sm:text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                      {job.requirements || job.benefits || 'Direct Gulf employment with transparent salary terms.'}
                    </p>

                    {job.benefits && (
                      <p className="text-[11px] text-emerald-700 font-medium mt-1.5 truncate">
                        Benefits: {job.benefits}
                      </p>
                    )}

                    {/* Bottom Tags + Apply Trigger */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Easy Apply</span>
                        </span>
                        {job.status === 'urgent' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gold-50 text-gold-800 border border-gold-200 text-[11px] font-bold">
                            <Flame className="w-3 h-3 text-gold-600" />
                            <span>Urgent Hiring</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-md bg-navy-50 text-navy-900 text-[11px] font-semibold">
                            Employer Active
                          </span>
                        )}
                        {job.interview_date && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <Calendar className="w-3 h-3" />
                            <span>{job.interview_date}</span>
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setApplyJob(job)}
                        className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition shadow-sm"
                      >
                        Apply Now
                      </button>
                    </div>
                  </article>

                  {/* Mid-Feed CTA Banner after 2nd Job Card (NaukriGulf Style) */}
                  {idx === 1 && (
                    <div className="bg-white rounded-2xl border border-gold-200 shadow-sm p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-white via-gold-50/40 to-navy-50/60">
                      <div>
                        <h3 className="text-base font-extrabold text-navy-900">
                          Looking for the perfect Gulf job?
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Submit your CV once and get notified for direct client interviews in one click.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setGeneralModal(true)}
                        className="px-5 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-extrabold shadow transition shrink-0"
                      >
                        Register / Submit CV
                      </button>
                    </div>
                  )}
                </Fragment>
              ))
            )}
          </div>

          {/* RIGHT SIDEBAR: See Jobs From */}
          <aside className="lg:col-span-3 space-y-4 lg:sticky top-24">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-sm font-extrabold text-navy-900 mb-3">See Jobs From</h2>
              <div className="space-y-2.5">
                {EMPLOYER_BADGES.map((item) => {
                  const active = selectedCountries.includes(item.country);
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setSelectedCountries(active ? [] : [item.country])}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition text-left ${
                        active
                          ? 'border-gold-500 bg-gold-50'
                          : 'border-slate-200 hover:border-navy-600 bg-white'
                      }`}
                    >
                      <div className={`w-12 h-10 rounded-lg ${item.bg} ${item.text} flex items-center justify-center font-extrabold text-xs shrink-0`}>
                        {item.code}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-navy-900 truncate">{item.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {counts.byCountry[item.country] || 0} active jobs
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Visa & Tracking Helper */}
            <div className="bg-navy-900 text-white rounded-2xl p-5 shadow-md border-b-4 border-gold-500 space-y-3">
              <div className="flex items-center gap-2 text-gold-400">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Crown Way Desk</span>
              </div>
              <h3 className="text-sm font-bold leading-snug">
                Need Work Visa, Passport or Flight Support?
              </h3>
              <p className="text-xs text-navy-100 leading-relaxed">
                Apply online to receive a Tracking Serial Number and download approved documents with 2-step Email OTP.
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to="/apply/visa"
                  className="w-full py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-extrabold text-center transition"
                >
                  Apply Visa Online
                </Link>
                <Link
                  to="/track"
                  className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold text-center transition"
                >
                  Track Serial Status
                </Link>
              </div>
              {settings?.countries?.length > 0 && (
                <Link
                  to="/contact"
                  className="block text-[11px] text-gold-300 hover:underline text-center pt-1"
                >
                  Request another country →
                </Link>
              )}
            </div>
          </aside>
        </div>
      </section>

      {applyJob && <ApplyModal job={applyJob} onClose={() => setApplyJob(null)} />}
      {generalModal && <ApplyModal job={null} onClose={() => setGeneralModal(false)} />}
    </div>
  );
}
