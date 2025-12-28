
const API_URL = '/api';

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    console.warn("Este navegador no soporta notificaciones.");
    return "unsupported";
  }

  try {
    let permission = Notification.permission;

    if (permission === "default") {
      console.log("Solicitando permiso de notificaciones...");
      permission = await Notification.requestPermission();
      console.log("Permiso obtenido:", permission);
    }

    // Si se concede, intentar suscribirse al push (opcional para localhost)
    if (permission === 'granted') {
      try {
        await subscribeToPush();
      } catch (error) {
        console.warn('Push subscription falló (normal en localhost):', error);
        // No es crítico, las notificaciones locales funcionarán igual
      }
    }

    return permission;
  } catch (error) {
    console.error('Error en requestNotificationPermission:', error);
    return "denied";
  }
};

const subscribeToPush = async () => {
  if (!('serviceWorker' in navigator)) {
    console.log('Service Worker no disponible');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;

    // Intentar obtener clave VAPID del servidor
    const response = await fetch(`${API_URL}/vapid-public-key`);
    if (!response.ok) {
      console.warn('VAPID key no disponible, usando solo notificaciones locales');
      return;
    }

    const { publicKey } = await response.json();
    if (!publicKey) {
      console.warn('VAPID key vacía');
      return;
    }

    // Helper para convertir la clave VAPID
    function urlBase64ToUint8Array(base64String: string) {
      const padding = '='.repeat((4 - base64String.length % 4) % 4);
      const base64 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');

      const rawData = window.atob(base64);
      const outputArray = new Uint8Array(rawData.length);

      for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }
      return outputArray;
    }

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey)
    });

    await fetch(`${API_URL}/subscribe`, {
      method: 'POST',
      body: JSON.stringify(subscription),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Suscrito a notificaciones Push del servidor');
  } catch (error) {
    console.warn('Push subscription error:', error);
    throw error;
  }
};

export const playNotificationSound = () => {
  const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3');
  audio.volume = 0.5;
  audio.play().catch(e => console.debug('Audio bloqueado por política del navegador'));
};

export const sendPushNotification = (title: string, body: string, icon?: string) => {
  if (Notification.permission === "granted") {
    // Crear notificación local del navegador
    try {
      const notification = new Notification(title, {
        body: body,
        icon: icon || 'https://cdn-icons-png.flaticon.com/512/733/733585.png',
        badge: 'https://cdn-icons-png.flaticon.com/512/733/733585.png',
        tag: 'atrm-message',
        requireInteraction: false
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      playNotificationSound();
    } catch (error) {
      console.error('Error mostrando notificación:', error);
    }
  }
};
