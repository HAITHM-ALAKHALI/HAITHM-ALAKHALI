<div align="center">
  <img
    src="https://capsule-render.vercel.app/api?type=rect&amp;color=0:11151A,100:181F26&amp;height=190&amp;text=Haithm%20Abdulwali%20Al-Akhali&amp;fontSize=36&amp;fontColor=EAEBE6&amp;fontAlignY=40&amp;desc=TECHNICAL%20GENERALIST%20ENGINEER&amp;descSize=16&amp;descAlignY=67&amp;descColor=C4A858"
    width="100%"
    alt="Haithm Abdulwali Al-Akhali — Technical Generalist Engineer"
  />

  <p>
    Computer Science student working across <strong>full-stack software, applied AI, and human-computer interaction</strong>.<br/>
    I turn complex problems into complete systems through thoughtful architecture, practical implementation, and evidence-driven iteration.
  </p>

  <a href="https://haithm-al-akhali.vercel.app/">
    <img src="https://img.shields.io/badge/Portfolio-C4A858?style=flat-square&amp;logo=googlechrome&amp;logoColor=11151A" alt="Personal portfolio"/>
  </a>
  &nbsp;
  <a href="https://www.linkedin.com/in/haithm-al-akhali-8b09552a9/">
    <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&amp;logo=linkedin&amp;logoColor=white" alt="LinkedIn profile"/>
  </a>
  &nbsp;
  <a href="https://github.com/HAITHM-ALAKHALI">
    <img src="https://img.shields.io/badge/GitHub-181F26?style=flat-square&amp;logo=github&amp;logoColor=EAEBE6" alt="GitHub profile"/>
  </a>
</div>

---

## 01 — Engineering Profile

I am a Computer Science student at **Sana'a University** interested in how software layers fit together: user interfaces, APIs, data models, intelligent services, and the people who use them. My work spans full-stack product development, applied machine learning, computer vision, data analytics, and human-computer interaction.

I approach engineering by understanding the problem and its constraints, designing appropriate abstractions, and validating the result through implementation, measurement, and iteration. I am particularly interested in combining software engineering with applied AI to build practical, research-informed products—not isolated demos or technology-specific solutions.

---

## 02 — Technical Expertise

| Domain | Technologies and engineering practice |
|:---|:---|
| **Product & Frontend** | React · TypeScript · JavaScript · HTML5 · CSS3 · Tailwind CSS · Vite · Responsive UI · PWA |
| **Backend & Architecture** | PHP · Laravel · REST APIs · JWT authentication · Modular service design |
| **AI & Computer Vision** | Python · OpenCV · MediaPipe · scikit-learn · NumPy · RBF-SVM · Feature normalization · Model evaluation |
| **Data & Analytics** | MySQL · PostgreSQL · Supabase · Power BI · Power Query (M) · DAX · ETL |
| **Foundations & Tools** | C++ · Object-oriented programming · Algorithms · Git · GitHub |

*Depth varies by domain. Node.js, Express.js, Prisma ORM, Docker, and VPS deployment reflect verified training in a 120-hour full-stack bootcamp rather than claims of equal production proficiency.*

---

## 03 — Selected Engineering Work

### [AI-Powered Virtual Mouse Agent](https://github.com/HAITHM-ALAKHALI/virtual_mouse)

A real-time, touchless desktop interaction system that translates hand landmarks and gestures into operating-system pointer actions.

- **Engineering problem:** Maintain stable, intentional interaction despite hand jitter, tracking loss, gesture ambiguity, and frame-rate-dependent event repetition.
- **Technical approach:** MediaPipe landmark extraction, 42D anatomical normalization, RBF-SVM classification, adaptive smoothing, rule-based event dispatching, and asynchronous telemetry for runtime auditing.
- **Core technologies:** `Python` `OpenCV` `MediaPipe` `scikit-learn` `NumPy` `CustomTkinter`

