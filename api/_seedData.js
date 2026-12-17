// Full seed data extracted directly from index.html
const projects = [
  {
    title: 'Laci — Offline Personal Vault & Encrypted Notes App',
    category: 'fullstack',
    chip: 'Mobile Vault & Security',
    description: 'Offline-first React Native mobile vault for storing personal records, credentials, bank accounts, cards, and structured notes. Secured with a 6-digit PIN & biometrics, local AES-256-GCM encryption + native Android PBKDF2-HMAC-SHA256 (80,000 iterations), custom categories, auto-lock, screenshot protection, encrypted .laci backups, and bulk CSV import.',
    tags: 'React Native, Expo, TypeScript, AES-256-GCM',
    image: 'images/laci-vault.webp',
    order_index: 0
  },
  {
    title: 'SplitStruk — AI Receipt OCR & Precision Split-Bill PWA',
    category: 'fullstack enterprise',
    chip: 'AI OCR & Fintech PWA',
    description: 'Mobile-first PWA for scanning retail and restaurant receipts using hybrid Gemini Vision + local Tesseract.js OCR. Supports line-item, tax, and discount editing, multi-person integer IDR split calculations with zero Rp1 rounding discrepancy, payment status tracking, QRIS uploads, and shareable WhatsApp bill summaries.',
    tags: 'Next.js, Gemini Vision, Tesseract.js, SQLite',
    image: 'images/splitstruk.webp',
    order_index: 1
  },
  {
    title: 'Abangku Driver — Office Group Ordering PWA & Live Tracking',
    category: 'fullstack enterprise',
    chip: 'PWA & Live Maps',
    description: 'Mobile-first group ordering PWA managing two daily office meal and errand sessions across two drivers. Features automatic merchant batching, direct merchant QRIS distribution, bulk pricing with price memory, live Leaflet GPS driver tracking, session notifications, and an operations admin panel.',
    tags: 'Next.js, Tailwind CSS, SQLite, Leaflet GPS',
    image: 'images/abangku-driver.webp',
    order_index: 2
  },
  {
    title: 'JasaKita — On-Demand Service Marketplace & Bidding',
    category: 'fullstack enterprise',
    chip: 'Marketplace & Mobile',
    description: 'On-demand service marketplace featuring structured customer requests and real-time partner price bidding over WebSockets, integrated with Android apps for both customers and service partners.',
    tags: 'Laravel, Livewire Flux, Pusher JS, Capacitor',
    image: 'images/jasakita.webp',
    order_index: 3
  },
  {
    title: 'MuslimApps — Islamic Companion & Quranic Mobile App',
    category: 'fullstack',
    chip: 'Mobile & API Integration',
    description: 'Mobile Islamic companion delivering Kemenag-calibrated prayer schedules, Qibla compass, digital tasbih, and the complete 114-surah Quran with transliteration, Indonesian/English translation, and audio recitation via REST APIs.',
    tags: 'React Native, Capacitor, RESTful API, Mobile App',
    image: 'images/muslimapps.webp',
    order_index: 4
  },
  {
    title: 'JukutTaman (SiJukut) — Lawn Supply & Dynamic Cost Estimator',
    category: 'fullstack enterprise',
    chip: 'E-Commerce & Tool',
    description: 'E-commerce storefront and interactive lawn installation cost estimator with dynamic area sliders, grass variety selection, labor calculation, and direct WhatsApp order checkout.',
    tags: 'Laravel, Next.js, Tailwind CSS, WhatsApp API',
    image: 'images/sijukut.webp',
    order_index: 5
  },
  {
    title: 'Siarvi — National Dengue Surveillance Platform (Kemenkes RI)',
    category: 'healthtech',
    chip: 'Gov / Healthtech',
    description: 'Nationwide epidemiological surveillance platform for the Ministry of Health of Indonesia (Kemenkes RI) to monitor, map, and control Arbovirosis (dengue) outbreaks across regional health offices.',
    tags: 'CakePHP, MySQL, GIS Mapping',
    image: 'images/siarvi.webp',
    order_index: 6
  },
  {
    title: 'SiPTM — Non-Communicable Disease Risk Monitoring',
    category: 'healthtech',
    chip: 'Gov / Healthtech',
    description: 'Regional health screening and surveillance system tracking diabetes, hypertension, and non-communicable disease risk factors across integrated community health centers (Puskesmas).',
    tags: 'CakePHP, MySQL, Health Analytics',
    image: 'images/siptm.webp',
    order_index: 7
  },
  {
    title: 'FieldTrack — Team Task & Operations Hub',
    category: 'fullstack',
    chip: 'SaaS / Fullstack',
    description: 'Collaborative task and field operations management platform with real-time Kanban boards, activity time tracking, and role-based access control.',
    tags: 'Next.js, AdonisJS, TypeScript, PostgreSQL',
    image: 'images/fieldtrack.webp',
    order_index: 8
  },
  {
    title: 'Farmalkes — Electronic Indonesian Pharmacopoeia Portal',
    category: 'healthtech',
    chip: 'Gov / Standards',
    description: 'Official digital publication and regulatory archive portal for pharmaceutical quality standards and raw material monographs under the Ministry of Health of Indonesia.',
    tags: 'CakePHP, PostgreSQL, Document Archive',
    image: 'images/farmakope.webp',
    order_index: 9
  },
  {
    title: 'E-FILCA — National Helminthiasis Mass-Drug Aggregation',
    category: 'healthtech',
    chip: 'Gov / Health',
    description: 'National reporting and data-validation platform aggregating preventive mass drug administration (POPM) coverage for school-age helminthiasis interventions.',
    tags: 'Laravel, MySQL, Data Validation',
    image: 'images/efilca.webp',
    order_index: 10
  },
  {
    title: 'Cafe Cashier & Ingredient Inventory POS',
    category: 'enterprise',
    chip: 'Retail POS',
    description: 'Coffee shop point-of-sale system featuring automated recipe-level raw ingredient stock deduction, kitchen order display, thermal receipt printing, and daily revenue reconciliation.',
    tags: 'Laravel, MySQL, Thermal Print',
    image: 'images/cafe.webp',
    order_index: 11
  },
  {
    title: 'Inalog — Enterprise Warehouse & Logistics System',
    category: 'enterprise',
    chip: 'Logistics',
    description: 'Enterprise warehouse management system tracking stock movements, equipment maintenance lifecycles, item scanning, and multi-stage requisition approvals.',
    tags: 'CakePHP, MySQL, Asset Tracking',
    image: 'images/inalog.webp',
    order_index: 12
  },
  {
    title: 'Public & Student Grievance Ticketing Portal',
    category: 'fullstack',
    chip: 'Public Service',
    description: 'Transparent public grievance and aspiration portal with real-time ticket status tracking, encrypted document attachments, and a moderation workflow dashboard.',
    tags: 'Laravel, MySQL, Ticketing',
    image: 'images/pemas-2.webp',
    order_index: 13
  },
  {
    title: 'Barbershop POS, Queue & Staff Commission System',
    category: 'enterprise',
    chip: 'Retail POS',
    description: 'Multi-service barbershop point-of-sale system managing live chair queues, automated barber commission calculations, and end-of-day financial summaries.',
    tags: 'PHP, MySQL, Commission Engine',
    image: 'images/barber.webp',
    order_index: 14
  },
  {
    title: 'Digital Library Circulation & Barcode System',
    category: 'enterprise',
    chip: 'Info System',
    description: 'Library catalog and circulation management system with barcode member cards, borrowing/return workflows, and automated overdue fine calculation.',
    tags: 'Laravel, MySQL, Barcode Scan',
    image: 'images/perpus.webp',
    order_index: 15
  }
];

