const webpush = require('web-push');
const fs = require('fs');
const path = require('path');

const vapidKeys = webpush.generateVAPIDKeys();

const envContent = `PORT=3000
# VAPID KEYS FOR WEB PUSH
VAPID_PUBLIC_KEY=${vapidKeys.publicKey}
VAPID_PRIVATE_KEY=${vapidKeys.privateKey}
VAPID_SUBJECT=mailto:admin@atrm.com

# WHATSAPP CONFIG
# Token permanente (System User)
WA_ACCESS_TOKEN=
# ID del teléfono
WA_PHONE_ID=
# Token de verificación para el Webhook (tú lo inventas)
WA_VERIFY_TOKEN=atrm_secure_verify_token

# TELEGRAM CONFIG
TG_BOT_TOKEN=
`;

fs.writeFileSync(path.join(__dirname, '.env'), envContent);
console.log('✅ .env file created with new VAPID keys');
console.log('Public Key:', vapidKeys.publicKey);
