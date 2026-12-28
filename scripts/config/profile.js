/**
 * profile.js — the single source of truth for every piece of content shown
 * on the profile. All facts below were verified against the personal
 * portfolio (JS-React) and the public GitHub API.
 *
 * Editing this file and re-running `npm run generate` is the supported way
 * to change the profile's copy, links, projects, or stack.
 */

export const GITHUB = Object.freeze({
  login: 'HAITHM-ALAKHALI',
  apiBase: 'https://api.github.com',
  calendarUrl(from, to) {
    return `https://github.com/users/${GITHUB.login}/contributions?from=${from}&to=${to}`;
  },
});

export const SITE = Object.freeze({
  repo: 'HAITHM-ALAKHALI/HAITHM-ALAKHALI',
  branch: 'main',
  portfolio: 'https://haithm-alakhali.me/',
});

/* ── Card 01 · Identity header ─────────────────────────────── */

export const IDENTITY = Object.freeze({
  fullName: 'Haithm Abdulwali Al-Akhali',
  nameArabic: 'هيثم الأكحلي',
  handle: 'HAITHM-ALAKHALI',
  eyebrow: 'ENGINEERING DOSSIER / 2026',
  nameLines: ['Haithm', 'Al-Akhali'],
  positions: [
    'Technical Generalist Engineer',
    'Full-Stack Developer',
    'AI & Machine Learning Enthusiast',
    'Researcher',
  ],
  statementLines: [
    'I build complete systems — from interface to inference —',
    'across product engineering, applied AI, and human–computer interaction.',
  ],
  meta: "SANA'A UNIVERSITY · YEMEN · UTC+3",
});

/* ── Card 02 · About — simulated git log ───────────────────── */

export const ABOUT = Object.freeze({
  eyebrowIndex: '02',
  eyebrowLabel: 'ABOUT — GIT LOG',
  meta: 'SIMULATED HISTORY · REAL BIOGRAPHY',
  commits: [
    {
      hash: 'a1c9f02',
      prefix: 'init:',
      message: "computer science @ Sana'a University",
      detail:
        'Faculty of Computer & Information Technology · software engineering, algorithms and systems foundations.',
      branch: 'main',
    },
    {
      hash: '4be0d17',
      prefix: 'feat(web):',
      message: 'full-stack product engineering',
      detail:
        'React · TypeScript clients over Laravel / PHP, Node.js and Supabase — REST, JWT, feature-tested domains.',
      branch: 'web',
    },
    {
      hash: '7e3c6a1',
      prefix: 'feat(ai):',
      message: 'applied machine learning & computer vision',
      detail:
        'MediaPipe landmarks → 42-D normalization → RBF-SVM (98.10% · 0.717 ms) → deterministic OS dispatch.',
      branch: 'ai',
    },
    {
      hash: 'c05a8f9',
      prefix: 'docs(research):',
      message: 'preprint v3 — vision-based virtual mouse systems',
      detail:
        '10,008 frames · 5 subjects · 6 gesture classes · zero-shot cross-subject study; code + data public.',
      branch: 'research',
    },
    {
      hash: 'f2d40b7',
      prefix: 'chore(ethos):',
      message: 'complete systems, not isolated features',
      detail:
        'Understand the constraint, design the abstraction, build the complete path, measure what actually happened.',
      branch: 'HEAD',
    },
  ],
});

/* ── Card 03 · Technical stack ─────────────────────────────── */