const hero = {
  roleTag: 'Software Engineer',
  locationTag: 'Bogor, ID · UTC+7',
  headingLine1: 'Pajar',
  headingLine2: 'Software Engineer building reliable enterprise web systems.',
  intro: '3+ years of experience developing and maintaining production applications across retail E-Commerce, ERP, logistics, HRIS, and national healthcare systems — focused on query performance, data integrity, and maintainable code.',
  ctaText: 'View Selected Work',
  ctaLink: '#portfolio',
  metrics: [
    { val: '3+', lbl: 'Years Experience' },
    { val: '16+', lbl: 'Delivered Systems' },
    { val: '8+', lbl: 'Enterprise Modules' }
  ],
  tickerItems: 'Laravel, PHP, TypeScript, JavaScript, Node.js, Vue.js, React.js, Next.js, PostgreSQL, MySQL, Redis, Nginx, Sentry'
};

const about = {
  specSheet: [
    { k: 'Name', v: 'Pajar' },
    { k: 'Role', v: 'Software Engineer Specialist' },
    { k: 'Location', v: 'Bogor, West Java, ID' },
    { k: 'Experience', v: '3+ Years' },
    { k: 'Focus', v: 'Enterprise Web, Query Optimization, Production Debugging' },
    { k: 'Availability', v: 'Open to WFO — Jabodetabek' }
  ],
  cvLink: 'assets/CV_Pajar_Software_Engineer.pdf',
  aboutLead: 'Software Engineer with 3+ years of experience building and maintaining enterprise web applications for retail, ERP, logistics, HRIS, and government systems.',
  aboutSub: 'Working across Laravel, Node.js, Vue.js, React.js, and Next.js with a strong focus on database query performance, defensive data handling, and live-system troubleshooting. I collaborate directly with operational and business teams to turn slow or brittle workflows into dependable production software.'
};

