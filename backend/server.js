require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'students.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Keep raw body for Chapa webhook signature verification
app.use(express.json({
  verify: (req, res, buf) => { req.rawBody = buf; },
}));
app.use(cors());

// ---------------------------------------------------------------------------
// Persistence (JSON file store — swap for Postgres via seed_exporter when ready)
// ---------------------------------------------------------------------------
function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    console.error('Failed to load student DB, starting fresh:', e.message);
  }
  return {};
}

function saveDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

let studentDb = loadDb();

function getOrCreateStudent(studentId, profile = {}) {
  if (!studentDb[studentId]) {
    studentDb[studentId] = {
      id: studentId,
      name: profile.name || 'EthioPass Student',
      phone: profile.phone || '',
      telegramId: profile.telegramId || null,
      isPro: false,
      planType: null,
      txRef: null,
      masteryMap: {},
      attempts: [],
      streakDays: 0,
      lastActiveDate: null,
      createdAt: new Date().toISOString(),
    };
    saveDb(studentDb);
  }
  return studentDb[studentId];
}

// ---------------------------------------------------------------------------
// BKT parameters (mirrors engine/bkt_engine.py)
// ---------------------------------------------------------------------------
const BKT = { P_INIT: 0.20, P_TRANSIT: 0.15, P_GUESS: 0.25, P_SLIP: 0.10 };

function updateMastery(currentP, isCorrect) {
  const pL = Math.max(0.01, Math.min(0.99, currentP ?? BKT.P_INIT));
  const pObsKnown = isCorrect ? 1 - BKT.P_SLIP : BKT.P_SLIP;
  const pObsUnknown = isCorrect ? BKT.P_GUESS : 1 - BKT.P_GUESS;
  const pObs = pL * pObsKnown + (1 - pL) * pObsUnknown;
  const posterior = (pL * pObsKnown) / pObs;
  return Math.round((posterior + (1 - posterior) * BKT.P_TRANSIT) * 10000) / 10000;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// 1. Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'UP', service: 'EthioPass Backend API', timestamp: new Date() });
});

// 2. Student profile (Telegram Mini App identity)
app.get('/api/student/:id', (req, res) => {
  const student = getOrCreateStudent(req.params.id, { telegramId: req.query.tgId });
  res.json({ status: 'success', student });
});

app.post('/api/student/:id/profile', (req, res) => {
  const student = getOrCreateStudent(req.params.id, req.body);
  if (req.body.name) student.name = req.body.name;
  if (req.body.phone) student.phone = req.body.phone;
  student.telegramId = req.body.telegramId || student.telegramId;
  saveDb(studentDb);
  res.json({ status: 'success', student });
});

// 3. Chapa Payment Initialization
app.post('/api/payment/chapa/initialize', async (req, res) => {
  const { studentId, email, firstName, lastName, phoneNumber, planType } = req.body;
  if (!studentId) return res.status(400).json({ error: 'studentId is required' });

  const amount = planType === 'YEARLY' ? '250' : '50';
  const txRef = `ETHIOPASS-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;

  const CHAPA_SECRET_KEY = process.env.CHAPA_SECRET_KEY || 'CHASECK_TEST-demo-key';
  const student = getOrCreateStudent(studentId);

  try {
    if (CHAPA_SECRET_KEY.includes('demo')) {
      student.txRef = txRef;
      student.pendingPlan = planType || 'MONTHLY';
      saveDb(studentDb);
      return res.json({
        status: 'success',
        message: 'Mock payment initiated (no live Chapa key configured)',
        data: {
          checkout_url: `https://checkout.chapa.co/checkout/payment/${txRef}`,
          tx_ref: txRef,
          amount,
          currency: 'ETB',
          is_mock: true,
        },
      });
    }

    const baseUrl = process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`;
    const response = await axios.post(
      'https://api.chapa.co/v1/transaction/initialize',
      {
        amount,
        currency: 'ETB',
        email: email || `${studentId}@ethiopass.et`,
        first_name: firstName || 'Student',
        last_name: lastName || 'User',
        phone_number: phoneNumber || '0911000000',
        tx_ref: txRef,
        callback_url: `${baseUrl}/api/payment/chapa/webhook`,
        return_url: `${baseUrl}/payment/success?tx_ref=${txRef}`,
        customization: {
          title: 'EthioPass National Exam Pro',
          description: 'Unlock 10+ Years of EUEE Solved Papers & Explanations',
        },
      },
      {
        headers: {
          Authorization: `Bearer ${CHAPA_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data?.status === 'success') {
      student.txRef = txRef;
      student.pendingPlan = planType || 'MONTHLY';
      saveDb(studentDb);
    }

    res.json(response.data);
  } catch (error) {
    console.error('Chapa init error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to initialize payment with Chapa' });
  }
});