/** `icon` refers to a key in lib/logos.js, or a custom glyph key. */
export const STACK = Object.freeze({
  eyebrowIndex: '03',
  eyebrowLabel: 'TECHNICAL STACK',
  meta: 'REAL PROJECTS · NOT A PROFICIENCY SCORE',
  groups: [
    {
      key: 'languages',
      label: 'LANGUAGES',
      items: [
        { name: 'TypeScript', icon: 'typescript' },
        { name: 'JavaScript', icon: 'javascript' },
        { name: 'Python', icon: 'python' },
        { name: 'PHP', icon: 'php' },
        { name: 'C++', icon: 'cplusplus' },
      ],
    },
    {
      key: 'frontend',
      label: 'FRONTEND',
      items: [
        { name: 'React', icon: 'react' },
        { name: 'Tailwind CSS', icon: 'tailwindcss' },
        { name: 'Vite', icon: 'vite' },
        { name: 'React Router', icon: 'reactrouter' },
        { name: 'PWA', icon: 'pwa' },
      ],
    },
    {
      key: 'backend',
      label: 'BACKEND',
      items: [
        { name: 'Laravel', icon: 'laravel' },
        { name: 'Node.js', icon: 'nodedotjs' },
        { name: 'Express.js', icon: 'express' },
        { name: 'JWT Auth', icon: 'jsonwebtokens' },
      ],
    },
    {
      key: 'databases',
      label: 'DATABASES',
      items: [
        { name: 'MySQL', icon: 'mysql' },
        { name: 'PostgreSQL', icon: 'postgresql' },
        { name: 'Supabase', icon: 'supabase' },
      ],
    },
    {
      key: 'ai',
      label: 'AI & MACHINE LEARNING',
      items: [
        { name: 'scikit-learn', icon: 'scikitlearn' },
        { name: 'OpenCV', icon: 'opencv' },
        { name: 'MediaPipe', icon: 'mediapipe' },
        { name: 'NumPy', icon: 'numpy' },
        { name: 'RBF-SVM', icon: 'rbfsvm' },
      ],
    },
    {
      key: 'analytics',
      label: 'DATA ANALYTICS',
      items: [
        { name: 'Power BI', icon: 'powerbi' },
        { name: 'Power Query', icon: 'powerquery' },
        { name: 'DAX', icon: 'dax' },
      ],
    },
    {
      key: 'tools',
      label: 'DEVELOPER TOOLS',
      items: [
        { name: 'Git', icon: 'git' },
        { name: 'GitHub', icon: 'github' },
        { name: 'Docker', icon: 'docker' },
        { name: 'Figma', icon: 'figma' },
      ],
    },
  ],
});

/* ── Card 04 · GitHub statistics ───────────────────────────── */

export const STATS = Object.freeze({
  eyebrowIndex: '04',
  eyebrowLabel: 'GITHUB STATISTICS',
  labelContributions: 'PUBLIC CONTRIBUTIONS · LIFETIME',
  note: "1 SQUARE = 1 UNIT · CONTRIBUTION MOSAIC: 1 SQUARE = 1 PUBLIC CONTRIBUTION, COLORED BY THE DAY'S GITHUB LEVEL",
  metrics: [
    { key: 'repositories', label: 'PUBLIC REPOSITORIES', field: 'repositories' },
    { key: 'stars', label: 'STARS RECEIVED', field: 'stars' },
    { key: 'followers', label: 'FOLLOWERS', field: 'followers' },
    { key: 'following', label: 'FOLLOWING', field: 'following' },
    { key: 'pull_requests', label: 'PULL REQUESTS AUTHORED', field: 'pull_requests' },
    { key: 'issues', label: 'ISSUES AUTHORED', field: 'issues' },
  ],
});

/* ── Card 05 · Programming languages ───────────────────────── */

export const LANGUAGES = Object.freeze({
  eyebrowIndex: '05',
  eyebrowLabel: 'PROGRAMMING LANGUAGES',
  meta: '100 SQUARES = 100% · CODE BYTES, NOT PROFICIENCY',
  methodNote: '1 SQUARE = 1% OF THE DISPLAYED DISTRIBUTION · 100 SQUARES = 100%',
});

/* ── Card 07 · Featured projects ───────────────────────────── */

