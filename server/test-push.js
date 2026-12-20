require('dotenv').config();
const mongoose = require('mongoose');
const webpush = require('web-push');
const Subscription = require('./models/Subscription');

webpush.setVapidDetails(
  'mailto:' + process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const subs = await Subscription.find({});
  console.log('=== SUBSCRIPTIONS IN DB ===');
  console.log('Total:', subs.length);

  if (subs.length === 0) {
    console.log('Koi subscription nahi. Browser mein bell se Enable karo.');
    process.exit(0);
  }

  const payload = JSON.stringify({
    title: 'PRADH Desi Fuel',
    body: 'Server se real push notification! Site band ho to bhi aayegi!',
    url: '/'
  });

  const dead = [];
  let sent = 0;

  for (const sub of subs) {
    try {
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, payload);
      sent++;
      console.log('SENT to:', sub.endpoint.slice(-25));
    } catch (err) {
      console.log('DEAD (removing):', err.statusCode || err.message);
      dead.push(sub._id);
    }
  }

  if (dead.length) {
    await Subscription.deleteMany({ _id: { $in: dead } });
    console.log('Removed', dead.length, 'dead subscriptions');
  }

  console.log('=== RESULT ===');
  console.log('Sent:', sent, '| Removed:', dead.length, '| Healthy:', sent);
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });
