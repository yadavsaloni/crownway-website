import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Upload,
  Download,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  Clock,
  Pencil,
  Paperclip,
} from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';

const STAGES_MAP = {
  Visa: [
    'Application Received',
    'Documents Verified',
    'Medical / GAMCA',
    'Embassy / MOHRE Processing',
    'Visa Approved & Ready for Download',
  ],
  Passport: [
    'Request Received',
    'Document Check',
    'PSK Appointment Scheduled',
    'Police Verification / Processing',
    'Passport Ready / Delivered',
  ],
  Travel: [
    'Booking Requested',
    'Itinerary & Fare Confirmed',
    'Emigration / Clearance',
    'Ticket Issued / Ready for Download',
  ],
};

export default function AdminTracking() {
  const { settings } = useSiteData();
  const [searchParams] = useSearchParams();
  const [cases, setCases] = useState([]);
  const [serviceFilter, setServiceFilter] = useState(searchParams.get('type') || 'all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState({
    service_type: 'Visa',
    applicant_name: '',
    phone: '',
    email: '',
    country: 'UAE',
    status_note: '',
  });

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [docFile, setDocFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const load = () => {
    setLoading(true);
    api
      .get('/admin/tracking', { params: { service_type: serviceFilter, search } })
      .then((res) => setCases(res.data.cases || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [serviceFilter, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      const { data } = await api.post('/admin/tracking', newForm);
      setCreating(false);
      setNewForm({ service_type: 'Visa', applicant_name: '', phone: '', email: '', country: 'UAE', status_note: '' });
      setFeedback(`Created Serial Number: ${data.trackingCase.serial_number}`);
      load();
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (c) => {
    setEditing(c);
    setEditForm({
      applicant_name: c.applicant_name,
      phone: c.phone,
      email: c.email,
      country: c.country,
      stage_step: c.stage_step,
      current_stage: c.current_stage,
      status_note: c.status_note,
      is_download_ready: c.is_download_ready,
    });
    setDocFile(null);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      await api.put(`/admin/tracking/${editing.id}`, editForm);
      if (docFile) {
        const fd = new FormData();
        fd.append('document', docFile);
        fd.append('status_note', editForm.status_note || '');
        await api.post(`/admin/tracking/${editing.id}/document`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setFeedback(`Updated ${editing.serial_number} successfully.`);
      setEditing(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  const downloadAdminDoc = async (c) => {
    const res = await api.get(`/admin/tracking/${c.id}/document`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = c.document_original_name || `${c.serial_number}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tracking case permanently?')) return;
    await api.delete(`/admin/tracking/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Visa, Passport & Travel Tracking</h1>
          <p className="text-sm text-slate-500">
            Update process stages, add remarks, and upload Visa/Passport/Travel PDFs for 2-step Email OTP download
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>New Tracking Case</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {['all', 'Visa', 'Passport', 'Travel'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setServiceFilter(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition ${
                serviceFilter === tab
                  ? 'bg-navy-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab === 'all' ? 'All Cases' : tab}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Serial (CW-V-...) or Name..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-slate-500">Loading tracking cases...</div>
      ) : cases.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          No tracking records found.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Serial Number</th>
                <th className="px-5 py-3.5">Applicant</th>
                <th className="px-5 py-3.5">Type & Country</th>
                <th className="px-5 py-3.5">Current Process Stage</th>
                <th className="px-5 py-3.5">Document / OTP</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cases.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-mono font-bold text-navy-900">{c.serial_number}</td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-navy-900">{c.applicant_name}</div>
                    <div className="text-xs text-slate-500">{c.phone} • {c.email || 'No email'}</div>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <span className="px-2 py-0.5 rounded bg-gold-50 text-gold-800 font-bold">{c.service_type}</span>
                    {c.sub_category && <div className="font-semibold text-navy-900 mt-1">{c.sub_category}</div>}
                    <div className="text-slate-600 mt-0.5">{c.country || '—'}</div>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <div className="font-bold text-navy-900">
                      Step {c.stage_step}/{c.stages?.length}: {c.current_stage}
                    </div>
                    <div className="text-slate-500 max-w-xs truncate">{c.status_note}</div>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    {c.has_document ? (
                      <button
                        type="button"
                        onClick={() => downloadAdminDoc(c)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{c.is_download_ready ? 'Ready (OTP)' : 'Uploaded'}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span>In Process</span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy-50 text-navy-900 text-xs font-semibold hover:bg-navy-100"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Update / Upload</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Case Modal */}
      {creating && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold">Create New Tracking Case (Auto Serial ID)</h3>
              <button type="button" onClick={() => setCreating(false)} className="p-1 rounded hover:bg-navy-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Service Type *</label>
                  <select
                    value={newForm.service_type}
                    onChange={(e) => setNewForm({ ...newForm, service_type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="Visa">Visa</option>
                    <option value="Passport">Passport</option>
                    <option value="Travel">Travel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                  <select
                    value={newForm.country}
                    onChange={(e) => setNewForm({ ...newForm, country: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {(settings?.countries || ['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain']).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="India">India</option>
                  </select>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Applicant Name *</label>
                  <input
                    required
                    value={newForm.applicant_name}
                    onChange={(e) => setNewForm({ ...newForm, applicant_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
                  <input
                    required
                    value={newForm.phone}
                    onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Required for 2-Step OTP Download)</label>
                <input
                  required
                  type="email"
                  value={newForm.email}
                  onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Note</label>
                <textarea
                  rows={2}
                  value={newForm.status_note}
                  onChange={(e) => setNewForm({ ...newForm, status_note: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setCreating(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Generate Serial & Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update & Upload Document Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8">
            <div className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-gold-400 font-bold uppercase">{editing.service_type} Tracking</p>
                <h3 className="font-bold">Update {editing.serial_number} — {editing.applicant_name}</h3>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="p-1 rounded hover:bg-navy-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Process Step</label>
                  <select
                    value={editForm.stage_step}
                    onChange={(e) => {
                      const step = Number(e.target.value);
                      const stages = STAGES_MAP[editing.service_type] || STAGES_MAP.Visa;
                      setEditForm({
                        ...editForm,
                        stage_step: step,
                        current_stage: stages[step - 1] || editForm.current_stage,
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {(STAGES_MAP[editing.service_type] || STAGES_MAP.Visa).map((st, idx) => (
                      <option key={st} value={idx + 1}>
                        Step {idx + 1}: {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Email (for OTP)</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Live Status / Location Note (Shown to Customer)
                </label>
                <textarea
                  rows={2}
                  value={editForm.status_note}
                  onChange={(e) => setEditForm({ ...editForm, status_note: e.target.value })}
                  placeholder="e.g. Under Embassy Stamping, expected in 3 days..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <label className="block text-xs font-bold text-navy-900 uppercase">
                  Upload Approved Visa / Passport / Travel Document (PDF or Image)
                </label>
                {editing.has_document && (
                  <p className="text-xs text-emerald-700 font-medium">
                    Current file: {editing.document_original_name}
                  </p>
                )}
                <label className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer bg-white hover:border-navy-600 text-xs text-slate-600">
                  <Upload className="w-4 h-4 text-navy-700" />
                  <span>{docFile ? docFile.name : 'Choose PDF / JPG / PNG to upload (auto-marks ready for OTP download)'}</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  />
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editForm.is_download_ready)}
                    onChange={(e) => setEditForm({ ...editForm, is_download_ready: e.target.checked })}
                  />
                  <span>Enable 2-Step OTP Download on Public Website (requires uploaded file)</span>
                </label>
              </div>

              {/* Submitted Form Details & Attachment */}
              {(Object.keys(editing.custom_details || {}).length > 0 || editing.attachment_path) && (
                <div className="p-4 rounded-xl bg-navy-50 border border-navy-100 space-y-2 text-xs">
                  <p className="font-bold uppercase text-navy-900">Applicant Submitted Details</p>
                  {editing.sub_category && (
                    <p><span className="font-semibold">Category:</span> {editing.sub_category}</p>
                  )}
                  <div className="grid sm:grid-cols-2 gap-1.5">
                    {Object.entries(editing.custom_details || {}).map(([k, v]) =>
                      v ? (
                        <p key={k}>
                          <span className="font-semibold capitalize">{k.replace(/_/g, ' ')}:</span> {String(v)}
                        </p>
                      ) : null
                    )}
                  </div>
                  {editing.attachment_path && (
                    <a
                      href={editing.attachment_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-navy-200 text-navy-900 font-semibold mt-1"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>View Applicant Attachment ({editing.attachment_original_name || 'File'})</span>
                    </a>
                  )}
                </div>
              )}

              {/* Timeline History */}
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-bold uppercase text-slate-500 mb-2">Timeline History</p>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {(editing.timeline || []).map((item, idx) => (
                    <div key={idx} className="text-xs bg-slate-50 px-3 py-2 rounded-lg flex justify-between gap-2">
                      <div>
                        <span className="font-bold text-navy-900">{item.stage}:</span>{' '}
                        <span className="text-slate-600">{item.note}</span>
                      </div>
                      <span className="text-slate-400 shrink-0">{item.date}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Update</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
