// ============================================================
// 🛠️  NOTIFICATION SERVICE — CLIENT SIDE
// PRADH DESI FUEL — general notifications + push (real, tab-closed)
//
// Features:
//   • Permission request + status
//   • In-app notification storage (localStorage)
//   • PUSH subscription (via service worker + PushManager)
//     → these reach the user even when site is closed!
//   • Order helpers: notifyOrderStatus(status, order)
//   • Wishlist reminders (kept, optional)
// ============================================================

const STORAGE_KEY = 'pradh_notifications';
const BANNER_DISMISS_KEY = 'pradh_notif_banner_dismissed';
const PREFS_KEY = 'pradh_notif_prefs';
const REMINDERS_KEY = 'pradh_wishlist_reminders';

// 🔑 PASTE your VAPID PUBLIC KEY here (from server/.env after running generateVapidKeys.js)
// Replace this placeholder after running: node server/utils/generateVapidKeys.js
const VAPID_PUBLIC_KEY =
  'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuXkr5gsez7dGzTf7R_l5xYJ1A';

const DEFAULT_ICON = '/logo192.png';
const API_BASE = import.meta.env.VITE_API_URL || '/api';

// ===================== PERMISSION =====================

export function getPermissionStatus() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch (e) {
    console.warn('Permission request failed:', e);
    return 'default';
  }
}

// ===================== IN-APP STORAGE =====================

export function getNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getUnreadCount() {
  return getNotifications().filter((n) => !n.read).length;
}

function persist(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  window.dispatchEvent(new CustomEvent('pradh:notif-update'));
}

function saveNotification({ title, body, icon, type, tag, url }) {
  const list = getNotifications();
  const notif = {
    id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
    title,
    body,
    icon: icon || DEFAULT_ICON,
    type: type || 'info',
    tag: tag || null,
    url: url || '/',
    timestamp: Date.now(),
    read: false,
  };
  list.unshift(notif);
  persist(list);
  return notif;
}

export function markAsRead(id) {
  const list = getNotifications();
  const item = list.find((n) => n.id === id);
  if (item) item.read = true;
  persist(list);
}

export function markAllAsRead() {
  const list = getNotifications();
  list.forEach((n) => (n.read = true));
  persist(list);
}

export function clearAll() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('pradh:notif-update'));
}

// ===================== SHOW NOTIFICATION (in-app fallback) =====================
// Used for immediate in-app events. For real push (tab-closed),
// use subscribePush() + backend sendPushToUser().

export function showNotification({ title, body, icon, type, tag, url, requireInteraction = false }) {
  const notif = saveNotification({ title, body, icon, type, tag, url });

  const status = getPermissionStatus();
  if (status === 'granted' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((reg) =>
        reg.showNotification(title, {
          body,
          icon: notif.icon,
          badge: '/badge-72x72.png',
          tag: tag || notif.id,
          data: { url: url || '/', type: type || 'info' },
          requireInteraction,
          vibrate: [200, 100, 200],
        })
      )
      .catch(() => {
        try {
          const d = new Notification(title, { body, icon: notif.icon, tag });
          d.onclick = () => { window.focus(); d.close(); markAsRead(notif.id); };
        } catch (e) {}
      });
  }
  return notif;
}

// ===================== PUSH SUBSCRIPTION (real, tab-closed) =====================

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

export async function subscribePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return { ok: false, reason: 'unsupported' };
  }
  const perm = await requestPermission();
  if (perm !== 'granted') return { ok: false, reason: perm };

  try {
    const reg = await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    const sub =
      existing ||
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      }));

    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}/notifications/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        subscription: sub,
        deviceInfo: navigator.userAgent,
      }),
    });

    if (!res.ok) throw new Error('Subscribe API failed');
    return { ok: true, subscription: sub };
  } catch (err) {
    console.warn('Push subscribe failed:', err);
    return { ok: false, reason: err.message };
  }
}

export async function unsubscribePush() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE}/notifications/unsubscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      });
      await sub.unsubscribe();
    }
    return { ok: true };
  } catch (err) {
    console.warn('Push unsubscribe failed:', err);
    return { ok: false, reason: err.message };
  }
}

export async function isPushSubscribed() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    return !!sub;
  } catch {
    return false;
  }
}

// ===================== NOTIFICATION PREFERENCES =====================

const DEFAULT_PREFS = {
  orderUpdates: true,    // confirm/packed/shipped/out-for-delivery/delivered
  wishlist: true,        // wishlist reminders
  promo: true,           // offers, discounts, festivals
  pushEnabled: true,     // master switch for real push
};