[Repository](https://github.com/HAITHM-ALAKHALI/virtual_mouse) · [Case study & demo](https://haithm-al-akhali.vercel.app/projects/virtual-mouse)

### [Drasty — University Academic Resource Platform](https://github.com/HAITHM-ALAKHALI/University-Academic-Resource-Platform)

A full-stack academic resource system with distinct student browsing and administrator management experiences.

- **Engineering problem:** Organize academic materials and management workflows across departments, levels, semesters, courses, instructors, and resource types.
- **Technical approach:** A modular React/TypeScript client with lazy-loaded experiences and query-driven services, backed by a Laravel REST API with JWT-protected write operations and API feature tests.
- **Core technologies:** `React` `TypeScript` `Tailwind CSS` `TanStack Query` `Laravel` `PHP` `JWT`

[Frontend repository](https://github.com/HAITHM-ALAKHALI/University-Academic-Resource-Platform) · [API repository](https://github.com/HAITHM-ALAKHALI/Drasty_BE) · [Live frontend](https://academic-resource-platform-eight.vercel.app)

### [HR Analytics Dashboard](https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard)

An interactive business-intelligence report for exploring workforce demographics, compensation tiers, and employee attrition.

- **Engineering problem:** Transform raw HR records into a consistent analytical model with understandable metrics and useful interactive breakdowns.
- **Technical approach:** Power Query cleaning and deduplication, DAX measures, interactive department and age-group filters, and documentation that makes metric definitions and analytical limitations explicit.
- **Core technologies:** `Power BI` `Power Query (M)` `DAX` `TMDL` `CSV`

[Repository](https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard) · [Demo video](https://github.com/HAITHM-ALAKHALI/HR-Analytics-PowerBI-Dashboard/blob/main/assets/HR%20ANALYTICS%20DASHBOARD.mp4)

### [Magic Square Game](https://github.com/HAITHM-ALAKHALI/Magic-Square)

An interactive mathematical puzzle with dynamically generated grids and immediate rule validation.

- **Engineering problem:** Enforce magic-square constraints across multiple grid sizes while providing clear, responsive input feedback.
- **Technical approach:** Dynamic 3×3–9×9 grid generation, magic-constant calculation, row/column/diagonal validation, and duplicate and integer-input checks.
- **Core technologies:** `JavaScript (ES6+)` `Algorithms` `HTML5` `CSS3`

[Repository](https://github.com/HAITHM-ALAKHALI/Magic-Square) · [Live demo](https://haithm-alakhali.github.io/Magic-Square/)

---

## 04 — Research & Open Artifacts

### [A Hybrid Architecture for Vision-Based Virtual Mouse Systems](https://doi.org/10.20944/preprints202610.3077.v3)

*Normalized Gesture Classification and Rule-Based OS Event Dispatching*<br/>
**Haithm Abdulwali Al-Akhali · Preprints.org · Preprint v3 · Posted 5 November 2026 · Not peer-reviewed**

The research investigates how probabilistic gesture classification can be combined with deterministic operating-system constraints to produce more stable vision-based pointing interactions.

- **Contribution:** A hybrid architecture spanning normalized hand-landmark features, RBF-SVM inference, smoothing, state-based action dispatching, and millisecond-resolution telemetry.
- **Evaluation:** 10,008 development instances across six gesture classes; the paper reports **98.10% stratified sample-level accuracy**, **87.86% zero-shot cross-subject accuracy**, and **0.717 ms isolated SVM inference latency**.
- **Open artifacts:** Source implementation, benchmark data, evaluation scripts, trained model, telemetry logs, and an archival software record.

[Preprint & DOI](https://doi.org/10.20944/preprints202610.3077.v3) · [Code](https://github.com/HAITHM-ALAKHALI/virtual_mouse) · [Kaggle dataset](https://www.kaggle.com/datasets/haithmalakhali/virtual-mouse-landmarks) · [Zenodo archive](https://doi.org/10.5281/zenodo.23773654)

---

## 05 — Credentials & Recognition

### Selected certifications

| Credential | Issuer | Verification |
|:---|:---|:---|
| CCNA: Introduction to Networks and Switching | General Telecommunication Institute | [Certificate](https://drive.google.com/file/d/1vEd75fiDAOCr5Bbmaw-GE38kKSRX6mp3/view?usp=sharing) |
| CCNA: Routing and Wireless Essentials | General Telecommunication Institute | [Certificate](https://drive.google.com/file/d/19WrAXnbrgd0bA1zFlgyy5k8RghqhRvN2/view?usp=sharing) |
| CCNA: Enterprise Networking, Security, and Automation | The Open University Cisco ITC · Cisco Networking Academy | [Badge](https://www.credly.com/badges/6f55d213-1bc8-4c7b-8891-0bffb4c09458/public_url) |
| Professional Full Stack Developers — 120-hour bootcamp | Sana'a University, Faculty of Computer and Information Technology | [Certificate](https://drive.google.com/file/d/1Awh3N9wU28uopPlntQpg5xBkKxmrYMC9/view?usp=sharing) |
| Introduction to Software Engineering — November 2025 | IBM · Coursera | [Certificate](https://coursera.org/verify/6R7B12UXS4BQ) |
| Building Web Applications in PHP — April 2026 | University of Michigan · Coursera | [Certificate](https://coursera.org/verify/2BR01KYON6FQ) |
| Supervised Machine Learning: Regression and Classification — September 2026 | DeepLearning.AI & Stanford Online · Coursera | [Certificate](https://coursera.org/verify/JK4IYTJ4TOFN) |

### Recognition

- **[HP LIFE Ambassador](https://www.life-global.org/en/badges/1db24fb7-ee32-4318-852e-bd21f8d0e901)** — HP Foundation, April 2026; selected to promote digital literacy, entrepreneurship, and practical career skills among students.
- **[Sana'a Tech Exhibition 2024](https://drive.google.com/file/d/1xpCAm_7NmnmwDU5RY7qcJuDzstgT3Ep0/view?usp=sharing)** — Sana'a University, November 2024; participated in a competitive 48-hour programming event.

---

## 06 — Current Focus

- **Full-stack architecture:** Building modular products with clear service boundaries, robust authentication, and well-defined data models.
- **Applied AI & HCI:** Developing and evaluating computer-vision interactions with attention to latency, stability, generalization, and reproducibility.
- **Complete product engineering:** Connecting implementation with usable interfaces, technical documentation, deployment, and empirical validation.
- **Research-informed development:** Using experiments and open artifacts to turn technical questions into practical engineering knowledge.

---

## 07 — Connect

Explore my work or follow my research and engineering activity:

**[Portfolio](https://haithm-al-akhali.vercel.app/)** · **[LinkedIn](https://www.linkedin.com/in/haithm-al-akhali-8b09552a9/)** · **[GitHub](https://github.com/HAITHM-ALAKHALI)** · **[Kaggle](https://www.kaggle.com/haithmalakhali)** · **[ORCID](https://orcid.org/0009-0001-5625-4312)**
