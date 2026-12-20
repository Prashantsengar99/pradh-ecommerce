// ============================================================
// 🔑 VAPID KEY GENERATOR
// Run ONCE to generate keys for web push notifications.
//
// Usage (from project root):
//   cd server
//   npm install web-push
//   node utils/generateVapidKeys.js
//
// Output: 2 keys — paste them into server/.env (see .env.example)
// ============================================================

const webpush = require('web-push');

// Generate VAPID keys (applicationServerKeys)
const vapidKeys = webpush.generateVAPIDKeys();

console.log('\n========================================================');
console.log('🔑  VAPID KEYS GENERATED — Copy to server/.env');
console.log('========================================================\n');

console.log('VAPID_PUBLIC_KEY=' + vapidKeys.publicKey);
console.log('VAPID_PRIVATE_KEY=' + vapidKeys.privateKey);
console.log('VAPID_SUBJECT=mailto:admin@pradhfuel.com\n');

console.log('========================================================');
console.log('📋  ALSO: Paste PUBLIC KEY in client/src/utils/notificationService.js');
console.log('     → const VAPID_PUBLIC_KEY = "..."');
console.log('========================================================\n');

console.log('⚠️  Keep PRIVATE KEY secret! Never commit .env to git.');
console.log('     Add .env to .gitignore\n');

// Optional: write to .env.local automatically
const fs = require('fs');
const path = require('path');
const envPath = path.join(__dirname, '..', '.env');
const envExample = `# Generated ${new Date().toISOString()}
VAPID_PUBLIC_KEY=${vapidKeys.publicKey}
VAPID_PRIVATE_KEY=${vapidKeys.privateKey}
VAPID_SUBJECT=mailto:admin@pradhfuel.com
`;
try {
  if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, envExample);
    console.log('✅ Written to server/.env');
  } else {
    console.log('ℹ️  server/.env already exists — append manually if needed:');
    console.log(envExample);
  }
} catch (e) {
  console.log('ℹ️  Could not write .env (write manually):', e.message);
}