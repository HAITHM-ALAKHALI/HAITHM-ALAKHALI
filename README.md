<div align="center">
  <sub>ENGINEERING DOSSIER / 2026</sub>

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://capsule-render.vercel.app/api?type=rect&amp;color=0:080A0D,100:171D23&amp;height=190&amp;text=Haithm%20Al-Akhali&amp;fontFamily=Georgia&amp;fontSize=56&amp;fontColor=EDEAE2&amp;fontAlignY=50&amp;animation=fadeIn"/>
    <img src="https://capsule-render.vercel.app/api?type=rect&amp;color=0:F5F2E9,100:E9E3D6&amp;height=190&amp;text=Haithm%20Al-Akhali&amp;fontFamily=Georgia&amp;fontSize=56&amp;fontColor=12161B&amp;fontAlignY=50&amp;animation=fadeIn" width="100%" alt="Haithm Al-Akhali — Technical Generalist Engineer"/>
  </picture>

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&amp;weight=500&amp;size=15&amp;duration=3000&amp;pause=800&amp;color=C8A961&amp;center=true&amp;vCenter=true&amp;width=460&amp;height=30&amp;lines=technical+generalist+engineer;full-stack+developer;computer+vision+%2F+HCI;applied+ML+researcher"/>
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&amp;weight=500&amp;size=15&amp;duration=3000&amp;pause=800&amp;color=8A6420&amp;center=true&amp;vCenter=true&amp;width=460&amp;height=30&amp;lines=technical+generalist+engineer;full-stack+developer;computer+vision+%2F+HCI;applied+ML+researcher" width="460" alt="Animated roles: technical generalist engineer, full-stack developer, computer vision and HCI, applied ML researcher"/>
  </picture>

  <p>
    <strong>From interface to inference.</strong><br/>
    I build complete systems across product engineering, applied AI, and human–computer interaction.
  </p>

  <p>
    <a href="https://haithm-al-akhali.vercel.app/">Portfolio ↗</a> &nbsp;·&nbsp;
    <a href="https://github.com/HAITHM-ALAKHALI">GitHub ↗</a> &nbsp;·&nbsp;
    <a href="https://www.linkedin.com/in/haithm-al-akhali-8b09552a9/">LinkedIn ↗</a> &nbsp;·&nbsp;
    <a href="mailto:haithmabdulwali.alakhali@gmail.com">Email ↗</a>
  </p>

  <sub>SANA'A UNIVERSITY · YEMEN</sub>
</div>

## 01 / Profile

I am a computer science student at **Sana'a University** and a **technical generalist**. I work across the layers that make a product feel whole: the interface people touch, the services and data models underneath, and the intelligent behavior that connects them.

My favorite problems sit between disciplines. A gesture interface has to stay stable under jitter and tracking loss. An academic platform has to remain legible across departments, semesters, and user roles. A dashboard has to survive scrutiny of its own metrics. I approach each one the same way: understand the constraint, design the abstraction, build the complete path, and measure what actually happened.

**That is the work I keep coming back to: complete systems, not isolated features.**

## 02 / Capabilities

*A working map, not a proficiency score.*

**Interface** — React · TypeScript · JavaScript · Tailwind CSS · Vite · responsive UI · PWA<br/>
**Service** — Laravel · PHP · REST APIs · JWT · feature tests<br/>
**Intelligence** — Python · OpenCV · MediaPipe · scikit-learn · NumPy · RBF-SVM<br/>
**Data** — MySQL · PostgreSQL · Supabase · Power BI · Power Query · DAX<br/>
**Foundation** — C++ · OOP · algorithms · Git · technical documentation

*The center of gravity is React/TypeScript product engineering and applied computer vision. The surrounding layers are here because the work required them.*

## 03 / Selected Work

> The interesting part is never the stack. It is how the pieces behave together.

<sub>CASE 01 · HUMAN–COMPUTER INTERACTION</sub>

### AI-Powered Virtual Mouse

**Touchless input that behaves like a real pointer.**

