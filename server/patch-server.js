const fs = require('fs');
let s = fs.readFileSync('server.js', 'utf8');
const line = "app.use('/api/notifications', require('./routes/notifications'));";

if (s.includes('routes/notifications')) {
  console.log('ALREADY mounted - kuch nahi karna pada');
  process.exit(0);
}

const apiMount = s.match(/app\.use\(['"]\/api['"][^;]*;/);
if (apiMount) {
  s = s.replace(apiMount[0], line + '\n' + apiMount[0]);
  console.log('Mounted OK (api routes ke upar)');
} else if (s.includes('app.listen')) {
  s = s.replace(/app\.listen\(/, line + '\n\napp.listen(');
  console.log('Mounted OK (app.listen ke upar)');
} else {
  s += '\n' + line + '\n';
  console.log('Mounted OK (file ke end mein)');
}

fs.writeFileSync('server.js', s);
console.log('--- Verify: ye line server.js mein honi chahiye ---');
console.log(s.split('\n').filter(l => l.includes('notifications')).join('\n'));