// 4. Chapa Webhook Listener (Instant Activation)
app.post('/api/payment/chapa/webhook', (req, res) => {
  const CHAPA_WEBHOOK_SECRET = process.env.CHAPA_WEBHOOK_SECRET || '';
  const signature = req.headers['x-chapa-signature'];

  // Verify HMAC-SHA256 signature over the RAW request body (timing-safe)
  if (CHAPA_WEBHOOK_SECRET) {
    const expected = crypto
      .createHmac('sha256', CHAPA_WEBHOOK_SECRET)
      .update(req.rawBody || Buffer.from(JSON.stringify(req.body)))
      .digest('hex');

    const sigBuf = Buffer.from(String(signature || ''), 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      console.warn('[!] Chapa webhook rejected: invalid signature');
      return res.status(401).json({ error: 'Invalid signature' });
    }
  } else {
    console.warn('[!] CHAPA_WEBHOOK_SECRET not set — accepting unsigned webhook (dev mode)');
  }

  const payload = req.body;
  const event = payload.event;
  console.log(`[+] Chapa Webhook: event=${event} tx=${payload.tx_ref}`);

  // Chapa sends event=charge.success on successful payment
  if (event === 'charge.success' || payload.status === 'success') {
    const txRef = String(payload.tx_ref || '');
    const student = Object.values(studentDb).find((s) => s.txRef === txRef);
    if (student) {
      student.isPro = true;
      student.planType = student.pendingPlan || 'MONTHLY';
      student.paidAt = new Date().toISOString();
      saveDb(studentDb);
      console.log(`[✓] Student ${student.id} upgraded to EthioPass Pro!`);
    } else {
      console.warn(`[!] Webhook for unknown tx_ref: ${payload.tx_ref}`);
    }
  }

  res.status(200).json({ received: true });
});

// 5. Payment verification (client polls this after checkout redirect)
app.get('/api/payment/chapa/verify/:txRef', async (req, res) => {
  const { txRef } = req.params;
  const student = Object.values(studentDb).find((s) => s.txRef === txRef);

  if (!student) return res.status(404).json({ error: 'Unknown transaction' });
  if (student.isPro) return res.json({ status: 'success', isPro: true, studentId: student.id });

  const CHAPA_SECRET_KEY = process.env.CHAPA_SECRET_KEY || '';
  if (CHAPA_SECRET_KEY && !CHAPA_SECRET_KEY.includes('demo')) {
    try {
      const verify = await axios.get(`https://api.chapa.co/v1/transaction/verify/${txRef}`, {
        headers: { Authorization: `Bearer ${CHAPA_SECRET_KEY}` },
      });
      const data = verify.data?.data;
      if (data?.status === 'success') {
        student.isPro = true;
        student.planType = student.pendingPlan || 'MONTHLY';
        student.paidAt = new Date().toISOString();
        saveDb(studentDb);
        return res.json({ status: 'success', isPro: true, studentId: student.id });
      }
      return res.json({ status: 'pending', isPro: false, chapaStatus: data?.status });
    } catch (e) {
      console.error('Chapa verify error:', e.response?.data || e.message);
      return res.status(502).json({ error: 'Verification failed' });
    }
  }

  // Demo mode: mock checkout — confirm via explicit client action only
  res.json({ status: 'pending', isPro: false, is_mock: true });
});

// Demo-mode helper: simulate a completed mock payment (dev only)
app.post('/api/payment/demo/complete/:txRef', (req, res) => {
  if ((process.env.CHAPA_SECRET_KEY || 'demo').includes('demo') || !process.env.CHAPA_SECRET_KEY) {
    const student = Object.values(studentDb).find((s) => s.txRef === req.params.txRef);
    if (student) {
      student.isPro = true;
      student.planType = student.pendingPlan || 'MONTHLY';
      student.paidAt = new Date().toISOString();
      saveDb(studentDb);
      return res.json({ status: 'success', isPro: true });
    }
    return res.status(404).json({ error: 'Unknown transaction' });
  }
  res.status(403).json({ error: 'Demo completion disabled in production mode' });
});

// 6. Offline Telemetry Sync — updates BKT mastery per attempt
app.post('/api/sync/telemetry', (req, res) => {
  const { studentId, telemetryBatch } = req.body;
  if (!studentId || !Array.isArray(telemetryBatch)) {
    return res.status(400).json({ error: 'studentId and telemetryBatch[] are required' });
  }

  const student = getOrCreateStudent(studentId);
  let processed = 0;

  for (const attempt of telemetryBatch) {
    const { conceptId, isCorrect, questionId } = attempt;
    if (!conceptId || typeof isCorrect !== 'boolean') continue;

    const prev = student.masteryMap[conceptId] ?? BKT.P_INIT;
    student.masteryMap[conceptId] = updateMastery(prev, isCorrect);

    student.attempts.push({
      questionId: questionId || null,
      conceptId,
      isCorrect,
      answeredAt: attempt.answeredAt || new Date().toISOString(),
    });
    if (student.attempts.length > 5000) student.attempts = student.attempts.slice(-5000);
    processed++;
  }

  // Streak update based on last active date
  const today = new Date().toISOString().split('T')[0];
  if (student.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    student.streakDays = student.lastActiveDate === yesterday ? (student.streakDays || 0) + 1 : 1;
    student.lastActiveDate = today;
  }

  saveDb(studentDb);
  res.json({
    status: 'success',
    syncedCount: processed,
    masteryMap: student.masteryMap,
    streakDays: student.streakDays,
    serverTime: new Date(),
  });
});

app.get('/api/student/:id/mastery', (req, res) => {
  const student = studentDb[req.params.id];
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json({ status: 'success', masteryMap: student.masteryMap, streakDays: student.streakDays });
});

app.listen(PORT, () => {
  console.log(`🚀 EthioPass Backend listening on http://localhost:${PORT}`);
});
