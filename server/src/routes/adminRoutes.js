const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db/database');
const { requireAdmin, getJwtSecret } = require('../middleware/auth');
const { posterUpload, documentUpload, certUpload, documentsDir } = require('../config/upload');
const { formatSettings, formatService, safeJsonParse, slugify } = require('../utils/formatters');
const { sendMailSafe } = require('../utils/mailer');
const {
  getStagesForService,
  generateSerialNumber,
  formatTrackingCase,
} = require('../utils/trackingHelpers');

const router = express.Router();

// POST /api/admin/login
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(String(email).toLowerCase().trim());
  if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, getJwtSecret(), {
    expiresIn: '7d',
  });

  return res.json({
    token,
    admin: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

// Protect all routes below
router.use(requireAdmin);

// GET /api/admin/me
router.get('/me', (req, res) => {
  res.json({ admin: req.admin });
});

// PUT /api/admin/change-password
router.put('/change-password', (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Current password and a new password (min 6 chars) are required.' });
  }
  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.admin.id);
  if (!user || !bcrypt.compareSync(String(currentPassword), user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  const newHash = bcrypt.hashSync(String(newPassword), 10);
  db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
  return res.json({ message: 'Password updated successfully.' });
});

// GET /api/admin/stats
router.get('/stats', (_req, res) => {
  const totalJobs = db.prepare('SELECT COUNT(*) AS c FROM jobs').get().c;
  const openJobs = db.prepare("SELECT COUNT(*) AS c FROM jobs WHERE status IN ('open', 'urgent')").get().c;
  const urgentJobs = db.prepare("SELECT COUNT(*) AS c FROM jobs WHERE status = 'urgent'").get().c;
  const totalApplications = db.prepare('SELECT COUNT(*) AS c FROM applications').get().c;
  const newApplications = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'new'").get().c;
  const totalEnquiries = db.prepare('SELECT COUNT(*) AS c FROM enquiries').get().c;
  const pendingEnquiries = db.prepare("SELECT COUNT(*) AS c FROM enquiries WHERE status = 'pending'").get().c;
  const contactEnquiries = db.prepare("SELECT COUNT(*) AS c FROM enquiries WHERE enquiry_source = 'contact'").get().c;
  const pendingContactEnquiries = db
    .prepare("SELECT COUNT(*) AS c FROM enquiries WHERE enquiry_source = 'contact' AND status = 'pending'")
    .get().c;
  const visaEnquiries = db.prepare("SELECT COUNT(*) AS c FROM enquiries WHERE service_type = 'Visa'").get().c;
  const passportEnquiries = db.prepare("SELECT COUNT(*) AS c FROM enquiries WHERE service_type = 'Passport'").get().c;
  const travelEnquiries = db.prepare("SELECT COUNT(*) AS c FROM enquiries WHERE service_type = 'Travel'").get().c;
  const trackingCasesCount = db.prepare('SELECT COUNT(*) AS c FROM tracking_cases').get().c;
  const visaCasesCount = db.prepare("SELECT COUNT(*) AS c FROM tracking_cases WHERE service_type = 'Visa'").get().c;
  const passportCasesCount = db.prepare("SELECT COUNT(*) AS c FROM tracking_cases WHERE service_type = 'Passport'").get().c;
  const travelCasesCount = db.prepare("SELECT COUNT(*) AS c FROM tracking_cases WHERE service_type = 'Travel'").get().c;
  const readyDocsCount = db.prepare('SELECT COUNT(*) AS c FROM tracking_cases WHERE is_download_ready = 1').get().c;
  const companyDocumentsCount = db.prepare('SELECT COUNT(*) AS c FROM company_documents WHERE is_active = 1').get().c;
  const activeServices = db.prepare('SELECT COUNT(*) AS c FROM services WHERE is_active = 1').get().c;

  const recentApplications = db
    .prepare(`
      SELECT a.*, j.title AS job_title, j.country AS job_country
      FROM applications a
      LEFT JOIN jobs j ON a.job_id = j.id
      ORDER BY a.id DESC LIMIT 5
    `)
    .all();

  const recentEnquiries = db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 5').all();

  res.json({
    counts: {
      totalJobs,
      openJobs,
      urgentJobs,
      totalApplications,
      newApplications,
      totalEnquiries,
      pendingEnquiries,
      contactEnquiries,
      pendingContactEnquiries,
      visaEnquiries,
      passportEnquiries,
      travelEnquiries,
      trackingCasesCount,
      visaCasesCount,
      passportCasesCount,
      travelCasesCount,
      readyDocsCount,
      companyDocumentsCount,
      activeServices,
    },
    recentApplications,
    recentEnquiries,
  });
});

// GET & PUT /api/admin/settings
router.get('/settings', (_req, res) => {
  const row = db.prepare('SELECT * FROM site_settings WHERE id = 1').get();
  res.json({ settings: formatSettings(row) });
});

router.put('/settings', (req, res) => {
  const b = req.body || {};
  const current = db.prepare('SELECT * FROM site_settings WHERE id = 1').get();
  if (!current) {
    return res.status(404).json({ error: 'Site settings not initialized.' });
  }

  db.prepare(`
    UPDATE site_settings SET
      company_name = ?, tagline = ?, hero_badge = ?, hero_title = ?, hero_subtitle = ?,
      about_title = ?, about_summary = ?, about_description = ?, mission_text = ?, vision_text = ?,
      license_number = ?, phone = ?, whatsapp = ?, email = ?, address = ?, office_hours = ?, map_url = ?,
      stats_json = ?, countries_json = ?, process_steps_json = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(
    b.company_name ?? current.company_name,
    b.tagline ?? current.tagline,
    b.hero_badge ?? current.hero_badge,
    b.hero_title ?? current.hero_title,
    b.hero_subtitle ?? current.hero_subtitle,
    b.about_title ?? current.about_title,
    b.about_summary ?? current.about_summary,
    b.about_description ?? current.about_description,
    b.mission_text ?? current.mission_text,
    b.vision_text ?? current.vision_text,
    b.license_number ?? current.license_number,
    b.phone ?? current.phone,
    b.whatsapp ?? current.whatsapp,
    b.email ?? current.email,
    b.address ?? current.address,
    b.office_hours ?? current.office_hours,
    b.map_url ?? current.map_url,
    b.stats ? JSON.stringify(b.stats) : current.stats_json,
    Array.isArray(b.countries) ? JSON.stringify(b.countries) : current.countries_json,
    b.process_steps ? JSON.stringify(b.process_steps) : current.process_steps_json
  );

  const updated = db.prepare('SELECT * FROM site_settings WHERE id = 1').get();
  return res.json({ message: 'Site settings updated.', settings: formatSettings(updated) });
});

// ================= COUNTRIES MANAGEMENT =================
router.post('/countries', (req, res) => {
  const name = String(req.body?.country || '').trim();
  if (!name) return res.status(400).json({ error: 'Country name is required.' });

  const current = db.prepare('SELECT countries_json FROM site_settings WHERE id = 1').get();
  const countries = safeJsonParse(current?.countries_json, []);
  if (countries.some((c) => c.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: `${name} is already in the list.` });
  }
  const next = [...countries, name];
  db.prepare("UPDATE site_settings SET countries_json = ?, updated_at = datetime('now') WHERE id = 1").run(
    JSON.stringify(next)
  );
  return res.status(201).json({ message: `${name} added.`, countries: next });
});

router.delete('/countries/:name', (req, res) => {
  const target = decodeURIComponent(req.params.name || '').trim().toLowerCase();
  const current = db.prepare('SELECT countries_json FROM site_settings WHERE id = 1').get();
  const countries = safeJsonParse(current?.countries_json, []);
  const next = countries.filter((c) => c.toLowerCase() !== target);
  db.prepare("UPDATE site_settings SET countries_json = ?, updated_at = datetime('now') WHERE id = 1").run(
    JSON.stringify(next)
  );
  return res.json({ message: 'Country removed.', countries: next });
});

// ================= JOBS CRUD =================
router.get('/jobs', (_req, res) => {
  const jobs = db
    .prepare(`
      SELECT j.*, (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS application_count
      FROM jobs j
      ORDER BY j.id DESC
    `)
    .all();
  res.json({ jobs });
});

router.post('/jobs', posterUpload.single('poster'), (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.country || !b.category || !b.salary_range) {
    return res.status(400).json({ error: 'Title, country, category, and salary range are required.' });
  }
  const posterUrl = req.file ? `/uploads/posters/${req.file.filename}` : String(b.poster_url || '');

  const result = db
    .prepare(`
      INSERT INTO jobs (
        title, country, category, company_sector, salary_range, benefits,
        requirements, openings_count, interview_date, interview_mode, interview_location, poster_url, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(b.title).trim(),
      String(b.country).trim(),
      String(b.category).trim(),
      String(b.company_sector || '').trim(),
      String(b.salary_range).trim(),
      String(b.benefits || '').trim(),
      String(b.requirements || '').trim(),
      Number(b.openings_count) || 1,
      String(b.interview_date || '').trim(),
      String(b.interview_mode || 'Walk-in / Client Interview').trim(),
      String(b.interview_location || '').trim(),
      posterUrl,
      ['open', 'urgent', 'closed'].includes(b.status) ? b.status : 'open'
    );

  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ message: 'Vacancy created.', job });
});

router.put('/jobs/:id', posterUpload.single('poster'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Job not found.' });

  const b = req.body || {};
  const posterUrl = req.file ? `/uploads/posters/${req.file.filename}` : (b.poster_url ?? existing.poster_url);

  db.prepare(`
    UPDATE jobs SET
      title = ?, country = ?, category = ?, company_sector = ?, salary_range = ?,
      benefits = ?, requirements = ?, openings_count = ?, interview_date = ?,
      interview_mode = ?, interview_location = ?, poster_url = ?, status = ?
    WHERE id = ?
  `).run(
    b.title ?? existing.title,
    b.country ?? existing.country,
    b.category ?? existing.category,
    b.company_sector ?? existing.company_sector,
    b.salary_range ?? existing.salary_range,
    b.benefits ?? existing.benefits,
    b.requirements ?? existing.requirements,
    b.openings_count !== undefined ? Number(b.openings_count) : existing.openings_count,
    b.interview_date ?? existing.interview_date,
    b.interview_mode ?? existing.interview_mode,
    b.interview_location ?? existing.interview_location,
    posterUrl,
    ['open', 'urgent', 'closed'].includes(b.status) ? b.status : existing.status,
    id
  );

  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id);
  return res.json({ message: 'Vacancy updated.', job });
});

router.delete('/jobs/:id', (req, res) => {
  const info = db.prepare('DELETE FROM jobs WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Job not found.' });
  return res.json({ message: 'Vacancy deleted.' });
});

