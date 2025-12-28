const https = require('https');
const readline = require('readline');
require('dotenv').config();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("🔵 Configuración Automática de Telegram Webhook");

const token = process.env.TG_BOT_TOKEN;

const setWebhook = (botToken, ngrokUrl) => {
    const webhookUrl = `${ngrokUrl}/webhook/telegram`;
    const apiUrl = `https://api.telegram.org/bot${botToken}/setWebhook?url=${webhookUrl}`;

    https.get(apiUrl, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
            const result = JSON.parse(data);
            if (result.ok) {
                console.log(`\n✅ ¡Éxito! Webhook configurado a: ${webhookUrl}`);
                console.log("Ahora tu bot enviará los mensajes a tu servidor local.");
            } else {
                console.error("\n❌ Error:", result.description);
            }
            process.exit();
        });
    }).on('error', (err) => {
        console.error("Error de conexión:", err.message);
        process.exit(1);
    });
};

if (token) {
    console.log(`Token detectado en .env: ${token.substring(0, 10)}...`);
    rl.question('Introduce tu URL de Ngrok (ej: https://a1b2.ngrok-free.app): ', (url) => {
        setWebhook(token, url.trim());
    });
} else {
    console.log("⚠️ No tienes TG_BOT_TOKEN en .env");
    rl.question('Introduce tu Token del Bot (de @BotFather): ', (inputToken) => {
        rl.question('Introduce tu URL de Ngrok: ', (url) => {
            setWebhook(inputToken.trim(), url.trim());
        });
    });
}
