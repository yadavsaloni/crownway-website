import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, X, Loader2, ExternalLink } from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';

const EMPTY_SVC = {
  title: '',
  category: 'Recruitment',
  icon: 'Briefcase',
  short_desc: '',
  full_desc: '',
  about_extra: '',
  featuresText: '',
  requirementsText: '',
  faqsText: '',
  is_active: true,
  sort_order: 0,
};

export default function AdminServices() {
  const { refreshSiteData } = useSiteData();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SVC);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/services')
      .then((res) => setServices(res.data.services || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing('new');
    setForm({ ...EMPTY_SVC, sort_order: services.length + 1 });
  };

  const openEdit = (svc) => {
    setEditing(svc.id);
    setForm({
      title: svc.title,
      category: svc.category,
      icon: svc.icon || 'Briefcase',
      short_desc: svc.short_desc,
      full_desc: svc.full_desc || '',
      about_extra: svc.about_extra || '',
      featuresText: (svc.features || []).join('\n'),
      requirementsText: (svc.requirements || []).join('\n'),
      faqsText: (svc.faqs || []).map((f) => `${f.question} | ${f.answer}`).join('\n'),
      is_active: svc.is_active,
      sort_order: svc.sort_order || 0,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const parseLines = (txt) =>
      txt
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    const parsedFaqs = parseLines(form.faqsText)
      .map((line) => {
        const [q, ...rest] = line.split('|');
        const answer = rest.join('|').trim();
        if (!q || !answer) return null;
        return { question: q.trim(), answer };
      })
      .filter(Boolean);

    const payload = {
      title: form.title,
      category: form.category,
      icon: form.icon,
      short_desc: form.short_desc,
      full_desc: form.full_desc,
      about_extra: form.about_extra,
      features: parseLines(form.featuresText),
      requirements: parseLines(form.requirementsText),
      faqs: parsedFaqs,
      is_active: form.is_active,
      sort_order: Number(form.sort_order) || 0,
    };

    try {
      if (editing === 'new') {
        await api.post('/admin/services', payload);
      } else {
        await api.put(`/admin/services/${editing}`, payload);
      }
      setEditing(null);
      load();
      refreshSiteData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    await api.delete(`/admin/services/${id}`);
    load();
    refreshSiteData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Services & Landing Pages Manager</h1>
          <p className="text-sm text-slate-500">
            Manage each service's dedicated landing page (Hero, About Service, Documents, and Service FAQs)
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-slate-500">Loading services...</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {services.map((svc) => (
            <div key={svc.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase">
                    {svc.category}
                  </span>
                  <span className={`text-xs font-semibold ${svc.is_active ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {svc.is_active ? 'Visible on Site' : 'Hidden'}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{svc.title}</h3>
                <p className="text-sm text-slate-600 mt-1 mb-3">{svc.short_desc}</p>
                <p className="text-xs text-slate-400 mb-3">
                  Landing URL: <span className="font-mono text-brand-600">/services/{svc.slug}</span> •{' '}
                  {(svc.faqs || []).length} FAQs
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <Link
                  to={`/services/${svc.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
                >
                  <span>Preview Landing Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <div className="space-x-2">
                  <button type="button" onClick={() => openEdit(svc)} className="p-2 rounded-lg text-slate-700 hover:bg-slate-100">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(svc.id)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold">{editing === 'new' ? 'Add Service' : 'Edit Service Landing Page'}</h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1 rounded hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Service Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="Recruitment">Recruitment</option>
                    <option value="Visa">Visa</option>
                    <option value="Passport">Passport</option>
                    <option value="Travel">Travel</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Icon</label>
                  <select
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {['Briefcase', 'FileCheck', 'BookOpen', 'Plane', 'Globe', 'ShieldCheck', 'Users', 'Stamp'].map((ic) => (
                      <option key={ic} value={ic}>{ic}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    />
                    <span>Active on Site</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description (Hero & Card) *</label>
                <textarea
                  required
                  rows={2}
                  value={form.short_desc}
                  onChange={(e) => setForm({ ...form, short_desc: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">About This Service (Overview)</label>
                <textarea
                  rows={2}
                  value={form.full_desc}
                  onChange={(e) => setForm({ ...form, full_desc: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Extended About Details (Landing Page)</label>
                <textarea
                  rows={3}
                  value={form.about_extra}
                  onChange={(e) => setForm({ ...form, about_extra: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Key Features (One per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.featuresText}
                    onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Documents Required (One per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.requirementsText}
                    onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Service FAQs (Format: Question | Answer — one FAQ per line)
                </label>
                <textarea
                  rows={4}
                  value={form.faqsText}
                  onChange={(e) => setForm({ ...form, faqsText: e.target.value })}
                  placeholder="How long does visa processing take? | Usually 7-15 working days depending on the country."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Service</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
