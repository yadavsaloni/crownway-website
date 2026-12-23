import { useEffect, useState } from 'react';
import { Download, Trash2, MessageCircle } from 'lucide-react';
import api from '../../api/client';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview_scheduled', label: 'Interview Scheduled' },
  { value: 'selected', label: 'Selected' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/applications', { params: { status: statusFilter } })
      .then((res) => setApplications(res.data.applications || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/applications/${id}`, { status });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this candidate application?')) return;
    await api.delete(`/admin/applications/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Candidate Applications & CVs</h1>
          <p className="text-sm text-slate-500">Review CVs, track interview stages, and contact candidates on WhatsApp</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-slate-500">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          No candidate applications found.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Candidate</th>
                <th className="px-5 py-3.5">Applied Job</th>
                <th className="px-5 py-3.5">Passport & Exp</th>
                <th className="px-5 py-3.5">CV File</th>
                <th className="px-5 py-3.5">Pipeline Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => {
                const phoneClean = String(app.phone || '').replace(/[^0-9]/g, '');
                return (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="font-bold text-navy-900">{app.candidate_name}</div>
                      <div className="text-xs text-slate-500">{app.phone} {app.current_location ? `• ${app.current_location}` : ''}</div>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {app.job_title ? (
                        <span className="font-semibold text-navy-900">{app.job_title} ({app.job_country})</span>
                      ) : (
                        <span className="text-slate-500">General CV Drop</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <div>Passport: {app.passport_status}</div>
                      <div>Exp: {app.experience_years || 'N/A'}</div>
                    </td>
                    <td className="px-5 py-4">
                      {app.cv_path ? (
                        <a
                          href={app.cv_path}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-50 text-navy-900 text-xs font-semibold hover:bg-navy-100"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>View CV</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">No file</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={app.status}
                        onChange={(e) => updateStatus(app.id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                      {phoneClean && (
                        <a
                          href={`https://wa.me/${phoneClean}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                          title="WhatsApp Candidate"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => remove(app.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        title="Delete"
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
