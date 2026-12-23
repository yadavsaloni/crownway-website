import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';

const EMPTY_JOB = {
  title: '',
  country: 'UAE',
  category: 'Worker / Helper',
  company_sector: '',
  salary_range: '',
  benefits: '',
  requirements: '',
  openings_count: 10,
  interview_date: '',
  interview_mode: 'Client Walk-in Interview',
  interview_location: '',
  poster_url: '',
  status: 'open',
};

const TRADE_CATEGORY_PRESETS = [
  'Worker / Helper',
  'Fitter',
  'Electrician',
  'Carpenter',
  'Plumber',
  'Mason',
  'Welder & Fabricator',
  'HVAC / AC Technician',
  'Driver',
  'Cleaner / Housekeeping',
  'Technical & MEP',
  'Oil & Gas',
  'Hospitality & Catering',
  'Construction & Engineering',
];

export default function AdminJobs() {
  const { refreshSiteData } = useSiteData();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [posterFile, setPosterFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadJobs = () => {
    setLoading(true);
    api
      .get('/admin/jobs')
      .then((res) => setJobs(res.data.jobs || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const openCreate = () => {
    setEditing('new');
    setForm(EMPTY_JOB);
    setPosterFile(null);
    setError('');
  };

  const openEdit = (job) => {
    setEditing(job.id);
    setForm({
      title: job.title || '',
      country: job.country || 'UAE',
      category: job.category || '',
      company_sector: job.company_sector || '',
      salary_range: job.salary_range || '',
      benefits: job.benefits || '',
      requirements: job.requirements || '',
      openings_count: job.openings_count || 1,
      interview_date: job.interview_date || '',
      interview_mode: job.interview_mode || '',
      interview_location: job.interview_location || '',
      poster_url: job.poster_url || '',
      status: job.status || 'open',
    });
    setPosterFile(null);
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v ?? '')));
      if (posterFile) fd.append('poster', posterFile);

      if (editing === 'new') {
        await api.post('/admin/jobs', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.put(`/admin/jobs/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setEditing(null);
      loadJobs();
      refreshSiteData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save job.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job vacancy?')) return;
    await api.delete(`/admin/jobs/${id}`);
    loadJobs();
    refreshSiteData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Gulf Vacancies & Interviews</h1>
          <p className="text-sm text-slate-500">Create, update, mark urgent, or close job openings shown on the website</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Gulf Vacancy</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-slate-500">Loading vacancies...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Role & Sector</th>
                <th className="px-5 py-3.5">Country</th>
                <th className="px-5 py-3.5">Salary</th>
                <th className="px-5 py-3.5">Interview</th>
                <th className="px-5 py-3.5">Applicants</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="font-bold text-navy-900">{job.title}</div>
                    <div className="text-xs text-slate-500">{job.category} • {job.openings_count} Openings</div>
                  </td>
                  <td className="px-5 py-4 font-medium">{job.country}</td>
                  <td className="px-5 py-4 text-xs font-semibold text-navy-900">{job.salary_range}</td>
                  <td className="px-5 py-4 text-xs text-slate-600">
                    <div>{job.interview_date || 'Ongoing'}</div>
                    <div>{job.interview_mode}</div>
                  </td>
                  <td className="px-5 py-4 font-semibold">{job.application_count || 0}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                        job.status === 'urgent'
                          ? 'bg-amber-100 text-amber-800'
                          : job.status === 'open'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(job)}
                      className="p-2 rounded-lg text-navy-700 hover:bg-navy-50"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(job.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      title="Delete"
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

      {editing !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8">
            <div className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold">{editing === 'new' ? 'Post New Gulf Vacancy' : 'Edit Gulf Vacancy'}</h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1 rounded hover:bg-navy-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gulf Country *</label>
                  <select
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Trade Category *</label>
                  <input
                    required
                    list="trade-categories-list"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Worker / Helper, Fitter, Electrician"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <datalist id="trade-categories-list">
                    {TRADE_CATEGORY_PRESETS.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Salary Range *</label>
                  <input
                    required
                    value={form.salary_range}
                    onChange={(e) => setForm({ ...form, salary_range: e.target.value })}
                    placeholder="e.g. 1,800 - 2,400 AED"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="open">Open</option>
                    <option value="urgent">Urgent Hiring</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Client / Sector</label>
                  <input
                    value={form.company_sector}
                    onChange={(e) => setForm({ ...form, company_sector: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Openings Count</label>
                  <input
                    type="number"
                    min="1"
                    value={form.openings_count}
                    onChange={(e) => setForm({ ...form, openings_count: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Interview Date</label>
                  <input
                    type="date"
                    value={form.interview_date}
                    onChange={(e) => setForm({ ...form, interview_date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Interview Mode</label>
                  <input
                    value={form.interview_mode}
                    onChange={(e) => setForm({ ...form, interview_mode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Interview Location</label>
                  <input
                    value={form.interview_location}
                    onChange={(e) => setForm({ ...form, interview_location: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Benefits</label>
                <input
                  value={form.benefits}
                  onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                  placeholder="Accommodation, Food, Medical, Overtime..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Requirements</label>
                <textarea
                  rows={2}
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Poster Image (Optional)</label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={(e) => setPosterFile(e.target.files?.[0] || null)}
                  className="text-xs text-slate-600"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Vacancy</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