// ================= SERVICES CRUD =================
router.get('/services', (_req, res) => {
  const rows = db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
  res.json({ services: rows.map(formatService) });
});

router.post('/services', (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.category || !b.short_desc) {
    return res.status(400).json({ error: 'Title, category, and short description are required.' });
  }
  const baseSlug = slugify(b.slug || b.title);
  const exists = db.prepare('SELECT id FROM services WHERE slug = ?').get(baseSlug);
  const finalSlug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const features = Array.isArray(b.features) ? b.features : [];
  const requirements = Array.isArray(b.requirements) ? b.requirements : [];
  const faqs = Array.isArray(b.faqs) ? b.faqs : [];
  const result = db
    .prepare(`
      INSERT INTO services (
        title, slug, category, icon, short_desc, full_desc, about_extra,
        features_json, requirements_json, faqs_json, is_active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(b.title).trim(),
      finalSlug,
      String(b.category).trim(),
      String(b.icon || 'Briefcase').trim(),
      String(b.short_desc).trim(),
      String(b.full_desc || b.short_desc).trim(),
      String(b.about_extra || '').trim(),
      JSON.stringify(features),
      JSON.stringify(requirements),
      JSON.stringify(faqs),
      b.is_active === false ? 0 : 1,
      Number(b.sort_order) || 0
    );

  const row = db.prepare('SELECT * FROM services WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ message: 'Service added.', service: formatService(row) });
});

router.put('/services/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Service not found.' });

  const b = req.body || {};
  db.prepare(`
    UPDATE services SET
      title = ?, category = ?, icon = ?, short_desc = ?, full_desc = ?, about_extra = ?,
      features_json = ?, requirements_json = ?, faqs_json = ?, is_active = ?, sort_order = ?
    WHERE id = ?
  `).run(
    b.title ?? existing.title,
    b.category ?? existing.category,
    b.icon ?? existing.icon,
    b.short_desc ?? existing.short_desc,
    b.full_desc ?? existing.full_desc,
    b.about_extra ?? existing.about_extra,
    Array.isArray(b.features) ? JSON.stringify(b.features) : existing.features_json,
    Array.isArray(b.requirements) ? JSON.stringify(b.requirements) : existing.requirements_json,
    Array.isArray(b.faqs) ? JSON.stringify(b.faqs) : existing.faqs_json,
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active,
    b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
    id
  );

  const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  return res.json({ message: 'Service updated.', service: formatService(updated) });
});

router.delete('/services/:id', (req, res) => {
  const info = db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Service not found.' });
  return res.json({ message: 'Service deleted.' });
});

// ================= APPLICATIONS =================
router.get('/applications', (req, res) => {
  const { status, job_id } = req.query;
  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('a.status = ?');
    params.push(status);
  }
  if (job_id) {
    conditions.push('a.job_id = ?');
    params.push(Number(job_id));
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const applications = db
    .prepare(`
      SELECT a.*, j.title AS job_title, j.country AS job_country
      FROM applications a
      LEFT JOIN jobs j ON a.job_id = j.id
      ${where}
      ORDER BY a.id DESC
    `)
    .all(...params);
  res.json({ applications });
});

router.patch('/applications/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status, notes } = req.body || {};
  const existing = db.prepare('SELECT * FROM applications WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Application not found.' });

  const allowedStatuses = ['new', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'];
  const nextStatus = status && allowedStatuses.includes(status) ? status : existing.status;

  db.prepare('UPDATE applications SET status = ?, notes = ? WHERE id = ?').run(
    nextStatus,
    notes ?? existing.notes,
    id
  );
  const updated = db.prepare('SELECT * FROM applications WHERE id = ?').get(id);
  return res.json({ message: 'Application updated.', application: updated });
});

router.delete('/applications/:id', (req, res) => {
  const info = db.prepare('DELETE FROM applications WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Application not found.' });
  return res.json({ message: 'Application deleted.' });
});

// ================= ENQUIRIES (SEPARATED BY SOURCE & SERVICE TYPE) =================
router.get('/enquiries', (req, res) => {
  const { status, source, service_type } = req.query;
  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('status = ?');
    params.push(status);
  }
  if (source && source !== 'all') {
    conditions.push('enquiry_source = ?');
    params.push(source);
  }
  if (service_type && service_type !== 'all') {
    conditions.push('service_type = ?');
    params.push(service_type);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const enquiries = db.prepare(`SELECT * FROM enquiries ${where} ORDER BY id DESC`).all(...params);
  res.json({ enquiries });
});

router.patch('/enquiries/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status, admin_notes } = req.body || {};
  const existing = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });

  const allowedStatuses = ['pending', 'contacted', 'resolved'];
  const nextStatus = status && allowedStatuses.includes(status) ? status : existing.status;

  db.prepare('UPDATE enquiries SET status = ?, admin_notes = ? WHERE id = ?').run(
    nextStatus,
    admin_notes ?? existing.admin_notes,
    id
  );
  const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
  return res.json({ message: 'Enquiry updated.', enquiry: updated });
});

router.delete('/enquiries/:id', (req, res) => {
  const info = db.prepare('DELETE FROM enquiries WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Enquiry not found.' });
  return res.json({ message: 'Enquiry deleted.' });
});

// ================= VISA / PASSPORT / TRAVEL TRACKING CASES =================
router.get('/tracking', (req, res) => {
  const { service_type, search } = req.query;
  const conditions = [];
  const params = [];

  if (service_type && service_type !== 'all') {
    conditions.push('service_type = ?');
    params.push(service_type);
  }
  if (search && String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    conditions.push('(serial_number LIKE ? OR applicant_name LIKE ? OR phone LIKE ? OR email LIKE ?)');
    params.push(q, q, q, q);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM tracking_cases ${where} ORDER BY id DESC`).all(...params);
  res.json({ cases: rows.map((r) => formatTrackingCase(r, { isAdmin: true })) });
});