<p align="center">
  <img src="https://haithm-al-akhali.vercel.app/images/virtual-mouse/dashboard.webp" width="600" alt="AI Virtual Mouse v2.0 dashboard with a live hand-landmark overlay, detected Move gesture, frame rate, and control settings."/><br/>
  <sub>AI Virtual Mouse v2.0 — live landmark tracking, gesture state, and runtime controls.</sub>
</p>

**Problem.** Camera-based pointing looks effortless until it has to be dependable. Hand jitter, tracking loss, ambiguous gestures, and frame-rate-dependent event repetition all turn a demo into a frustrating input device.

**Approach.** A MediaPipe landmark stream is stabilized with wrist-anchored hand identity, normalized into a 42-dimensional feature vector, and classified with an RBF-SVM. The pointer path adds adaptive smoothing; a deterministic dispatcher adds click cooldowns, coordinate freezing, drag hysteresis, and a latched context-menu state. A separate telemetry thread records dispatched and suppressed events at millisecond resolution.

**Stack** — Python · OpenCV · MediaPipe · scikit-learn · NumPy · CustomTkinter

[Repository ↗](https://github.com/HAITHM-ALAKHALI/virtual_mouse) · [Case study ↗](https://haithm-al-akhali.vercel.app/projects/virtual-mouse)

<sub>CASE 02 · FULL-STACK PRODUCT ENGINEERING</sub>

### Drasty — Academic Resource Platform

**One academic system, from department hierarchy to course resource.**

**Problem.** Academic material is scattered across drives, chats, and outdated pages. Students need to move from department to level to semester to course to resource without guessing where anything lives. Administrators need to manage the same hierarchy without breaking it.

**Approach.** A layered React/TypeScript client lazy-loads separate student and admin applications and uses TanStack Query for server state. A Laravel REST API exposes read resources publicly and protects the academic write routes with JWT authentication; feature tests cover the academic domain. The live interface is Arabic-language.

```text
CLIENT   React · TypeScript
API      Laravel · JWT · REST
DOMAIN   dept › level › semester
         › course › files
```

**Stack** — React · TypeScript · Tailwind CSS · TanStack Query · Laravel · PHP · JWT

[Frontend ↗](https://github.com/HAITHM-ALAKHALI/University-Academic-Resource-Platform) · [API ↗](https://github.com/HAITHM-ALAKHALI/Drasty_BE) · [Live site ↗](https://academic-resource-platform-eight.vercel.app)

<sub>CASE 03 · DATA & DECISION SUPPORT</sub>

### HR Analytics Dashboard

**A dashboard is only as honest as its model.**

<p align="center">
  <img src="https://haithm-al-akhali.vercel.app/images/HR-ANALYTICS-DASHBOARD/HR%20ANALYTICS%20DASHBOARD.webp" width="100%" alt="HR Analytics Dashboard with workforce KPIs and attrition breakdowns by department, salary band, job role, age, and experience."/><br/>
  <sub>Workforce overview, attrition by department, salary band, role, satisfaction, age, and experience.</sub>
</p>

**Problem.** An HR export is not an analytical model. Missing manager tenure, exact duplicates, repeated employee IDs, and inconsistent metric definitions can make a polished dashboard confidently wrong.

**Approach.** Power Query removes 61 rows with missing manager tenure and two exact duplicates, leaving 1,417 records for 1,403 distinct employees. DAX measures expose headcount, a 16.3% overall attrition view (231 cases), age, and experience; interactive filters break attrition down by department, salary band, role, satisfaction, age, and tenure. The repository records the transformations, metric definitions, and analytical limitations; the analysis is descriptive, not causal.

**Stack** — Power BI · Power Query (M) · DAX · TMDL · CSV

[Repository ↗](https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard) · [Demo video ↗](https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard/blob/main/assets/HR%20ANALYTICS%20DASHBOARD.mp4)

**Also in the archive:** [Magic Square ↗](https://github.com/HAITHM-ALAKHALI/Magic-Square) · [Online Store — C++ ↗](https://github.com/HAITHM-ALAKHALI/Online-Store) · [Python OOP Store ↗](https://github.com/HAITHM-ALAKHALI/Python-OOP-Online-Store)

## 04 / Research

<sub>PREPRINT · PREPRINTS.ORG · V3 · 05 NOV 2026</sub>

### A Hybrid Architecture for Vision-Based Virtual Mouse Systems

*Normalized Gesture Classification and Rule-Based OS Event Dispatching*<br/>
**Haithm Abdulwali Al-Akhali** · Department of Computer Science, Sana'a University

> Can a probabilistic gesture classifier be dependable enough for real interaction when paired with deterministic OS constraints?

**Contribution.** The paper separates spatial landmark kinematics from intentional state recognition. Normalized 42-D hand features feed an RBF-SVM; a rule-based dispatcher owns rate limiting, coordinate freezing, drag hysteresis, and context-menu latching. The evaluation goes beyond classification accuracy to runtime behavior, suppressed events, and auditability.

**Evidence.** 10,008 development instances across five subjects and six gesture classes. The frozen pipeline was also tested zero-shot on three unseen subjects (766 frames) without subject-specific retraining.

| **98.10%** | **87.86%** | **0.717 ms** |
|:---:|:---:|:---:|
| stratified accuracy | zero-shot cross-subject | isolated SVM inference |

*Reported in preprint v3; not peer-reviewed.*

[Preprint & DOI ↗](https://doi.org/10.20944/preprints202610.3077.v3) · [Code ↗](https://github.com/HAITHM-ALAKHALI/virtual_mouse) · [Kaggle dataset ↗](https://www.kaggle.com/datasets/haithmalakhali/virtual-mouse-landmarks) · [Zenodo archive ↗](https://doi.org/10.5281/zenodo.23773654)

## 05 / Credentials

- **Cisco CCNA**<br/>
  <sub>General Telecommunication Institute · The Open University Cisco ITC · Cisco Networking Academy</sub>

  - [Introduction to Networks ↗](https://drive.google.com/file/d/1vEd75fiDAOCr5Bbmaw-GE38kKSRX6mp3/view?usp=sharing)
  - [Switching, Routing & Wireless ↗](https://drive.google.com/file/d/19WrAXnbrgd0bA1zFlgyy5k8RghqhRvN2/view?usp=sharing)
  - [Enterprise Networking, Security & Automation ↗](https://www.credly.com/badges/6f55d213-1bc8-4c7b-8891-0bffb4c09458/public_url)
- **Professional Full Stack Developers** — 120-hour bootcamp · Sana'a University, Faculty of Computer and Information Technology · [Certificate ↗](https://drive.google.com/file/d/1Awh3N9wU28uopPlntQpg5xBkKxmrYMC9/view?usp=sharing)
- **Supervised Machine Learning: Regression and Classification** — DeepLearning.AI & Stanford Online · September 2026 · [Certificate ↗](https://coursera.org/verify/JK4IYTJ4TOFN)

<sub>ACTIVITY & RECOGNITION</sub>

- **HP LIFE Ambassador** — HP Foundation · April 2026 · [Badge ↗](https://www.life-global.org/en/badges/1db24fb7-ee32-4318-852e-bd21f8d0e901)
- **Sana'a Tech Exhibition 2024** — 48-hour programming event · Sana'a University · [Certificate ↗](https://drive.google.com/file/d/1xpCAm_7NmnmwDU5RY7qcJuDzstgT3Ep0/view?usp=sharing)

## 06 / Contact

<p align="center">
  <strong>Let's build something complete.</strong><br/>
  Building something that spans interface, data, and intelligence? Let's talk.
</p>

<p align="center">
  <a href="https://haithm-al-akhali.vercel.app/">Portfolio ↗</a> &nbsp;·&nbsp;
  <a href="mailto:haithmabdulwali.alakhali@gmail.com">Email ↗</a> &nbsp;·&nbsp;
  <a href="https://www.linkedin.com/in/haithm-al-akhali-8b09552a9/">LinkedIn ↗</a> &nbsp;·&nbsp;
  <a href="https://github.com/HAITHM-ALAKHALI">GitHub ↗</a> &nbsp;·&nbsp;
  <a href="https://www.kaggle.com/haithmalakhali">Kaggle ↗</a> &nbsp;·&nbsp;
  <a href="https://orcid.org/0009-0001-5625-4312">ORCID ↗</a>
</p>

<p align="center"><sub>SANA'A, YEMEN · UTC+3</sub></p>
