// data/portfolio.js
// SINGLE SOURCE OF TRUTH for static fallback & Supabase seed data.
// Grounded strictly in verified CV & project facts.

import { defaultPortrait, portraitEdition } from "../lib/portfolioPortraits.mjs";

export const profile = {
  name: "Imam Mahmuda",
  email: "imammahmuda1812@gmail.com",
  location: "Padang, Sumatra Barat",
  location_en: "Padang, West Sumatra",
  headline: "Lulusan Teknologi Rekayasa Perangkat Lunak",
  headline_en: "Software Engineering Technology Graduate",
  valueProposition:
    "Saya merancang dan membangun aplikasi web, dari memetakan kebutuhan pengguna hingga menguji fitur sebelum dirilis.",
  valueProposition_en:
    "I design and build web applications, from mapping user requirements to testing features before release.",
  about:
    "Saya lulusan D4 Teknologi Rekayasa Perangkat Lunak dari Politeknik Negeri Padang. Saat magang di PT Inovindo Digital Media, saya memimpin tim beranggotakan tiga orang untuk membangun platform kelas daring.\n\nSaya merancang basis data dan menguji alur pembelian kelas melalui Midtrans, mulai dari memilih kelas hingga membuka materi setelah pembayaran.",
  about_en:
    "I graduated from Politeknik Negeri Padang with a degree in Software Engineering Technology. During my internship at PT Inovindo Digital Media, I led a team of three building an online learning platform.\n\nI designed the database and tested the purchase flow, from choosing a course and paying through Midtrans to opening the course materials.",
  photo: defaultPortrait,
  photoEdition: portraitEdition,
  cvPath: "/cv/imam-mahmuda-programmer.pdf",
  cvRoles: [
    {
      id: "programmer",
      label: "Programmer",
      label_en: "Programmer",
      path: "/cv/imam-mahmuda-programmer.pdf",
      available: true,
    },
    {
      id: "system-analyst",
      label: "System Analyst",
      label_en: "System Analyst",
      path: "/cv/imam-mahmuda-system-analyst.pdf",
      available: true,
    },
    {
      id: "quality-assurance",
      label: "Quality Assurance",
      label_en: "Quality Assurance",
      path: "/cv/imam-mahmuda-quality-assurance.pdf",
      available: true,
    },
    {
      id: "it-support",
      label: "IT Support / IT Staff",
      label_en: "IT Support / IT Staff",
      path: "/cv/imam-mahmuda-it-support.pdf",
      available: true,
    },
    {
      id: "digital-marketing",
      label: "Digital Marketing",
      label_en: "Digital Marketing",
      path: "/cv/imam-mahmuda-digital-marketing.pdf",
      available: true,
    },
  ],
  proofChips: [
    "S.Tr.Kom 2026 · IPK 3.40",
    "Analisis Sistem & ERD",
    "Laravel · Next.js · SQL",
    "48 Skenario Uji",
  ],
  proofChips_en: [
    "S.Tr.Kom 2026 · GPA 3.40",
    "System Analysis & ERD",
    "Laravel · Next.js · SQL",
    "48 Test Scenarios",
  ],
  roles: ["Web Developer & System Analyst"],
  focusAreas: [
    "Analisis Kebutuhan & Desain Sistem (SDLC, ERD, UML)",
    "Pengembangan Web Full-Stack (Laravel, Next.js, NestJS)",
    "Pengujian Kualitas & API (Black Box, Regression, Postman)",
  ],
  focusAreas_en: [
    "Requirements & System Design (SDLC, ERD, UML)",
    "Full-Stack Web Development (Laravel, Next.js, NestJS)",
    "QA & API Testing (Black Box, Regression, Postman)",
  ],
};

export const education = [
  {
    id: 1,
    institution: "Politeknik Negeri Padang",
    period: "2022 - 2026",
    period_en: "2022 - 2026",
    major: "D4 Teknologi Rekayasa Perangkat Lunak (S.Tr.Kom)",
    major_en: "D4 Software Engineering Technology (S.Tr.Kom)",
    faculty: "Jurusan Teknologi Informasi",
    faculty_en: "Information Technology Department",
    gpa: "3.40",
    coursework: [
      "Software Requirements Engineering",
      "Data Warehouse & Business Intelligence",
      "Capstone Project",
      "Final Project (Tugas Akhir)",
      "Jaringan Komputer (pembuatan kabel LAN & konfigurasi switch)",
    ],
    coursework_en: [
      "Software Requirements Engineering",
      "Data Warehouse & Business Intelligence",
      "Capstone Project",
      "Final Project",
      "Networking (LAN cabling & switch configuration)",
    ],
  },
];

