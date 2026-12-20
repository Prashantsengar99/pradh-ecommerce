// ============================================================
// 🚀 PUSH SERVICE — Server-side web-push sender
// Sends real push notifications (works even when site closed)
//
// Requires: npm install web-push
// ============================================================

const webpush = require('web-push');
const Subscription = require('../models/Subscription'); // adjust to your DB

// Configure web-push with VAPID details
let configured = false;
function configure() {
  if (configured) return;
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
    console.warn('⚠️  VAPID keys missing in .env — push notifications will not work. Run utils/generateVapidKeys.js');
    return;
  }
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:admin@pradhfuel.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  configured = true;
}

/**
 * Send a push notification to ONE user (all their subscribed devices).
 *
 * @param {string} userId  - the user to notify
 * @param {object} payload - { title, body, icon, badge, tag, url, type, data }
 * @returns {Promise<{sent:number, failed:number}>}
 */
async function sendPushToUser(userId, payload) {
  configure();
  if (!configured) return { sent: 0, failed: 0 };

  const subs = await Subscription.find({ userId }).lean();
  if (!subs.length) return { sent: 0, failed: 0 };

  const payloadStr = JSON.stringify({
    title: payload.title || 'PRADH DESI FUEL',
    body: payload.body || '',
    icon: payload.icon || '/logo192.png',
    badge: payload.badge || '/badge-72x72.png',
    tag: payload.tag || `notif-${Date.now()}`,
    url: payload.url || '/',
    type: payload.type || 'info',
    data: payload.data || {},
    timestamp: Date.now(),
  });

  let sent = 0;
  let failed = 0;
  const deadIds = [];

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
          },
          payloadStr,
          { TTL: 60 * 60 * 24 } // 24 hour time-to-live
        );
        sent++;
      } catch (err) {
        failed++;
        // 410 = gone, 404 = not found → subscription is dead, remove it
        if (err.statusCode === 410 || err.statusCode === 404) {
          deadIds.push(sub._id);
        } else {
          console.warn('Push failed for sub', sub._id, ':', err.statusCode, err.message);
        }
      }
    })
  );

  if (deadIds.length) {
    await Subscription.deleteMany({ _id: { $in: deadIds } });
    console.log(`🧹 Removed ${deadIds.length} dead subscription(s)`);
  }

  return { sent, failed };
}

/**
 * Broadcast a push notification to ALL users (e.g. festival promo).
 * @param {object} payload - same shape as sendPushToUser
 */
async function broadcastPush(payload) {
  configure();
  if (!configured) return { sent: 0, failed: 0 };

  const allSubs = await Subscription.find({}).lean();
  console.log(`📢 Broadcasting to ${allSubs.length} subscriptions`);

  let sent = 0, failed = 0;
  const payloadStr = JSON.stringify({
    title: payload.title || 'PRADH DESI FUEL',
    body: payload.body || '',
    icon: payload.icon || '/logo192.png',
    badge: payload.badge || '/badge-72x72.png',
    tag: payload.tag || `broadcast-${Date.now()}`,
    url: payload.url || '/',
    type: payload.type || 'promo',
    data: payload.data || {},
    timestamp: Date.now(),
  });

  await Promise.all(
    allSubs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: sub.keys },
          payloadStr
        );
        sent++;
      } catch (err) {
        failed++;
      }
    })
  );

  return { sent, failed };
}

module.exports = { sendPushToUser, broadcastPush, configure };