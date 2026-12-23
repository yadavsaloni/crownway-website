import { useEffect, useState } from 'react';
import { Trash2, MessageCircle, FileCheck2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/client';

export default function AdminEnquiries() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'contact';

  const [enquiries, setEnquiries] = useState([]);
  const [counts, setCounts] = useState({});
  const [activeTab, setActiveTab] = useState(initialTab);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = { status: statusFilter };
    if (activeTab === 'contact') {
      params.source = 'contact';
    } else if (['Visa', 'Passport', 'Travel'].includes(activeTab)) {
      params.service_type = activeTab;
    }

    Promise.all([api.get('/admin/enquiries', { params }), api.get('/admin/stats')])
      .then(([enqRes, statsRes]) => {
        setEnquiries(enqRes.data.enquiries || []);
        setCounts(statsRes.data.counts || {});
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [activeTab, statusFilter]);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/enquiries/${id}`, { status });
    load();
  };

  const convertToTracking = async (enq) => {
    const svc = ['Visa', 'Passport', 'Travel'].includes(enq.service_type) ? enq.service_type : 'Visa';
    const { data } = await api.post('/admin/tracking', {
      service_type: svc,
      applicant_name: enq.name,
      phone: enq.phone,
      email: enq.email,
      country: enq.custom_country || enq.country_interest,
      status_note: `Created from enquiry #${enq.id}`,
    });
    window.alert(`Tracking Serial Generated: ${data.trackingCase.serial_number}`);
    navigate('/admin/tracking');
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    await api.delete(`/admin/enquiries/${id}`);
    load();
  };

  const TABS = [
    { id: 'contact', label: 'Contact Form', count: counts.contactEnquiries ?? 0 },
    { id: 'Visa', label: 'Visa Enquiries', count: counts.visaEnquiries ?? 0 },
    { id: 'Passport', label: 'Passport Enquiries', count: counts.passportEnquiries ?? 0 },
    { id: 'Travel', label: 'Travel Enquiries', count: counts.travelEnquiries ?? 0 },
    { id: 'all', label: 'All Enquiries', count: counts.totalEnquiries ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Contact & Service Enquiries</h1>
          <p className="text-sm text-slate-500">
            Separated counts for Contact Form inquiries vs Visa, Passport, and Travel requests
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="contacted">Contacted</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Category Tabs with Live Counts */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === t.id
                ? 'bg-navy-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{t.label}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] ${
                activeTab === t.id ? 'bg-gold-500 text-navy-950' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-slate-500">Loading enquiries...</div>
      ) : enquiries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          No enquiries in this category yet.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Client</th>
                <th className="px-5 py-3.5">Source & Service</th>
                <th className="px-5 py-3.5">Country & Job Interest</th>
                <th className="px-5 py-3.5">Message</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enquiries.map((enq) => {
                const phoneClean = String(enq.phone || '').replace(/[^0-9]/g, '');
                return (
                  <tr key={enq.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="font-bold text-navy-900">{enq.name}</div>
                      <div className="text-xs text-slate-500">
                        {enq.phone} {enq.email ? `• ${enq.email}` : ''}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <span className="inline-block px-2 py-0.5 rounded bg-navy-50 text-navy-800 font-bold mr-1.5 uppercase">
                        {enq.enquiry_source || 'contact'}
                      </span>
                      <span className="font-semibold text-navy-900">{enq.service_type}</span>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="font-semibold text-navy-900">
                        {enq.custom_country ? (
                          <span className="text-indigo-700">{enq.custom_country} (Manual)</span>
                        ) : (
                          enq.country_interest || 'General'
                        )}
                      </div>
                      {enq.job_interest && <div className="text-slate-500 mt-0.5">{enq.job_interest}</div>}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 max-w-xs">{enq.message || '—'}</td>
                    <td className="px-5 py-4">
                      <select
                        value={enq.status}
                        onChange={(e) => updateStatus(enq.id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right space-x-1 whitespace-nowrap">
                      {['Visa', 'Passport', 'Travel'].includes(enq.service_type) && (
                        <button
                          type="button"
                          onClick={() => convertToTracking(enq)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold"
                          title="Generate Tracking Serial Number"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" />
                          <span>Track Serial</span>
                        </button>
                      )}
                      {phoneClean && (
                        <a
                          href={`https://wa.me/${phoneClean}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                          title="WhatsApp Client"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => remove(enq.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
