import { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2, Plus, Trash2, Globe, X, ShieldCheck, Upload, FileText } from 'lucide-react';
import api from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';

export default function AdminSettingsCMS() {
  const { refreshSiteData } = useSiteData();
  const [form, setForm] = useState(null);
  const [newCountry, setNewCountry] = useState('');
  const [countryMsg, setCountryMsg] = useState('');
  const [companyDocs, setCompanyDocs] = useState([]);
  const [docForm, setDocForm] = useState({
    title: '',
    doc_type: 'MSME',
    registration_number: '',
    issued_by: '',
  });
  const [docFile, setDocFile] = useState(null);
  const [docMsg, setDocMsg] = useState('');
  const [faqs, setFaqs] = useState([]);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/admin/settings'),
      api.get('/admin/faqs'),
      api.get('/admin/company-documents'),
    ]).then(([sRes, fRes, dRes]) => {
      setForm(sRes.data.settings);
      setFaqs(fRes.data.faqs || []);
      setCompanyDocs(dRes.data.documents || []);
    });
  }, []);

  if (!form) return <div className="py-12 text-slate-500">Loading CMS settings...</div>;

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const { data } = await api.put('/admin/settings', form);
      setForm(data.settings);
      setMsg('Website content updated! Changes are live on the public site.');
      refreshSiteData();
    } finally {
      setSaving(false);
    }
  };

  const handleAddCountry = async (e) => {
    e.preventDefault();
    if (!newCountry.trim()) return;
    setCountryMsg('');
    try {
      const { data } = await api.post('/admin/countries', { country: newCountry.trim() });
      setForm({ ...form, countries: data.countries });
      setNewCountry('');
      setCountryMsg(data.message);
      refreshSiteData();
    } catch (err) {
      setCountryMsg(err.response?.data?.error || 'Could not add country.');
    }
  };

  const handleDeleteCountry = async (countryName) => {
    setCountryMsg('');
    try {
      const { data } = await api.delete(`/admin/countries/${encodeURIComponent(countryName)}`);
      setForm({ ...form, countries: data.countries });
      setCountryMsg(`${countryName} removed from website.`);
      refreshSiteData();
    } catch (err) {
      setCountryMsg(err.response?.data?.error || 'Could not remove country.');
    }
  };

  const updateStat = (idx, key, val) => {
    const next = [...(form.stats || [])];
    next[idx] = { ...next[idx], [key]: val };
    setForm({ ...form, stats: next });
  };

  const addFaq = async (e) => {
    e.preventDefault();
    if (!newFaq.question || !newFaq.answer) return;
    const { data } = await api.post('/admin/faqs', newFaq);
    setFaqs([...faqs, data.faq]);
    setNewFaq({ question: '', answer: '' });
    refreshSiteData();
  };

  const deleteFaq = async (id) => {
    await api.delete(`/admin/faqs/${id}`);
    setFaqs(faqs.filter((f) => f.id !== id));
    refreshSiteData();
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      const { data } = await api.put('/admin/change-password', pwForm);
      setPwMsg(data.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg(err.response?.data?.error || 'Could not update password.');
    }
  };

  const handleAddCompanyDoc = async (e) => {
    e.preventDefault();
    if (!docForm.title.trim()) return;
    setDocMsg('');
    try {
      const fd = new FormData();
      fd.append('title', docForm.title);
      fd.append('doc_type', docForm.doc_type);
      fd.append('registration_number', docForm.registration_number);
      fd.append('issued_by', docForm.issued_by);
      fd.append('sort_order', String(companyDocs.length + 1));
      if (docFile) fd.append('file', docFile);

      const { data } = await api.post('/admin/company-documents', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCompanyDocs([...companyDocs, data.document]);
      setDocForm({ title: '', doc_type: 'MSME', registration_number: '', issued_by: '' });
      setDocFile(null);
      setDocMsg(data.message);
      refreshSiteData();
    } catch (err) {
      setDocMsg(err.response?.data?.error || 'Failed to upload certificate.');
    }
  };

  const toggleCompanyDoc = async (doc) => {
    const { data } = await api.put(`/admin/company-documents/${doc.id}`, { is_active: !doc.is_active });
    setCompanyDocs(companyDocs.map((d) => (d.id === doc.id ? data.document : d)));
    refreshSiteData();
  };

  const deleteCompanyDoc = async (id) => {
    if (!window.confirm('Delete this company certificate?')) return;
    await api.delete(`/admin/company-documents/${id}`);
    setCompanyDocs(companyDocs.filter((d) => d.id !== id));
    refreshSiteData();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Website, Countries & About CMS</h1>
        <p className="text-sm text-slate-500">
          Every change saved here immediately updates the public Crown Way International website
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      {/* Countries Add / Delete Manager */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-gold-600" />
            <div>
              <h2 className="text-lg font-bold text-navy-900">
                Manage Countries ({(form.countries || []).length} Active)
              </h2>
              <p className="text-xs text-slate-500">
                Add or delete countries — displayed on the Home Page, Footer, Vacancies, and Enquiry dropdowns
              </p>
            </div>
          </div>
        </div>

        {countryMsg && (
          <p className="text-xs font-semibold text-navy-800 bg-navy-50 px-3 py-2 rounded-lg">{countryMsg}</p>
        )}

        <div className="flex flex-wrap gap-2.5">
          {(form.countries || []).map((c) => (
            <span
              key={c}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-50 border border-navy-200 text-sm font-semibold text-navy-900"
            >
              <span>{c}</span>
              <button
                type="button"
                onClick={() => handleDeleteCountry(c)}
                className="p-0.5 rounded-full text-slate-500 hover:bg-red-100 hover:text-red-700 transition"
                title={`Delete ${c}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>

        <form onSubmit={handleAddCountry} className="flex flex-wrap gap-3 pt-1">
          <input
            type="text"
            value={newCountry}
            onChange={(e) => setNewCountry(e.target.value)}
            placeholder="Add new country (e.g. Malaysia, Singapore, UK)..."
            className="flex-1 min-w-[220px] px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-navy-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Country</span>
          </button>
        </form>
      </div>

      <form onSubmit={saveSettings} className="space-y-6">
        {/* Brand & Hero */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-navy-900 border-b border-slate-100 pb-3">Brand & Home Hero Section</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
              <input
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Top Bar Tagline</label>
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Badge</label>
            <input
              value={form.hero_badge}
              onChange={(e) => setForm({ ...form, hero_badge: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Main Headline</label>
            <input
              value={form.hero_title}
              onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Subtitle</label>
            <textarea
              rows={2}
              value={form.hero_subtitle}
              onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>

        {/* About Company */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-navy-900 border-b border-slate-100 pb-3">About Company Content</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">About Title</label>
              <input
                value={form.about_title}
                onChange={(e) => setForm({ ...form, about_title: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">License / Registration Text</label>
              <input
                value={form.license_number}
                onChange={(e) => setForm({ ...form, license_number: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Short Summary</label>
            <input
              value={form.about_summary}
              onChange={(e) => setForm({ ...form, about_summary: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full About Description</label>
            <textarea
              rows={4}
              value={form.about_description}
              onChange={(e) => setForm({ ...form, about_description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mission</label>
              <textarea
                rows={2}
                value={form.mission_text}
                onChange={(e) => setForm({ ...form, mission_text: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Vision</label>
              <textarea
                rows={2}
                value={form.vision_text}
                onChange={(e) => setForm({ ...form, vision_text: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        {/* Contact & Stats */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-navy-900 border-b border-slate-100 pb-3">Contact Details & Trust Numbers</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number (with country code)</label>
              <input
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Office Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Office Hours</label>
              <input
                value={form.office_hours}
                onChange={(e) => setForm({ ...form, office_hours: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold text-slate-700 mb-2">Homepage Trust Stats</label>
            <div className="grid sm:grid-cols-4 gap-3">
              {(form.stats || []).map((st, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <input
                    value={st.value}
                    onChange={(e) => updateStat(idx, 'value', e.target.value)}
                    placeholder="Value"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-sm font-bold"
                  />
                  <input
                    value={st.label}
                    onChange={(e) => updateStat(idx, 'label', e.target.value)}
                    placeholder="Label"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save All Website Settings</span>
            </button>
          </div>
        </div>
      </form>

      {/* Company Legal Documents & Certifications (MSME, COI, GST) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <ShieldCheck className="w-5 h-5 text-gold-600" />
          <div>
            <h2 className="text-lg font-bold text-navy-900">
              Company Certifications & Legal Documents (MSME, COI, GST)
            </h2>
            <p className="text-xs text-slate-500">
              Uploaded documents appear publicly on the About Us page so clients & candidates can verify company credibility
            </p>
          </div>
        </div>

        {docMsg && (
          <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-2 rounded-lg">{docMsg}</p>
        )}

        <div className="grid md:grid-cols-2 gap-3">
          {companyDocs.map((doc) => (
            <div key={doc.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-navy-900 text-gold-400 text-[10px] font-bold uppercase">
                    {doc.doc_type}
                  </span>
                  <span className="font-bold text-sm text-navy-900 truncate">{doc.title}</span>
                </div>
                {doc.registration_number && (
                  <p className="text-xs font-mono text-slate-700">{doc.registration_number}</p>
                )}
                {doc.issued_by && <p className="text-[11px] text-slate-500">{doc.issued_by}</p>}
                {doc.file_path && (
                  <a
                    href={doc.file_path}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline pt-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Certificate ({doc.file_original_name || 'File'})</span>
                  </a>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleCompanyDoc(doc)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                    doc.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {doc.is_active ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCompanyDoc(doc.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddCompanyDoc} className="p-4 rounded-xl bg-navy-50/50 border border-navy-100 space-y-3">
          <p className="text-xs font-bold uppercase text-navy-900">Upload New Company Certificate</p>
          <div className="grid sm:grid-cols-4 gap-3">
            <select
              value={docForm.doc_type}
              onChange={(e) => setDocForm({ ...docForm, doc_type: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="MSME">MSME / Udyam</option>
              <option value="COI">COI (Incorporation)</option>
              <option value="GST">GST Certificate</option>
              <option value="License">RA / Govt. License</option>
              <option value="ISO">ISO / Other</option>
            </select>
            <input
              required
              placeholder="Certificate Title (e.g. GST Registration)"
              value={docForm.title}
              onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
              className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            />
            <input
              placeholder="Reg / Certificate No."
              value={docForm.registration_number}
              onChange={(e) => setDocForm({ ...docForm, registration_number: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            />
          </div>
          <div className="grid sm:grid-cols-12 gap-3 items-center">
            <input
              placeholder="Issued By (e.g. Ministry of Corporate Affairs)"
              value={docForm.issued_by}
              onChange={(e) => setDocForm({ ...docForm, issued_by: e.target.value })}
              className="sm:col-span-5 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            />
            <label className="sm:col-span-5 flex items-center gap-2 px-3 py-2 border border-dashed border-slate-400 rounded-lg bg-white text-xs text-slate-600 cursor-pointer truncate">
              <Upload className="w-4 h-4 text-navy-700 shrink-0" />
              <span className="truncate">{docFile ? docFile.name : 'Upload PDF / Image Certificate'}</span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              />
            </label>
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
            >
              <Plus className="w-4 h-4" />
              <span>Upload</span>
            </button>
          </div>
        </form>
      </div>

      {/* FAQs Manager */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-navy-900">FAQs Manager</h2>
        <div className="space-y-2">
          {faqs.map((f) => (
            <div key={f.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-navy-900">{f.question}</p>
                <p className="text-xs text-slate-600 mt-1">{f.answer}</p>
              </div>
              <button type="button" onClick={() => deleteFaq(f.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={addFaq} className="grid sm:grid-cols-12 gap-3 pt-2">
          <input
            placeholder="New FAQ question..."
            value={newFaq.question}
            onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
            className="sm:col-span-5 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            placeholder="Answer..."
            value={newFaq.answer}
            onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
            className="sm:col-span-5 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Add FAQ</span>
          </button>
        </form>
      </div>

      {/* Admin Security */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-navy-900">Change Admin Password</h2>
        {pwMsg && <p className="text-sm font-medium text-navy-800">{pwMsg}</p>}
        <form onSubmit={changePassword} className="grid sm:grid-cols-3 gap-3">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="password"
            required
            placeholder="New Password (min 6 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