export function getPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function setPref(key, value) {
  const prefs = getPrefs();
  prefs[key] = value;
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  window.dispatchEvent(new CustomEvent('pradh:notif-prefs-update'));
  return prefs;
}

// ===================== ORDER HELPERS =====================

const ORDER_MESSAGES = {
  placed:           { title: '🎉 Order Confirmed',       type: 'order' },
  paid:             { title: '💰 Payment Received',      type: 'order' },
  packed:           { title: '📦 Order Packed',           type: 'order' },
  shipped:          { title: '🚚 Order Shipped',          type: 'order' },
  out_for_delivery: { title: '🏍️ Out for Delivery',      type: 'order' },
  delivered:        { title: '✅ Order Delivered',        type: 'order' },
  cancelled:        { title: '❌ Order Cancelled',        type: 'order' },
  refunded:         { title: '💸 Refund Processed',      type: 'order' },
};

export function notifyOrderStatus(status, order) {
  const cfg = ORDER_MESSAGES[status];
  if (!cfg) return null;

  const orderId = order?.id || order?._id || '---';
  const shortId = String(orderId).slice(-6).toUpperCase();
  const amount = order?.total || order?.amount || 0;

  const bodyMap = {
    placed:           `Your order #${shortId} has been placed. Total: ₹${amount}`,
    paid:             `Payment of ₹${amount} received for order #${shortId}.`,
    packed:           `Order #${shortId} is packed and ready to ship.`,
    shipped:          `Order #${shortId} is on the way! Track: ${order?.trackingUrl || ''}`,
    out_for_delivery: `Order #${shortId} is out for delivery. Keep your phone handy!`,
    delivered:        `Order #${shortId} has been delivered. Enjoy your Desi Fuel! 🌾`,
    cancelled:        `Order #${shortId} has been cancelled. Refund (if any) will process in 5-7 days.`,
    refunded:         `Refund of ₹${order?.refundAmount || amount} for order #${shortId} processed.`,
  };

  const prefs = getPrefs();
  if (!prefs.orderUpdates) return null;

  return showNotification({
    title: cfg.title,
    body: bodyMap[status] || `Order #${shortId} status: ${status}`,
    type: cfg.type,
    tag: `order-${orderId}-${status}`,
    url: '/dashboard?tab=orders',
    requireInteraction: true,
  });
}

// ===================== WISHLIST REMINDERS (optional) =====================

export function scheduleWishlistReminder(productId, productName, delayMs = 24 * 60 * 60 * 1000) {
  if (!productId) return;
  const prefs = getPrefs();
  if (!prefs.wishlist) return;
  const reminders = getWishlistReminders().filter((r) => r.productId !== productId);
  reminders.push({
    productId,
    productName: productName || 'Your item',
    fireAt: Date.now() + delayMs,
    scheduledAt: Date.now(),
  });
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

export function cancelWishlistReminder(productId) {
  const reminders = getWishlistReminders().filter((r) => r.productId !== productId);
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

export function ensureWishlistReminder(productId, productName, delayMs) {
  if (!productId) return;
  const reminders = getWishlistReminders();
  if (!reminders.some((r) => r.productId === productId)) {
    scheduleWishlistReminder(productId, productName, delayMs);
  }
}

function getWishlistReminders() {
  try {
    const raw = localStorage.getItem(REMINDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function checkWishlistReminders(purchasedProductIds = []) {
  const prefs = getPrefs();
  if (!prefs.wishlist) return;
  const reminders = getWishlistReminders();
  const now = Date.now();
  const stillPending = [];
  reminders.forEach((r) => {
    if (purchasedProductIds.includes(r.productId)) return;
    if (now >= r.fireAt) {
      showNotification({
        title: '🛍️ Wishlist Reminder',
        body: `"${r.productName}" is still in your wishlist. Grab it before it's gone!`,
        type: 'wishlist',
        tag: `wishlist-${r.productId}`,
        url: '/dashboard?tab=wishlist',
      });
    } else {
      stillPending.push(r);
    }
  });
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(stillPending));
}

// ===================== BANNER DISMISS =====================

export function isBannerDismissed() {
  return localStorage.getItem(BANNER_DISMISS_KEY) === '1';
}

export function dismissBanner() {
  localStorage.setItem(BANNER_DISMISS_KEY, '1');
  window.dispatchEvent(new CustomEvent('pradh:notif-update'));
}

// ===================== TIME FORMAT =====================

export function formatNotifTime(ts) {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return min + 'm ago';
  const hr = Math.floor(min / 60);
  if (hr < 24) return hr + 'h ago';
  const day = Math.floor(hr / 24);
  if (day < 7) return day + 'd ago';
  return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}