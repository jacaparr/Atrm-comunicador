# 🚀 Backend ATRM - Guía de Puesta en Marcha

Has dado el paso para convertir la app en un sistema real. Ahora tienes un servidor (`/server`) que gestiona las conexiones.

## 1. Iniciar el Servidor
El servidor debe estar corriendo siempre para recibir mensajes.

```bash
cd server
npm start
```
Verás: `🚀 Servidor backend corriendo en http://localhost:3000`

## 2. Exponer el Servidor (Para Webhooks)
WhatsApp y Telegram necesitan enviarte datos a una URL pública. Como tu servidor está en tu PC (`localhost`), necesitas un túnel.

1.  Descarga e instala **Ngrok**: https://ngrok.com/
2.  Ejecuta en una terminal:
    ```bash
    ngrok http 3000
    ```
3.  Copia la URL HTTPS que te da (ej: `https://a1b2-c3d4.ngrok-free.app`).

## 3. Configurar Webhooks

### WhatsApp (Meta Developers)
1.  Ve a tu App en Meta Developers > WhatsApp > Configuration.
2.  **Callback URL:** Pega tu URL de Ngrok + `/webhook/whatsapp`
    *   Ej: `https://tu-ngrok.app/webhook/whatsapp`
3.  **Verify Token:** `atrm_secure_verify_token` (o el que hayas puesto en `.env`).
4.  Guarda y verifica.

### Telegram (@BotFather)
1.  Necesitas establecer el webhook manualmente. Abre tu navegador y visita:
    ```
    https://api.telegram.org/bot<TU_TOKEN_AQUI>/setWebhook?url=<TU_URL_NGROK>/webhook/telegram
    ```
    *   Reemplaza `<TU_TOKEN_AQUI>` con tu token del bot.
    *   Reemplaza `<TU_URL_NGROK>` con la URL de Ngrok.

## 4. Notificaciones Push
El servidor ya está listo. Cuando abras la app en el navegador:
1.  Te pedirá permiso de notificaciones.
2.  Si aceptas, se suscribirá automáticamente al servidor.
3.  Prueba enviando un mensaje a tu Bot de Telegram; debería aparecerte una notificación en Windows/Android incluso si cierras la pestaña.

## 5. Variables de Entorno
Asegúrate de rellenar el archivo `server/.env` con tus datos reales:
*   `WA_ACCESS_TOKEN`: Token permanente de Meta.
*   `TG_BOT_TOKEN`: Token de @BotFather.
