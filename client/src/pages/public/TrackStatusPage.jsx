import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Mail,
  Download,
  Loader2,
  FileCheck2,
  Send,
  KeyRound,
} from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';

export default function TrackStatusPage() {
  const { settings } = useSiteData();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'apply' ? 'apply' : 'track';
  const initialType = ['Visa', 'Passport', 'Travel'].includes(searchParams.get('type'))
    ? searchParams.get('type')
    : 'Visa';

  const [mode, setMode] = useState(initialMode);

  // Track & 2-Step OTP state
  const [serialInput, setSerialInput] = useState('');
  const [tracking, setTracking] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');

  const [otpStep, setOtpStep] = useState('idle'); // idle | requested | verified
  const [otpInput, setOtpInput] = useState('');
  const [otpMsg, setOtpMsg] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');

  // Apply state
  const [applyForm, setApplyForm] = useState({
    service_type: initialType,
    name: '',
    phone: '',
    email: '',
    country: 'UAE',
    notes: '',
  });
  const [applySubmitting, setApplySubmitting] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [createdSerial, setCreatedSerial] = useState('');

  useEffect(() => {
    const qMode = searchParams.get('mode');
    const qType = searchParams.get('type');
    const qSerial = searchParams.get('serial');
    if (qMode === 'apply') setMode('apply');
    if (['Visa', 'Passport', 'Travel'].includes(qType)) {
      setApplyForm((f) => ({ ...f, service_type: qType }));
    }
    if (qSerial) {
      setMode('track');
      setSerialInput(qSerial);
      lookupSerial(qSerial);
    }
  }, [searchParams]);

  const lookupSerial = async (serialToCheck) => {
    const clean = String(serialToCheck || serialInput).trim().toUpperCase();
    if (!clean) return;
    setTrackLoading(true);
    setTrackError('');
    setTracking(null);
    setOtpStep('idle');
    setOtpInput('');
    setOtpMsg('');
    setDevOtp('');
    setDownloadUrl('');
    try {
      const { data } = await api.get(`/public/tracking/${encodeURIComponent(clean)}`);
      setTracking(data.tracking);
    } catch (err) {
      setTrackError(err.response?.data?.error || 'Could not find tracking record.');
    } finally {
      setTrackLoading(false);
    }
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    lookupSerial(serialInput);
  };

  const requestOtp = async () => {
    if (!tracking) return;
    setOtpLoading(true);
    setOtpMsg('');
    setDevOtp('');
    try {
      const { data } = await api.post('/public/tracking/request-otp', {
        serial_number: tracking.serial_number,
      });
      setOtpStep('requested');
      setOtpMsg(data.message);
      if (data.dev_otp) setDevOtp(data.dev_otp);
    } catch (err) {
      setOtpMsg(err.response?.data?.error || 'Failed to send OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    if (!tracking || !otpInput.trim()) return;
    setOtpLoading(true);
    setOtpMsg('');
    try {
      const { data } = await api.post('/public/tracking/verify-otp', {
        serial_number: tracking.serial_number,
        otp: otpInput.trim(),
      });
      setOtpStep('verified');
      setOtpMsg(data.message);
      setDownloadUrl(data.download_url);
    } catch (err) {
      setOtpMsg(err.response?.data?.error || 'Invalid OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setApplySubmitting(true);
    setApplyError('');
    setCreatedSerial('');
    try {
      const { data } = await api.post('/public/tracking/apply', applyForm);
      setCreatedSerial(data.serial_number);
      setApplyForm({
        service_type: applyForm.service_type,
        name: '',
        phone: '',
        email: '',
        country: settings?.countries?.[0] || 'UAE',
        notes: '',
      });
    } catch (err) {
      setApplyError(err.response?.data?.error || 'Could not submit application.');
    } finally {
      setApplySubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-gradient-to-b from-white to-navy-50 border-b border-navy-100 py-14 world-dots-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
              Live Application Portal
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-1 tracking-tight">
              Visa, Passport & Travel Tracking
            </h1>
            <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
              Enter your Serial Number to see live processing updates, or apply online to receive a new Serial Number with 2-step Email OTP download protection.
            </p>
          </div>
          <div className="flex bg-white p-1.5 rounded-xl border border-navy-100 shadow-sm">
            <button
              type="button"
              onClick={() => setMode('track')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                mode === 'track' ? 'bg-navy-900 text-gold-400' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Track by Serial ID
            </button>
            <button
              type="button"
              onClick={() => setMode('apply')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                mode === 'apply' ? 'bg-navy-900 text-gold-400' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Apply & Get Serial ID
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {mode === 'track' ? (
          <div className="space-y-8">
            {/* Search Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="text"
                    value={serialInput}
                    onChange={(e) => setSerialInput(e.target.value)}
                    placeholder="Enter Serial Number (e.g. CW-V-2026-0001)"
                    className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl text-sm font-mono uppercase focus:ring-2 focus:ring-navy-600 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm disabled:opacity-60"
                >
                  {trackLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Check Status</span>
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Try sample serials:</span>
                {['CW-V-2026-0001', 'CW-P-2026-0001', 'CW-T-2026-0001'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setSerialInput(sample);
                      lookupSerial(sample);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-navy-50 text-navy-800 font-mono font-semibold"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              {trackError && (
                <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {trackError}
                </div>
              )}
            </div>

            {/* Tracking Result */}
            {tracking && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-1 rounded-full bg-gold-50 text-gold-800 text-xs font-bold uppercase">
                        {tracking.service_type}
                      </span>
                      <span className="font-mono text-sm font-bold text-navy-900">
                        {tracking.serial_number}
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-navy-900">
                      Applicant: {tracking.applicant_name}
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Destination / Office: {tracking.country || 'General'} • Last Updated: {tracking.updated_at}
                    </p>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-navy-50 border border-navy-100 text-right">
                    <p className="text-[11px] font-bold uppercase text-slate-500">Current Process</p>
                    <p className="text-sm font-bold text-navy-900">{tracking.current_stage}</p>
                  </div>
                </div>

                {/* Progress Steps */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                    Process Progress
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    {(tracking.stages || []).map((st, idx) => {
                      const stepNum = idx + 1;
                      const done = stepNum < tracking.stage_step;
                      const active = stepNum === tracking.stage_step;
                      return (
                        <div
                          key={st}
                          className={`p-3.5 rounded-xl border text-xs ${
                            done
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : active
                              ? 'bg-navy-900 border-navy-900 text-white shadow'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-bold">Step {stepNum}</span>
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : active ? (
                              <Clock className="w-4 h-4 text-gold-400" />
                            ) : null}
                          </div>
                          <p className="font-semibold leading-snug">{st}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {tracking.status_note && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
                    <span className="font-bold">Latest Update Note:</span> {tracking.status_note}
                  </div>
                )}

                {/* 2-Step Email OTP Download Section */}
                {tracking.is_download_ready ? (
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-800 text-white space-y-4">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-7 h-7 text-gold-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-lg font-bold">
                          Your {tracking.service_type} Document Is Ready for Download
                        </h3>
                        <p className="text-xs text-slate-300 mt-1">
                          2-Step Verification: Verify via the 6-digit OTP sent to your registered email ({tracking.masked_email || 'registered email'}).
                        </p>
                      </div>
                    </div>

                    {otpMsg && (
                      <div className="p-3 rounded-xl bg-white/10 border border-white/20 text-xs text-gold-200">
                        {otpMsg}
                        {devOtp && (
                          <div className="mt-1 font-mono text-sm font-bold text-gold-400">
                            Testing OTP Code: {devOtp}
                          </div>
                        )}
                      </div>
                    )}

                    {otpStep === 'idle' && (
                      <button
                        type="button"
                        onClick={requestOtp}
                        disabled={otpLoading}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm"
                      >
                        {otpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                        <span>Step 1: Send OTP to Registered Email</span>
                      </button>
                    )}

                    {otpStep === 'requested' && (
                      <form onSubmit={verifyOtp} className="flex flex-wrap items-center gap-3">
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            required
                            type="text"
                            maxLength={6}
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value)}
                            placeholder="Enter 6-digit OTP"
                            className="pl-9 pr-4 py-2.5 rounded-xl text-navy-950 text-sm font-mono font-bold w-48 focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={otpLoading}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm"
                        >
                          {otpLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                          <span>Step 2: Verify OTP & Unlock Download</span>
                        </button>
                        <button
                          type="button"
                          onClick={requestOtp}
                          className="text-xs text-slate-300 underline hover:text-white"
                        >
                          Resend OTP
                        </button>
                      </form>
                    )}

                    {otpStep === 'verified' && downloadUrl && (
                      <a
                        href={downloadUrl}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-sm shadow-lg"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Approved {tracking.service_type} Document</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>
                      Document download will appear here with 2-step Email OTP verification once your file is approved and uploaded by our team.
                    </span>
                  </div>
                )}

                {/* Timeline History */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Processing Timeline
                  </h3>
                  <div className="space-y-2.5">
                    {(tracking.timeline || []).slice().reverse().map((item, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <div>
                          <p className="font-bold text-navy-900">{item.stage}</p>
                          <p className="text-slate-600 mt-0.5">{item.note}</p>
                        </div>
                        <span className="text-slate-400 shrink-0">{item.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Apply & Get Serial Number */
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-navy-900">
                  Apply for Visa, Passport or Travel Support
                </h2>
                <p className="text-xs text-slate-500">
                  Receive an instant Serial Number + email confirmation for 2-step tracking & download
                </p>
              </div>
            </div>

            {applyError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {applyError}
              </div>
            )}

            {createdSerial ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-xl font-bold text-navy-900">Application Registered!</h3>
                <p className="text-sm text-slate-700">Save your Tracking Serial Number:</p>
                <div className="inline-block px-5 py-2.5 rounded-xl bg-white border border-emerald-300 font-mono text-xl font-extrabold text-navy-900">
                  {createdSerial}
                </div>
                <p className="text-xs text-slate-600">
                  A confirmation has also been logged for your email ID. Use this Serial Number to track progress or download via Email OTP.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSerialInput(createdSerial);
                      setMode('track');
                      lookupSerial(createdSerial);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                  >
                    Track This Serial Now
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Service Type *</label>
                    <select
                      value={applyForm.service_type}
                      onChange={(e) => setApplyForm({ ...applyForm, service_type: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                    >
                      <option value="Visa">Visa Services</option>
                      <option value="Passport">Passport Support</option>
                      <option value="Travel">Travel & Ticketing</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                    <select
                      value={applyForm.country}
                      onChange={(e) => setApplyForm({ ...applyForm, country: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                    >
                      {(settings?.countries || ['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain']).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option value="India">India</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                    <input
                      required
                      type="text"
                      value={applyForm.name}
                      onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })}
                      placeholder="Applicant full name"
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={applyForm.phone}
                      onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Registered Email ID * (For Serial Notification & 2-Step OTP Download)
                  </label>
                  <input
                    required
                    type="email"
                    value={applyForm.email}
                    onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                    placeholder="yourname@gmail.com"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Details / Notes</label>
                  <textarea
                    rows={3}
                    value={applyForm.notes}
                    onChange={(e) => setApplyForm({ ...applyForm, notes: e.target.value })}
                    placeholder="e.g. UAE Employment Visa / Fresh Passport / Flight booking..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={applySubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm disabled:opacity-60"
                >
                  {applySubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>Submit & Generate Serial Number</span>
                </button>
              </form>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
