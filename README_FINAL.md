# 🚀 ATRM Limpieza - Versión Final (Producción)

¡La aplicación está lista para el mundo real!

## Características Finales
*   ✅ **Backend Unificado:** Un solo servidor sirve la web y la API.
*   ✅ **Base de Datos:** SQLite persistente.
*   ✅ **Seguridad:** Login JWT, Helmet, Rate Limiting.
*   ✅ **Docker:** Lista para desplegar en cualquier nube.

## Cómo Ejecutar (Modo Producción)

### Opción A: Node.js (Local)
1.  Construye el frontend:
    ```bash
    npm run build
    ```
2.  Inicia el servidor:
    ```bash
    cd server
    npm start
    ```
3.  Abre `http://localhost:3000`. ¡Verás la app completa!

### Opción B: Docker (Recomendado para Servidor)
1.  Construye la imagen:
    ```bash
    docker build -t atrm-app .
    ```
2.  Ejecuta el contenedor:
    ```bash
    docker run -p 3000:3000 -v $(pwd)/server/atrm.db:/app/server/atrm.db atrm-app
    ```
    *(El flag `-v` asegura que la base de datos no se borre al reiniciar el contenedor)*

## Despliegue
Esta estructura es compatible con:
*   **Render / Railway:** Sube el repo y detectarán el Dockerfile automáticamente.
*   **VPS (DigitalOcean/AWS):** Instala Docker y corre el comando de arriba.

¡Misión Cumplida! 🎯