router.post('/tracking', async (req, res) => {
  const { service_type, applicant_name, phone, email, country, current_stage, stage_step, status_note } =
    req.body || {};
  const validTypes = ['Visa', 'Passport', 'Travel'];

  if (!validTypes.includes(service_type) || !applicant_name || !phone) {
    return res.status(400).json({ error: 'Service type (Visa/Passport/Travel), applicant name, and phone are required.' });
  }

  const serialNumber = generateSerialNumber(service_type);
  const stages = getStagesForService(service_type);
  const stepNum = Math.min(Math.max(Number(stage_step) || 1, 1), stages.length);
  const stageLabel = current_stage || stages[stepNum - 1];
  const timestamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const timeline = [
    {
      stage: stageLabel,
      note: String(status_note || `${service_type} case created by Admin`).trim(),
      date: timestamp,
    },
  ];

  const cleanEmail = String(email || '').trim().toLowerCase();
  const result = db
    .prepare(`
      INSERT INTO tracking_cases (
        serial_number, service_type, applicant_name, phone, email, country,
        current_stage, stage_step, status_note, timeline_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      serialNumber,
      service_type,
      String(applicant_name).trim(),
      String(phone).trim(),
      cleanEmail,
      String(country || '').trim(),
      stageLabel,
      stepNum,
      String(status_note || '').trim(),
      JSON.stringify(timeline)
    );

  if (cleanEmail) {
    await sendMailSafe({
      to: cleanEmail,
      subject: `Crown Way International — Your ${service_type} Tracking Serial: ${serialNumber}`,
      text: `Hello ${applicant_name},\n\nYour ${service_type} case has been created.\nSerial Number: ${serialNumber}\nCurrent Stage: ${stageLabel}\n\nTrack anytime on our website.`,
      html: `<p>Hello <strong>${applicant_name}</strong>,</p><p>Your <strong>${service_type}</strong> tracking case is active.</p><p>Serial Number: <strong>${serialNumber}</strong></p><p>Current Stage: ${stageLabel}</p>`,
    });
  }

  const created = db.prepare('SELECT * FROM tracking_cases WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ message: 'Tracking case created.', trackingCase: formatTrackingCase(created, { isAdmin: true }) });
});

router.put('/tracking/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tracking_cases WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Tracking case not found.' });

  const b = req.body || {};
  const stages = getStagesForService(existing.service_type);
  const nextStep = b.stage_step !== undefined ? Math.min(Math.max(Number(b.stage_step), 1), stages.length) : existing.stage_step;
  const nextStage = b.current_stage ?? (b.stage_step !== undefined ? stages[nextStep - 1] : existing.current_stage);
  const nextNote = b.status_note ?? existing.status_note;
  const timeline = safeJsonParse(existing.timeline_json, []);

  if (nextStage !== existing.current_stage || (nextNote && nextNote !== existing.status_note)) {
    timeline.push({
      stage: nextStage,
      note: nextNote || `Updated to ${nextStage}`,
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
  }

  db.prepare(`
    UPDATE tracking_cases SET
      applicant_name = ?, phone = ?, email = ?, country = ?,
      current_stage = ?, stage_step = ?, status_note = ?,
      is_download_ready = ?, timeline_json = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.applicant_name ?? existing.applicant_name,
    b.phone ?? existing.phone,
    b.email !== undefined ? String(b.email).trim().toLowerCase() : existing.email,
    b.country ?? existing.country,
    nextStage,
    nextStep,
    nextNote,
    b.is_download_ready !== undefined ? (b.is_download_ready ? 1 : 0) : existing.is_download_ready,
    JSON.stringify(timeline),
    id
  );

  const updated = db.prepare('SELECT * FROM tracking_cases WHERE id = ?').get(id);
  return res.json({ message: 'Tracking status updated.', trackingCase: formatTrackingCase(updated, { isAdmin: true }) });
});

