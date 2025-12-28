# 🟢 Guía de Configuración WhatsApp API

Sigue estos pasos para conectar tu aplicación con WhatsApp.

## Paso 1: Crear App en Meta
1.  Ve a [Meta Developers](https://developers.facebook.com/) e inicia sesión con tu Facebook.
2.  Clic en **"Mis Apps"** > **"Crear App"**.
3.  Selecciona **"Otro"** (Other) > **Siguiente**.
4.  Selecciona **"Negocios"** (Business) > **Siguiente**.
5.  Ponle nombre (ej: `ATRM Chat`) y asóciala a tu cuenta comercial si tienes una (o déjalo sin seleccionar).
6.  Clic en **"Crear App"**.

## Paso 2: Añadir WhatsApp
1.  En el panel lateral, busca **"WhatsApp"** y dale a **"Configurar"** (Set up).
2.  Se abrirá la página de "Inicio rápido" (Quickstart).
3.  Aquí verás un **"Token de acceso temporal"**. ⚠️ **NO USES ESTE**, caduca en 24h.
4.  Más abajo verás el **"Identificador del número de teléfono"** (Phone Number ID).
    *   Copia este número.
    *   Pégalo en `server/.env` donde dice `WA_PHONE_ID=`.

## Paso 3: Obtener Token Permanente (System User)
Para que la app funcione siempre, necesitas un usuario del sistema.

1.  Ve a [Configuración del Negocio](https://business.facebook.com/settings/).
2.  En el menú izquierdo: **Usuarios** > **Usuarios del sistema**.
3.  Clic en **"Añadir"**. Nombre: `ATRM Bot`. Rol: **Admin**.
4.  Una vez creado, dale a **"Añadir activos"** (Add Assets).
    *   Selecciona **Apps** > `ATRM Chat` (la que creaste).
    *   Activa "Administrar App" (Full control).
    *   Guardar cambios.
5.  Ahora, con el usuario seleccionado, clic en **"Generar nuevo token"**.
    *   App: `ATRM Chat`.
    *   Caducidad: **Nunca** (o Permanente).
    *   Permisos (Marca estos dos):
        *   `whatsapp_business_messaging`
        *   `whatsapp_business_management`
6.  Clic en **Generar Token**.
7.  Copia el código largo que aparece (empieza por `EA...`).
8.  Pégalo en `server/.env` donde dice `WA_ACCESS_TOKEN=`.

## Paso 4: Configurar Webhook (Para recibir mensajes)
1.  Vuelve a la página de tu App en Meta Developers.
2.  WhatsApp > **Configuración** (Configuration).
3.  En "Webhook", dale a **Editar**.
4.  **URL de devolución de llamada:** Aquí necesitas tu URL pública (Ngrok).
    *   Ej: `https://tu-ngrok.app/webhook/whatsapp`
5.  **Token de verificación:** Escribe `atrm_secure_verify_token` (es el que está en tu `.env`).
6.  Clic en **Verificar y guardar**.
7.  Luego, en "Campos de Webhook", dale a **Administrar**.
    *   Suscríbete a **messages**.

¡Listo! Reinicia tu servidor (`npm start`) y prueba a enviar un mensaje.
