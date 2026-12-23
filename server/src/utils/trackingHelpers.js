const { db } = require('../db/database');
const { safeJsonParse } = require('./formatters');

const STAGES_BY_SERVICE = {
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

function getStagesForService(serviceType) {
  return STAGES_BY_SERVICE[serviceType] || STAGES_BY_SERVICE.Visa;
}

function generateSerialNumber(serviceType) {
  const prefixMap = { Visa: 'V', Passport: 'P', Travel: 'T' };
  const code = prefixMap[serviceType] || 'C';
  const year = new Date().getFullYear();
  const row = db.prepare('SELECT COUNT(*) AS c FROM tracking_cases').get();
  let seq = (row?.c || 0) + 1;
  let candidate = `CW-${code}-${year}-${String(seq).padStart(4, '0')}`;
  while (db.prepare('SELECT id FROM tracking_cases WHERE serial_number = ?').get(candidate)) {
    seq += 1;
    candidate = `CW-${code}-${year}-${String(seq).padStart(4, '0')}`;
  }
  return candidate;
}

function maskEmail(email) {
  if (!email || !email.includes('@')) return '';
  const [local, domain] = email.split('@');
  const shown = local.slice(0, 2);
  return `${shown}${'*'.repeat(Math.max(2, local.length - 2))}@${domain}`;
}

function maskName(name) {
  if (!name) return '';
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => (part.length <= 2 ? part : `${part.slice(0, 2)}${'*'.repeat(Math.min(4, part.length - 2))}`))
    .join(' ');
}

function formatTrackingCase(row, { isAdmin = false } = {}) {
  if (!row) return null;
  const base = {
    id: row.id,
    serial_number: row.serial_number,
    service_type: row.service_type,
    sub_category: row.sub_category || '',
    applicant_name: isAdmin ? row.applicant_name : maskName(row.applicant_name),
    country: row.country,
    current_stage: row.current_stage,
    stage_step: row.stage_step,
    stages: getStagesForService(row.service_type),
    status_note: row.status_note,
    has_document: Boolean(row.document_path),
    is_download_ready: Boolean(row.is_download_ready && row.document_path),
    timeline: safeJsonParse(row.timeline_json, []),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };

  if (isAdmin) {
    base.phone = row.phone;
    base.email = row.email;
    base.custom_details = safeJsonParse(row.custom_details_json, {});
    base.attachment_path = row.attachment_path || '';
    base.attachment_original_name = row.attachment_original_name || '';
    base.document_path = row.document_path;
    base.document_original_name = row.document_original_name;
  } else {
    base.masked_email = maskEmail(row.email);
  }
  return base;
}

module.exports = {
  STAGES_BY_SERVICE,
  getStagesForService,
  generateSerialNumber,
  formatTrackingCase,
};
