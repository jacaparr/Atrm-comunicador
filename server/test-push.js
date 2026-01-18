require('dotenv').config();
const webpush = require('web-push');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'atrm.db');
console.log('📂 Database Path:', dbPath);

const db = new sqlite3.Database(dbPath);

const publicVapidKey = process.env.VAPID_PUBLIC_KEY;
const privateVapidKey = process.env.VAPID_PRIVATE_KEY;

console.log('🔑 Public Key:', publicVapidKey ? 'Present (' + publicVapidKey.substring(0, 10) + '...)' : 'MISSING');
console.log('🔑 Private Key:', privateVapidKey ? 'Present' : 'MISSING');

if (!publicVapidKey || !privateVapidKey) {
    console.error('❌ VAPID keys missing in .env');
    process.exit(1);
}

webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:admin@example.com',
    publicVapidKey,
    privateVapidKey
);

db.all('SELECT * FROM push_subscriptions', [], (err, rows) => {
    if (err) {
        console.error('❌ DB Error:', err);
        return;
    }

    if (!rows || rows.length === 0) {
        console.log('⚠️ No active subscriptions found in DB.');
        console.log('   -> Try enabling notifications in your browser first.');
        return;
    }

    console.log(`📋 Found ${rows.length} subscriptions. Sending tests...`);

    rows.forEach((row, index) => {
        const subscription = {
            endpoint: row.endpoint,
            keys: {
                p256dh: row.keys_p256dh,
                auth: row.keys_auth
            }
        };

        const payload = JSON.stringify({
            title: 'Test Notification',
            body: 'Si ves esto, las notificaciones funcionan! 🚀',
            icon: 'https://cdn-icons-png.flaticon.com/512/733/733585.png'
        });

        webpush.sendNotification(subscription, payload)
            .then(res => console.log(`✅ [${index}] Success: Status ${res.statusCode}`))
            .catch(err => {
                console.error(`❌ [${index}] Failed:`, err.statusCode, err.message);
                if (err.statusCode === 410 || err.statusCode === 404) {
                    console.log('   -> Subscription expired or invalid. You should clean this from DB.');
                }
            });
    });
});
