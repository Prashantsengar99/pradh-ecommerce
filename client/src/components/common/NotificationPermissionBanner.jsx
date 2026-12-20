// ============================================================
// 🎚️ NOTIFICATION PERMISSION BANNER
// User se browser notification permission maangta hai.
// Sirf tab dikhta hai jab permission 'default' hai (na granted na denied).
// Once granted/denied → automatically hide ho jaata hai.
// ============================================================

import { useState, useEffect } from 'react';
import { FaBell, FaTimes } from 'react-icons/fa';
import {
  requestPermission, getPermissionStatus, isBannerDismissed, dismissBanner,
} from '../../utils/notificationService';
import '../../styles/notification.css';

const NotificationPermissionBanner = () => {
  const [status, setStatus] = useState('default');
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setStatus(getPermissionStatus());
    setDismissed(isBannerDismissed());
  }, []);

  // Hide if: permission granted, permission denied, OR user dismissed
  if (status === 'granted' || status === 'denied' || status === 'unsupported' || dismissed) {
    return null;
  }

  const handleEnable = async () => {
    setBusy(true);
    const result = await requestPermission();
    setStatus(result);
    setBusy(false);
  };

  const handleDismiss = () => {
    dismissBanner();
    setDismissed(true);
  };

  return (
    <div className="notif-perm-banner">
      <div className="notif-perm-left">
        <FaBell className="notif-perm-icon" />
        <div className="notif-perm-text">
          <strong>Stay in the loop!</strong>
          <span>Enable notifications for wishlist reminders & order updates.</span>
        </div>
      </div>
      <div className="notif-perm-right">
        <button
          className="notif-perm-enable"
          onClick={handleEnable}
          disabled={busy}
        >
          {busy ? 'Asking…' : 'Enable'}
        </button>
        <button
          className="notif-perm-dismiss"
          onClick={handleDismiss}
          aria-label="Dismiss"
        >
          <FaTimes />
        </button>
      </div>
    </div>
  );
};

export default NotificationPermissionBanner;