export const achievements = [
  {
    id: 1,
    title: "Pertukaran Mahasiswa Merdeka (MBKM)",
    title_en: "Pertukaran Mahasiswa Merdeka (MBKM) Student Exchange",
    institution: "Universitas Padjadjaran",
    period: "Februari 2024 – Juni 2024",
    period_en: "Feb 2024 – Jun 2024",
    description:
      "Berkolaborasi bersama mahasiswa dari berbagai daerah di Indonesia dalam program pertukaran nasional, memperkuat komunikasi lintas budaya dan kerja tim.",
    description_en:
      "Collaborated with students from diverse regions of Indonesia in a national student exchange program, strengthening cross-cultural communication and teamwork.",
  },
  {
    id: 2,
    title: "Sidang Tugas Akhir Sistem BI Ulasan Wisata",
    title_en: "Final Project Defense — Tourism Review BI System",
    institution: "Politeknik Negeri Padang",
    period: "24 Agustus 2026",
    period_en: "24 Aug 2026",
    description:
      "Mempresentasikan sistem Business Intelligence multi-platform dengan akurasi IndoBERTweet 90,61% (macro F1 0,9071) dan 97,49% dari 12.504 ulasan terpetakan ke 52 topik valid.",
    description_en:
      "Defended a multi-platform Business Intelligence system achieving 90.61% IndoBERTweet accuracy (0.9071 macro F1-score) with 97.49% of 12,504 reviews assigned to 52 valid topics.",
  },
];

export const certifications = [
  {
    id: 1,
    field: "Pemasaran Digital",
    field_en: "Digital Marketing",
    image: "/certificates/bnsp-digital-marketing.webp",
    appendixImage: "/certificates/bnsp-digital-marketing-appendix.webp",
    name: "Sertifikat Kompetensi BNSP — AI-Based Digital Marketing (Advertising)",
    name_en: "BNSP Competency Certificate — AI-Based Digital Marketing (Advertising)",
    issuer: "LSP Digital Marketing Indonesia",
    issuedDate: "17 September 2026",
    issuedDate_en: "17 Sep 2026",
    validity: "Berlaku 3 tahun",
    validity_en: "Valid 3 years",
    certificateUrl: "https://storage.googleapis.com/lsp-students/dokumen-lspdmi/scan-sertifikat/IMAM_MAHMUDA_73100_2431_3_0021950_2026.pdf?v=1793970665769",
  },
];

