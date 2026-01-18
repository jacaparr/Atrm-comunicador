const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');
const fs = require('fs'); // Added fs module

// Configuración para Render (Persistencia)
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const dbPath = path.join(DATA_DIR, 'atrm.db');
console.log(`📂 Database Path: ${dbPath}`);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error abriendo base de datos:', err.message);
  } else {
    console.log('✅ Conectado a la base de datos SQLite');
  }
});

// Crear tablas
db.serialize(() => {
  // 1. Tabla Usuarios
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT,
    role TEXT DEFAULT 'admin'
  )`);

  // 2. Tabla Contactos
  db.run(`CREATE TABLE IF NOT EXISTS contacts (
    id TEXT PRIMARY KEY,
    name TEXT,
    phone TEXT UNIQUE,
    sector TEXT,
    status TEXT,
    telegram_chat_id TEXT
  )`);

  // 3. Tabla Mensajes
  db.run(`CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    contact_id TEXT,
    sender_id TEXT, -- 'user' (nosotros) o 'contact' (ellos)
    text TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    channel TEXT, -- 'whatsapp' o 'telegram'
    status TEXT,
    type TEXT DEFAULT 'text', -- 'text', 'image', 'document'
    media_url TEXT,
    FOREIGN KEY(contact_id) REFERENCES contacts(id)
  )`, (err) => {
    // Migración simple: Intentar añadir columnas si no existen (para DBs ya creadas)
    if (!err) {
      db.run("ALTER TABLE messages ADD COLUMN type TEXT DEFAULT 'text'", () => { });
      db.run("ALTER TABLE messages ADD COLUMN media_url TEXT", () => { });
    }
  });

  // 4. Tabla Suscripciones Push
  db.run(`CREATE TABLE IF NOT EXISTS push_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    endpoint TEXT UNIQUE NOT NULL,
    keys_p256dh TEXT NOT NULL,
    keys_auth TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Crear usuario admin por defecto si no existe
  db.get("SELECT * FROM users WHERE username = ?", ['admin'], async (err, row) => {
    if (!row) {
      const hash = await bcrypt.hash('1234', 10);
      db.run("INSERT INTO users (username, password_hash) VALUES (?, ?)", ['admin', hash]);
      console.log("👤 Usuario 'admin' creado por defecto (Pass: 1234)");
    }
  });
});

module.exports = db;
