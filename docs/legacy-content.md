# Legacy dossier content — preservation record

The profile README was previously an 11,576-byte “ENGINEERING DOSSIER / 2026”
(remote commit `fc7f5ff`, which updated the portfolio link to the canonical
`https://haithm-alakhali.me/`). The approved profile README now uses ten
self-contained SVG cards (`README.md` is generated). This document preserves
the substantive legacy content that does not fit on those cards without
changing the approved design.

- **Shown directly on the new README cards:** identity/hero copy, the
  “complete systems, not isolated features” ethos, Sana’a University, Sana’a,
  Yemen · UTC+3, project summaries and links, research title/status/metrics/
  artifacts, six primary links, and contact destinations.
- **Preserved only here:** the full capability map, full case-study notes,
  credentials and recognition links, the archive project link not shown on
  Card 07, and the extra research evaluation detail.
- **Intentionally omitted from the README:** the legacy external badge/typing
  header images (`capsule-render`, `readme-typing-svg`), project screenshots
  hosted on the legacy Vercel deployment, and old superseded portfolio links.
  They are visual/external dependencies and the approved card design is
  self-contained and image-free; every legitimate fact they represented is kept
  below, and all portfolio links use the canonical
  `https://haithm-alakhali.me/` domain.

## 01 / Profile narrative (in Cards 01–02)

Computer science student at **Sana’a University** and a **technical generalist**
working across the interface, services/data models, and intelligent behavior
that connect them. The legacy dossier framed the recurring problems as: a
gesture interface that stays stable under jitter and tracking loss, an academic
platform legible across departments, semesters and roles, and a dashboard
honest about its own metrics. Working method: *understand the constraint,
design the abstraction, build the complete path, and measure what actually
happened.* Core ethos: **complete systems, not isolated features.**

## 02 / Capabilities map (Card 03 covers the verified tiles)

*A working map, not a proficiency score.*

- **Interface** — React · TypeScript · JavaScript · Tailwind CSS · Vite ·
  responsive UI · PWA
- **Service** — Laravel · PHP · REST APIs · JWT · feature tests
- **Intelligence** — Python · OpenCV · MediaPipe · scikit-learn · NumPy ·
  RBF-SVM
- **Data** — MySQL · PostgreSQL · Supabase · Power BI · Power Query · DAX
- **Foundation** — C++ · OOP · algorithms · Git · technical documentation

The center of gravity is React/TypeScript product engineering and applied
computer vision; the surrounding layers are included because the work required
them.

## 03 / Selected Work — full case-study notes (summaries in Card 07)

> The interesting part is never the stack. It is how the pieces behave
> together.

### CASE 01 · HUMAN–COMPUTER INTERACTION — AI-Powered Virtual Mouse

**Touchless input that behaves like a real pointer.**

- **Problem.** Camera-based pointing looks effortless until it has to be
  dependable. Hand jitter, tracking loss, ambiguous gestures, and
  frame-rate-dependent event repetition turn a demo into a frustrating input
  device.
- **Approach.** A MediaPipe landmark stream is stabilized with wrist-anchored
  hand identity, normalized into a 42-dimensional feature vector, and classified
  with an RBF-SVM. The pointer path adds adaptive smoothing; a deterministic
  dispatcher adds click cooldowns, coordinate freezing, drag hysteresis, and a
  latched context-menu state. A separate telemetry thread records dispatched
  and suppressed events at millisecond resolution.