router.post('/tracking/:id/document', documentUpload.single('document'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tracking_cases WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Tracking case not found.' });
  if (!req.file) return res.status(400).json({ error: 'Please select a PDF or image file to upload.' });

  const stages = getStagesForService(existing.service_type);
  const finalStep = stages.length;
  const finalStage = stages[finalStep - 1];
  const timeline = safeJsonParse(existing.timeline_json, []);
  timeline.push({
    stage: finalStage,
    note: `Approved document uploaded (${req.file.originalname}) — ready for 2-step OTP download.`,
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });

  db.prepare(`
    UPDATE tracking_cases SET
      document_path = ?, document_original_name = ?, is_download_ready = 1,
      current_stage = ?, stage_step = ?, status_note = ?, timeline_json = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    req.file.filename,
    req.file.originalname,
    finalStage,
    finalStep,
    req.body?.status_note || `Document ready! Complete 2-step Email OTP verification to download.`,
    JSON.stringify(timeline),
    id
  );

  const updated = db.prepare('SELECT * FROM tracking_cases WHERE id = ?').get(id);
  return res.json({
    message: 'Document uploaded and marked ready for 2-step OTP download.',
    trackingCase: formatTrackingCase(updated, { isAdmin: true }),
  });
});

router.get('/tracking/:id/document', (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM tracking_cases WHERE id = ?').get(id);
  if (!row || !row.document_path) return res.status(404).json({ error: 'No document uploaded for this case.' });
  const filePath = path.join(documentsDir, path.basename(row.document_path));
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Document file missing.' });
  return res.download(filePath, row.document_original_name || path.basename(filePath));
});

router.delete('/tracking/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tracking_cases WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Tracking case not found.' });
  if (existing.document_path && !existing.document_path.startsWith('sample-')) {
    const filePath = path.join(documentsDir, path.basename(existing.document_path));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  db.prepare('DELETE FROM tracking_cases WHERE id = ?').run(id);
  return res.json({ message: 'Tracking case deleted.' });
});

// ================= FAQS & TESTIMONIALS =================
router.get('/faqs', (_req, res) => {
  res.json({ faqs: db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all() });
});

router.post('/faqs', (req, res) => {
  const { question, answer, is_active, sort_order } = req.body || {};
  if (!question || !answer) return res.status(400).json({ error: 'Question and answer are required.' });
  const result = db
    .prepare('INSERT INTO faqs (question, answer, is_active, sort_order) VALUES (?, ?, ?, ?)')
    .run(String(question).trim(), String(answer).trim(), is_active === false ? 0 : 1, Number(sort_order) || 0);
  const faq = db.prepare('SELECT * FROM faqs WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ faq });
});

router.put('/faqs/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM faqs WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'FAQ not found.' });
  const b = req.body || {};
  db.prepare('UPDATE faqs SET question = ?, answer = ?, is_active = ?, sort_order = ? WHERE id = ?').run(
    b.question ?? existing.question,
    b.answer ?? existing.answer,
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active,
    b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
    id
  );
  return res.json({ faq: db.prepare('SELECT * FROM faqs WHERE id = ?').get(id) });
});

router.delete('/faqs/:id', (req, res) => {
  const info = db.prepare('DELETE FROM faqs WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'FAQ not found.' });
  return res.json({ message: 'FAQ deleted.' });
});

router.get('/testimonials', (_req, res) => {
  res.json({ testimonials: db.prepare('SELECT * FROM testimonials ORDER BY id DESC').all() });
});

router.post('/testimonials', (req, res) => {
  const { author_name, role_or_country, quote, rating, is_active } = req.body || {};
  if (!author_name || !quote) return res.status(400).json({ error: 'Author name and quote are required.' });
  const result = db
    .prepare('INSERT INTO testimonials (author_name, role_or_country, quote, rating, is_active) VALUES (?, ?, ?, ?, ?)')
    .run(
      String(author_name).trim(),
      String(role_or_country || '').trim(),
      String(quote).trim(),
      Number(rating) || 5,
      is_active === false ? 0 : 1
    );
  const testimonial = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ testimonial });
});

router.delete('/testimonials/:id', (req, res) => {
  const info = db.prepare('DELETE FROM testimonials WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Testimonial not found.' });
  return res.json({ message: 'Testimonial deleted.' });
});

// ================= COMPANY DOCUMENTS / CERTIFICATIONS (MSME, COI, GST) =================
router.get('/company-documents', (_req, res) => {
  const docs = db.prepare('SELECT * FROM company_documents ORDER BY sort_order ASC, id ASC').all();
  res.json({ documents: docs.map((d) => ({ ...d, is_active: Boolean(d.is_active) })) });
});

router.post('/company-documents', certUpload.single('file'), (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.doc_type) {
    return res.status(400).json({ error: 'Document title and type (MSME, COI, GST, etc.) are required.' });
  }
  const filePath = req.file ? `/uploads/certificates/${req.file.filename}` : '';
  const fileOriginalName = req.file ? req.file.originalname : '';

  const result = db
    .prepare(`
      INSERT INTO company_documents (
        title, doc_type, registration_number, issued_by, file_path, file_original_name, is_active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(b.title).trim(),
      String(b.doc_type).trim(),
      String(b.registration_number || '').trim(),
      String(b.issued_by || '').trim(),
      filePath,
      fileOriginalName,
      b.is_active === 'false' || b.is_active === false ? 0 : 1,
      Number(b.sort_order) || 0
    );

  const doc = db.prepare('SELECT * FROM company_documents WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({
    message: 'Company certificate added.',
    document: { ...doc, is_active: Boolean(doc.is_active) },
  });
});

