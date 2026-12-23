const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db/database');
const { cvUpload, attachmentUpload, documentsDir } = require('../config/upload');
const { getJwtSecret } = require('../middleware/auth');
const { formatSettings, formatService } = require('../utils/formatters');
const { sendMailSafe, isSmtpConfigured } = require('../utils/mailer');
const {
  getStagesForService,
  generateSerialNumber,
  formatTrackingCase,
} = require('../utils/trackingHelpers');

const router = express.Router();

// GET /api/public/site-data
router.get('/site-data', (_req, res) => {
  const settingsRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get();
  const serviceRows = db
    .prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const faqRows = db
    .prepare('SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const testimonialRows = db
    .prepare('SELECT * FROM testimonials WHERE is_active = 1 ORDER BY id DESC')
    .all();
  const urgentJobs = db
    .prepare("SELECT * FROM jobs WHERE status IN ('urgent', 'open') ORDER BY CASE WHEN status = 'urgent' THEN 0 ELSE 1 END, id DESC LIMIT 6")
    .all();
  const companyDocuments = db
    .prepare('SELECT * FROM company_documents WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all();

  res.json({
    settings: formatSettings(settingsRow),
    services: serviceRows.map(formatService),
    faqs: faqRows,
    testimonials: testimonialRows,
    featuredJobs: urgentJobs,
    companyDocuments,
  });
});

// GET /api/public/services/:slug
router.get('/services/:slug', (req, res) => {
  const row = db
    .prepare('SELECT * FROM services WHERE slug = ? AND is_active = 1')
    .get(String(req.params.slug || '').trim());
  if (!row) {
    return res.status(404).json({ error: 'Service not found.' });
  }
  const service = formatService(row);
  const relatedJobs =
    service.category === 'Recruitment'
      ? db
          .prepare(
            "SELECT * FROM jobs WHERE status IN ('urgent', 'open') ORDER BY CASE WHEN status = 'urgent' THEN 0 ELSE 1 END, id DESC LIMIT 6"
          )
          .all()
      : [];
  return res.json({ service, relatedJobs });
});

// GET /api/public/jobs
router.get('/jobs', (req, res) => {
  const { country, countries: countriesParam, category, categories: categoriesParam, status, search, sort } = req.query;
  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('status = ?');
    params.push(status);
  } else {
    conditions.push("status != 'closed'");
  }

  const countryList = countriesParam
    ? String(countriesParam).split(',').map((s) => s.trim()).filter(Boolean)
    : country && country !== 'All'
    ? [String(country).trim()]
    : [];

  if (countryList.length > 0) {
    const orParts = countryList.map(() => '(country = ? OR company_sector LIKE ? OR interview_location LIKE ?)');
    conditions.push(`(${orParts.join(' OR ')})`);
    for (const cTrim of countryList) {
      params.push(cTrim, `%${cTrim}%`, `%${cTrim}%`);
    }
  }

  const categoryList = categoriesParam
    ? String(categoriesParam).split(',').map((s) => s.trim()).filter(Boolean)
    : category && category !== 'All'
    ? [String(category).trim()]
    : [];

  if (categoryList.length > 0) {
    const orParts = categoryList.map(() => '(category = ? OR title LIKE ?)');
    conditions.push(`(${orParts.join(' OR ')})`);
    for (const catTrim of categoryList) {
      params.push(catTrim, `%${catTrim}%`);
    }
  }

  if (search && String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    conditions.push('(title LIKE ? OR company_sector LIKE ? OR requirements LIKE ? OR country LIKE ? OR category LIKE ?)');
    params.push(q, q, q, q, q);
  }

  let orderBy = "CASE WHEN status = 'urgent' THEN 0 WHEN status = 'open' THEN 1 ELSE 2 END, id DESC";
  if (sort === 'date') {
    orderBy = 'id DESC';
  } else if (sort === 'urgent') {
    orderBy = "CASE WHEN status = 'urgent' THEN 0 ELSE 1 END, openings_count DESC, id DESC";
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const jobs = db.prepare(`SELECT * FROM jobs ${whereClause} ORDER BY ${orderBy}`).all(...params);

  // Live facet counts from all non-closed jobs
  const allActive = db.prepare("SELECT country, category, status, company_sector FROM jobs WHERE status != 'closed'").all();
  const byCategory = {};
  const byCountry = {};
  let urgentCount = 0;

  for (const row of allActive) {
    byCategory[row.category] = (byCategory[row.category] || 0) + 1;
    byCountry[row.country] = (byCountry[row.country] || 0) + 1;
    if (row.status === 'urgent') urgentCount += 1;
  }

  const countries = Object.keys(byCountry).sort();
  const categories = Object.keys(byCategory).sort();

  res.json({
    jobs,
    filters: { countries, categories },
    counts: {
      total: allActive.length,
      urgent: urgentCount,
      byCategory,
      byCountry,
    },
  });
});

// GET /api/public/jobs/:id
router.get('/jobs/:id', (req, res) => {
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(Number(req.params.id));
  if (!job) {
    return res.status(404).json({ error: 'Job vacancy not found.' });
  }
  return res.json({ job });
});

// POST /api/public/applications
router.post('/applications', cvUpload.single('cv'), (req, res) => {
  const { job_id, candidate_name, phone, email, passport_status, experience_years, current_location, notes } =
    req.body || {};

  if (!candidate_name || !String(candidate_name).trim() || !phone || !String(phone).trim()) {
    return res.status(400).json({ error: 'Candidate name and phone number are required.' });
  }

  let parsedJobId = null;
  if (job_id) {
    const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(Number(job_id));
    if (job) parsedJobId = job.id;
  }

  const cvPath = req.file ? `/uploads/cvs/${req.file.filename}` : '';
  const cvOriginalName = req.file ? req.file.originalname : '';

  const result = db
    .prepare(`
      INSERT INTO applications (
        job_id, candidate_name, phone, email, passport_status,
        experience_years, current_location, cv_path, cv_original_name, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      parsedJobId,
      String(candidate_name).trim(),
      String(phone).trim(),
      String(email || '').trim(),
      String(passport_status || 'Valid').trim(),
      String(experience_years || '').trim(),
      String(current_location || '').trim(),
      cvPath,
      cvOriginalName,
      String(notes || '').trim()
    );

  return res.status(201).json({
    message: 'Application submitted successfully. Our recruitment team will contact you shortly.',
    id: Number(result.lastInsertRowid),
  });
});

// POST /api/public/enquiries
router.post('/enquiries', (req, res) => {
  const {
    name,
    phone,
    email,
    service_type,
    enquiry_source,
    country_interest,
    custom_country,
    job_interest,
    message,
  } = req.body || {};

  if (!name || !String(name).trim() || !phone || !String(phone).trim() || !service_type) {
    return res.status(400).json({ error: 'Name, phone, and service type are required.' });
  }

  const source = ['contact', 'service'].includes(enquiry_source) ? enquiry_source : 'contact';
  const finalCountry = String(custom_country || '').trim() || String(country_interest || '').trim();

  const result = db
    .prepare(`
      INSERT INTO enquiries (
        name, phone, email, service_type, enquiry_source,
        country_interest, custom_country, job_interest, message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(name).trim(),
      String(phone).trim(),
      String(email || '').trim(),
      String(service_type).trim(),
      source,
      finalCountry,
      String(custom_country || '').trim(),
      String(job_interest || '').trim(),
      String(message || '').trim()
    );

  return res.status(201).json({
    message: 'Enquiry received! Our team will reach out to you soon.',
    id: Number(result.lastInsertRowid),
  });
});

// ================= TRACKING & 2-STEP OTP DOWNLOAD =================

// POST /api/public/tracking/apply (Visa / Passport / Travel application with detailed fields + attachment)
router.post('/tracking/apply', attachmentUpload.single('attachment'), async (req, res) => {
  const body = req.body || {};
  const { name, phone, email, service_type, sub_category, country, custom_country, notes, custom_details } = body;
  const validTypes = ['Visa', 'Passport', 'Travel'];

  if (!name || !String(name).trim() || !phone || !String(phone).trim() || !email || !String(email).trim()) {
    return res.status(400).json({ error: 'Full name, phone number, and email ID are required for OTP verification.' });
  }
  if (!validTypes.includes(service_type)) {
    return res.status(400).json({ error: 'Service type must be Visa, Passport, or Travel.' });
  }

  const cleanName = String(name).trim();
  const cleanPhone = String(phone).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanSubCategory = String(sub_category || '').trim();
  const cleanCountry = String(custom_country || '').trim() || String(country || '').trim();
  const cleanNotes = String(notes || '').trim();

  let parsedDetails = {};
  if (custom_details) {
    if (typeof custom_details === 'string') {
      try {
        parsedDetails = JSON.parse(custom_details);
      } catch {
        parsedDetails = { raw: custom_details };
      }
    } else if (typeof custom_details === 'object') {
      parsedDetails = custom_details;
    }
  }

  const attachmentPath = req.file ? `/uploads/attachments/${req.file.filename}` : '';
  const attachmentOriginalName = req.file ? req.file.originalname : '';

  const serialNumber = generateSerialNumber(service_type);
  const stages = getStagesForService(service_type);
  const initialStage = stages[0];
  const timestamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const timeline = [
    {
      stage: initialStage,
      note: cleanNotes
        ? `${cleanSubCategory ? `[${cleanSubCategory}] ` : ''}${cleanNotes}`
        : `${service_type}${cleanSubCategory ? ` (${cleanSubCategory})` : ''} request submitted online.`,
      date: timestamp,
    },
  ];

  const result = db
    .prepare(`
      INSERT INTO tracking_cases (
        serial_number, service_type, sub_category, applicant_name, phone, email, country,
        custom_details_json, attachment_path, attachment_original_name,
        current_stage, stage_step, status_note, timeline_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `)
    .run(
      serialNumber,
      service_type,
      cleanSubCategory,
      cleanName,
      cleanPhone,
      cleanEmail,
      cleanCountry,
      JSON.stringify(parsedDetails),
      attachmentPath,
      attachmentOriginalName,
      initialStage,
      `Application registered (${serialNumber}). Our desk will review your details shortly.`,
      JSON.stringify(timeline)
    );

  // Record under separated service enquiries
  db.prepare(`
    INSERT INTO enquiries (
      name, phone, email, service_type, enquiry_source,
      country_interest, custom_country, job_interest, message
    ) VALUES (?, ?, ?, ?, 'service', ?, ?, ?, ?)
  `).run(
    cleanName,
    cleanPhone,
    cleanEmail,
    service_type,
    cleanCountry,
    String(custom_country || '').trim(),
    cleanSubCategory,
    `[Tracking Serial: ${serialNumber}] ${cleanNotes}`.trim()
  );

  const mailResult = await sendMailSafe({
    to: cleanEmail,
    subject: `Crown Way International — Your ${service_type} Tracking Serial: ${serialNumber}`,
    text: `Hello ${cleanName},\n\nYour ${service_type}${cleanSubCategory ? ` (${cleanSubCategory})` : ''} application has been registered with Crown Way International.\nYour Tracking Serial Number: ${serialNumber}\n\nYou can track your live status anytime on our website. When your document is ready, an OTP will be sent to this email for 2-step download verification.\n\nThank you,\nCrown Way International`,
    html: `<p>Hello <strong>${cleanName}</strong>,</p><p>Your <strong>${service_type}${cleanSubCategory ? ` (${cleanSubCategory})` : ''}</strong> request has been registered with <strong>Crown Way International</strong>.</p><p>Your Tracking Serial Number: <strong style="font-size:18px;color:#0b1930;">${serialNumber}</strong></p><p>Use this Serial Number on our Track Status page to check live progress. When your document is ready, you can verify via Email OTP to download it securely.</p>`,
  });

  const created = db.prepare('SELECT * FROM tracking_cases WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({
    message: `Your ${service_type} request is registered! Save your Serial Number: ${serialNumber}`,
    serial_number: serialNumber,
    mail_mode: mailResult.mode,
    tracking: formatTrackingCase(created, { isAdmin: false }),
  });
});

// GET /api/public/tracking/:serialNumber
router.get('/tracking/:serialNumber', (req, res) => {
  const serial = String(req.params.serialNumber || '').trim().toUpperCase();
  if (!serial) {
    return res.status(400).json({ error: 'Serial number is required.' });
  }
  const row = db.prepare('SELECT * FROM tracking_cases WHERE UPPER(serial_number) = ?').get(serial);
  if (!row) {
    return res.status(404).json({ error: `No record found for Serial Number "${serial}".` });
  }
  return res.json({ tracking: formatTrackingCase(row, { isAdmin: false }) });
});

// POST /api/public/tracking/request-otp
router.post('/tracking/request-otp', async (req, res) => {
  const { serial_number } = req.body || {};
  const serial = String(serial_number || '').trim().toUpperCase();
  if (!serial) {
    return res.status(400).json({ error: 'Serial number is required.' });
  }

  const row = db.prepare('SELECT * FROM tracking_cases WHERE UPPER(serial_number) = ?').get(serial);
  if (!row) {
    return res.status(404).json({ error: 'Tracking record not found.' });
  }
  if (!row.is_download_ready || !row.document_path) {
    return res.status(400).json({ error: 'Document is not ready for download yet.' });
  }
  if (!row.email) {
    return res.status(400).json({ error: 'No registered email found on this record. Please contact our office.' });
  }

  const otp = String(crypto.randomInt(100000, 999999));
  const otpHash = bcrypt.hashSync(otp, 8);
  const expiresAt = Date.now() + 10 * 60 * 1000;

  db.prepare('DELETE FROM otp_verifications WHERE case_id = ?').run(row.id);
  db.prepare('INSERT INTO otp_verifications (case_id, otp_hash, expires_at) VALUES (?, ?, ?)').run(
    row.id,
    otpHash,
    expiresAt
  );

  const mailResult = await sendMailSafe({
    to: row.email,
    subject: `Crown Way OTP Verification (${serial}) — Code: ${otp}`,
    text: `Hello ${row.applicant_name},\n\nYour 6-digit OTP to verify and download your ${row.service_type} document (${serial}) is: ${otp}\n\nThis code is valid for 10 minutes.\n\nCrown Way International`,
    html: `<p>Hello <strong>${row.applicant_name}</strong>,</p><p>Your 6-digit OTP to download your <strong>${row.service_type}</strong> document (<strong>${serial}</strong>) is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px;color:#0b1930;">${otp}</p><p>This code expires in 10 minutes.</p>`,
  });

  const payload = {
    message: isSmtpConfigured()
      ? 'A 6-digit OTP has been sent to your registered email ID.'
      : 'OTP generated (SMTP not configured in .env — showing Dev OTP below for local testing).',
    mail_mode: mailResult.mode,
  };
  if (!isSmtpConfigured()) {
    payload.dev_otp = otp;
  }

  return res.json(payload);
});

// POST /api/public/tracking/verify-otp
router.post('/tracking/verify-otp', (req, res) => {
  const { serial_number, otp } = req.body || {};
  const serial = String(serial_number || '').trim().toUpperCase();
  const code = String(otp || '').trim();

  if (!serial || !code) {
    return res.status(400).json({ error: 'Serial number and 6-digit OTP are required.' });
  }

  const row = db.prepare('SELECT * FROM tracking_cases WHERE UPPER(serial_number) = ?').get(serial);
  if (!row) {
    return res.status(404).json({ error: 'Tracking record not found.' });
  }

  const otpRecord = db
    .prepare('SELECT * FROM otp_verifications WHERE case_id = ? ORDER BY id DESC LIMIT 1')
    .get(row.id);

  if (!otpRecord) {
    return res.status(400).json({ error: 'No OTP requested. Please request an OTP first.' });
  }
  if (Date.now() > otpRecord.expires_at) {
    return res.status(400).json({ error: 'OTP has expired. Please request a new OTP.' });
  }
  if (otpRecord.attempts >= 5) {
    return res.status(429).json({ error: 'Too many invalid attempts. Please request a new OTP.' });
  }

  const valid = bcrypt.compareSync(code, otpRecord.otp_hash);
  if (!valid) {
    db.prepare('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = ?').run(otpRecord.id);
    return res.status(401).json({ error: 'Invalid OTP code. Please try again.' });
  }

  db.prepare('UPDATE otp_verifications SET verified = 1 WHERE id = ?').run(otpRecord.id);

  const downloadToken = jwt.sign(
    { caseId: row.id, serialNumber: row.serial_number, purpose: 'tracking_download' },
    getJwtSecret(),
    { expiresIn: '10m' }
  );

  return res.json({
    message: 'OTP verified successfully! Your document is ready to download.',
    download_token: downloadToken,
    download_url: `/api/public/tracking/download/${encodeURIComponent(row.serial_number)}?token=${encodeURIComponent(downloadToken)}`,
  });
});

// GET /api/public/tracking/download/:serialNumber?token=...
router.get('/tracking/download/:serialNumber', (req, res) => {
  const serial = String(req.params.serialNumber || '').trim().toUpperCase();
  const token = String(req.query.token || '');

  if (!token) {
    return res.status(401).json({ error: 'Download verification token is required.' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch {
    return res.status(401).json({ error: 'Download token expired or invalid. Please verify OTP again.' });
  }

  if (decoded.purpose !== 'tracking_download' || String(decoded.serialNumber).toUpperCase() !== serial) {
    return res.status(403).json({ error: 'Token does not match this serial number.' });
  }

  const row = db.prepare('SELECT * FROM tracking_cases WHERE id = ? AND UPPER(serial_number) = ?').get(
    decoded.caseId,
    serial
  );
  if (!row || !row.document_path || !row.is_download_ready) {
    return res.status(404).json({ error: 'Document not available.' });
  }

  const filePath = path.join(documentsDir, path.basename(row.document_path));
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Uploaded document file not found on server.' });
  }

  return res.download(filePath, row.document_original_name || path.basename(filePath));
});

module.exports = router;
