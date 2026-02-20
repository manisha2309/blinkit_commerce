// public/timer-worker.js
// Service Worker for handling background timer functionality

const CACHE_NAME = 'quickmart-timer-cache-v1';

// Install event
self.addEventListener('install', (event) => {
  console.log('Timer Service Worker installed');
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
  console.log('Timer Service Worker activated');
  event.waitUntil(self.clients.claim());
});

// Handle background sync for timer updates
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'order-timer-update') {
    event.waitUntil(updateOrderTimers());
  }
});

// Handle messages from main thread
self.addEventListener('message', (event) => {
  const { type, data } = event.data;
  
  switch (type) {
    case 'START_ORDER_TIMER':
      startOrderTimer(data);
      break;
    case 'STOP_ORDER_TIMER':
      stopOrderTimer(data.orderId);
      break;
    case 'GET_TIMER_STATUS':
      getTimerStatus(data.orderId, event.ports[0]);
      break;
    default:
      console.log('Unknown message type:', type);
  }
});

// Store for active timers
const activeTimers = new Map();

// Start a timer for an order
function startOrderTimer(orderData) {
  const { orderId, startTime, duration = 600000 } = orderData; // 10 minutes default
  
  if (activeTimers.has(orderId)) {
    clearInterval(activeTimers.get(orderId).intervalId);
  }
  
  const timerData = {
    orderId,
    startTime: startTime || Date.now(),
    duration,
    intervalId: null
  };
  
  // Update timer every second
  timerData.intervalId = setInterval(() => {
    updateTimerStatus(timerData);
  }, 1000);
  
  activeTimers.set(orderId, timerData);
  
  console.log(`Timer started for order ${orderId}`);
  
  // Notify all clients about timer start
  notifyClients('TIMER_STARTED', { orderId, startTime: timerData.startTime });
}

// Stop a timer
function stopOrderTimer(orderId) {
  if (activeTimers.has(orderId)) {
    const timer = activeTimers.get(orderId);
    clearInterval(timer.intervalId);
    activeTimers.delete(orderId);
    
    console.log(`Timer stopped for order ${orderId}`);
    
    // Notify clients
    notifyClients('TIMER_STOPPED', { orderId });
  }
}

// Update timer status
function updateTimerStatus(timerData) {
  const { orderId, startTime, duration } = timerData;
  const elapsed = Date.now() - startTime;
  const remaining = Math.max(0, duration - elapsed);
  
  if (remaining === 0) {
    // Timer completed
    stopOrderTimer(orderId);
    notifyClients('TIMER_COMPLETED', { orderId });
    
    // Show delivery completion notification
    self.registration.showNotification('Order Delivered! 🎉', {
      body: `Your order #${orderId} has been delivered successfully!`,
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      tag: `delivery-${orderId}`,
      requireInteraction: true,
      actions: [
        {
          action: 'rate',
          title: '⭐ Rate Experience'
        },
        {
          action: 'reorder',
          title: '🔄 Reorder'
        }
      ]
    });
  } else {
    // Timer still running - send update to clients
    const remainingSeconds = Math.floor(remaining / 1000);
    const status = getOrderStatus(remainingSeconds);
    
    notifyClients('TIMER_UPDATE', {
      orderId,
      remainingSeconds,
      remainingMs: remaining,
      status,
      progress: ((duration - remaining) / duration) * 100
    });
  }
}

// Get order status based on remaining time
function getOrderStatus(remainingSeconds) {
  if (remainingSeconds <= 0) {
    return 'delivered';
  } else if (remainingSeconds <= 60) {
    return 'arriving';
  } else if (remainingSeconds <= 180) {
    return 'out_for_delivery';
  } else if (remainingSeconds <= 360) {
    return 'being_prepared';
  } else {
    return 'confirmed';
  }
}

// Get current timer status
function getTimerStatus(orderId, port) {
  if (activeTimers.has(orderId)) {
    const timer = activeTimers.get(orderId);
    const elapsed = Date.now() - timer.startTime;
    const remaining = Math.max(0, timer.duration - elapsed);
    const remainingSeconds = Math.floor(remaining / 1000);
    
    port.postMessage({
      type: 'TIMER_STATUS',
      data: {
        orderId,
        remainingSeconds,
        remainingMs: remaining,
        status: getOrderStatus(remainingSeconds),
        progress: ((timer.duration - remaining) / timer.duration) * 100,
        isActive: remaining > 0
      }
    });
  } else {
    port.postMessage({
      type: 'TIMER_STATUS',
      data: {
        orderId,
        remainingSeconds: 0,
        remainingMs: 0,
        status: 'not_found',
        progress: 0,
        isActive: false
      }
    });
  }
}

// Notify all clients
function notifyClients(type, data) {
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({ type, data });
    });
  });
}

// Background update of order timers
async function updateOrderTimers() {
  console.log('Updating order timers in background...');
  
  // This would typically sync with server
  // For now, just update local timers
  activeTimers.forEach((timer, orderId) => {
    updateTimerStatus(timer);
  });
}

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event.notification.tag, event.action);
  
  event.notification.close();
  
  // Extract order ID from notification tag
  const orderId = event.notification.tag.replace('delivery-', '');
  
  // Handle different actions
  switch (event.action) {
    case 'rate':
      // Open rating page
      event.waitUntil(
        self.clients.openWindow(`/rate-order/${orderId}`)
      );
      break;
    case 'reorder':
      // Open reorder page
      event.waitUntil(
        self.clients.openWindow('/reorder/' + orderId)
      );
      break;
    default:
      // Default action - open order tracking
      event.waitUntil(
        self.clients.openWindow('/order-status')
      );
  }
});

// Handle push notifications (for real-time updates from server)
self.addEventListener('push', (event) => {
  if (event.data) {
    const pushData = event.data.json();
    
    if (pushData.type === 'order_update') {
      const { orderId, status, message } = pushData;
      
      event.waitUntil(
        self.registration.showNotification(`Order Update - ${orderId}`, {
          body: message,
          icon: '/icon-192x192.png',
          tag: `order-update-${orderId}`,
          data: { orderId, status }
        })
      );
    }
  }
});

// Cleanup on page unload
self.addEventListener('beforeunload', () => {
  activeTimers.forEach((timer, orderId) => {
    clearInterval(timer.intervalId);
  });
  activeTimers.clear();
});   