const services = [
  {
    title: 'Backend & API Engineering',
    description: 'Designing maintainable REST APIs, asynchronous job pipelines, authentication flows, and relational database schemas tuned for high-volume transactional workloads.',
    tags: 'Laravel, PHP, Node.js, PostgreSQL, MySQL, Redis',
    image: 'images/siarvi.webp',
    order_index: 0
  },
  {
    title: 'Enterprise ERP, POS & E-Commerce',
    description: 'Building and troubleshooting complex ordering flows, invoicing modules, inventory deduction engines, supplier ledgers, and real-time operational dashboards.',
    tags: 'Laravel, Vue.js, Angular, Next.js, WebSocket, Sentry',
    image: 'images/fieldtrack.webp',
    order_index: 1
  },
  {
    title: 'Public-Sector & Healthcare Platforms',
    description: 'Delivering nationwide epidemiological surveillance, mass-intervention reporting, and logistics systems with multi-tier regional access and strict data validation.',
    tags: 'Laravel, CakePHP, MySQL, GIS, Data Validation',
    image: 'images/siptm.webp',
    order_index: 2
  }
];

const experiences = [
  {
    company: 'Alturian',
    company_period: 'Jun 2024 – Present',
    role_title: 'Software Engineer Specialist',
    role_period: 'Apr 2026 – Present',
    stack: 'Stack: Laravel, PHP, Vue.js, Angular, WebSocket, Sentry, Git',
    bullets: JSON.stringify([
      'Own complex issues and enhancements across E-Commerce, ERP, Merchandising, and HRIS systems, with primary ownership of E-Commerce.',
      'Resolved and enhanced 29 E-Commerce issues within 5 working days, covering complex ordering flows and improving production readiness ahead of schedule.',
      'Contribute to major retail projects serving operations in Japan, Myanmar, and Indonesia.',
      'Automate manual operational processes to improve efficiency across business workflows.',
      'Analyze complex business and technical cases, recommend implementation approaches, and mentor junior developers on code quality and safer solutions.',
      'Provide debugging and troubleshooting support for live systems in collaboration with business users.'
    ]),
    order_index: 0
  },
  {
    company: 'Alturian',
    company_period: 'Jun 2024 – Present',
    role_title: 'Software Engineer',
    role_period: 'Apr 2025 – Mar 2026',
    stack: 'Stack: Laravel, PHP, Vue.js, Angular, Redis, PostgreSQL, Frontend UI integration',
    bullets: JSON.stringify([
      'Primary developer for 8 major modules and support for 2 more across Invoicing, Supplier Deposit, Supplier Loan, and ERP systems.',
      'Optimized a report query over approximately 24 million invoice-item records, reducing execution time from about 192 seconds to 8-12 seconds.',
      'Refactored existing modules for readability and maintainability, so other developers can continue and extend them faster.',
      'Introduced safer coding practices for model relationships and data access, preventing runtime errors when related data is missing.',
      'Moved heavy export operations to asynchronous Laravel Jobs, keeping the application responsive during long-running processes.'
    ]),
    order_index: 1
  },
  {
    company: 'Alturian',
    company_period: 'Jun 2024 – Present',
    role_title: 'Junior Software Engineer',
    role_period: 'Jun 2024 – Mar 2025',
    stack: 'Stack: Laravel, Angular, Vue.js, WebSocket, Sentry, SQL',
    bullets: JSON.stringify([
      'Maintained and enhanced an ordering system used by approximately 400-500 users with Laravel, Angular, and Vue.js.',
      'Replaced long polling with WebSocket-based communication in Live Chat and Call features for more efficient real-time interaction.',
      'Investigated and resolved HTTP 500 errors, application errors, and business-logic issues across ordering workflows.',
      'Improved reliability with safer try-catch error handling and Sentry for error tracking and monitoring.',
      'Delivered bug fixes and feature requests on a regular basis, supporting continuous improvement of the ordering platform.',
      'Employee of the Month: August 2024 and January 2025.'
    ]),
    order_index: 2
  },
  {
    company: 'PT Zamasco Mitra Solusindo',
    company_period: 'Jun 2023 – May 2024',
    role_title: 'Fullstack Developer',
    role_period: 'Jun 2023 – May 2024',
    stack: 'Stack: Laravel, PHP, Redis, REST API, SQL',
    bullets: JSON.stringify([
      'Primary developer of a Warehouse Management System (WMS) supporting nationwide logistics operations for BNPB, covering courier management, item scanning, shipment tracking, inventory, and stock replenishment.',
      'Optimized database queries and data upload processes for nationwide inventory data and high-volume concurrent uploads from Ministry users.',
      'Integrated REST/JSON APIs with BNPB monitoring systems to provide equipment monitoring dashboards.',
      'Built a disease reporting information system for the Ministry of Health (dengue fever and helminthiasis) with dashboards, reporting workflows, and offline data entry, processing about 15,000 reports per month.',
      'Strengthened application security after identifying SQL injection risks, by improving validation and data handling across the codebase.',
      'Deployed applications to servers and maintained infrastructure using Redis and server-side configuration.',
      'Co-developed a real-time vote-recording application for a political organization using Laravel, with secure storage and real-time processing of voting data.'
    ]),
    order_index: 3
  },
  {
    company: 'PT Immobi Solusi Prima',
    company_period: 'Jul 2022 – Jan 2023',
    role_title: 'Backend Developer (Internship)',
    role_period: 'Jul 2022 – Jan 2023',
    stack: 'Stack: Node.js, AdonisJS, Express.js, Next.js, PostgreSQL, Nginx, Git, CI/CD',
    bullets: JSON.stringify([
      'Built and maintained 10-15 REST API endpoints (JSON) for an internal Task Management System used by 10-50 users: authentication, Kanban CRUD, dashboard, and master data.',
      'Optimized retrieval of the latest Kanban state, cutting response time from about 2 seconds to milliseconds in the tested implementation.',
      'Contributed to the backend of an ERP invoicing module.',
      'Supported staging and production deployments and resolved deployment issues within the same working day.'
    ]),
    order_index: 4
  }
];