- **Stack.** Python · OpenCV · MediaPipe · scikit-learn · NumPy · CustomTkinter
- **Links.** [Repository](https://github.com/HAITHM-ALAKHALI/virtual_mouse) ·
  [Case study](https://haithm-alakhali.me/projects/virtual-mouse)

### CASE 02 · FULL-STACK PRODUCT ENGINEERING — Drasty — Academic Resource Platform

**One academic system, from department hierarchy to course resource.**

- **Problem.** Academic material is scattered across drives, chats, and
  outdated pages. Students need to move from department to level to semester to
  course to resource without guessing where anything lives. Administrators need
  to manage the same hierarchy without breaking it.
- **Approach.** A layered React/TypeScript client lazy-loads separate student
  and admin applications and uses TanStack Query for server state. A Laravel
  REST API exposes read resources publicly and protects the academic write
  routes with JWT authentication; feature tests cover the academic domain. The
  live interface is Arabic-language.
- **Stack.** React · TypeScript · Tailwind CSS · TanStack Query · Laravel · PHP
  · JWT
- **Domain model.**

  ```text
  CLIENT   React · TypeScript
  API      Laravel · JWT · REST
  DOMAIN   dept › level › semester
           › course › files
  ```

- **Links.**
  [Frontend](https://github.com/HAITHM-ALAKHALI/University-Academic-Resource-Platform) ·
  [API](https://github.com/HAITHM-ALAKHALI/Drasty_BE) ·
  [Live site](https://academic-resource-platform-eight.vercel.app)

### CASE 03 · DATA & DECISION SUPPORT — HR Analytics Dashboard

**A dashboard is only as honest as its model.**

- **Problem.** An HR export is not an analytical model. Missing manager tenure,
  exact duplicates, repeated employee IDs, and inconsistent metric definitions
  can make a polished dashboard confidently wrong.
- **Approach.** Power Query removes 61 rows with missing manager tenure and two
  exact duplicates, leaving 1,417 records for 1,403 distinct employees. DAX
  measures expose headcount, a 16.3% overall attrition view (231 cases), age,
  and experience; interactive filters break attrition down by department,
  salary band, role, satisfaction, age, and tenure. The repository records the
  transformations, metric definitions, and analytical limitations; the analysis
  is descriptive, not causal.
- **Stack.** Power BI · Power Query (M) · DAX · TMDL · CSV
- **Links.**
  [Repository](https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard) ·
  [Demo video](https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard/blob/main/assets/HR%20ANALYTICS%20DASHBOARD.mp4)

### Also in the archive

- [Magic Square](https://github.com/HAITHM-ALAKHALI/Magic-Square) (featured on
  Card 07)
- [Online Store — C++](https://github.com/HAITHM-ALAKHALI/Online-Store)
- [Python OOP Store](https://github.com/HAITHM-ALAKHALI/Python-OOP-Online-Store)
  (not listed in the Card 07 “Also Built” strip)

## 04 / Research — additional evaluation detail (Card 08 has title, metrics, links)

**Preprint · Preprints.org · v3 · 05 Nov 2026**

**A Hybrid Architecture for Vision-Based Virtual Mouse Systems** — *Normalized
Gesture Classification and Rule-Based OS Event Dispatching*  
Haithm Abdulwali Al-Akhali · Department of Computer Science, Sana’a University

> Can a probabilistic gesture classifier be dependable enough for real
> interaction when paired with deterministic OS constraints?

- **Contribution.** Separates spatial landmark kinematics from intentional state
  recognition: normalized 42-D hand features feed an RBF-SVM, while a rule-based
  dispatcher owns rate limiting, coordinate freezing, drag hysteresis, and
  context-menu latching. Evaluation goes beyond classification accuracy to
  runtime behavior, suppressed events, and auditability.
- **Evidence beyond the card.** 10,008 development instances across five
  subjects and six gesture classes. The frozen pipeline was also tested
  zero-shot on **three unseen subjects (766 frames)** without subject-specific
  retraining.
- **Metrics.** 98.10% stratified accuracy · 87.86% zero-shot cross-subject ·
  0.717 ms isolated SVM inference. Reported in preprint v3; not peer-reviewed.
- **Links.**
  [Preprint & DOI](https://doi.org/10.20944/preprints202610.3077.v3) ·
  [Code](https://github.com/HAITHM-ALAKHALI/virtual_mouse) ·
  [Kaggle dataset](https://www.kaggle.com/datasets/haithmalakhali/virtual-mouse-landmarks) ·
  [Zenodo archive](https://doi.org/10.5281/zenodo.23773654)

## 05 / Credentials and recognition (no credentials card in the approved design)

- **Cisco CCNA** — General Telecommunication Institute · The Open University
  Cisco ITC · Cisco Networking Academy
  - [Introduction to Networks](https://drive.google.com/file/d/1vEd75fiDAOCr5Bbmaw-GE38kKSRX6mp3/view?usp=sharing)
  - [Switching, Routing & Wireless](https://drive.google.com/file/d/19WrAXnbrgd0bA1zFlgyy5k8RghqhRvN2/view?usp=sharing)
  - [Enterprise Networking, Security & Automation](https://www.credly.com/badges/6f55d213-1bc8-4c7b-8891-0bffb4c09458/public_url)
- **Professional Full Stack Developers** — 120-hour bootcamp · Sana’a
  University, Faculty of Computer and Information Technology ·
  [Certificate](https://drive.google.com/file/d/1Awh3N9wU28uopPlntQpg5xBkKxmrYMC9/view?usp=sharing)
- **Supervised Machine Learning: Regression and Classification** —
  DeepLearning.AI & Stanford Online · September 2026 ·
  [Certificate](https://coursera.org/verify/JK4IYTJ4TOFN)
- **HP LIFE Ambassador** — HP Foundation · April 2026 ·
  [Badge](https://www.life-global.org/en/badges/1db24fb7-ee32-4318-852e-bd21f8d0e901)
- **Sana’a Tech Exhibition 2024** — 48-hour programming event · Sana’a
  University ·
  [Certificate](https://drive.google.com/file/d/1xpCAm_7NmnmwDU5RY7qcJuDzstgT3Ep0/view?usp=sharing)

## 06 / Contact CTA

**Let’s build something complete.** Building something that spans interface,
data, and intelligence? Let’s talk. Destinations (Portfolio, Email, LinkedIn,
GitHub, Kaggle, ORCID) are the same verified links on Card 09, the README HTML
anchor row, and `scripts/config/profile.js`.
