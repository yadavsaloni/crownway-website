import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, MessageCircle, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';
import { COMPANY_INFO } from '../../config/companyInfo';

export default function ContactPage() {
  const { settings } = useSiteData();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    service_type: searchParams.get('service') || 'Recruitment',
    enquiry_source: 'contact',
    country_interest: settings?.countries?.[0] || 'UAE',
    custom_country: '',
    job_interest: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const whatsappClean = COMPANY_INFO.whatsappDigits;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/public/enquiries', form);
      setSuccess(data.message);
      setForm({
        name: '',
        phone: '',
        email: '',
        service_type: 'Recruitment',
        enquiry_source: 'contact',
        country_interest: settings?.countries?.[0] || 'UAE',
        custom_country: '',
        job_interest: '',
        message: '',
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-gradient-to-b from-white to-navy-50 border-b border-navy-100 py-14 world-dots-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700">Get In Touch</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-1 tracking-tight">
              Contact Us & Custom Country Enquiry
            </h1>
            <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
              Looking for recruitment in a specific country or have a general enquiry? Tell us your preferred country and role so our team can notify you of matching openings.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/apply/visa"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-xs shadow-sm border-b-2 border-gold-500"
            >
              <span>Apply Visa Form</span>
              <ArrowRight className="w-3.5 h-3.5 text-gold-400" />
            </Link>
            <Link
              to="/apply/passport"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-xs shadow-sm"
            >
              <span>Passport Form</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-7 shadow-sm space-y-5">
            <h2 className="text-xl font-bold text-navy-900">Office Details</h2>
            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-800">Office Address</p>
                  <p className="text-slate-600">{COMPANY_INFO.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-800">Phone</p>
                  <div className="flex flex-col space-y-0.5 text-slate-600">
                    {COMPANY_INFO.phones.map((p) => (
                      <a key={p.href} href={p.href} className="hover:text-navy-800 font-medium transition">
                        {p.display}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-900">Email</p>
                  <p className="text-slate-600">{settings?.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-900">Office Hours</p>
                  <p className="text-slate-600">{settings?.office_hours}</p>
                </div>
              </div>
            </div>

            <a
              href={`https://wa.me/${whatsappClean}`}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat Directly on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-navy-900 mb-1">Contact & Custom Country Interest Form</h2>
            <p className="text-sm text-slate-500 mb-6">
              Select a service and choose or manually type your preferred destination country.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
            )}
            {success && (
              <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp *</label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Service Needed *</label>
                  <select
                    value={form.service_type}
                    onChange={(e) => setForm({ ...form, service_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="Recruitment">Gulf / Overseas Recruitment</option>
                    <option value="Employer">Employer Manpower Supply</option>
                    <option value="Visa">Visa Enquiry</option>
                    <option value="Passport">Passport Enquiry</option>
                    <option value="Travel">Travel / Ticketing Enquiry</option>
                    <option value="General">General Contact</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Country</label>
                  <select
                    value={form.country_interest}
                    onChange={(e) => setForm({ ...form, country_interest: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    {(settings?.countries || ['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain']).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="Other">Other (Type Manually)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Or Type Preferred Country Manually
                  </label>
                  <input
                    type="text"
                    value={form.custom_country}
                    onChange={(e) => setForm({ ...form, custom_country: e.target.value })}
                    placeholder="e.g. Malaysia, Germany, UK..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Job Role / Vacancy Interest (Optional)
                </label>
                <input
                  type="text"
                  value={form.job_interest}
                  onChange={(e) => setForm({ ...form, job_interest: e.target.value })}
                  placeholder="e.g. Heavy Driver, Electrician, Nurse, Office Staff..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us what country, job vacancy, or assistance you are looking for..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Submit Contact Enquiry</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
