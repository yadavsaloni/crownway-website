function safeJsonParse(value, fallback = []) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function formatSettings(row) {
  if (!row) return null;
  return {
    id: row.id,
    company_name: row.company_name,
    tagline: row.tagline,
    hero_badge: row.hero_badge,
    hero_title: row.hero_title,
    hero_subtitle: row.hero_subtitle,
    about_title: row.about_title,
    about_summary: row.about_summary,
    about_description: row.about_description,
    mission_text: row.mission_text,
    vision_text: row.vision_text,
    license_number: row.license_number,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    address: row.address,
    office_hours: row.office_hours,
    map_url: row.map_url,
    stats: safeJsonParse(row.stats_json, []),
    countries: safeJsonParse(row.countries_json, []),
    process_steps: safeJsonParse(row.process_steps_json, []),
    updated_at: row.updated_at,
  };
}

function formatService(row) {
  if (!row) return null;
  return {
    ...row,
    features: safeJsonParse(row.features_json, []),
    requirements: safeJsonParse(row.requirements_json, []),
    faqs: safeJsonParse(row.faqs_json, []),
    is_active: Boolean(row.is_active),
  };
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `service-${Date.now()}`;
}

module.exports = { safeJsonParse, formatSettings, formatService, slugify };