export const experiences = [
  {
    id: 1,
    date: "2025 – Agustus 2026",
    date_en: "2025 – Aug 2026",
    title: "Pengembang Sistem & Analis (Tugas Akhir)",
    title_en: "System Analyst & Full-Stack Developer (Final Project)",
    subtitle: "Politeknik Negeri Padang · Sidang 24 Agu 2026",
    subtitle_en: "Politeknik Negeri Padang · Defense 24 Aug 2026",
    description:
      "Merancang dan membangun sistem Business Intelligence multi-platform untuk ulasan destinasi wisata (Next.js web dashboard, aplikasi mobile Flutter, backend NestJS; backend di Railway, frontend di Vercel) menggunakan SDLC Waterfall, user stories, diagram UML/ERD di Draw.io, 48 skenario black box testing, regression testing, serta analisis sentimen IndoBERTweet (90,61% akurasi) dan pemodelan topik BERTopic (52 topik valid).",
    description_en:
      "Designed and built a multi-platform Business Intelligence system for tourism destination reviews (Next.js web dashboard, Flutter mobile app, NestJS backend; backend on Railway, frontend on Vercel) using Waterfall SDLC, user stories, Draw.io UML/ERD diagrams, 48 black box test scenarios, regression testing, and IndoBERTweet sentiment analysis (90.61% accuracy) + BERTopic modeling (52 valid topics).",
    bullets: [
      "Menerapkan SDLC Waterfall dengan user stories, flowchart, use case, sequence diagram (Draw.io), class diagram, dan ERD untuk dua peran (traveler & admin).",
      "Membangun web dashboard (Next.js), aplikasi mobile (Flutter), dan backend API (NestJS) yang di-deploy ke Vercel dan Railway.",
      "Menjalankan 48 skenario black box testing (22 traveler web, 20 admin web, 6 mobile) serta regression testing.",
      "Mengintegrasikan IndoBERTweet (akurasi 90,61%, macro F1 0,9071) dan BERTopic (97,49% dari 12.504 ulasan ke 52 topik valid).",
    ],
    bullets_en: [
      "Applied Waterfall SDLC with user stories, flowcharts, use case & sequence diagrams (Draw.io), class diagram, and ERD for two roles (traveler & admin).",
      "Built the web dashboard (Next.js), mobile app (Flutter), and backend API (NestJS), deployed on Vercel and Railway.",
      "Executed 48 black box test scenarios (22 traveler web, 20 admin web, 6 mobile) plus regression testing.",
      "Integrated IndoBERTweet sentiment analysis (90.61% accuracy, 0.9071 macro F1) and BERTopic (97.49% of 12,504 reviews across 52 valid topics).",
    ],
    type: "project",
  },
  {
    id: 2,
    date: "Agustus 2025 – Desember 2025",
    date_en: "Aug 2025 – Dec 2025",
    title: "Web Developer Intern (Team Leader)",
    title_en: "Web Developer Intern (Team Leader)",
    subtitle: "PT Inovindo Digital Media · 5 Bulan",
    subtitle_en: "PT Inovindo Digital Media · 5 Months",
    description:
      "Memimpin tim 3 orang dalam membangun Learning Management System (LMS) berbasis Laravel, Filament, Next.js, dan MySQL dengan integrasi pembayaran Midtrans, desain ERD di Lucidchart, evaluasi mingguan bersama mentor, serta pengujian penuh termasuk alur pembayaran, API di Postman, regression testing, dan pelacakan bug di Trello.",
    description_en:
      "Led a 3-person team building a Learning Management System (LMS) using Laravel, Filament, Next.js, and MySQL with Midtrans payment integration, ERD design in Lucidchart, roughly weekly mentor end-user evaluations, and full feature, payment flow, Postman API, and regression testing tracked in Trello.",
    bullets: [
      "Team Leader untuk tim beranggotakan 3 orang dalam pengembangan Learning Management System (LMS).",
      "Merancang struktur basis data relasional menggunakan ERD di Lucidchart dan mengimplementasikan backend/admin (Laravel, Filament, MySQL) serta frontend (Next.js) dengan Midtrans.",
      "Mengikuti sesi evaluasi rutin hampir setiap minggu di mana mentor menguji setiap fitur sebagai end user.",
      "Menguji seluruh fitur termasuk alur pembayaran, pengujian API dengan Postman, regression testing, serta mencatat bug dan revisi di Trello.",
    ],
    bullets_en: [
      "Team Leader of a 3-person team building a Learning Management System (LMS).",
      "Designed the relational database with an ERD in Lucidchart and built the application using Laravel, Filament, Next.js, MySQL, and Midtrans payment integration.",
      "Participated in roughly weekly evaluation sessions where the mentor tested each feature as the end user.",
      "Tested all features including the payment flow, ran API tests with Postman and regression testing, and logged bugs and revisions in Trello.",
    ],
    type: "work",
  },
];

export const skillCategories = [
  {
    id: "analysis", color:"#cb5024", projectIds:[1],
    description:"Analisis kebutuhan, diagram UML, model data, dan alur pengguna.",
    description_en:"Requirements, UML diagrams, data models and user flows.",
    title: "Analisis & Desain Sistem",
    title_en: "System Analysis & Design",
    items: [
      { name: "SDLC (Waterfall)" },
      { name: "Requirement Analysis" },
      { name: "User Stories" },
      { name: "Use Case & Sequence Diagram" },
      { name: "Class Diagram & ERD" },
      { name: "Flowchart" },
      { name: "Wireframing (Figma)" },
      { name: "Draw.io" },
      { name: "Lucidchart" },
    ],
  },
  {
    id: "database", color:"#8f6a39", projectIds:[3],
    description:"Perancangan basis data relasional, MySQL, dan PostgreSQL.",
    description_en:"Relational database design, MySQL and PostgreSQL.",
    title: "Basis Data & BI",
    title_en: "Database & BI",
    items: [
      { name: "SQL (MySQL)" },
      { name: "PostgreSQL" },
      { name: "Tableau", note: "Perkuliahan", note_en: "Coursework only" },
      { name: "Looker Studio", note: "Perkuliahan", note_en: "Coursework only" },
    ],
  },
  {
    id: "development", color:"#39749c", projectIds:[3],
    description:"Pengembangan web, aplikasi seluler, dan integrasi API.",
    description_en:"Web development, mobile apps and API integration.",
    title: "Pengembangan Aplikasi",
    title_en: "Development",
    items: [
      { name: "Laravel" },
      { name: "Filament" },
      { name: "Next.js" },
      { name: "NestJS" },
      { name: "React" },
      { name: "Flutter" },
      { name: "PHP" },
      { name: "REST API" },
      { name: "Midtrans" },
    ],
  },
  {
    id: "data-ai", title:"Data & AI", title_en:"Data & AI",
    description:"Klasifikasi sentimen dan pengelompokan topik ulasan wisata.",
    description_en:"Sentiment classification and topic modelling for tourism reviews.",
    items:["Python","FastAPI","IndoBERTweet","BERTopic"].map(name=>({name})),
    projectIds:[1],color:"#358878",
  },
  {
    id: "testing", visible:false,
    title: "Pengujian & QA",
    title_en: "Testing & QA",
    items: [
      { name: "Black Box Testing" },
      { name: "Regression Testing" },
      { name: "API Testing (Postman)" },
    ],
  },
  {
    id: "tools",
    title: "Alat & Deployment",
    title_en: "Tools & Deployment",
    items: [
      { name: "GitHub" },
      { name: "Trello" },
      { name: "Excel" },
      { name: "Railway", note: "Deployment dasar", note_en: "Basic deployment" },
      { name: "Vercel", note: "Deployment dasar", note_en: "Basic deployment" },
    ],
  },
];

