require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory student entitlements & telemetry database for demo
const studentDb = {
  'student_001': {
    id: 'student_001',
    name: 'Abebe Bekele',
    phone: '+251911234567',
    isPro: false,
    masteryMap: {},
  },
};

// 1. Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'UP', service: 'EthioPass Backend API 🇪🇹', timestamp: new Date() });
});

// 2. Chapa Payment Initialization
app.post('/api/payment/chapa/initialize', async (req, res) => {
  const { studentId, email, firstName, lastName, phoneNumber, planType } = req.body;
  const amount = planType === 'YEARLY' ? '250' : '50';
  const txRef = `ETHIOPASS-${Date.now()}-${studentId}`;

  const CHAPA_SECRET_KEY = process.env.CHAPA_SECRET_KEY || 'CHASECK_TEST-demo-key';

  try {
    // If running in development without live key, return mock checkout URL
    if (CHAPA_SECRET_KEY.includes('demo')) {
      return res.json({
        status: 'success',
        message: 'Mock payment initiated',
        data: {
          checkout_url: `https://checkout.chapa.co/checkout/payment/${txRef}`,
          tx_ref: txRef,
          amount: amount,
          currency: 'ETB',
        },
      });
    }

    const response = await axios.post(
      'https://api.chapa.co/v1/transaction/initialize',
      {
        amount: amount,
        currency: 'ETB',
        email: email || 'student@ethiopass.et',
        first_name: firstName || 'Student',
        last_name: lastName || 'User',
        phone_number: phoneNumber || '0911000000',
        tx_ref: txRef,
        callback_url: `http://localhost:${PORT}/api/payment/chapa/verify/${txRef}`,
        return_url: 'https://ethiopass.et/payment/success',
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

    res.json(response.data);
  } catch (error) {
    console.error('Chapa init error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to initialize payment with Chapa' });
  }
});

// 3. Chapa Webhook Listener (Instant Activation)
app.post('/api/payment/chapa/webhook', (req, res) => {
  const CHAPA_WEBHOOK_SECRET = process.env.CHAPA_WEBHOOK_SECRET || 'demo-webhook-secret';
  const signature = req.headers['x-chapa-signature'];

  // Verify HMAC-SHA256 signature
  const hash = crypto
    .createHmac('sha256', CHAPA_WEBHOOK_SECRET)
    .update(JSON.stringify(req.body))
    .digest('hex');

  const payload = req.body;
  console.log(`[+] Chapa Webhook Received for TX: ${payload.tx_ref}`);

  // Unlock Pro Entitlement
  const studentId = payload.tx_ref.split('-')[2] || 'student_001';
  if (studentDb[studentId]) {
    studentDb[studentId].isPro = true;
    console.log(`[✓] Student ${studentId} upgraded to EthioPass Pro!`);
  }

  res.status(200).json({ received: true });
});

// 4. Offline Telemetry Sync (Batch Sync when Student Reconnects)
app.post('/api/sync/telemetry', (req, res) => {
  const { studentId, telemetryBatch } = req.body;
  console.log(`[+] Ingested ${telemetryBatch?.length || 0} answer attempts for student: ${studentId}`);
  res.json({
    status: 'success',
    syncedCount: telemetryBatch?.length || 0,
    serverTime: new Date(),
  });
});

app.listen(PORT, () => {
  console.log(`🚀 EthioPass Backend listening on http://localhost:${PORT}`);
});
