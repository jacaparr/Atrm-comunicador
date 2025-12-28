# 🔐 Fase 2: Base de Datos y Seguridad

¡La app ya tiene memoria y seguridad real!

## 1. Base de Datos (SQLite)
Ya no se usa un archivo temporal. Ahora tienes `server/atrm.db`, una base de datos real SQL.
*   **Usuarios:** Se guardan con contraseña encriptada (bcrypt).
*   **Chats:** Se guardan permanentemente.
*   **Contactos:** Se sincronizan automáticamente.

## 2. Nuevo Login
El usuario `admin` / `1234` sigue existiendo, pero ahora **es real**.
*   Si intentas entrar con contraseña incorrecta, el servidor te rechazará.
*   Al entrar, recibes un **Token JWT** que dura 24 horas.

## 3. Cómo Probar
1.  Reinicia el servidor:
    ```bash
    cd server
    npm start
    ```
    *Verás: `✅ Conectado a la base de datos SQLite`*

2.  En la app (Frontend), cierra sesión y vuelve a entrar.
3.  Envía un mensaje desde WhatsApp/Telegram.
4.  Reinicia el servidor y refresca la página: **¡El mensaje sigue ahí!** (Antes se borraba).

## 4. Gestión de Usuarios (Futuro)
Por ahora solo existe el usuario `admin`. Si necesitas crear más usuarios, puedes usar una herramienta como **DB Browser for SQLite** para abrir el archivo `atrm.db` o pedirme que cree un script de registro.
