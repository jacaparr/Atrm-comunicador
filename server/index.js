require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const webpush = require('web-push');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const fs = require('fs');
const axios = require('axios');
const db = require('./database'); // SQLite

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});

const JWT_SECRET = process.env.JWT_SECRET || 'atrm_secret_key_change_me';

// --- SEGURIDAD Y OPTIMIZACIÓN ---
app.use(helmet({
    contentSecurityPolicy: false,
}));
app.use(compression());
app.use(morgan('dev'));
app.use(cors());
app.use(bodyParser.json());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use('/api/', limiter);

// --- CONFIGURACIÓN UPLOADS (PERSISTENCIA) ---
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const uploadDir = path.join(DATA_DIR, 'uploads');

console.log(`📂 Uploads Directory: ${uploadDir}`);

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

app.use('/uploads', express.static(uploadDir));

// --- MIDDLEWARE AUTH ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// --- RUTAS AUTH ---
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
        if (err) return res.status(500).json({ error: "Error de servidor" });
        if (!user) return res.status(401).json({ error: "Usuario no encontrado" });

        const match = await bcrypt.compare(password, user.password_hash);
        if (match) {
            const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
            res.json({ token, username: user.username });
        } else {
            res.status(401).json({ error: "Contraseña incorrecta" });
        }
    });
});

