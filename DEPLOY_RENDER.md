# 🚀 Guía de Despliegue en Render

Esta guía te ayudará a subir **ATRM Conecta** a internet para que los afiliados puedan descargar la App.

## 1. Requisitos Previos
1.  Tener el código subido a **GitHub** (Render se conecta a tu repositorio).
2.  Crear una cuenta en [render.com](https://render.com).

## 2. Configuración en Render

1.  Ve al **Dashboard de Render** y haz clic en **New +** -> **Web Service**.
2.  Selecciona **"Build and deploy from a Git repository"** y conecta tu cuenta de GitHub.
3.  Busca tu repositorio `atrm-limpieza` y haz clic en **Connect**.

### ⚙️ Configuración del Servicio

Rellena el formulario con estos datos:

| Campo | Valor |
| :--- | :--- |
| **Name** | `atrm-conecta` (o el que quieras) |
| **Region** | `Frankfurt` (EU Central) - Mejor para España |
| **Branch** | `main` |
| **Runtime** | **Docker** (Importante) |
| **Plan** | **Starter** ($7/mes) - Necesario para usar discos persistentes |

### 💿 Configuración del Disco (CRÍTICO)

Para no perder los datos (usuarios, chats) si el servidor se reinicia, necesitas añadir un disco:

1.  Baja hasta la sección **"Disks"** (o "Advanced").
2.  Haz clic en **"Add Disk"**.
3.  **Name**: `atrm-data`
4.  **Mount Path**: `/app/server/data`
5.  **Size**: `1 GB` (suficiente para empezar).

### 🔑 Variables de Entorno

Ve a la pestaña **"Environment"** y añade las claves de tu archivo `.env`:

| Key | Value |
| :--- | :--- |
| `JWT_SECRET` | (Inventa una clave larga y segura) |
| `VAPID_PUBLIC_KEY` | `BMWybmfc373AKqnvfy...` (Copia tu clave actual) |
| `VAPID_PRIVATE_KEY` | (Copia tu clave privada actual) |
| `VAPID_SUBJECT` | `mailto:tu-email@ejemplo.com` |
| `WA_ACCESS_TOKEN` | (Tu token de WhatsApp) |
| `WA_PHONE_ID` | (Tu ID de teléfono de WhatsApp) |
| `TG_BOT_TOKEN` | (Tu token de Telegram) |
| `GEMINI_API_KEY` | `AIzaSy...` (Tu nueva clave de Google AI) |

## 3. Despliegue

1.  Haz clic en **"Create Web Service"**.
2.  Render empezará a construir tu app (tardará unos 5-10 minutos).
3.  Cuando termine, verás un check verde ✅ y una URL tipo `https://atrm-conecta.onrender.com`.

## 4. ¡Listo!
Entra a esa URL desde tu móvil. Verás que te ofrece **"Instalar App"**.

> **Nota**: Al usar un disco nuevo, la base de datos empezará vacía (usuario `admin` / `1234`). Tendrás que volver a crear los usuarios o importar tu base de datos local si lo necesitas.
