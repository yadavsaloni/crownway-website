import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  FileCheck,
  BookOpen,
  Plane,
  Upload,
  CheckCircle2,
  Loader2,
  Send,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';

const CONFIG = {
  visa: {
    service_type: 'Visa',
    title: 'Apply for Visa Services',
    subtitle: 'Work / Employment Visa, Visit / Tourist Visa, Business Visa & Stamping',
    icon: FileCheck,
    categories: [
      'Work / Employment Visa',
      'Visit / Tourist Visa',
      'Business Visa',
      'Family / Dependent Visa',
      'Transit Visa',
      'Other Visa Category',
    ],
  },
  passport: {
    service_type: 'Passport',
    title: 'Apply for Passport Support',
    subtitle: 'Fresh Passport, Renewal / Re-issue, ECNR Update & PSK Appointment Assistance',
    icon: BookOpen,
    categories: [
      'Fresh / New Passport',
      'Passport Renewal / Re-issue',
      'Damaged / Lost Passport',
      'Name / Address Correction',
      'ECR to ECNR Update',
      'Tatkaal Support',
    ],
  },
  travel: {
    service_type: 'Travel',
    title: 'Travel, Medical & Ticketing Request',
    subtitle: 'Gulf Flight Tickets, GAMCA Medical, Emigration Clearance & Document Attestation',
    icon: Plane,
    categories: [
      'Gulf Flight Ticket Booking',
      'GAMCA Medical Appointment',
      'Emigration Clearance (ECR)',
      'Document Attestation (MOFA/HRD)',
      'Complete Departure Package',
    ],
  },
};