export const PROJECTS = Object.freeze({
  eyebrowIndex: '07',
  eyebrowLabel: 'FEATURED PROJECTS',
  meta: 'SELECTED WORK · NO IMAGES, PURE SIGNAL',
  featured: [
    {
      index: '01',
      caseLabel: 'CASE 01 · HUMAN–COMPUTER INTERACTION',
      title: 'AI-Powered Virtual Mouse',
      summary:
        'Touchless pointer control built on 42-D landmark features, an RBF-SVM gesture classifier (98.10% accuracy · 0.717 ms inference), and a deterministic rule-based action dispatcher.',
      stack: ['Python', 'MediaPipe', 'OpenCV', 'scikit-learn'],
      links: [
        {
          label: 'Repository',
          display: 'virtual_mouse',
          url: 'https://github.com/HAITHM-ALAKHALI/virtual_mouse',
        },
        {
          label: 'Case study',
          display: 'case study',
          url: 'https://haithm-alakhali.me/projects/virtual-mouse',
        },
      ],
    },
    {
      index: '02',
      caseLabel: 'CASE 02 · FULL-STACK PRODUCT ENGINEERING',
      title: 'Drasty — Academic Resource Platform',
      summary:
        'One academic hierarchy — department → level → semester → course → resource: a React/TypeScript client over a feature-tested Laravel REST API secured with JWT.',
      stack: ['React', 'TypeScript', 'Laravel', 'JWT'],
      links: [
        {
          label: 'Frontend repo',
          display: 'University-Academic-Resource-Platform',
          url: 'https://github.com/HAITHM-ALAKHALI/University-Academic-Resource-Platform',
        },
        {
          label: 'API repo',
          display: 'Drasty_BE',
          url: 'https://github.com/HAITHM-ALAKHALI/Drasty_BE',
        },
        {
          label: 'Live site',
          display: 'live site',
          url: 'https://academic-resource-platform-eight.vercel.app',
        },
      ],
    },
    {
      index: '03',
      caseLabel: 'CASE 03 · DATA & DECISION SUPPORT',
      title: 'HR Analytics Dashboard',
      summary:
        '1,417 cleaned employee records, DAX measures and a 16.3% attrition view documented with its analytical limits — descriptive, not causal.',
      stack: ['Power BI', 'Power Query', 'DAX'],
      links: [
        {
          label: 'Repository',
          display: 'HR-Analytics-PowerBI-Dashboard',
          url: 'https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard',
        },
        {
          label: 'Demo video',
          display: 'demo video',
          url: 'https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard/blob/main/assets/HR%20ANALYTICS%20DASHBOARD.mp4',
        },
      ],
    },
    {
      index: '04',
      caseLabel: 'CASE 04 · ALGORITHMS & INTERACTION',
      title: 'Magic Square',
      summary:
        'Dynamic 3×3 → 9×9 grid generation with a real-time validation engine.',
      stack: ['JavaScript', 'HTML', 'CSS'],
      // Portfolio lists a GitHub Pages demo (haithm-alakhali.github.io/Magic-Square)
      // that is NOT deployed (GitHub Pages disabled on the repo) — omitted
      // until a working live URL exists. Only the verified repository is shown.
      links: [
        {
          label: 'Repository',
          display: 'Magic-Square',
          url: 'https://github.com/HAITHM-ALAKHALI/Magic-Square',
        },
      ],
    },
  ],
  alsoBuilt: [
    {
      name: 'Itqan — Book Design Studio',
      detail: 'React · TypeScript · Supabase',
      url: 'https://itqanbooksar.vercel.app/',
    },
    {
      name: 'Restaurant Website',
      detail: 'PHP · MySQL',
      url: 'https://novarestaurant.liveblog365.com/',
    },
    {
      name: 'Online Store',
      detail: 'C++ · Python OOP',
      url: 'https://github.com/HAITHM-ALAKHALI/Online-Store',
    },
  ],
});

/* ── Card 08 · Research & publications ─────────────────────── */

