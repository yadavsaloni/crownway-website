const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const { db, initSchema } = require('../db/database');

function seedIfEmpty() {
  initSchema();

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@crownway.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const hash = bcrypt.hashSync(adminPassword, 10);
    db.prepare('INSERT INTO admin_users (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(
      'Crown Way Admin',
      adminEmail,
      hash,
      'admin'
    );
  }

  const existingSettings = db.prepare('SELECT id FROM site_settings WHERE id = 1').get();
  if (!existingSettings) {
    const stats = [
      { label: 'Gulf Placements', value: '3,500+' },
      { label: 'GCC Countries', value: '6' },
      { label: 'Visas & Passports Assisted', value: '5,200+' },
      { label: 'Partner Employers', value: '120+' },
    ];
    const countries = ['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain'];
    const processSteps = [
      {
        step: '01',
        title: 'CV & Profile Registration',
        description: 'Submit your resume, passport details, and trade experience online or at our office.',
      },
      {
        step: '02',
        title: 'Screening & Client Interview',
        description: 'Attend direct walk-in, trade test, or video interviews with Gulf employers.',
      },
      {
        step: '03',
        title: 'Medical, Visa & Documentation',
        description: 'Complete GAMCA medical, embassy visa stamping, attestation, and passport checks.',
      },
      {
        step: '04',
        title: 'Ticketing & Gulf Deployment',
        description: 'Receive your flight ticket, pre-departure briefing, and smooth onboarding abroad.',
      },
    ];

    db.prepare(`
      INSERT INTO site_settings (
        id, company_name, tagline, hero_badge, hero_title, hero_subtitle,
        about_title, about_summary, about_description, mission_text, vision_text,
        license_number, phone, whatsapp, email, address, office_hours, map_url,
        stats_json, countries_json, process_steps_json
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Crown Way International',
      'Gulf Recruitment • Visa Services • Passport Support',
      'Trusted Overseas Recruitment & Travel Consultancy',
      'Your Trusted Gateway to Gulf Careers, Visa & Passport Services',
      'Crown Way International connects skilled professionals with leading employers across UAE, Saudi Arabia, Qatar, Oman, Kuwait, and Bahrain — backed by complete visa, passport, and travel support.',
      'About Crown Way International',
      'A dedicated travel, overseas recruitment, and documentation partner helping candidates build secure careers in the Gulf region.',
      'Crown Way International specializes in ethical overseas manpower recruitment, Gulf work and visit visa processing, and end-to-end passport assistance. From screening candidates and coordinating direct employer interviews to managing GAMCA medical guidance, visa stamping, and flight departure, we simplify every step of international travel and employment.',
      'To connect hardworking talent with genuine Gulf opportunities through transparent hiring, accurate documentation, and dependable travel support.',
      'To be the most trusted and candidate-first overseas recruitment and visa consultancy serving the GCC corridor.',
      'RA / Reg. No: CW-INTL-2026 (Update in Admin)',
      '+91 98765 43210',
      '919876543210',
      'info@crownwayinternational.com',
      'Office No. 204, Crown Business Arcade, Mumbai, Maharashtra 400001',
      'Mon – Sat: 10:00 AM – 7:00 PM',
      'https://maps.google.com',
      JSON.stringify(stats),
      JSON.stringify(countries),
      JSON.stringify(processSteps)
    );
  }

  const defaultServiceExtras = {
    'gulf-recruitment': {
      about_extra:
        'Crown Way International conducts structured candidate sourcing, trade testing, and direct employer interviews for UAE, Saudi Arabia, Qatar, Oman, Kuwait, and Bahrain. Whether you are a skilled technician, heavy driver, hospitality professional, or engineer, our team matches your profile with verified companies offering clear salary terms and legal employment contracts.',
      requirements: [
        'Valid Passport (minimum 6+ months validity)',
        'Updated CV / Resume with work experience details',
        'Experience certificates & trade/ITI qualifications',
        'Passport-size photographs (white background)',
      ],
      faqs: [
        {
          question: 'How do I get shortlisted for Gulf interviews?',
          answer:
            'Apply directly to an active vacancy or submit your general CV. Our recruitment team screens profiles and schedules walk-in, trade test, or online client interviews.',
        },
        {
          question: 'Which industries do you recruit for?',
          answer:
            'We recruit across Construction, MEP & HVAC, Oil & Gas, Logistics & Driving, Hospitality, Facility Management, and Healthcare.',
        },
        {
          question: 'What if my preferred country is not listed?',
          answer:
            'Use our Contact / Custom Country form to enter any country manually so our desk can notify you when matching overseas vacancies open.',
        },
      ],
    },
    'visa-services': {
      about_extra:
        'Our dedicated Visa Services desk assists candidates, families, and business travelers with Gulf Work/Employment Visas, Visit & Tourist Visas, Business Visas, and Embassy Visa Stamping. Every online application receives a unique Tracking Serial Number (CW-V-...) so you can check live status and download your approved visa via 2-step Email OTP verification.',
      requirements: [
        'Original Valid Passport (6+ months validity)',
        'Passport-size white-background photographs',
        'Offer letter / Sponsor details (for Work Visa) or Return ticket & stay details (for Visit Visa)',
        'Active Email ID for Serial Number & 2-Step OTP Download',
      ],
      faqs: [
        {
          question: 'What visa categories can I apply for online?',
          answer:
            'You can apply for Work / Employment Visa, Visit / Tourist Visa, Business Visa, Family / Dependent Visa, and Transit Visa — and even type a custom destination country manually.',
        },
        {
          question: 'How do I track my visa status and download my visa?',
          answer:
            'Use your Tracking Serial Number (e.g. CW-V-2026-0001) on the Track Status page. Once approved and uploaded, complete 2-step Email OTP verification to securely download your visa PDF.',
        },
        {
          question: 'Do you assist with document attestation and stamping?',
          answer:
            'Yes, we coordinate MOFA, HRD, Chamber, and Embassy attestation along with visa stamping.',
        },
      ],
    },
    'passport-support': {
      about_extra:
        'Whether you need a fresh passport to start your overseas career or an urgent renewal before visa stamping, Crown Way International simplifies PSK appointment booking, document verification, ECR-to-ECNR updates, and lost/damaged passport re-issue guidance. Every request generates a Tracking Serial Number (CW-P-...) for live updates.',
      requirements: [
        'Aadhaar Card / Voter ID / Address Proof',
        'Birth Certificate or 10th Marksheet (for DOB & ECNR check)',
        'Old Passport (for Renewal, Damaged, or Correction cases)',
        'Active Phone & Email ID for PSK & Serial tracking updates',
      ],
      faqs: [
        {
          question: 'Can you help with both Fresh Passport and Renewal?',
          answer:
            'Yes, we assist with Fresh Passports, Renewals/Re-issues, Name/Address corrections, ECR to ECNR updates, and Tatkaal guidance.',
        },
        {
          question: 'How do I track my passport support request?',
          answer:
            'After submitting the Passport form, you receive a CW-P-... Serial Number to check progress from PSK appointment to final readiness.',
        },
      ],
    },
    'travel-deployment': {
      about_extra:
        'Once your job or visa is finalized, our Travel & Deployment team handles GAMCA medical appointment booking, emigration clearance (ECR/ECNR), competitive Gulf air ticketing, and pre-departure briefing so you reach your destination smoothly. Track every milestone using your CW-T-... Serial Number.',
      requirements: [
        'Valid Passport & Visa Copy',
        'GAMCA / Medical Fit Report (for Employment deployment)',
        'Emigration clearance details (if ECR passport)',
        'Preferred departure city and travel date',
      ],
      faqs: [
        {
          question: 'Can I book both flight tickets and GAMCA medical together?',
          answer:
            'Yes, you can select Complete Departure Package or individual services in our Travel form.',
        },
        {
          question: 'How will I receive my flight ticket or clearance copy?',
          answer:
            'When issued and uploaded by our team, you can verify via 2-step Email OTP on the Track Status page and download your ticket/document PDF.',
        },
      ],
    },
  };

  const serviceCount = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  if (serviceCount === 0) {
    const defaultServices = [
      {
        title: 'Gulf Recruitment & Manpower',
        slug: 'gulf-recruitment',
        category: 'Recruitment',
        icon: 'Briefcase',
        short_desc: 'Direct hiring and client interviews for skilled, technical, hospitality, and corporate roles across all 6 GCC countries.',
        full_desc: 'We partner with verified employers in UAE, Saudi Arabia, Qatar, Oman, Kuwait, and Bahrain to conduct transparent trade tests, walk-in drives, and online client interviews.',
        features: [
          'Direct client interviews & trade testing',
          'Construction, Oil & Gas, MEP, Hospitality & Logistics roles',
          'Transparent offer letters & salary verification',
          'Dedicated pre-departure orientation',
        ],
        sort_order: 1,
      },
      {
        title: 'Visa Services (Work & Visit)',
        slug: 'visa-services',
        category: 'Visa',
        icon: 'FileCheck',
        short_desc: 'Complete processing assistance for Gulf Employment Visas, Visit/Tourist Visas, Visa Stamping, and Document Attestation.',
        full_desc: 'Navigating embassy rules and visa paperwork can be complex. Our visa desk handles checklist verification, stamping coordination, and attestation guidance.',
        features: [
          'Gulf Employment & Work Visa stamping support',
          'Tourist & Family Visit Visa processing',
          'MOFA, HRD & Embassy attestation guidance',
          'Fast status tracking and error-free filing',
        ],
        sort_order: 2,
      },
      {
        title: 'Passport Support Services',
        slug: 'passport-support',
        category: 'Passport',
        icon: 'BookOpen',
        short_desc: 'Hassle-free help for Fresh Passport applications, Passport Renewal, ECNR updates, and appointment scheduling.',
        full_desc: 'Whether you are applying for your first passport or renewing an expiring one for overseas deployment, our team ensures your documents are complete and verified.',
        features: [
          'Fresh passport application & form filling',
          'Passport renewal & damaged/lost re-issue help',
          'PSK appointment scheduling & document check',
          'Name/address correction guidance',
        ],
        sort_order: 3,
      },
      {
        title: 'Travel, Medical & Emigration',
        slug: 'travel-deployment',
        category: 'Travel',
        icon: 'Plane',
        short_desc: 'End-to-end deployment coordination including GAMCA medical booking, emigration clearance, and air ticketing.',
        full_desc: 'Once your visa is approved, we coordinate GAMCA medical appointments, emigration clearance formalities, and confirmed group or individual flight tickets.',
        features: [
          'GAMCA medical appointment guidance',
          'Emigration clearance (ECR/ECNR) support',
          'Competitive Gulf air ticketing',
          'Airport & joining coordination',
        ],
        sort_order: 4,
      },
    ];

    const insertService = db.prepare(`
      INSERT INTO services (
        title, slug, category, icon, short_desc, full_desc,
        about_extra, features_json, requirements_json, faqs_json, is_active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    for (const s of defaultServices) {
      const extra = defaultServiceExtras[s.slug] || { about_extra: '', requirements: [], faqs: [] };
      insertService.run(
        s.title,
        s.slug,
        s.category,
        s.icon,
        s.short_desc,
        s.full_desc,
        extra.about_extra,
        JSON.stringify(s.features),
        JSON.stringify(extra.requirements),
        JSON.stringify(extra.faqs),
        s.sort_order
      );
    }
  } else {
    // Backfill rich landing-page fields for existing seeded services if empty
    const rows = db.prepare('SELECT id, slug, about_extra, requirements_json, faqs_json FROM services').all();
    const updateExtra = db.prepare(
      'UPDATE services SET about_extra = ?, requirements_json = ?, faqs_json = ? WHERE id = ?'
    );
    for (const r of rows) {
      const extra = defaultServiceExtras[r.slug];
      if (extra && (!r.about_extra || r.faqs_json === '[]')) {
        updateExtra.run(
          r.about_extra || extra.about_extra,
          r.requirements_json === '[]' ? JSON.stringify(extra.requirements) : r.requirements_json,
          r.faqs_json === '[]' ? JSON.stringify(extra.faqs) : r.faqs_json,
          r.id
        );
      }
    }
  }

  const jobCount = db.prepare('SELECT COUNT(*) AS count FROM jobs').get().count;
  if (jobCount === 0) {
    const defaultJobs = [
      {
        title: 'HVAC / AC Technician',
        country: 'UAE',
        category: 'Technical & MEP',
        company_sector: 'Leading Facilities Management Co. (Dubai)',
        salary_range: '1,800 – 2,400 AED + Overtime',
        benefits: 'Free Accommodation, Transportation, Medical Insurance, 2-Year Contract',
        requirements: 'Min 3 years Gulf/India experience in split, chiller & package AC maintenance. Valid passport.',
        openings_count: 25,
        interview_date: '2026-12-18',
        interview_mode: 'Client Walk-in Interview',
        interview_location: 'Mumbai & Delhi Centers',
        status: 'urgent',
      },
      {
        title: 'Heavy Truck Driver (GCC License)',
        country: 'Saudi Arabia',
        category: 'Driving & Logistics',
        company_sector: 'Logistics & Transport Group (Riyadh / Dammam)',
        salary_range: '2,200 – 2,800 SAR + Trip Allowance',
        benefits: 'Accommodation, Medical, Iqama Provided by Company',
        requirements: 'Valid or expired GCC Heavy License preferred. Age 24–45 years.',
        openings_count: 40,
        interview_date: '2026-12-22',
        interview_mode: 'Direct Client Interview',
        interview_location: 'Crown Way Office, Mumbai',
        status: 'urgent',
      },
      {
        title: 'Industrial Electrician',
        country: 'Qatar',
        category: 'Construction & Engineering',
        company_sector: 'Infrastructure & Contracting LLC (Doha)',
        salary_range: '1,600 – 2,100 QAR + Food + OT',
        benefits: 'Free Food, Shared Accommodation, Transport, Annual Leave',
        requirements: 'ITI / Diploma preferred with 2+ years wiring, panel termination & cable tray experience.',
        openings_count: 30,
        interview_date: '2026-12-26',
        interview_mode: 'CV Selection + Zoom Interview',
        interview_location: 'Online / Mumbai',
        status: 'open',
      },
      {
        title: 'Restaurant Waiter & Steward',
        country: 'Oman',
        category: 'Hospitality & Catering',
        company_sector: '4-Star Hotel & Hospitality Group (Muscat)',
        salary_range: '140 – 180 OMR + Food & Stay',
        benefits: 'Duty Meals, Accommodation, Uniform, Service Charge',
        requirements: 'Good English communication, neat presentation, 1–3 years hotel/restaurant experience.',
        openings_count: 15,
        interview_date: '2026-12-29',
        interview_mode: 'Video Interview',
        interview_location: 'Online',
        status: 'open',
      },
      {
        title: 'Pipe Fabricator / TIG & Arc Welder',
        country: 'Kuwait',
        category: 'Oil & Gas',
        company_sector: 'Oilfield Maintenance Contractor',
        salary_range: '180 – 260 KWD + Overtime',
        benefits: 'Free Camp Accommodation, Food Allowance, Medical',
        requirements: 'Must pass 6G welding test or isometric drawing test. Gulf return preferred.',
        openings_count: 20,
        interview_date: '2027-01-05',
        interview_mode: 'Trade Test & Client Interview',
        interview_location: 'Mumbai Trade Center',
        status: 'open',
      },
    ];

    const insertJob = db.prepare(`
      INSERT INTO jobs (
        title, country, category, company_sector, salary_range, benefits,
        requirements, openings_count, interview_date, interview_mode, interview_location, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const j of defaultJobs) {
      insertJob.run(
        j.title, j.country, j.category, j.company_sector, j.salary_range, j.benefits,
        j.requirements, j.openings_count, j.interview_date, j.interview_mode, j.interview_location, j.status
      );
    }
  }

  // Ensure 4th-class & skilled trade vacancies exist for Worker, Fitter, Electrician, Carpenter, Plumber, Mason
  const tradeJobs = [
    {
      title: 'General Worker & Construction Helper',
      country: 'UAE',
      category: 'Worker / Helper',
      company_sector: 'Al Futtaim Contracting Co. (Dubai)',
      salary_range: '1,200 – 1,500 AED + Food + OT',
      benefits: 'Free Camp Accommodation, Duty Meals, Medical, Transport',
      requirements: 'Physically fit, age 20–42 years, freshers & Gulf return both welcome.',
      openings_count: 60,
      interview_date: '2026-12-28',
      interview_mode: 'Walk-in / Client Interview',
      interview_location: 'Mumbai & Lucknow Centers',
      status: 'urgent',
    },
    {
      title: 'Pipe & Steel Fitter',
      country: 'Saudi Arabia',
      category: 'Fitter',
      company_sector: 'Industrial Construction Co. (Jubail / Riyadh)',
      salary_range: '1,700 – 2,200 SAR + Overtime',
      benefits: 'Free Accommodation, Transport, Medical Insurance, Iqama',
      requirements: '2+ years experience in pipe/structural fitting & isometric reading.',
      openings_count: 35,
      interview_date: '2026-12-30',
      interview_mode: 'Direct Trade Test',
      interview_location: 'Crown Way Trade Center, Mumbai',
      status: 'urgent',
    },
    {
      title: 'Shuttering & Furniture Carpenter',
      country: 'UAE',
      category: 'Carpenter',
      company_sector: 'Emirates Civil & Interiors LLC (Abu Dhabi)',
      salary_range: '1,500 – 1,950 AED + OT',
      benefits: 'Free Accommodation, Transport, Overtime, 2-Year Contract',
      requirements: 'Min 2 years experience in shuttering, gypsum or furniture carpentry.',
      openings_count: 45,
      interview_date: '2027-01-03',
      interview_mode: 'Client Interview & Trade Test',
      interview_location: 'Mumbai & Delhi',
      status: 'open',
    },
    {
      title: 'Building Electrician',
      country: 'Qatar',
      category: 'Electrician',
      company_sector: 'Doha MEP Engineering WLL (Doha)',
      salary_range: '1,600 – 2,100 QAR + Food + OT',
      benefits: 'Free Food, Shared Room, Medical, Annual Ticket',
      requirements: '2+ years building wiring, DB dressing & conduit experience.',
      openings_count: 30,
      interview_date: '2027-01-04',
      interview_mode: 'Client Walk-in Interview',
      interview_location: 'Mumbai Office',
      status: 'urgent',
    },
    {
      title: 'Plumber & Sanitary Fitter',
      country: 'Oman',
      category: 'Plumber',
      company_sector: 'Muscat Facilities & Contracting (Muscat)',
      salary_range: '135 – 175 OMR + Food & Stay',
      benefits: 'Free Accommodation, Food Allowance, Medical',
      requirements: 'Experience in PVC/PPR piping, sanitary fittings & maintenance.',
      openings_count: 25,
      interview_date: '2027-01-06',
      interview_mode: 'CV Selection + Video Call',
      interview_location: 'Online / Mumbai',
      status: 'open',
    },
    {
      title: 'Block, Plaster & Tile Mason',
      country: 'Bahrain',
      category: 'Mason',
      company_sector: 'Gulf Civil Works SPC (Manama)',
      salary_range: '140 – 185 BHD + OT',
      benefits: 'Free Accommodation, Transport, Medical',
      requirements: 'Min 2 years masonry, block laying, plastering or tile fixing.',
      openings_count: 30,
      interview_date: '2027-01-08',
      interview_mode: 'Trade Test',
      interview_location: 'Mumbai Trade Center',
      status: 'open',
    },
  ];

  const checkJobTitle = db.prepare('SELECT id FROM jobs WHERE title = ?');
  const insertTradeJob = db.prepare(`
    INSERT INTO jobs (
      title, country, category, company_sector, salary_range, benefits,
      requirements, openings_count, interview_date, interview_mode, interview_location, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const tj of tradeJobs) {
    if (!checkJobTitle.get(tj.title)) {
      insertTradeJob.run(
        tj.title, tj.country, tj.category, tj.company_sector, tj.salary_range, tj.benefits,
        tj.requirements, tj.openings_count, tj.interview_date, tj.interview_mode, tj.interview_location, tj.status
      );
    }
  }

  const faqCount = db.prepare('SELECT COUNT(*) AS count FROM faqs').get().count;
  if (faqCount === 0) {
    const defaultFaqs = [
      {
        question: 'How do I apply for a Gulf job through Crown Way International?',
        answer: 'Go to the Vacancies page, select a suitable Gulf opening, and submit your details along with your CV. Our recruitment team will review your profile and contact you for interview scheduling.',
        sort_order: 1,
      },
      {
        question: 'Do you assist with both Work Visas and Tourist/Visit Visas?',
        answer: 'Yes. We provide complete support for Gulf Employment/Work Visa stamping as well as UAE, Saudi, Qatar, and Oman Visit/Tourist Visas.',
        sort_order: 2,
      },
      {
        question: 'Can you help if I do not have a passport or need renewal?',
        answer: 'Yes, our Passport Support desk assists with new passport applications, renewals, document checklists, and PSK appointment booking.',
        sort_order: 3,
      },
      {
        question: 'How are interviews conducted?',
        answer: 'Depending on the Gulf employer, interviews are conducted either in-person (Walk-in / Trade Test at our center) or via online video call after CV shortlisting.',
        sort_order: 4,
      },
    ];
    const insertFaq = db.prepare('INSERT INTO faqs (question, answer, is_active, sort_order) VALUES (?, ?, 1, ?)');
    for (const f of defaultFaqs) {
      insertFaq.run(f.question, f.answer, f.sort_order);
    }
  }

  const testimonialCount = db.prepare('SELECT COUNT(*) AS count FROM testimonials').get().count;
  if (testimonialCount === 0) {
    const defaultTestimonials = [
      {
        author_name: 'Imran Shaikh',
        role_or_country: 'HVAC Technician • Placed in Dubai, UAE',
        quote: 'Crown Way International guided me from my trade test to GAMCA medical and visa stamping without confusion. I joined my company in Dubai within 5 weeks.',
        rating: 5,
      },
      {
        author_name: 'Rajesh Kumar',
        role_or_country: 'Heavy Driver • Placed in Riyadh, Saudi Arabia',
        quote: 'Very transparent process. The interview details, salary terms, and flight schedule were shared clearly before departure.',
        rating: 5,
      },
      {
        author_name: 'Salman Ansari',
        role_or_country: 'Passport & Visit Visa Client',
        quote: 'Got my passport renewed and UAE visit visa processed quickly with complete documentation support from their desk.',
        rating: 5,
      },
    ];
    const insertTest = db.prepare(
      'INSERT INTO testimonials (author_name, role_or_country, quote, rating, is_active) VALUES (?, ?, ?, ?, 1)'
    );
    for (const t of defaultTestimonials) {
      insertTest.run(t.author_name, t.role_or_country, t.quote, t.rating);
    }
  }

  const trackingCount = db.prepare('SELECT COUNT(*) AS count FROM tracking_cases').get().count;
  if (trackingCount === 0) {
    const docsDir = path.resolve(process.cwd(), 'storage/documents');
    fs.mkdirSync(docsDir, { recursive: true });
    const samplePdfPath = path.join(docsDir, 'sample-uae-visa-CW-V-2026-0001.pdf');
    if (!fs.existsSync(samplePdfPath)) {
      const minimalPdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 130 >> stream
BT /F1 18 Tf 60 700 Td (CROWN WAY INTERNATIONAL - SAMPLE APPROVED VISA) Tj
0 -30 Td /F1 12 Tf (Serial: CW-V-2026-0001 | Applicant: Imran Shaikh | UAE) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000422 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
490
%%EOF`;
      fs.writeFileSync(samplePdfPath, minimalPdf, 'utf8');
    }

    const sampleCases = [
      {
        serial_number: 'CW-V-2026-0001',
        service_type: 'Visa',
        applicant_name: 'Imran Shaikh',
        phone: '+91 9876543210',
        email: 'imran.demo@example.com',
        country: 'UAE',
        current_stage: 'Visa Approved & Ready for Download',
        stage_step: 5,
        status_note: 'UAE Employment Visa stamped & verified. Complete 2-step Email OTP verification to download.',
        document_path: 'sample-uae-visa-CW-V-2026-0001.pdf',
        document_original_name: 'UAE-Visa-CW-V-2026-0001.pdf',
        is_download_ready: 1,
        timeline: [
          { stage: 'Application Received', note: 'Submitted at Crown Way Visa Desk', date: '2026-11-20 11:00' },
          { stage: 'Documents Verified', note: 'Passport & offer letter checked', date: '2026-11-22 15:30' },
          { stage: 'Medical & Biometrics', note: 'GAMCA medical fit report received', date: '2026-11-26 10:15' },
          { stage: 'Embassy / MOHRE Processing', note: 'Visa file in progress', date: '2026-12-01 14:20' },
          { stage: 'Visa Approved & Ready for Download', note: 'Approved e-Visa uploaded for 2-step download', date: '2026-12-05 17:00' },
        ],
      },
      {
        serial_number: 'CW-P-2026-0001',
        service_type: 'Passport',
        applicant_name: 'Salman Ansari',
        phone: '+91 9822011223',
        email: 'salman.demo@example.com',
        country: 'India (PSK Mumbai)',
        current_stage: 'Police Verification / Processing',
        stage_step: 4,
        status_note: 'PSK appointment completed. Currently under police verification stage.',
        document_path: '',
        document_original_name: '',
        is_download_ready: 0,
        timeline: [
          { stage: 'Request Received', note: 'Passport renewal request logged', date: '2026-11-28 12:00' },
          { stage: 'Document Check', note: 'Aadhaar & old passport verified', date: '2026-11-29 16:00' },
          { stage: 'PSK Appointment Scheduled', note: 'Appointment completed at Mumbai PSK', date: '2026-12-02 10:30' },
          { stage: 'Police Verification / Processing', note: 'File forwarded for verification', date: '2026-12-04 09:45' },
        ],
      },
      {
        serial_number: 'CW-T-2026-0001',
        service_type: 'Travel',
        applicant_name: 'Rajesh Kumar',
        phone: '+91 9811223344',
        email: 'rajesh.demo@example.com',
        country: 'Saudi Arabia',
        current_stage: 'Emigration / Clearance',
        stage_step: 3,
        status_note: 'Flight seat blocked for Riyadh. Emigration clearance under process.',
        document_path: '',
        document_original_name: '',
        is_download_ready: 0,
        timeline: [
          { stage: 'Booking Requested', note: 'Travel & deployment request opened', date: '2026-12-01 13:15' },
          { stage: 'Itinerary & Fare Confirmed', note: 'Mumbai to Riyadh itinerary confirmed', date: '2026-12-03 11:40' },
          { stage: 'Emigration / Clearance', note: 'Final travel clearance in progress', date: '2026-12-05 18:10' },
        ],
      },
    ];

    const insertCase = db.prepare(`
      INSERT INTO tracking_cases (
        serial_number, service_type, applicant_name, phone, email, country,
        current_stage, stage_step, status_note, document_path, document_original_name,
        is_download_ready, timeline_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of sampleCases) {
      insertCase.run(
        c.serial_number,
        c.service_type,
        c.applicant_name,
        c.phone,
        c.email,
        c.country,
        c.current_stage,
        c.stage_step,
        c.status_note,
        c.document_path,
        c.document_original_name,
        c.is_download_ready,
        JSON.stringify(c.timeline)
      );
    }
  }

  const certCount = db.prepare('SELECT COUNT(*) AS count FROM company_documents').get().count;
  if (certCount === 0) {
    const certsDir = path.resolve(process.cwd(), 'uploads/certificates');
    fs.mkdirSync(certsDir, { recursive: true });
    const makeSampleCert = (filename, titleLine, regLine) => {
      const fullPath = path.join(certsDir, filename);
      if (!fs.existsSync(fullPath)) {
        const pdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 160 >> stream
BT /F1 16 Tf 50 700 Td (CROWN WAY INTERNATIONAL - VERIFIED REGISTRATION) Tj
0 -30 Td /F1 12 Tf (${titleLine}) Tj
0 -24 Td (${regLine}) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000450 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
518
%%EOF`;
        fs.writeFileSync(fullPath, pdf, 'utf8');
      }
      return `/uploads/certificates/${filename}`;
    };

    const defaults = [
      {
        title: 'MSME / Udyam Registration Certificate',
        doc_type: 'MSME',
        registration_number: 'UDYAM-MH-19-0000000 (Update in Admin)',
        issued_by: 'Ministry of Micro, Small & Medium Enterprises, Govt. of India',
        file_path: makeSampleCert('sample-msme.pdf', 'MSME / Udyam Certificate', 'Crown Way International'),
        file_original_name: 'CrownWay-MSME-Certificate.pdf',
        sort_order: 1,
      },
      {
        title: 'Certificate of Incorporation (COI)',
        doc_type: 'COI',
        registration_number: 'CIN: U74999MH2026PTC000000 (Update in Admin)',
        issued_by: 'Ministry of Corporate Affairs (MCA), Govt. of India',
        file_path: makeSampleCert('sample-coi.pdf', 'Certificate of Incorporation', 'Crown Way International'),
        file_original_name: 'CrownWay-COI-Certificate.pdf',
        sort_order: 2,
      },
      {
        title: 'GST Registration Certificate',
        doc_type: 'GST',
        registration_number: 'GSTIN: 27AAAAA0000A1Z5 (Update in Admin)',
        issued_by: 'Goods & Services Tax Network, Govt. of India',
        file_path: makeSampleCert('sample-gst.pdf', 'GST Registration Certificate', 'Crown Way International'),
        file_original_name: 'CrownWay-GST-Certificate.pdf',
        sort_order: 3,
      },
    ];

    const insertDoc = db.prepare(`
      INSERT INTO company_documents (
        title, doc_type, registration_number, issued_by, file_path, file_original_name, is_active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `);
    for (const d of defaults) {
      insertDoc.run(
        d.title,
        d.doc_type,
        d.registration_number,
        d.issued_by,
        d.file_path,
        d.file_original_name,
        d.sort_order
      );
    }
  }

  // Ensure ISO 9001 record exists so Admin can manage MSME, GST & ISO 9001 numbers
  const existingIso = db.prepare("SELECT id FROM company_documents WHERE doc_type = 'ISO'").get();
  if (!existingIso) {
    db.prepare(`
      INSERT INTO company_documents (
        title, doc_type, registration_number, issued_by, file_path, file_original_name, is_active, sort_order
      ) VALUES (?, ?, ?, ?, '', '', 1, 4)
    `).run(
      'ISO 9001 Certified',
      'ISO',
      'ISO-9001:2015 (Update in Admin)',
      'International Organization for Standardization'
    );
  }
}

module.exports = { seedIfEmpty };