// Kept for backward compatibility with Admin TechStackEditor
export const techStack = [
  { id: 1, name: "Laravel", image: "/laravel-logo.png" },
  { id: 2, name: "Next.js", image: "/nextjs-logo.svg" },
  { id: 3, name: "React", image: "/react-logo.png" },
  { id: 4, name: "PHP", image: "/php-logo.png" },
  { id: 5, name: "Tailwind CSS", image: "/tailwind-logo.png" },
  { id: 6, name: "Figma", image: "/figma-logo.png" },
];

export const socialLinks = [
  {
    id: 1,
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/imam-mahmuda-73588b355",
    image: "/linkedin-logo.png",
  },
  {
    id: 2,
    name: "GitHub",
    href: "https://github.com/Imammahmuda1804",
    image: "/github-logo.png",
  },
];

export const projects = [
  {
    id: 1,
    slug: "tourism-bi-platform",
    featuredTitle: "Membaca ribuan ulasan wisata",
    featuredTitle_en: "Making sense of thousands of reviews",
    summary: "Saya membangun dashboard, aplikasi mobile, dan API untuk membantu wisatawan dan admin membaca sentimen serta topik dari ulasan Google Maps.",
    summary_en: "I built a dashboard, mobile app, and API to help travelers and admins explore sentiment and topics in Google Maps reviews.",
    category: "system-analysis",
    categories: ["system-analysis", "web-development"],
    title: "Sistem Business Intelligence Ulasan Destinasi Wisata (Tugas Akhir)",
    title_en: "Tourism Destination Review Business Intelligence System (Final Project)",
    description:
      "Tugas akhir ini mengubah ulasan Google Maps menjadi ringkasan sentimen dan topik yang bisa ditelusuri wisatawan dan dikelola admin. Saya menguji alur web dan mobile dengan 48 skenario black-box.",
    description_en:
      "This capstone turns Google Maps reviews into sentiment and topic summaries travelers can explore and admins can manage. I tested the web and mobile workflows with 48 black-box scenarios.",
    images: [],
    isPlaceholderImage: true,
    websiteUrl: "",
    figmaUrl: "",
    githubUrl: "",
    techIcons: ["nextjs", "react", "tailwind"],
    techBadges: ["Next.js", "NestJS", "Flutter", "PostgreSQL", "Swagger", "IndoBERTweet", "BERTopic", "Draw.io", "Railway", "Vercel"],
    caseStudy: {
      context:
        "Proyek Tugas Akhir (Sidang 24 Agustus 2026) untuk mengolah dan memvisualisasikan ulasan destinasi wisata secara terstruktur bagi dua peran pengguna: traveler dan admin.",
      context_en:
        "Final Project (Defense 24 Aug 2026) designed to process and visualize tourism destination reviews in a structured Business Intelligence platform for two user roles: traveler and admin.",
      role: "Saya menganalisis kebutuhan dan memodelkan alur sistem. Saya kemudian membangun dan menguji dasbor web, API, serta aplikasi seluler.",
      role_en:
        "I analyzed the requirements and mapped the workflows. I then built and tested the web dashboard, API and mobile app.",
      process:
        "Mengikuti metodologi SDLC Waterfall: menyusun user stories, flowchart, use case diagram dan sequence diagram di Draw.io, class diagram, serta ERD. Pengujian dilakukan dengan 48 skenario black box testing (22 traveler web, 20 admin web, 6 mobile) dan regression testing.",
      process_en:
        "Followed the Waterfall SDLC methodology: authored user stories, flowcharts, use case and sequence diagrams in Draw.io, class diagram, and ERD. Verified with 48 black box test scenarios (22 traveler web, 20 admin web, 6 mobile) plus regression testing.",
      solution:
        "Dashboard web Next.js (di-deploy di Vercel), aplikasi mobile Flutter, dan backend NestJS (di-deploy di Railway) yang terintegrasi dengan pipeline analisis sentimen IndoBERTweet dan pemodelan topik BERTopic.",
      solution_en:
        "Next.js web dashboard (deployed on Vercel), Flutter mobile app, and NestJS backend (deployed on Railway) integrated with an IndoBERTweet sentiment analysis and BERTopic topic modeling pipeline.",
      result:
        "Model IndoBERTweet mencapai akurasi 90,61% dan macro F1-score 0,9071; BERTopic memetakan 97,49% dari 12.504 ulasan ke dalam 52 topik valid. Seluruh 48 skenario uji black box dan regression testing terdokumentasi.",
      result_en:
        "IndoBERTweet achieved 90.61% accuracy and 0.9071 macro F1-score; BERTopic assigned 97.49% of 12,504 reviews to 52 valid topics. All 48 black box test scenarios and regression tests were documented.",
      diagrams: [],
    },
  },
  {
    id: 2,
    slug: "lms-pt-inovindo",
    featuredTitle: "Dari katalog kelas ke ruang belajar",
    featuredTitle_en: "From course catalog to classroom",
    summary: "Saya memimpin tim magang tiga orang, merancang basis data LMS, dan menguji alur pembelian kelas melalui Midtrans.",
    summary_en: "I led a three-person internship team, designed the LMS database, and tested the Midtrans course-purchase flow.",
    category: "web-development",
    categories: ["web-development", "system-analysis"],
    title: "Learning Management System (Proyek Magang)",
    title_en: "Learning Management System (Internship Project)",
    description:
      "Platform kelas daring yang menghubungkan pemilihan kelas, pembayaran Midtrans, dan akses ke materi belajar. Saya memimpin tim magang tiga orang dan merancang skema basis datanya.",
    description_en:
      "An online learning platform that connects course selection, Midtrans payments, and access to course materials. I led a three-person internship team and designed the database schema.",
    images: [],
    isPlaceholderImage: true,
    websiteUrl: "",
    figmaUrl: "",
    githubUrl: "",
    techIcons: ["laravel", "filament", "nextjs"],
    techBadges: ["Laravel", "Filament", "Next.js", "MySQL", "Midtrans", "Lucidchart", "Postman", "Trello"],
    caseStudy: {
      context:
        "Dikembangkan selama magang di PT Inovindo Digital Media (Agustus–Desember 2025) sebagai platform pembelajaran daring terintegrasi pembayaran.",
      context_en:
        "Developed during my internship at PT Inovindo Digital Media (Aug–Dec 2025) as an online learning platform with integrated payment processing.",
      role: "Team Leader (tim 3 orang) & Web Developer — memimpin koordinasi tim, perancangan basis data, pengembangan fitur, dan pengujian.",
      role_en:
        "Team Leader (3-person team) & Web Developer — led team coordination, database design, feature implementation, and testing.",
      process:
        "Merancang skema database menggunakan ERD di Lucidchart, mengikuti sesi evaluasi rutin hampir setiap minggu di mana mentor menguji setiap fitur sebagai end user, serta mencatat bug dan revisi di Trello.",
      process_en:
        "Designed the database schema with an ERD in Lucidchart, participated in roughly weekly evaluation sessions where the mentor tested each feature as the end user, and tracked bugs and revisions in Trello.",
      solution:
        "Arsitektur LMS berbasis Laravel, panel admin Filament, frontend Next.js, dan database MySQL yang terhubung dengan payment gateway Midtrans.",
      solution_en:
        "LMS architecture powered by Laravel, Filament admin panel, Next.js frontend, and MySQL database connected to the Midtrans payment gateway.",
      result:
        "Seluruh fitur termasuk alur pembayaran teruji secara menyeluruh, disertai pengujian API dengan Postman dan regression testing sebelum serah terima.",
      result_en:
        "All features including the payment flow were thoroughly tested, alongside API testing with Postman and regression testing.",
      diagrams: [],
    },
  },
  {
    id: 3,
    slug: "kpr-housing-platform",
    summary: "Saya membangun alur pengajuan KPR yang menghubungkan simulasi angsuran, pemeriksaan dokumen oleh admin, dan pembayaran lewat Midtrans.",
    summary_en: "I built a mortgage application flow that connects installment estimates, document review, and Midtrans payments.",
    category: "web-development",
    categories: ["web-development", "system-analysis"],
    title: "Platform Pengajuan & Pembayaran KPR Rumah",
    title_en: "Housing Mortgage (KPR) Application & Payment Platform",
    description:
      "Aplikasi pengajuan KPR dengan kalkulator simulasi angsuran, approval berkas, panel admin Laravel Filament, dan pembayaran otomatis Midtrans Snap & Webhook.",
    description_en:
      "Housing mortgage (KPR) application featuring an installment simulation calculator, document approval workflow, Laravel Filament admin panel, and Midtrans Snap & Webhook payments.",
    images: ["/images/proyek-3.webp"],
    websiteUrl: "",
    figmaUrl: "",
    githubUrl: "https://github.com/Imammahmuda1804/kpr_rumah_Imam",
    techIcons: ["laravel", "filament"],
    techBadges: ["Laravel", "Filament", "Midtrans Snap & Webhook", "MySQL"],
    caseStudy: {
      context:
        "Aplikasi web untuk mendigitalisasi proses pengajuan kredit pemilikan rumah (KPR), simulasi cicilan, dan verifikasi dokumen.",
      context_en:
        "Web application built to digitize housing mortgage (KPR) applications, installment simulations, and document verification.",
      role: "Saya membuat kalkulator angsuran, formulir pengajuan dan panel admin, lalu menghubungkan pembayaran ke Midtrans.",
      role_en:
        "I built the installment calculator, application form and admin panel, then connected the payment flow to Midtrans.",
      process:
        "Memodelkan alur pengajuan dan status persetujuan berkas, mengonfigurasi back-office Laravel Filament, serta menghubungkan callback Midtrans Webhook.",
      process_en:
        "Modeled application and document approval states, configured the Laravel Filament back-office, and connected Midtrans Webhook callbacks.",
      solution:
        "Sistem KPR end-to-end dengan kalkulator angsuran, manajemen approval dokumen di Filament, dan pembayaran via Midtrans Snap.",
      solution_en:
        "End-to-end KPR system with installment simulator, document approval management in Filament, and Midtrans Snap payment flow.",
      result:
        "Kode sumber tersedia publik di GitHub dengan alur simulasi, approval berkas, dan webhook pembayaran yang terintegrasi.",
      result_en:
        "Source code is publicly available on GitHub with integrated simulation, document approval, and payment webhook flows.",
      diagrams: [],
    },
  },
  {
    id: 4,
    slug: "thesis-guidance-system",
    summary: "Saya merancang alur akademik dari pengajuan judul hingga pendaftaran sidang, lalu membangun modul agar tiap peran bisa menindaklanjuti tahapnya.",
    summary_en: "I designed the academic workflow from topic proposal to defense registration and built modules for each user role.",
    category: "system-analysis",
    categories: ["system-analysis", "web-development"],
    title: "Sistem Informasi Bimbingan & Sidang Tugas Akhir",
    title_en: "Thesis Guidance & Defense Information System",
    description:
      "Platform akademik multi-role untuk pengumpulan laporan PKL, pengajuan judul TA, bimbingan berkala, hingga pendaftaran sidang berbasis Laravel.",
    description_en:
      "Multi-role academic platform for internship reports, thesis topic proposals, periodic advising logbooks, and defense registration built with Laravel.",
    images: ["/images/proyek-2.webp"],
    websiteUrl: "",
    figmaUrl: "",
    githubUrl: "",
    techIcons: ["laravel", "tailwind"],
    techBadges: ["Laravel", "Tailwind CSS", "MySQL", "Multi-Role Auth"],
    caseStudy: {
      context:
        "Sistem informasi akademik untuk mengelola alur administrasi PKL dan Tugas Akhir mahasiswa secara terpusat.",
      context_en:
        "Academic information system to centralize student internship (PKL) and Final Project administrative workflows.",
      role: "Web Developer & System Designer — merancang alur multi-role dan membangun modul akademik berbasis Laravel.",
      role_en:
        "Web Developer & System Designer — designed the multi-role workflow and implemented the Laravel academic modules.",
      process:
        "Memetakan kebutuhan peran mahasiswa, dosen pembimbing, dan admin jurusan mulai dari pengumpulan laporan PKL hingga penjadwalan sidang.",
      process_en:
        "Mapped requirements across student, advisor, and department admin roles from internship report submission through defense scheduling.",
      solution:
        "Aplikasi web Laravel dengan kontrol akses multi-role untuk pengajuan judul, logbook bimbingan, dan pendaftaran sidang.",
      solution_en:
        "Laravel web application with multi-role access control for topic proposals, advising logbooks, and defense registration.",
      result:
        "Menyatukan alur pengajuan PKL, bimbingan, dan pendaftaran sidang dalam satu sistem terstruktur.",
      result_en:
        "Consolidated internship submission, thesis advising, and defense registration into a single structured system.",
      diagrams: [],
    },
  },
  {
    id: 5,
    slug: "interactive-3d-portfolio",
    summary: "Pada versi terdahulu portofolio ini, saya mengembangkan kartu profil 3D, navigasi dua bahasa, dan editor konten berbasis Supabase.",
    summary_en: "For an earlier version of this portfolio, I built an interactive 3D profile card, bilingual navigation, and a Supabase-backed content editor.",
    category: "web-development",
    categories: ["web-development"],
    title: "Website Portofolio Interaktif 3D",
    title_en: "Interactive 3D Portfolio Website",
    description:
      "Portofolio Next.js App Router dengan 3D ID Card interaktif (Three.js / R3F), integrasi CMS Supabase PostgreSQL, dan dukungan dwibahasa ID/EN.",
    description_en:
      "Next.js App Router portfolio featuring an interactive 3D ID Card (Three.js / R3F), Supabase PostgreSQL CMS integration, and bilingual ID/EN support.",
    images: [],
    websiteUrl: "",
    figmaUrl: "",
    githubUrl: "https://github.com/Imammahmuda1804",
    techIcons: ["nextjs", "react", "tailwind"],
    techBadges: ["Next.js", "React Three Fiber", "Framer Motion", "Tailwind CSS", "Supabase"],
    caseStudy: {
      context:
        "Website portofolio pribadi untuk menampilkan profil, pengalaman, proyek studi kasus, dan keahlian secara dwibahasa kepada rekruter.",
      context_en:
        "Personal portfolio website built to present profile, experience, case-study projects, and skills bilingually to recruiters.",
      role: "Front-End Engineer & Content Strategist — merancang arsitektur informasi, optimasi performa 3D, aksesibilitas, dan CMS.",
      role_en:
        "Front-End Engineer & Content Strategist — designed information architecture, 3D performance optimization, accessibility, and CMS integration.",
      process:
        "Melakukan audit Lighthouse dan axe-core, mengoptimasi pemuatan aset 3D berbasis viewport dan kemampuan perangkat, serta menyelaraskan konten ID/EN.",
      process_en:
        "Conducted Lighthouse and axe-core audits, gated 3D loading by viewport and device capability, and aligned bilingual ID/EN content.",
      solution:
        "Aplikasi Next.js App Router dengan fallback ID card statis yang ringan, halaman studi kasus proyek, dan panel CMS terproteksi.",
      solution_en:
        "Next.js App Router app with lightweight static ID card fallback, dedicated project case study pages, and protected CMS panel.",
      result:
        "Menyediakan profil terstruktur bagi rekruter System Analyst, IT Staff, dan Programmer dalam format dwibahasa.",
      result_en:
        "Delivers a structured bilingual portfolio tailored for System Analyst, IT Staff, and Programmer recruiters.",
      diagrams: [],
    },
  },
  {
    id: 6,
    slug: "grocery-pos-ui-ux",
    summary: "Saya membuat wireframe dan prototipe Figma untuk membantu kasir berpindah antara transaksi dan pengecekan stok.",
    summary_en: "I designed wireframes and a Figma prototype to help cashiers move between checkout and stock checks.",
    category: "ui-ux",
    categories: ["ui-ux"],
    title: "UI/UX Sistem Kasir & Inventaris Toko Sembako",
    title_en: "Grocery Store POS & Inventory UI/UX",
    description:
      "Perancangan antarmuka aplikasi kasir (Point of Sale) dan manajemen stok toko sembako di Figma dengan fokus kemudahan navigasi pengguna.",
    description_en:
      "Point of Sale and inventory management UI/UX design for a grocery store in Figma, focused on clear navigation and fast checkout.",
    images: ["/images/proyek-5.webp"],
    websiteUrl: "",
    figmaUrl: "https://www.figma.com/design/XGR4zWtMazGfbY5SqWDVdD/Aplikasi-Toko-Sembako?node-id=88-2&t=LtmNKh7fVY84ohCb-1",
    githubUrl: "",
    techIcons: ["figma"],
    techBadges: ["Figma", "Wireframing", "UI/UX Design"],
    caseStudy: {
      context:
        "Eksplorasi desain antarmuka mobile untuk operasional kasir dan pencatatan stok toko sembako.",
      context_en:
        "Mobile UI design exploration for grocery store cashier operations and stock tracking.",
      role: "UI/UX Designer — menyusun wireframe dan prototipe layar utama aplikasi di Figma.",
      role_en:
        "UI/UX Designer — created wireframes and key application screen mockups in Figma.",
      process:
        "Memetakan alur pemilihan produk, keranjang belanja, dan kategori barang agar mudah diakses oleh pengguna toko.",
      process_en:
        "Mapped product browsing, cart, and category flows for straightforward everyday store use.",
      solution:
        "Desain antarmuka mobile dengan kartu produk, navigasi kategori, dan akses cepat ke keranjang.",
      solution_en:
        "Mobile interface design featuring product cards, category navigation, and quick cart access.",
      result:
        "Prototipe desain UI/UX terdokumentasi dan dapat ditinjau langsung di Figma.",
      result_en:
        "Documented UI/UX prototype available for direct inspection in Figma.",
      diagrams: [],
    },
  },
  {
    id: 7,
    slug: "mtix-redesign-ui",
    summary: "Saya menelusuri alur pemesanan tiket dan merancang ulang layar bioskop agar informasi dan pilihan kursi lebih mudah dipindai.",
    summary_en: "I reviewed the ticket booking flow and redesigned the screens to make cinema information and seat choices easier to scan.",
    category: "ui-ux",
    categories: ["ui-ux"],
    title: "Studi Kasus Redesign UI Aplikasi Mtix",
    title_en: "Mtix Cinema App UI Redesign",
    description:
      "Eksplorasi perancangan ulang antarmuka aplikasi pemesanan tiket bioskop Mtix di Figma untuk merapikan hierarki informasi dan alur pemilihan kursi.",
    description_en:
      "UI redesign exploration of the Mtix cinema ticket booking app in Figma to streamline information hierarchy and seat selection flow.",
    images: [],
    isPlaceholderImage: true,
    websiteUrl: "",
    figmaUrl: "https://www.figma.com/design/3xYPvNzLsXIzJSacxvRZMV/Uts?node-id=0-1&t=XwhZSZ6wcMTpJwwC-1",
    githubUrl: "",
    techIcons: ["figma"],
    techBadges: ["Figma", "UI Redesign", "Mobile UX"],
    caseStudy: {
      context:
        "Studi kasus perkuliahan untuk merancang ulang pengalaman pemesanan tiket bioskop mobile agar lebih ringkas dan mudah dipindai.",
      context_en:
        "Academic case study redesigning a mobile cinema ticket booking interface for cleaner scanning and booking flow.",
      role: "UI/UX Designer — menganalisis alur lama dan menyusun layar redesign di Figma.",
      role_en:
        "UI/UX Designer — analyzed existing flows and designed updated screens in Figma.",
      process:
        "Menata ulang hierarki jadwal tayang, informasi studio, dan tata letak pemilihan kursi.",
      process_en:
        "Reorganized showtime hierarchy, theater details, and seat selection layout.",
      solution:
        "Antarmuka mobile-first di Figma dengan tata letak kartu film dan navigasi tab yang konsisten.",
      solution_en:
        "Mobile-first Figma interface with consistent movie card layouts and tab navigation.",
      result:
        "Desain redesign lengkap tersedia untuk ditinjau pada tautan Figma.",
      result_en:
        "Complete redesign file available for review via Figma.",
      diagrams: [],
    },
  },
  {
    id: 8,
    slug: "book-cover-editorial-layout",
    summary: "Saya merancang sampul depan dan grid halaman buku, lalu mengatur hierarki judul serta teks agar edisi cetaknya mudah dibaca.",
    summary_en: "I designed the front cover and page grid, then set a type hierarchy for the printed book.",
    category: "graphic-design",
    categories: ["graphic-design", "ui-ux"],
    title: "Desain Cover & Layout Editorial Buku",
    title_en: "Book Cover & Editorial Layout Design",
    description:
      "Perancangan sampul dan tata letak editorial buku menggunakan Figma dengan struktur grid dan hierarki tipografi yang rapi.",
    description_en:
      "Book cover and editorial layout design in Figma utilizing structured grid alignment and clear typographic hierarchy.",
    images: [],
    isPlaceholderImage: true,
    websiteUrl: "",
    figmaUrl: "https://www.figma.com/design/66ISX5JFZHpyM8wf4Yiw4A/Cover-buku?node-id=0-1&t=lq75qqLmTdMjSErC-1",
    githubUrl: "",
    techIcons: ["figma"],
    techBadges: ["Figma", "Editorial Design", "Typography"],
    caseStudy: {
      context:
        "Proyek desain grafis dan tata letak publikasi buku menggunakan Figma.",
      context_en:
        "Graphic design and book publication layout project created in Figma.",
      role: "Layout & Cover Designer — menyusun komposisi sampul depan, tipografi, dan grid konten.",
      role_en:
        "Layout & Cover Designer — designed the front cover composition, typography, and content grid.",
      process:
        "Menentukan palet warna, margin cetak, dan hierarki judul–subjudul.",
      process_en:
        "Defined color palette, print margins, and title-subtitle typographic hierarchy.",
      solution:
        "Layout sampul buku terstruktur yang siap ditinjau dan diekspor dari Figma.",
      solution_en:
        "Structured book cover layout ready for review and export from Figma.",
      result:
        "File desain final tersedia di Figma.",
      result_en:
        "Final design file available in Figma.",
      diagrams: [],
    },
  },
];

export const defaultPortfolioData = {
  profile,
  education,
  achievements,
  certifications,
  experiences,
  skillCategories,
  techStack,
  socialLinks,
  projects,
};