export default function ServiceApplyPage() {
  const { type } = useParams();
  const navigate = useNavigate();
  const { settings } = useSiteData();

  const normalizedType = CONFIG[String(type || '').toLowerCase()] ? String(type).toLowerCase() : 'visa';
  const cfg = CONFIG[normalizedType];
  const Icon = cfg.icon;

  const [common, setCommon] = useState({
    sub_category: cfg.categories[0],
    name: '',
    phone: '',
    email: '',
    country: 'UAE',
    custom_country: '',
    notes: '',
  });

  const [details, setDetails] = useState({
    // Visa fields
    job_trade: '',
    passport_number: '',
    passport_status: 'Valid (ECNR)',
    expected_travel_date: '',
    // Passport fields
    dob: '',
    city_state: '',
    existing_passport_no: '',
    preferred_psk: '',
    // Travel fields
    departure_city: '',
    destination_city: '',
    travel_date: '',
    trip_type: 'One Way',
    passengers: '1',
    visa_status: 'Visa Ready',
  });

  const [attachment, setAttachment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdSerial, setCreatedSerial] = useState('');

  useEffect(() => {
    setCommon((prev) => ({
      ...prev,
      sub_category: cfg.categories[0],
      country: settings?.countries?.[0] || 'UAE',
    }));
    setCreatedSerial('');
    setError('');
  }, [normalizedType, settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setCreatedSerial('');

    let customDetails = {};
    if (normalizedType === 'visa') {
      customDetails = {
        visa_category: common.sub_category,
        job_trade_or_purpose: details.job_trade,
        passport_number: details.passport_number,
        passport_status: details.passport_status,
        expected_travel_date: details.expected_travel_date,
      };
    } else if (normalizedType === 'passport') {
      customDetails = {
        passport_service: common.sub_category,
        date_of_birth: details.dob,
        city_state: details.city_state,
        existing_passport_no: details.existing_passport_no,
        preferred_psk: details.preferred_psk,
      };
    } else {
      customDetails = {
        travel_service: common.sub_category,
        departure_city: details.departure_city,
        destination_city: details.destination_city,
        travel_date: details.travel_date,
        trip_type: details.trip_type,
        passengers: details.passengers,
        visa_status: details.visa_status,
      };
    }

    try {
      const fd = new FormData();
      fd.append('service_type', cfg.service_type);
      fd.append('sub_category', common.sub_category);
      fd.append('name', common.name);
      fd.append('phone', common.phone);
      fd.append('email', common.email);
      fd.append('country', common.country);
      fd.append('custom_country', common.custom_country);
      fd.append('notes', common.notes);
      fd.append('custom_details', JSON.stringify(customDetails));
      if (attachment) fd.append('attachment', attachment);

      const { data } = await api.post('/public/tracking/apply', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCreatedSerial(data.serial_number);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-gradient-to-b from-white to-navy-50 border-b border-navy-100 py-14 world-dots-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-navy-900 text-gold-400 flex items-center justify-center shrink-0 shadow-md">
              <Icon className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
                Dedicated Online Application
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-1 tracking-tight">{cfg.title}</h1>
              <p className="text-slate-600 mt-1.5 max-w-2xl text-sm sm:text-base">{cfg.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-navy-100 shadow-sm">
            {[
              { key: 'visa', label: 'Apply Visa' },
              { key: 'passport', label: 'Apply Passport' },
              { key: 'travel', label: 'Apply Travel' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => navigate(`/apply/${t.key}`)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  normalizedType === t.key ? 'bg-navy-900 text-gold-400' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {createdSerial ? (
          <div className="bg-white rounded-3xl border border-emerald-200 p-8 sm:p-10 text-center shadow-sm space-y-4">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
            <h2 className="text-2xl font-extrabold text-navy-900">
              {cfg.service_type} Application Submitted!
            </h2>
            <p className="text-sm text-slate-600">
              Save your unique Serial Number to track live processing status and verify via Email OTP:
            </p>
            <div className="inline-block px-6 py-3 rounded-2xl bg-navy-50 border border-navy-200 font-mono text-2xl font-extrabold text-navy-900">
              {createdSerial}
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-4">
              <Link
                to={`/track?serial=${encodeURIComponent(createdSerial)}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 text-white font-semibold text-sm hover:bg-navy-800"
              >
                <span>Track Live Status Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setCreatedSerial('')}
                className="px-5 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Submit Another Application
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6"
          >
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
            )}

            <div className="flex items-center gap-2 text-xs text-navy-800 bg-navy-50 border border-navy-100 px-4 py-2.5 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-gold-600 shrink-0" />
              <span>
                You will receive a unique <strong>Serial Number</strong> upon submission. When approved, download your document securely using 2-step Email OTP verification.
              </span>
            </div>

            {/* Category & Destination */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {normalizedType === 'visa'
                    ? 'Visa Category *'
                    : normalizedType === 'passport'
                    ? 'Passport Service Type *'
                    : 'Travel Service Type *'}
                </label>
                <select
                  value={common.sub_category}
                  onChange={(e) => setCommon({ ...common, sub_category: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  {cfg.categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {normalizedType !== 'passport' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Select Destination Country *
                  </label>
                  <select
                    value={common.country}
                    onChange={(e) => setCommon({ ...common, country: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    {(settings?.countries || ['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain']).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="Other">Other (Type Manually Below)</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City & State (for PSK) *</label>
                  <input
                    required
                    type="text"
                    value={details.city_state}
                    onChange={(e) => setDetails({ ...details, city_state: e.target.value })}
                    placeholder="e.g. Mumbai, Maharashtra"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              )}
            </div>

            {normalizedType !== 'passport' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Or Type Country Manually (If you want to go to another country)
                </label>
                <input
                  type="text"
                  value={common.custom_country}
                  onChange={(e) => setCommon({ ...common, custom_country: e.target.value })}
                  placeholder="Type country name manually (e.g. Poland, Malaysia, Germany, UK)..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>
            )}

            {/* Service-Specific Fields */}
            {normalizedType === 'visa' && (
              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Job Role / Purpose of Travel *
                  </label>
                  <input
                    required
                    type="text"
                    value={details.job_trade}
                    onChange={(e) => setDetails({ ...details, job_trade: e.target.value })}
                    placeholder="e.g. Electrician, Driver, Tourism, Business"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Passport Status</label>
                  <select
                    value={details.passport_status}
                    onChange={(e) => setDetails({ ...details, passport_status: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="Valid (ECNR)">Valid (ECNR)</option>
                    <option value="Valid (ECR)">Valid (ECR)</option>
                    <option value="Applied / Under Renewal">Applied / Under Renewal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Passport Number (Optional)</label>
                  <input
                    type="text"
                    value={details.passport_number}
                    onChange={(e) => setDetails({ ...details, passport_number: e.target.value })}
                    placeholder="e.g. Z1234567"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Expected Travel Date</label>
                  <input
                    type="date"
                    value={details.expected_travel_date}
                    onChange={(e) => setDetails({ ...details, expected_travel_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>
            )}

            {normalizedType === 'passport' && (
              <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth *</label>
                  <input
                    required
                    type="date"
                    value={details.dob}
                    onChange={(e) => setDetails({ ...details, dob: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Existing Passport No. (If Renewal)
                  </label>
                  <input
                    type="text"
                    value={details.existing_passport_no}
                    onChange={(e) => setDetails({ ...details, existing_passport_no: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Preferred PSK / Timing</label>
                  <input
                    type="text"
                    value={details.preferred_psk}
                    onChange={(e) => setDetails({ ...details, preferred_psk: e.target.value })}
                    placeholder="e.g. Andheri PSK Morning"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>
            )}

            {normalizedType === 'travel' && (
              <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Departure City (From) *</label>
                  <input
                    required
                    type="text"
                    value={details.departure_city}
                    onChange={(e) => setDetails({ ...details, departure_city: e.target.value })}
                    placeholder="e.g. Mumbai / Delhi"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Destination City (To) *</label>
                  <input
                    required
                    type="text"
                    value={details.destination_city}
                    onChange={(e) => setDetails({ ...details, destination_city: e.target.value })}
                    placeholder="e.g. Dubai / Riyadh"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Travel Date</label>
                  <input
                    type="date"
                    value={details.travel_date}
                    onChange={(e) => setDetails({ ...details, travel_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Trip Type</label>
                  <select
                    value={details.trip_type}
                    onChange={(e) => setDetails({ ...details, trip_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="One Way">One Way</option>
                    <option value="Round Trip">Round Trip</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Passengers</label>
                  <input
                    type="number"
                    min="1"
                    value={details.passengers}
                    onChange={(e) => setDetails({ ...details, passengers: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Visa Status</label>
                  <select
                    value={details.visa_status}
                    onChange={(e) => setDetails({ ...details, visa_status: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="Visa Ready">Visa Ready</option>
                    <option value="Visa In Process">Visa In Process</option>
                    <option value="Need Visa + Ticket">Need Visa + Ticket</option>
                  </select>
                </div>
              </div>
            )}

            {/* Applicant Contact Details */}
            <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name (as per Passport) *</label>
                <input
                  required
                  type="text"
                  value={common.name}
                  onChange={(e) => setCommon({ ...common, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone / WhatsApp *</label>
                <input
                  required
                  type="tel"
                  value={common.phone}
                  onChange={(e) => setCommon({ ...common, phone: e.target.value })}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Registered Email ID * (For OTP)
                </label>
                <input
                  required
                  type="email"
                  value={common.email}
                  onChange={(e) => setCommon({ ...common, email: e.target.value })}
                  placeholder="you@gmail.com"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Attach Supporting Document (Passport Copy / ID / CV — Optional, PDF/JPG/PNG)
              </label>
              <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-navy-600 rounded-xl p-4 cursor-pointer bg-slate-50 transition">
                <Upload className="w-5 h-5 text-navy-700" />
                <span className="text-sm text-slate-600 truncate">
                  {attachment ? attachment.name : 'Click to upload document (Optional)'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Additional Notes</label>
              <textarea
                rows={3}
                value={common.notes}
                onChange={(e) => setCommon({ ...common, notes: e.target.value })}
                placeholder="Any specific details or requirements..."
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm shadow transition disabled:opacity-60"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Submit {cfg.service_type} Application & Generate Serial Number</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