router.put('/company-documents/:id', certUpload.single('file'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM company_documents WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Company document not found.' });

  const b = req.body || {};
  const filePath = req.file ? `/uploads/certificates/${req.file.filename}` : existing.file_path;
  const fileOriginalName = req.file ? req.file.originalname : existing.file_original_name;

  db.prepare(`
    UPDATE company_documents SET
      title = ?, doc_type = ?, registration_number = ?, issued_by = ?,
      file_path = ?, file_original_name = ?, is_active = ?, sort_order = ?
    WHERE id = ?
  `).run(
    b.title ?? existing.title,
    b.doc_type ?? existing.doc_type,
    b.registration_number ?? existing.registration_number,
    b.issued_by ?? existing.issued_by,
    filePath,
    fileOriginalName,
    b.is_active !== undefined ? (b.is_active === 'true' || b.is_active === true || b.is_active === 1 ? 1 : 0) : existing.is_active,
    b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
    id
  );

  const updated = db.prepare('SELECT * FROM company_documents WHERE id = ?').get(id);
  return res.json({
    message: 'Company certificate updated.',
    document: { ...updated, is_active: Boolean(updated.is_active) },
  });
});

router.delete('/company-documents/:id', (req, res) => {
  const info = db.prepare('DELETE FROM company_documents WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Company document not found.' });
  return res.json({ message: 'Company certificate deleted.' });
});

module.exports = router;
