# 💬 ATRM Conecta

<div align="center">
  
![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)
![Telegram](https://img.shields.io/badge/Telegram-2CA5E0?style=for-the-badge&logo=telegram&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)

**Plataforma de comunicación sindical multicanal con WhatsApp, Telegram y notificaciones push**

[Características](#-características) • [Instalación](#-instalación-rápida) • [Configuración](#-configuración) • [Despliegue](#-despliegue) • [Documentación](#-documentación)

</div>

---

## 📋 Descripción

**ATRM Conecta** es una aplicación web progresiva (PWA) diseñada para la gestión de comunicaciones sindicales. Permite enviar y recibir mensajes a través de múltiples canales (WhatsApp Business API, Telegram Bot) desde una interfaz unificada, con soporte para difusión masiva y notificaciones push.

### ✨ Características

- 🔐 **Autenticación segura** con JWT y bcrypt
- 💬 **Integración WhatsApp** Business API (Meta)
- 🤖 **Bot de Telegram** con webhooks
- 🔔 **Notificaciones Push** (funciona con app cerrada)
- 📱 **PWA instalable** (Android, iOS, Desktop)
- 📊 **Base de datos SQLite** persistente
- 🚀 **Difusión masiva** a múltiples contactos
- 📎 **Envío de imágenes** y multimedia
- ⚡ **Tiempo real** con Socket.IO
- 🔒 **Rate limiting** y seguridad con Helmet

---

## 🚀 Instalación Rápida

### Prerrequisitos
- Node.js 18+ 
- npm o yarn

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/atrm-limpieza.git
cd atrm-limpieza
```

### 2. Instalar dependencias
```bash
# Frontend
npm install

# Backend
cd server
npm install
cd ..
```

### 3. Configurar variables de entorno
```bash
cd server
cp .env.example .env
# Edita .env con tus credenciales (ver sección Configuración)
```

### 4. Iniciar en desarrollo
```bash
# Terminal 1 - Backend
cd server
node index.js

# Terminal 2 - Frontend
npm run dev
```

Abre `http://localhost:5173` en tu navegador.

**Credenciales por defecto:** `admin` / `1234`

---

## ⚙️ Configuración

### 1. Generar claves VAPID (Notificaciones Push)
```bash
npx web-push generate-vapid-keys
```
Copia las claves en `server/.env`:
```env
VAPID_PUBLIC_KEY=tu_clave_publica
VAPID_PRIVATE_KEY=tu_clave_privada
VAPID_SUBJECT=mailto:tu_email@ejemplo.com
```

### 2. Configurar WhatsApp Business API
Sigue la guía detallada en [`WHATSAPP_SETUP.md`](WHATSAPP_SETUP.md)

**Resumen:**
1. Crear app en [Meta Developers](https://developers.facebook.com/)
2. Añadir producto WhatsApp
3. Crear System User para token permanente
4. Configurar webhook: `https://tu-dominio.com/webhook/whatsapp`
5. Actualizar `.env`:
   ```env
   WA_ACCESS_TOKEN=tu_token_permanente
   WA_PHONE_ID=tu_phone_id
   WA_VERIFY_TOKEN=atrm_secure_verify_token
   ```

### 3. Configurar Bot de Telegram
Sigue la guía en [`TELEGRAM_SETUP.md`](TELEGRAM_SETUP.md)

**Resumen:**
1. Crear bot con [@BotFather](https://t.me/BotFather)
2. Configurar webhook:
   ```
   https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://tu-dominio.com/webhook/telegram
   ```
3. Actualizar `.env`:
   ```env
   TG_BOT_TOKEN=tu_token_del_bot
   ```

---

## 📦 Despliegue en Producción

### Opción A: Docker (Recomendado)
```bash
# Construir imagen
docker build -t atrm-app .

# Ejecutar contenedor
docker run -p 3000:3000 \
  -v $(pwd)/server/atrm.db:/app/server/atrm.db \
  -e WA_ACCESS_TOKEN=tu_token \
  -e TG_BOT_TOKEN=tu_token \
  atrm-app
```

### Opción B: Render / Railway
1. Conecta tu repositorio de GitHub
2. Configura las variables de entorno en el panel
3. El `Dockerfile` se detectará automáticamente

### Opción C: VPS (DigitalOcean, AWS, etc.)
```bash
# Construir frontend
npm run build

# Iniciar servidor (sirve frontend + API)
cd server
npm start
```

**Importante:** Necesitas una URL pública HTTPS para los webhooks de WhatsApp y Telegram.

---

## 🏗️ Arquitectura

```
atrm-limpieza/
├── components/          # Componentes React
│   ├── ChatList.tsx
│   ├── ChatWindow.tsx
│   ├── LoginScreen.tsx
│   └── ...
├── services/           # Servicios de API
│   ├── notificationService.ts
│   ├── whatsappService.ts
│   └── telegramService.ts
├── server/             # Backend Node.js
│   ├── index.js        # Servidor Express + Socket.IO
│   ├── database.js     # Configuración SQLite
│   ├── atrm.db         # Base de datos (no en Git)
│   └── uploads/        # Archivos subidos
├── public/
│   ├── manifest.json   # PWA manifest
│   └── sw.js           # Service Worker
├── App.tsx             # Componente principal
├── Dockerfile          # Configuración Docker
└── vite.config.ts      # Configuración Vite
```

---

## 📚 Documentación

- [**WHATSAPP_SETUP.md**](WHATSAPP_SETUP.md) - Guía paso a paso de WhatsApp
- [**TELEGRAM_SETUP.md**](TELEGRAM_SETUP.md) - Configuración de Telegram
- [**README_BACKEND.md**](README_BACKEND.md) - Detalles del servidor
- [**README_PHASE2.md**](README_PHASE2.md) - Base de datos y seguridad
- [**README_FINAL.md**](README_FINAL.md) - Despliegue en producción

---

## 🔒 Seguridad

- ✅ Contraseñas hasheadas con bcrypt (10 rounds)
- ✅ Autenticación JWT con tokens de 24h
- ✅ Rate limiting (100 req/15min)
- ✅ Helmet para headers de seguridad
- ✅ CORS configurado
- ⚠️ **Nunca subas el archivo `.env` a GitHub**
- ⚠️ Cambia `JWT_SECRET` en producción

---

## 🛠️ Tecnologías

### Frontend
- React 19 + TypeScript
- Vite
- Socket.IO Client
- Lucide Icons
- TailwindCSS

### Backend
- Node.js + Express
- Socket.IO
- SQLite3
- JWT + bcrypt
- Web Push (VAPID)
- Multer (uploads)
- Helmet + Rate Limiting

### APIs Externas
- WhatsApp Business API (Meta)
- Telegram Bot API
- Web Push Protocol

---

## 📝 Licencia

Este proyecto es de código abierto bajo la licencia MIT.

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📧 Soporte

Si tienes problemas o preguntas:
- Abre un [Issue](https://github.com/tu-usuario/atrm-limpieza/issues)
- Consulta la [documentación](#-documentación)

---

<div align="center">
  
**Hecho con ❤️ para la gestión sindical moderna**

⭐ Si te gusta este proyecto, dale una estrella en GitHub

</div>
