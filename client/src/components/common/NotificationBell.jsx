// ============================================================
// 🔔 NOTIFICATION BELL — Navbar ke liye
// Bell icon + unread badge + dropdown list + permission + push status.
// Self-sufficient: enable + push subscribe yahin se.
// ============================================================

import { useState, useEffect, useRef } from 'react';
import { FaBell, FaCheckDouble, FaTrashAlt, FaTimes, FaBellSlash } from 'react-icons/fa';
import {
  getNotifications, getUnreadCount, markAsRead, markAllAsRead, clearAll,
  formatNotifTime, getPermissionStatus, requestPermission,
  subscribePush, unsubscribePush, isPushSubscribed,
} from '../../utils/notificationService';
import '../../styles/notification.css';

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [permStatus, setPermStatus] = useState('default');
  const [pushActive, setPushActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapperRef = useRef(null);

  const refresh = async () => {
    setNotifications(getNotifications());
    setUnread(getUnreadCount());
    setPermStatus(getPermissionStatus());
    setPushActive(await isPushSubscribed());
  };

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 3000);
    const onUpdate = () => refresh();
    window.addEventListener('pradh:notif-update', onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('pradh:notif-update', onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleItemClick = (id, url) => {
    markAsRead(id);
    refresh();
    if (url) {
      window.location.href = url;
    }
  };

  const handleMarkAll = () => { markAllAsRead(); refresh(); };

  const handleClear = () => {
    if (window.confirm('Clear all notifications?')) { clearAll(); refresh(); }
  };

  const handleEnable = async () => {
    setBusy(true);
    await requestPermission();
    const result = await subscribePush();
    await refresh();
    setBusy(false);
    if (!result.ok && result.reason !== 'granted') {
      alert(
        result.reason === 'denied'
          ? 'Notifications blocked. Please enable in browser settings (lock icon -> Site settings -> Notifications -> Allow).'
          : 'Could not enable push notifications. ' + (result.reason || '')
      );
    }
  };

  const handleDisable = async () => {
    setBusy(true);
    await unsubscribePush();
    await refresh();
    setBusy(false);
  };

  return (
    <div className="notif-bell-wrapper" ref={wrapperRef}>
      <button
        className={`notif-bell-btn ${unread > 0 ? 'has-unread' : ''} ${permStatus === 'default' ? 'needs-perm' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ''}`}
      >
        <FaBell />
        {unread > 0 && <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>}
        {permStatus === 'default' && unread === 0 && (
          <span className="notif-badge notif-badge-perm">!</span>
        )}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-dropdown-header">
            <span className="notif-dropdown-title">Notifications</span>
            <div className="notif-dropdown-actions">
              <button className="notif-icon-action" onClick={handleMarkAll} title="Mark all as read" disabled={unread === 0}>
                <FaCheckDouble />
              </button>
              <button className="notif-icon-action" onClick={handleClear} title="Clear all" disabled={notifications.length === 0}>
                <FaTrashAlt />
              </button>
              <button className="notif-icon-action notif-close" onClick={() => setOpen(false)} title="Close">
                <FaTimes />
              </button>
            </div>
          </div>

          {/* PERMISSION / PUSH SECTION */}
          {permStatus !== 'granted' ? (
            <div className="notif-perm-section">
              {permStatus === 'default' && (
                <>
                  <div className="notif-perm-section-icon">🔔</div>
                  <div className="notif-perm-section-body">
                    <strong>Enable notifications</strong>
                    <span>Order updates, offers & reminders</span>
                  </div>
                  <button className="notif-perm-section-btn" onClick={handleEnable} disabled={busy}>
                    {busy ? 'Enabling…' : 'Enable'}
                  </button>
                </>
              )}
              {permStatus === 'denied' && (
                <div className="notif-perm-denied">
                  <FaBellSlash className="notif-perm-denied-icon" />
                  <div>
                    <strong>Notifications blocked</strong>
                    <span>
                      Browser settings mein allow karo: address bar mein
                      <b> lock icon</b> → <b>Site settings</b> →
                      <b> Notifications</b> → <b>Allow</b> → Refresh.
                    </span>
                  </div>
                </div>
              )}
              {permStatus === 'unsupported' && (
                <div className="notif-perm-denied">
                  <strong>Not supported</strong>
                  <span>Browser doesn't support notifications. Try Chrome on desktop/Android.</span>
                </div>
              )}
            </div>
          ) : (
            <div className={`notif-push-status ${pushActive ? 'on' : 'off'}`}>
              <span className="notif-push-dot" />
              <span className="notif-push-text">
                {pushActive
                  ? 'Push ON — reaches you even when site closed'
                  : 'In-app only. Enable push for tab-closed alerts'}
              </span>
              {!pushActive && (
                <button className="notif-push-toggle" onClick={handleEnable} disabled={busy}>
                  Enable Push
                </button>
              )}
              {pushActive && (
                <button className="notif-push-toggle notif-push-toggle-off" onClick={handleDisable} disabled={busy}>
                  Disable
                </button>
              )}
            </div>
          )}

          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">
                <FaBell className="notif-empty-icon" />
                <p>No notifications yet</p>
                <span>Place an order or save items to wishlist!</span>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`notif-item ${n.read ? 'read' : 'unread'} type-${n.type}`}
                  onClick={() => handleItemClick(n.id, n.url)}
                >
                  {!n.read && <span className="notif-dot" />}
                  <div className="notif-item-title">{n.title}</div>
                  <div className="notif-item-body">{n.body}</div>
                  <div className="notif-item-time">{formatNotifTime(n.timestamp)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;