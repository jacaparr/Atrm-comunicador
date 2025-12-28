
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// 1. Manejo de Notificaciones Push (Desde el Servidor)
self.addEventListener('push', (event) => {
  const data = event.data.json();

  const options = {
    body: data.body,
    icon: data.icon || 'https://cdn-icons-png.flaticon.com/512/733/733585.png',
    badge: 'https://cdn-icons-png.flaticon.com/512/733/733585.png',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || self.location.origin
    },
    tag: data.tag || 'atrm-notification'
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// 2. Manejo de Clics en Notificación
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Si ya hay una ventana abierta, enfocarla
      if (clientList.length > 0) {
        let client = clientList[0];
        for (let i = 0; i < clientList.length; i++) {
          if (clientList[i].focused) {
            client = clientList[i];
          }
        }
        return client.focus();
      }
      // Si no, abrir una nueva
      return clients.openWindow(event.notification.data.url || '/');
    })
  );
});

// 3. Manejo de Mensajes Locales (Legacy/Fallback)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { title, body, icon, tag } = event.data.payload;
    self.registration.showNotification(title, {
      body,
      icon: icon || 'https://cdn-icons-png.flaticon.com/512/733/733585.png',
      tag: tag || 'atrm-msg',
      renotify: true
    });
  }
});