// --- RUTAS DATOS (PROTEGIDAS) ---
app.get('/api/chats', authenticateToken, (req, res) => {
    const query = `
    SELECT c.*, 
    (SELECT text FROM messages WHERE contact_id = c.id ORDER BY timestamp DESC LIMIT 1) as lastMessage,
    (SELECT timestamp FROM messages WHERE contact_id = c.id ORDER BY timestamp DESC LIMIT 1) as lastMessageTime,
    (SELECT COUNT(*) FROM messages WHERE contact_id = c.id AND status = 'read' AND sender_id != 'user') as unreadCount
    FROM contacts c
  `;

    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/chats/:contactId/messages', authenticateToken, (req, res) => {
    db.all("SELECT * FROM messages WHERE contact_id = ? ORDER BY timestamp ASC", [req.params.contactId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- CONFIGURACIÓN PUSH ---
const publicVapidKey = process.env.VAPID_PUBLIC_KEY;
const privateVapidKey = process.env.VAPID_PRIVATE_KEY;

if (publicVapidKey && privateVapidKey) {
    webpush.setVapidDetails(
        process.env.VAPID_SUBJECT || 'mailto:admin@example.com',
        publicVapidKey,
        privateVapidKey
    );
}

app.get('/api/vapid-public-key', (req, res) => {
    res.json({ publicKey: publicVapidKey });
});

// Suscribirse a notificaciones push
app.post('/api/subscribe', (req, res) => {
    const subscription = req.body;

    if (!subscription || !subscription.endpoint || !subscription.keys) {
        return res.status(400).json({ error: 'Suscripción inválida' });
    }

    const { endpoint, keys } = subscription;

    db.run(
        `INSERT OR REPLACE INTO push_subscriptions (endpoint, keys_p256dh, keys_auth) VALUES (?, ?, ?)`,
        [endpoint, keys.p256dh, keys.auth],
        (err) => {
            if (err) {
                console.error('Error guardando suscripción:', err);
                return res.status(500).json({ error: 'Error guardando suscripción' });
            }
            console.log('✅ Suscripción push guardada en DB');
            res.status(201).json({ message: 'Suscrito correctamente' });
        }
    );
});

// Desuscribirse de notificaciones push
app.post('/api/unsubscribe', (req, res) => {
    const { endpoint } = req.body;

    if (!endpoint) {
        return res.status(400).json({ error: 'Endpoint requerido' });
    }

    db.run(`DELETE FROM push_subscriptions WHERE endpoint = ?`, [endpoint], (err) => {
        if (err) {
            console.error('Error eliminando suscripción:', err);
            return res.status(500).json({ error: 'Error al desuscribir' });
        }
        console.log('✅ Suscripción eliminada');
        res.json({ message: 'Desuscrito correctamente' });
    });
});

// Enviar notificación push a todos los suscriptores
const sendPushToAll = (payload) => {
    db.all(`SELECT * FROM push_subscriptions`, [], (err, rows) => {
        if (err) {
            console.error('Error leyendo suscripciones:', err);
            return;
        }

        if (!rows || rows.length === 0) {
            console.log('No hay suscripciones push activas');
            return;
        }

        console.log(`📤 Enviando notificación push a ${rows.length} suscriptor(es)`);

        rows.forEach((row) => {
            const subscription = {
                endpoint: row.endpoint,
                keys: {
                    p256dh: row.keys_p256dh,
                    auth: row.keys_auth
                }
            };

            webpush.sendNotification(subscription, JSON.stringify(payload))
                .catch(error => {
                    console.error('Error enviando push:', error.statusCode, error.body);

                    // Si la suscripción expiró (410 Gone), eliminarla de la DB
                    if (error.statusCode === 410 || error.statusCode === 404) {
                        db.run(`DELETE FROM push_subscriptions WHERE endpoint = ?`, [row.endpoint], () => {
                            console.log('🗑️ Suscripción expirada eliminada de DB');
                        });
                    }
                });
        });
    });
};

// --- RUTAS DE ENVÍO (OUTBOUND) ---

// Subir archivo
app.post('/api/upload', authenticateToken, upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No se subió ningún archivo" });
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl, filename: req.file.filename });
});

app.post('/api/send/whatsapp', authenticateToken, async (req, res) => {
    const { to, text, type, mediaUrl } = req.body;
    const token = process.env.WA_ACCESS_TOKEN;
    const phoneId = process.env.WA_PHONE_ID;

    if (!token || !phoneId) return res.status(500).json({ error: "Falta configuración de WhatsApp en servidor" });

    try {
        let payload = {
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: to,
            type: type || "text"
        };

        if (type === 'image') {
            let finalUrl = mediaUrl;
            if (mediaUrl.startsWith('/')) {
                const protocol = req.headers['x-forwarded-proto'] || req.protocol;
                const host = req.headers['host'];
                finalUrl = `${protocol}://${host}${mediaUrl}`;
            }
            payload.image = { link: finalUrl, caption: text };
        } else {
            payload.text = { preview_url: false, body: text };
        }

        const response = await axios.post(
            `https://graph.facebook.com/v17.0/${phoneId}/messages`,
            payload,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        const contactId = `wa-${to}`;
        const msgId = response.data.messages[0].id;
        db.run(`INSERT INTO messages (id, contact_id, sender_id, text, channel, status, type, media_url) VALUES (?, ?, ?, ?, 'whatsapp', 'sent', ?, ?)`,
            [msgId, contactId, 'user', text || '[Imagen]', type || 'text', mediaUrl]);

        res.json(response.data);
    } catch (error) {
        console.error("Error enviando WA:", error.response ? error.response.data : error.message);
        res.status(500).json({ error: "Error enviando mensaje a WhatsApp" });
    }
});

app.post('/api/send/telegram', authenticateToken, async (req, res) => {
    const { chatId, text, type, mediaUrl } = req.body;
    const token = process.env.TG_BOT_TOKEN;

    if (!token) return res.status(500).json({ error: "Falta configuración de Telegram en servidor" });

    try {
        let endpoint = 'sendMessage';
        let body = { chat_id: chatId };

        if (type === 'image') {
            endpoint = 'sendPhoto';
            let finalUrl = mediaUrl;
            if (mediaUrl.startsWith('/')) {
                const protocol = req.headers['x-forwarded-proto'] || req.protocol;
                const host = req.headers['host'];
                finalUrl = `${protocol}://${host}${mediaUrl}`;
            }
            body.photo = finalUrl;
            if (text) body.caption = text;
        } else {
            body.text = text;
            body.parse_mode = 'HTML';
        }

        const response = await axios.post(
            `https://api.telegram.org/bot${token}/${endpoint}`,
            body
        );

        const contactId = `tg-${chatId}`;
        const msgId = response.data.result.message_id.toString();
        db.run(`INSERT INTO messages (id, contact_id, sender_id, text, channel, status, type, media_url) VALUES (?, ?, ?, ?, 'telegram', 'sent', ?, ?)`,
            [msgId, contactId, 'user', text || '[Imagen]', type || 'text', mediaUrl]);

        res.json(response.data);
    } catch (error) {
        console.error("Error enviando TG:", error.response ? error.response.data : error.message);
        res.status(500).json({ error: "Error enviando mensaje a Telegram" });
    }
});

// --- RUTAS WHATSAPP (WEBHOOKS) ---
app.get('/webhook/whatsapp', (req, res) => {
    if (req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === process.env.WA_VERIFY_TOKEN) {
        res.send(req.query['hub.challenge']);
    } else {
        res.sendStatus(403);
    }
});

app.post('/webhook/whatsapp', (req, res) => {
    const body = req.body;
    if (body.object) {
        if (body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
            const msg = body.entry[0].changes[0].value.messages[0];
            const from = msg.from;
            const name = body.entry[0].changes[0].value.contacts[0].profile.name;

            // Detectar tipo de mensaje
            let text = '[Multimedia]';
            let type = 'text';
            let mediaUrl = null;

            if (msg.type === 'text') {
                text = msg.text.body;
            } else if (msg.type === 'image') {
                text = msg.image.caption || '[Imagen]';
                type = 'image';
                // Nota: Descargar imagen de WA requiere auth extra. Por ahora solo marcamos que es imagen.
                mediaUrl = null;
            }

            const contactId = `wa-${from}`;
            db.run(`INSERT OR IGNORE INTO contacts (id, name, phone, sector, status) VALUES (?, ?, ?, 'General', 'Activo')`,
                [contactId, name, from],
                (err) => {
                    const msgId = msg.id;
                    db.run(`INSERT INTO messages (id, contact_id, sender_id, text, channel, status, type, media_url) VALUES (?, ?, ?, ?, 'whatsapp', 'received', ?, ?)`,
                        [msgId, contactId, 'contact', text, 'whatsapp', 'received', type, mediaUrl],
                        () => {
                            io.emit('new_message', { channel: 'whatsapp', from, name, text, type, mediaUrl, timestamp: new Date() });
                            sendPushToAll({ title: name, body: text });
                        }
                    );
                });
        }
        res.sendStatus(200);
    } else {
        res.sendStatus(404);
    }
});

// --- RUTAS TELEGRAM (WEBHOOKS) ---
app.post('/webhook/telegram', (req, res) => {
    const update = req.body;
    if (update.message) {
        const chatId = update.message.chat.id.toString();
        const name = update.message.from.first_name;

        let text = '[No texto]';
        let type = 'text';
        let mediaUrl = null;

        if (update.message.text) {
            text = update.message.text;
        } else if (update.message.photo) {
            text = update.message.caption || '[Imagen]';
            type = 'image';
            // Telegram manda array de tamaños, cogemos el último (mayor calidad)
            const photo = update.message.photo[update.message.photo.length - 1];
            // Para obtener URL real necesitamos llamar a getFile. Por simplicidad en V1, guardamos el file_id.
            mediaUrl = photo.file_id;
        }

        const contactId = `tg-${chatId}`;
        db.run(`INSERT OR IGNORE INTO contacts (id, name, phone, sector, status, telegram_chat_id) VALUES (?, ?, ?, 'General', 'Activo', ?)`,
            [contactId, name, 'TG-' + chatId, chatId],
            (err) => {
                const msgId = update.message.message_id.toString();
                db.run(`INSERT INTO messages (id, contact_id, sender_id, text, channel, status, type, media_url) VALUES (?, ?, ?, ?, 'telegram', 'received', ?, ?)`,
                    [msgId, contactId, 'contact', text, 'telegram', 'received', type, mediaUrl],
                    () => {
                        io.emit('new_message', { channel: 'telegram', chatId, name, text, type, mediaUrl, timestamp: new Date() });
                        sendPushToAll({ title: name, body: text });
                    }
                );
            });
    }
    res.sendStatus(200);
});

// --- SERVIR FRONTEND (PRODUCCIÓN) ---
app.use(express.static(path.join(__dirname, '../dist')));

// --- SPA FALLBACK ---
// Solo servir index.html para rutas que NO sean de API o webhooks
app.use((req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/webhook')) {
        return next();
    }
    res.sendFile(path.resolve(__dirname, '../dist/index.html'));
});

// --- INICIAR SERVIDOR ---
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});