export const RESEARCH = Object.freeze({
  eyebrowIndex: '08',
  eyebrowLabel: 'RESEARCH & PUBLICATIONS',
  meta: 'PREPRINT · OPEN ARTIFACTS',
  status: 'PREPRINT — NOT PEER-REVIEWED',
  venue: 'PREPRINTS.ORG · V3 · 05 NOV 2026',
  title: 'A Hybrid Architecture for Vision-Based Virtual Mouse Systems',
  subtitle: 'Normalized Gesture Classification and Rule-Based OS Event Dispatching',
  author: 'Haithm Abdulwali Al-Akhali',
  affiliation: "Department of Computer Science, Sana'a University",
  question:
    'Can a probabilistic gesture classifier be dependable enough for real interaction when paired with deterministic OS constraints?',
  contribution:
    'Spatial landmark kinematics are separated from intentional state recognition: normalized 42-D hand features feed an RBF-SVM, while a rule-based dispatcher owns rate limiting, coordinate freezing, drag hysteresis and context-menu latching.',
  metrics: [
    { value: '98.10%', label: 'stratified accuracy' },
    { value: '87.86%', label: 'zero-shot cross-subject' },
    { value: '0.717 ms', label: 'isolated SVM inference' },
    { value: '10,008', label: 'frames · 5 subjects · 6 classes' },
  ],
  artifacts: [
    {
      tag: 'PREPRINT',
      title: 'Preprints.org · v3',
      detail: 'DOI 10.20944/preprints202610.3077.v3',
      url: 'https://www.preprints.org/manuscript/202610.3077',
    },
    {
      tag: 'DATASET',
      title: 'Kaggle · v1.0.0',
      detail: '10,008 hand-landmark frames · 6 gesture classes',
      url: 'https://www.kaggle.com/datasets/haithmalakhali/virtual-mouse-landmarks',
    },
    {
      tag: 'ARCHIVE',
      title: 'Zenodo · concept DOI',
      detail: '10.5281/zenodo.23773654 · v1.0.1 archived',
      url: 'https://doi.org/10.5281/zenodo.23773654',
    },
    {
      tag: 'CODE',
      title: 'GitHub · MIT',
      detail: 'HAITHM-ALAKHALI/virtual_mouse',
      url: 'https://github.com/HAITHM-ALAKHALI/virtual_mouse',
    },
  ],
  note: 'Reported in preprint v3; not peer-reviewed. Status is never implied otherwise.',
});

/* ── Card 09 · Professional links ──────────────────────────── */

export const LINKS = Object.freeze([
  {
    id: 'github',
    label: 'GITHUB',
    display: 'HAITHM-ALAKHALI',
    url: 'https://github.com/HAITHM-ALAKHALI',
    icon: 'github',
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    display: 'haithm-al-akhali-8b09552a9',
    url: 'https://www.linkedin.com/in/haithm-al-akhali-8b09552a9/',
    icon: 'linkedin',
  },
  {
    id: 'portfolio',
    label: 'PORTFOLIO',
    display: 'haithm-alakhali.me',
    url: 'https://haithm-alakhali.me/',
    icon: 'globe',
  },
  {
    id: 'orcid',
    label: 'ORCID',
    display: '0009-0001-5625-4312',
    url: 'https://orcid.org/0009-0001-5625-4312',
    icon: 'orcid',
  },
  {
    id: 'kaggle',
    label: 'KAGGLE',
    display: 'haithmalakhali',
    url: 'https://www.kaggle.com/haithmalakhali',
    icon: 'kaggle',
  },
  {
    id: 'email',
    label: 'EMAIL',
    display: 'haithmabdulwali.alakhali@gmail.com',
    url: 'mailto:haithmabdulwali.alakhali@gmail.com',
    icon: 'mail',
  },
]);

/* ── Card 10 · Footer ──────────────────────────────────────── */

export const FOOTER = Object.freeze({
  prompt: 'git push origin main',
  output: 'Everything up-to-date.',
  meta: "SANA'A, YEMEN · UTC+3",
});

/* ── Language grouping for Card 05 ─────────────────────────── */

/**
 * GitHub's language API reports raw bytes per detected language. The card
 * groups entries that belong to the same language family before normalizing
 * to 100 squares:
 *   Blade templates  → PHP        Jupyter notebooks → Python
 *   C                → C++
 * Grouping is disclosed on the card itself.
 */