const experience_meta = {
  education: [
    { name: 'University of Siber Asia', detail: "Bachelor's Degree (S1) in Information System — Jan 2025 – Present (Currently Enrolled)" },
    { name: 'Wikrama Vocational High School', detail: 'Software Engineering — Jul 2020 – May 2023' }
  ],
  certifications: [
    { name: 'BNSP', detail: 'Software Engineering' },
    { name: 'Certiport', detail: 'IT Specialist' },
    { name: 'Employee of the Month', detail: 'Alturian — August 2024 & January 2025' },
    { name: 'Internship Certificate', detail: 'PT Immobi Solusi Prima' }
  ],
  languages: 'Languages: Indonesian — C1 Advanced | English — B1 Intermediate'
};

const contact = {
  heading: 'Get in Touch',
  desc: 'Open to full-time Software Engineer roles (WFO Jabodetabek) and backend or fullstack engineering engagements.',
  email: 'pajarr2302@gmail.com',
  github: 'https://github.com/pajarrrs',
  linkedin: 'https://www.linkedin.com/in/pajar-09a1a023b/',
  cvLink: 'assets/CV_Pajar_Software_Engineer.pdf',
  location: 'Bogor, ID',
  locationUrl: 'https://maps.app.goo.gl/Sb3VEU3VkPKwnbyFA'
};

module.exports = {
  projects,
  hero,
  about,
  services,
  experiences,
  experience_meta,
  contact
};
