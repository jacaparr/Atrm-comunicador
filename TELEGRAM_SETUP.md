# 🔵 Guía Rápida: Telegram Bot

Configurar Telegram es mucho más fácil que WhatsApp. Solo tardarás 2 minutos.

## 1. Crear el Bot
1.  Abre Telegram y busca a **@BotFather**.
2.  Envía el mensaje `/newbot`.
3.  Ponle un nombre (ej: `ATRM Notificaciones`).
4.  Ponle un usuario (debe terminar en `bot`, ej: `atrm_limpieza_bot`).
5.  Te dará un **Token** (ej: `123456:ABC-DEF...`).

## 2. Guardar el Token
1.  Abre `server/.env`.
2.  Pega el token en `TG_BOT_TOKEN=`.

## 3. Conectar el Webhook
Para que el bot sepa dónde enviar los mensajes (a tu servidor):
1.  Asegúrate de tener **Ngrok** corriendo (`ngrok http 3000`).
2.  Abre una nueva terminal en `/server`.
3.  Ejecuta el script automático:
    ```bash
    node set_telegram_webhook.js
    ```
4.  Pega la URL de Ngrok cuando te la pida.

## 4. ¡Probar!
1.  Abre tu bot en Telegram y dale a **Iniciar** (`/start`).
2.  Escribe "Hola".
3.  ¡Debería aparecer instantáneamente en tu aplicación ATRM!