export const LANGUAGE_GROUPS = Object.freeze([
  {
    key: 'typescript',
    label: 'TypeScript',
    members: ['TypeScript'],
    note: '',
    colorKey: 'typescript',
  },
  {
    key: 'php',
    label: 'PHP',
    members: ['PHP', 'Blade'],
    note: 'incl. Blade templates',
    colorKey: 'php',
  },
  {
    key: 'python',
    label: 'Python',
    members: ['Python', 'Jupyter Notebook'],
    note: 'incl. Jupyter notebooks',
    colorKey: 'python',
  },
  {
    key: 'cplusplus',
    label: 'C++',
    members: ['C++', 'C'],
    note: 'incl. C',
    colorKey: 'cplusplus',
  },
  { key: 'css', label: 'CSS', members: ['CSS'], note: '', colorKey: 'css' },
  {
    key: 'javascript',
    label: 'JavaScript',
    members: ['JavaScript'],
    note: '',
    colorKey: 'javascript',
  },
  { key: 'html', label: 'HTML', members: ['HTML'], note: '', colorKey: 'html' },
]);

/* ── Card catalogue (order, files, accessible descriptions) ── */

export const CARDS = Object.freeze([
  {
    slug: 'header',
    title: 'Identity — typography-first editorial dossier',
    alt: 'Typography-first editorial identity card for Haithm Abdulwali Al-Akhali: a large serif name, the full conventional name Haithm Abdulwali Al-Akhali, positioning as Technical Generalist Engineer, Full-Stack Developer, AI & Machine Learning Enthusiast and Researcher, an engineering philosophy statement, and Sana’a University · Yemen · UTC+3 metadata.',
  },
  {
    slug: 'about',
    title: 'About — git log biography',
    alt: 'Git log styled biography: computer science at Sana’a University, full-stack product engineering, applied machine learning and computer vision, a research preprint, and the ethos of building complete systems.',
  },
  {
    slug: 'stack',
    title: 'Technical stack',
    alt: 'Animated tiles of verified technologies grouped into Languages, Frontend, Backend, Databases, AI & Machine Learning, Data Analytics and Developer Tools.',
  },
  {
    slug: 'stats',
    title: 'GitHub statistics ledger',
    alt: 'Authentic GitHub statistics rendered with contribution squares: public repositories, stars received, followers, following, pull requests, issues, and a mosaic of one square per public contribution colored by its daily GitHub level.',
  },
  {
    slug: 'languages',
    title: 'Programming languages — 100-square distribution',
    alt: 'A 100-square grid where each square is 1% of the displayed language byte distribution across public repositories, with a colour-coded legend, byte shares, and a note that bytes measure code volume rather than development time or proficiency.',
  },
  {
    slug: 'activity',
    title: 'Contribution activity 2025–2026',
    alt: 'Two yearly contribution heatmaps (2026 and 2025) built from real GitHub calendar data, with tiles for lifetime public contributions, active days, longest streak and current streak; days before the account existed are marked as no history.',
  },
  {
    slug: 'projects',
    title: 'Featured projects',
    alt: 'Four image-free typographic project cards: AI-Powered Virtual Mouse, Drasty Academic Resource Platform, HR Analytics Dashboard and Magic Square, plus an also-built strip listing Itqan, Restaurant Website and Online Store.',
  },
  {
    slug: 'research',
    title: 'Research and publications',
    alt: 'Research card for the preprint A Hybrid Architecture for Vision-Based Virtual Mouse Systems: not peer-reviewed, 98.10% stratified accuracy, 87.86% zero-shot cross-subject, 0.717 ms inference, 10,008 frames, with preprint, Kaggle dataset, Zenodo archive and GitHub links.',
  },
  {
    slug: 'links',
    title: 'Professional links',
    alt: 'Six visual link tiles: GitHub, LinkedIn, Portfolio, ORCID, Kaggle and Email.',
  },
  {
    slug: 'footer',
    title: 'Terminal footer',
    alt: 'Terminal animation: git push origin main resolves to Everything up-to-date.',
  },
]);
