const express = require('express');
const router = express.Router();
const webpush = require('web-push');
const Subscription = require('../models/Subscription');

let jwt = null;
try { jwt = require('jsonwebtoken'); } catch (e) {}

if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:admin@pradhfuel.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

function getUserId(req) {
  try {
    const auth = req.headers.authorization || '';
    if (!auth.startsWith('Bearer ') || !jwt) return null;
    const decoded = jwt.verify(auth.slice(7), process.env.JWT_SECRET);
    return decoded.id || decoded._id || decoded.userId || null;
  } catch (e) {
    return null;
  }
}

router.post('/subscribe', async (req, res) => {
  try {
    const { subscription, deviceInfo } = req.body || {};
    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({ success: false, message: 'Invalid subscription' });
    }
    await Subscription.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        endpoint: subscription.endpoint,
        keys: subscription.keys,
        deviceInfo: deviceInfo || 'unknown',
        userId: getUserId(req),
      },
      { upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ success: true });
  } catch (err) {
    console.error('subscribe error:', err.message);
    res.status(500).json({ success: false, message: 'Subscribe failed' });
  }
});

router.post('/unsubscribe', async (req, res) => {
  try {
    const { endpoint } = req.body || {};
    if (endpoint) await Subscription.deleteOne({ endpoint });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

router.post('/send-all', async (req, res) => {
  try {
    const { title, body, url } = req.body || {};
    const payload = JSON.stringify({
      title: title || 'PRADH Desi Fuel',
      body: body || 'Naya notification!',
      url: url || '/',
    });
    const subs = await Subscription.find({});
    let sent = 0, failed = 0;
    const dead = [];
    for (const sub of subs) {
      try {
        await webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, payload);
        sent++;
      } catch (err) {
        failed++;
        if (err.statusCode === 404 || err.statusCode === 410) dead.push(sub.endpoint);
      }
    }
    if (dead.length) await Subscription.deleteMany({ endpoint: { $in: dead } });
    res.json({ success: true, sent, failed });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
