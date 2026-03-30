// frontend/src/sw.js
self.addEventListener('install', (event) => {
  console.log('Service Worker installing.');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating.');
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  console.log('Push event received:', event);
  
  let data;
  if (event.data) {
    data = event.data.json();
  } else {
    data = {
      title: 'Revision Reminder',
      body: 'Time for your revision!',
      icon: '/icon-192x192.png'
    };
  }
  
  const promiseChain = self.registration.showNotification(data.title, {
    body: data.body,
    icon: data.icon || '/icon-192x192.png',
    badge: '/badge-72x72.png',
    data: {
      url: data.url || '/'
    }
  });
  
  event.waitUntil(promiseChain);
});

self.addEventListener('notificationclick', (event) => {
  console.log('Notification click received.');
  
  event.notification.close();
  
  const promiseChain = clients.openWindow(event.notification.data.url);
  event.waitUntil(promiseChain);
});