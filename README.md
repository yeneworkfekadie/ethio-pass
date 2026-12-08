# 🇪🇹 EthioPass (ኢትዮ-ፓስ)
### AI-Powered Adaptive Exam Preparation for Ethiopian National Exams (Grade 12 & Grade 8)

**EthioPass** is an intelligent diagnostic and adaptive learning system designed specifically for the Ethiopian secondary school curriculum (EUEE Grade 12 Exit/Entrance Exam and Grade 8 Regional Ministry Exams).

---

## 🏗️ System Architecture

```text
ethio-exam-prep/
├── extractor/               # OCR & Gemini Extraction Pipeline
│   ├── requirements.txt     # Dependencies (google-generativeai, pydantic, etc.)
│   ├── models.py            # Pydantic schema with LaTeX & trap tags
│   ├── extractor.py         # Gemini Multimodal PDF/image extraction
│   └── seed_exporter.py     # SQLite & PostgreSQL seed export
│
├── engine/                  # Adaptive Diagnostic Engine
│   ├── curriculum_graph.py  # Ethiopian prerequisite dependency graph
│   ├── bkt_engine.py        # Bayesian Knowledge Tracing & IRT selector
│   └── test_simulation.py  # Verified end-to-end diagnostic simulation
│
└── client/                  # Mobile & Web Client Shell
    └── src/
        ├── types.ts         # TypeScript data contracts
        ├── components/
        │   ├── KaTeXRenderer.tsx   # Offline LaTeX formula renderer
        │   ├── DiagnosticReport.tsx# Visual gap analysis & remedial trigger
        │   └── PaymentModal.tsx    # Telebirr / CBE Birr / Chapa Checkout
        └── screens/
            ├── HomeScreen.tsx      # Dashboard with subject readiness & streaks
            └── QuizScreen.tsx      # Adaptive test player with trap diagnostics
```

---

## 🚀 Key Features

1. **Prerequisite Gap Tracer:**
   * If a student fails a Grade 12 Calculus or Kinematics problem, the engine traces back along the **Curriculum Dependency Graph** to identify whether the true root weakness lies in Grade 10 Trigonometry or Grade 9 Algebra.
2. **Distractor & Trap Diagnosis:**
   * Every incorrect option (A, B, C, D) is tagged with its specific misconception (e.g. *forgot to square the velocity component in $H = \frac{v_y^2}{2g}$*), giving students instant clarity on *why* they erred.
3. **100% Offline-First:**
   * Subject packs and KaTeX math formulas render locally using SQLite without consuming mobile data.
4. **Local Payment Integration:**
   * Built for Ethiopian payment rails (**Telebirr**, **CBE Birr**, **Chapa**) with micro-subscription pricing (50 ETB/mo).

---

## 🛠️ How to Run the Project

### 0. Client Setup (one-time)
```bash
cd client
npm install
node scripts/build-katex-assets.js   # regenerates offline KaTeX bundles (run after changing katex version)
npx expo start                        # press 'w' for web, or scan QR with Expo Go
```

### 1. Test the Adaptive Diagnostic Simulation
```bash
cd engine
python test_simulation.py
```

### 2. Digitize an Exam Paper (PDF to Structured LaTeX JSON & SQLite)
```bash
cd extractor
pip install -r requirements.txt

# Set your API Key
export GEMINI_API_KEY="your_api_key"

# Ingest and export
python extractor.py --pdf ./euee_2016_physics.pdf --subject PHYSICS --grade 12 --year_ec 2016
```

### 3. Run the Backend API (payments + telemetry sync)
```bash
cd backend
npm install
npm run dev        # http://localhost:5000
```

---

## 📈 Roadmap & Next Milestones

- [x] Knowledge Graph & BKT Diagnostic Engine
- [x] Multimodal Exam Digitization Pipeline
- [x] Mobile UI Component Architecture
- [ ] Telegram Mini App (TMA) distribution bundle
- [ ] Localized Audio Voice Explanations (Amharic & Afaan Oromoo)
