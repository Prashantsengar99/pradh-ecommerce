import { apiFetch } from '../../services/api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  FaChartPie, FaBox, FaShoppingBag, FaTicketAlt, FaStar, FaUsers,
  FaSignOutAlt, FaSync, FaPlus, FaEye, FaEdit, FaTrash, FaSave,
  FaTruck, FaReceipt, FaRupeeSign, FaBars,
  FaArrowUp, FaArrowDown, FaClock, FaExclamationTriangle, FaBell,
  FaChartLine, FaShoppingCart, FaBoxOpen, FaUndoAlt, FaCheck, FaBan, FaWhatsapp,
  FaGift, FaEnvelope, FaPaperPlane, FaInbox, FaFilePdf, FaPalette, FaMapMarkerAlt,
  FaShieldAlt, FaLock, FaUserShield, FaMobileAlt, FaRedo,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import '../../styles/admin.css';
import '../../styles/tracking.css';
import { FESTIVAL_THEMES, ALL_THEME_KEYS } from '../../festival/festivalConfig';
import { detectActiveFestival } from '../../festival/festivalDetector';

const AdminPanel = () => {
  const navigate = useNavigate();
  const [section, setSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [deliveryCharge, setDeliveryCharge] = useState(49);
  const [freeThreshold, setFreeThreshold] = useState(999);
  const [lastUpdated, setLastUpdated] = useState('Just now');
  const [productModal, setProductModal] = useState(false);
  const [couponModal, setCouponModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [chartPeriod, setChartPeriod] = useState('weekly');
  // 🛠️ MULTI-IMAGE: `image` = main photo, `images` = gallery array (extra photos)
  // Deduplication save time hota hai (saveProduct me).
  const [productForm, setProductForm] = useState({
    id: '', name: '', price: '', stock: '', maxPurchase: '', category: '', description: '', image: '', images: [],
  });
  const [couponForm, setCouponForm] = useState({ code: '', discount: '', expiry: '' });

  // ✅ Wheel Settings State
  const [wheelSettings, setWheelSettings] = useState({
    couponCode: 'PRADH20',
    discountPercent: 20,
    label: '20% OFF',
    enabled: true,
  });
  const [wheelSaving, setWheelSaving] = useState(false);

  // 🛡️ Login Security State
  const [loginAttempts, setLoginAttempts] = useState([]);
  const [loginSecurityConfig, setLoginSecurityConfig] = useState({
    maxAttempts: 5,
    warningThreshold: 3,
    lockDurationMinutes: 30,
    whatsappSoftAlert: true,
    whatsappHardAlert: true,
  });
  const [securityConfigForm, setSecurityConfigForm] = useState(null);
  const [securityConfigSaving, setSecurityConfigSaving] = useState(false);
  const [showSecurityConfigModal, setShowSecurityConfigModal] = useState(false);

  // ✅ Announcement + CTA Settings State
  const [announcementSettings, setAnnouncementSettings] = useState({
    announcementEnabled: true,
    announcementText: 'Use code PRADH20 for 20% OFF on your first order — Limited time only',
    announcementCoupon: 'PRADH20',
    announcementDiscount: 20,
    ctaEnabled: true,
    ctaTitle: 'Ready to Fuel Your Desi Strength?',
    ctaDesc: 'Use this coupon code and get flat 20% off on your first order.',
  });
  const [announcementSaving, setAnnouncementSaving] = useState(false);

  // ✅ ORDER SEARCH + FILTER
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [trackingInfo, setTrackingInfo] = useState({ trackingNumber: '', shippingPartner: '', estimatedDelivery: '' });
  const [trackingSaving, setTrackingSaving] = useState(false);

  // 📧 EMAIL CENTER state
  const [sendingEmailId, setSendingEmailId] = useState(null); // which order email is being sent to
  const [emailConfigured, setEmailConfigured] = useState(true); // is Gmail configured on backend?
  const [mailSearch, setMailSearch] = useState(''); // search in Mail Center

  // 🎨 FESTIVAL THEME state
  const [activeTheme, setActiveTheme] = useState('default');
  const [themeSaving, setThemeSaving] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('adminLoggedIn')) {
      navigate('/admin');
      return;
    }
    loadDashboard();
    loadProducts();
    loadOrders();
    loadCoupons();
    loadReviews();
    loadReturns();
    loadCustomers();
    loadDeliverySettings();
    loadWheelSettings();
    loadAnnouncementSettings();
  }, [navigate]);

  const loadDashboard = async () => {
    try {
      const [prodRes, orderRes, reviewRes] = await Promise.all([
        apiFetch('/api/admin/products'),
        apiFetch('/get-orders'),
        apiFetch('/api/reviews'),
      ]);
      const prodData = await prodRes.json();
      if (prodData.success) setProducts(prodData.products || []);
      const orderData = await orderRes.json();
      if (orderData.success) setOrders(orderData.orders || []);
      const reviewData = await reviewRes.json();
      if (reviewData.success) setReviews(reviewData.reviews || []);
    } catch (err) { console.error(err); }
  };

  const loadProducts = async () => {
    try {
      const res = await apiFetch('/api/admin/products');
      const data = await res.json();
      if (data.success) setProducts(data.products || []);
    } catch (err) { console.error(err); }
  };

  const loadOrders = async () => {
    try {
      const res = await apiFetch('/get-orders');
      const data = await res.json();
      if (data.success) setOrders(data.orders || []);
    } catch (err) { console.error(err); }
  };

  const loadCoupons = async () => {
    try {
      const res = await apiFetch('/api/coupons');
      const data = await res.json();
      if (data.success) setCoupons(data.coupons || []);
    } catch (err) { console.error(err); }
  };

  const loadReviews = async () => {
    try {
      const res = await apiFetch('/api/reviews');
      const data = await res.json();
      if (data.success) setReviews(data.reviews || []);
    } catch (err) { console.error(err); }
  };

  const loadReturns = async () => {
    try {
      const res = await apiFetch('/api/return-requests');
      const data = await res.json();
      if (data.success) setReturnRequests(data.requests || []);
    } catch (err) { console.error(err); }
  };

  const loadCustomers = async () => {
    try {
      const res = await apiFetch('/get-orders');
      const data = await res.json();
      if (data.success && data.orders) {
        const map = new Map();
        data.orders.forEach((o) => {
          if (o.customer?.phone) {
            if (!map.has(o.customer.phone)) {
              map.set(o.customer.phone, {
                name: o.customer.name || 'Guest',
                email: o.customer.email || 'N/A',
                phone: o.customer.phone,
                orders: 0,
                totalSpent: 0,
              });
            }
            const c = map.get(o.customer.phone);
            c.orders += 1;
            c.totalSpent += parseFloat(o.total) || 0;
          }
        });
        setCustomers(Array.from(map.values()));
      }
    } catch (err) { console.error(err); }
  };

  const loadDeliverySettings = async () => {
    try {
      const res = await apiFetch('/api/delivery-charge');
      const data = await res.json();
      if (data.success) {
        setDeliveryCharge(data.deliveryCharge || 49);
        setFreeThreshold(data.freeDeliveryThreshold || 999);
        setLastUpdated(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
      }
    } catch (err) { console.error(err); }
  };

  const navigateTo = (key) => {
    setSection(key);
    setSidebarOpen(false);
    if (key === 'products') loadProducts();
    if (key === 'orders') loadOrders();
    if (key === 'coupons') loadCoupons();
    if (key === 'reviews') loadReviews();
    if (key === 'customers') loadCustomers();
    if (key === 'returns') loadReturns();
    if (key === 'wheel') loadWheelSettings();
    if (key === 'announcement') loadAnnouncementSettings();
    if (key === 'mail') { loadOrders(); checkEmailStatus(); }
    if (key === 'themes') loadThemeSettings();
    if (key === 'dashboard') loadDashboard();
    if (key === 'security') loadLoginAttempts();
  };

  // 🛡️ LOGIN SECURITY — Load failed login attempts history + config
  const loadLoginAttempts = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const [attemptsRes, configRes] = await Promise.all([
        apiFetch('/api/admin/login-security/attempts?limit=50', {
          headers: { Authorization: 'Bearer ' + token },
        }),
        apiFetch('/api/admin/login-security/config', {
          headers: { Authorization: 'Bearer ' + token },
        }),
      ]);
      const attemptsData = await attemptsRes.json();
      const configData = await configRes.json();
      if (attemptsData.success) {
        setLoginAttempts(attemptsData.records || []);
      }
      if (configData.success && configData.config) {
        setLoginSecurityConfig(configData.config);
      }
    } catch (err) {
      console.error('Load login attempts error:', err);
      toast.error('Failed to load login security data');
    }
  };

  const handleClearLock = async (attemptKey) => {
    if (!window.confirm('Clear this lock and reset attempt counter? This will allow login attempts from this IP/username again.')) return;
    try {
      const token = localStorage.getItem('adminToken');
      const res = await apiFetch(`/api/admin/login-security/attempts/${encodeURIComponent(attemptKey)}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token },
      });
      const data = await res.json();
      if (data.success) {
        toast.success('✅ Lock cleared successfully');
        loadLoginAttempts();
      } else {
        toast.error(data.error || 'Failed to clear lock');
      }
    } catch (err) {
      console.error('Clear lock error:', err);
      toast.error('Network error');
    }
  };

  // 🛡️ Open config edit modal
  const openSecurityConfigModal = () => {
    setSecurityConfigForm({ ...loginSecurityConfig });
    setShowSecurityConfigModal(true);
  };

  // 🛡️ Save updated config
  const saveSecurityConfig = async (e) => {
    e.preventDefault();
    if (!securityConfigForm) return;
    setSecurityConfigSaving(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await apiFetch('/api/admin/login-security/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify(securityConfigForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('✅ Security settings saved');
        setLoginSecurityConfig(data.config);
        setShowSecurityConfigModal(false);
        setSecurityConfigForm(null);
      } else {
        toast.error(data.error || 'Failed to save settings');
      }
    } catch (err) {
      console.error('Save security config error:', err);
      toast.error('Network error');
    } finally {
      setSecurityConfigSaving(false);
    }
  };

  // 🎨 THEME — Load active theme from server
  const loadThemeSettings = async () => {
    try {
      const res = await apiFetch('/api/theme-settings');
      const data = await res.json();
      if (data.success) {
        setActiveTheme(data.activeTheme || 'default');
        // Preview the theme on admin's body too
        document.body.className = '';
        document.body.classList.add(`theme-${data.activeTheme || 'default'}`);
      }
    } catch (err) { console.error('Theme load failed:', err); }
  };

  // 🎨 THEME — Apply theme (single click)
  const applyTheme = async (themeKey) => {
    if (themeKey === activeTheme) return; // already active
    setThemeSaving(true);
    const previousTheme = activeTheme;
    setActiveTheme(themeKey); // optimistic update
    try {
      const adminToken = localStorage.getItem('adminToken');
      const res = await apiFetch('/api/theme-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ activeTheme: themeKey }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`🎨 Theme changed to ${FESTIVAL_THEMES[themeKey]?.name || themeKey}!`, { duration: 3000 });
        // Apply on admin body for live preview
        document.body.className = '';
        document.body.classList.add(`theme-${themeKey}`);
      } else {
        setActiveTheme(previousTheme); // revert
        toast.error(data.error || 'Failed to change theme');
      }
    } catch (err) {
      setActiveTheme(previousTheme); // revert
      toast.error('Failed to change theme');
    } finally {
      setThemeSaving(false);
    }
  };

  // ✅ WHEEL SETTINGS — Load from server
  const loadWheelSettings = async () => {
    try {
      const res = await apiFetch('/api/wheel-settings');
      const data = await res.json();
      if (data.success) {
        setWheelSettings({
          couponCode: data.couponCode || 'PRADH20',
          discountPercent: data.discountPercent || 20,
          label: data.label || '20% OFF',
          enabled: data.enabled !== false,
        });
      }
    } catch (err) { console.error('Wheel settings load failed:', err); }
  };

  // ✅ WHEEL SETTINGS — Save to server
  const saveWheelSettings = async () => {
    if (!wheelSettings.couponCode.trim()) {
      toast.error('Coupon code is required');
      return;
    }
    if (!wheelSettings.discountPercent || wheelSettings.discountPercent < 1 || wheelSettings.discountPercent > 90) {
      toast.error('Discount must be between 1 and 90');
      return;
    }
    setWheelSaving(true);
    try {
      const res = await apiFetch('/api/wheel-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          couponCode: wheelSettings.couponCode.toUpperCase().trim(),
          discountPercent: parseInt(wheelSettings.discountPercent),
          label: wheelSettings.label.trim() || `${wheelSettings.discountPercent}% OFF`,
          enabled: wheelSettings.enabled,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Wheel settings updated! 🎉');
        loadWheelSettings();
      } else {
        toast.error(data.error || 'Update failed');
      }
    } catch (err) {
      toast.error('Error updating wheel settings');
    } finally {
      setWheelSaving(false);
    }
  };

  // ✅ ANNOUNCEMENT SETTINGS — Load
  const loadAnnouncementSettings = async () => {
    try {
      const res = await apiFetch('/api/announcement-settings');
      const data = await res.json();
      if (data.success) {
        setAnnouncementSettings({
          announcementEnabled: data.announcementEnabled !== false,
          announcementText: data.announcementText || '',
          announcementCoupon: data.announcementCoupon || 'PRADH20',
          announcementDiscount: data.announcementDiscount || 20,
          ctaEnabled: data.ctaEnabled !== false,
          ctaTitle: data.ctaTitle || '',
          ctaDesc: data.ctaDesc || '',
        });
      }
    } catch (err) { console.error('Announcement settings load failed:', err); }
  };

  // ✅ ANNOUNCEMENT SETTINGS — Save
  const saveAnnouncementSettings = async () => {
    setAnnouncementSaving(true);
    try {
      const res = await apiFetch('/api/announcement-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(announcementSettings),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Announcement settings updated! 🎉');
        loadAnnouncementSettings();
      } else {
        toast.error(data.error || 'Update failed');
      }
    } catch (err) {
      toast.error('Error updating announcement settings');
    } finally {
      setAnnouncementSaving(false);
    }
  };

  const handleLogout = () => {
    if (!window.confirm('Are you sure you want to logout?')) return;
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin');
  };

  // PRODUCTS
  const openAddProduct = () => {
    setProductForm({ id: '', name: '', price: '', stock: '', maxPurchase: '', category: '', description: '', image: '', images: [] });
    setProductModal(true);
  };

  const openEditProduct = (p) => {
    setProductForm({
      id: p.id,
      name: p.name || '',
      price: p.price || '',
      stock: p.stock || 0,
      maxPurchase: p.maxPurchasePerUser || 0,
      category: p.category || '',
      description: p.description || '',
      image: p.image || '',
      // 🛠️ Existing gallery images load karo (agar DB me hain to)
      images: Array.isArray(p.images) ? [...p.images] : [],
    });
    setProductModal(true);
  };

  // 🛠️ MULTI-IMAGE HELPERS — gallery me naye image URL fields add/remove/edit
  const addImageField = () => {
    setProductForm({ ...productForm, images: [...productForm.images, ''] });
  };

  const updateImageField = (index, value) => {
    const newImages = [...productForm.images];
    newImages[index] = value;
    setProductForm({ ...productForm, images: newImages });
  };

  const removeImageField = (index) => {
    setProductForm({ ...productForm, images: productForm.images.filter((_, i) => i !== index) });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    const isEdit = !!productForm.id;
    const url = isEdit ? `/api/admin/products/${productForm.id}` : '/api/admin/products';
    const method = isEdit ? 'PUT' : 'POST';

    // 🛠️ DEDUPLICATION: main image + gallery images ko ek array me merge karke
    // duplicates remove karte hain (chahe admin galti se same URL 2 baar daale).
    // Order preserve hota hai: main image sabse pehle, phir baaki unique images.
    const mainImage = productForm.image.trim() || 'product.jpeg';
    const galleryRaw = (productForm.images || [])
      .map((img) => (img || '').trim())
      .filter(Boolean);
    const merged = [mainImage, ...galleryRaw];
    const seen = new Set();
    const uniqueImages = merged.filter((img) => {
      if (!img) return false;
      if (seen.has(img)) return false; // duplicate skip
      seen.add(img);
      return true;
    });
    // Duplicate count (sirf toast message ke liye, taaki admin ko pata chale)
    const duplicateCount = merged.length - uniqueImages.length;

    try {
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: productForm.name.trim(),
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock) || 0,
          maxPurchasePerUser: parseInt(productForm.maxPurchase) || 0,
          category: productForm.category.trim(),
          description: productForm.description.trim(),
          image: mainImage,
          // 🛠️ Deduplicated gallery images array backend ko bhejte hain
          images: uniqueImages,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (duplicateCount > 0) {
          toast.success(`${isEdit ? 'Product updated' : 'Product added'}! ${duplicateCount} duplicate image${duplicateCount > 1 ? 's' : ''} auto-removed. 🧹`);
        } else {
          toast.success(isEdit ? 'Product updated!' : 'Product added!');
        }
        setProductModal(false);
        loadProducts();
        loadDashboard();
      }
    } catch (err) { toast.error('Error'); }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      const res = await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Product deleted!');
        loadProducts();
        loadDashboard();
      }
    } catch (err) { toast.error('Error'); }
  };

  // ORDERS
  const filteredOrders = orders.filter((o) => {
    const q = orderSearch.toLowerCase().trim();
    const matchesSearch = !q ||
      (o.id || '').toLowerCase().includes(q) ||
      (o.customer?.name || '').toLowerCase().includes(q) ||
      (o.customer?.phone || '').includes(q) ||
      (o.customer?.email || '').toLowerCase().includes(q);
    const matchesFilter = orderFilter === 'all' || o.status === orderFilter;
    return matchesSearch && matchesFilter;
  });

  const updateOrderStatus = async (orderId, status) => {
    if (!window.confirm(`Update order status to "${status}"?`)) return;
    try {
      const res = await apiFetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Status updated!');
        loadOrders();
        loadDashboard();
        if (selectedOrder?.id === orderId) setSelectedOrder(data.order);
      } else {
        toast.error(data.error || 'Update failed');
      }
    } catch (err) { toast.error('Error updating status'); }
  };

  // ✅ SAVE TRACKING INFO (tracking number, shipping partner, ETA)
  const saveTrackingInfo = async () => {
    if (!selectedOrder) return;
    setTrackingSaving(true);
    try {
      const res = await apiFetch(`/api/orders/${selectedOrder.id}/tracking`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trackingInfo),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Shipping info updated!');
        loadOrders();
        if (selectedOrder) setSelectedOrder(data.order);
      } else {
        toast.error(data.error || 'Update failed');
      }
    } catch (err) { toast.error('Error updating tracking info'); }
    finally { setTrackingSaving(false); }
  };

  // 📧 SEND DELIVERY EMAIL — single click sends branded email + invoice PDF
  const handleSendDeliveryEmail = async (orderId, customerName) => {
    if (!window.confirm(`Send delivery confirmation email with invoice to "${customerName}"?`)) return;
    setSendingEmailId(orderId);
    const toastId = toast.loading('Preparing email with invoice PDF...');
    try {
      const adminToken = localStorage.getItem('adminToken');
      const res = await apiFetch('/api/admin/send-delivery-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`✉️ Email sent to ${data.sentTo}!`, { id: toastId, duration: 4000 });
      } else {
        toast.error(data.error || 'Failed to send email', { id: toastId, duration: 5000 });
      }
    } catch (err) {
      toast.error('Network error. Check if email is configured.', { id: toastId, duration: 5000 });
    } finally {
      setSendingEmailId(null);
    }
  };

  // 📧 Check if email is configured on backend
  const checkEmailStatus = async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const res = await apiFetch('/api/admin/email-status', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (data.success) {
        setEmailConfigured(data.configured);
      }
    } catch (err) {
      // Silently fail — assume configured
    }
  };

  // 📧 PREVIEW EMAIL — fetches HTML from backend (with auth) and opens in new tab
  // Works WITHOUT Gmail setup — just shows the template
  const handlePreviewEmail = async (orderId) => {
    const toastId = toast.loading('Generating email preview...');
    try {
      const adminToken = localStorage.getItem('adminToken');
      const res = await apiFetch(`/api/admin/preview-email/${orderId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to generate preview');
      }
      const html = await res.text();
      // Open new window and write the HTML
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(html);
        win.document.close();
        toast.success('Email preview opened in new tab! 📧', { id: toastId });
      } else {
        toast.error('Popup blocked. Allow popups for this site.', { id: toastId });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load preview', { id: toastId });
    }
  };

  // COUPONS
  const saveCoupon = async (e) => {
    e.preventDefault();
    const code = couponForm.code.trim().toUpperCase();
    const discount = couponForm.discount.trim();
    if (!code || !discount) {
      toast.error('Please fill all fields');
      return;
    }
    try {
      const res = await apiFetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, discount: parseInt(discount), expiry: couponForm.expiry }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Coupon created!');
        setCouponModal(false);
        setCouponForm({ code: '', discount: '', expiry: '' });
        loadCoupons();
        loadDashboard();
      }
    } catch (err) { toast.error('Error'); }
  };

  const deleteCoupon = async (code) => {
    if (!window.confirm(`Delete coupon "${code}"?`)) return;
    try {
      const res = await apiFetch(`/api/coupons/${code}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Coupon deleted!');
        loadCoupons();
        loadDashboard();
      }
    } catch (err) { toast.error('Error'); }
  };

  // REVIEWS
  const updateReviewStatus = async (id, status) => {
    if (!window.confirm(`Are you sure you want to ${status} this review?`)) return;
    try {
      const res = await apiFetch(`/api/reviews/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Review ${status}!`);
        loadReviews();
      }
    } catch (err) { toast.error('Error'); }
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      const res = await apiFetch(`/api/reviews/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Review deleted!');
        loadReviews();
      }
    } catch (err) { toast.error('Error'); }
  };

  // RETURNS
  const updateReturnStatus = async (id, status) => {
    if (!window.confirm(`Mark this request as "${status}"?`)) return;
    try {
      const res = await apiFetch(`/api/return-requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Request ${status}!`);
        loadReturns();
      }
    } catch (err) { toast.error('Error'); }
  };

  const deleteReturn = async (id) => {
    if (!window.confirm('Delete this request?')) return;
    try {
      const res = await apiFetch(`/api/return-requests/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Request deleted!');
        loadReturns();
      }
    } catch (err) { toast.error('Error'); }
  };

  // DELIVERY
  const updateDeliveryCharge = async () => {
    const charge = parseFloat(deliveryCharge);
    if (isNaN(charge) || charge < 0) {
      toast.error('Invalid delivery charge');
      return;
    }
    if (!window.confirm(`Set delivery charge to ₹${charge}?`)) return;
    try {
      const res = await apiFetch('/api/delivery-charge', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charge, freeThreshold }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Delivery charge updated to ₹${charge}`);
        loadDeliverySettings();
      }
    } catch (err) { toast.error('Error'); }
  };

  const updateFreeThreshold = async () => {
    const threshold = parseFloat(freeThreshold);
    if (isNaN(threshold) || threshold < 0) {
      toast.error('Invalid threshold');
      return;
    }
    if (!window.confirm(`Set free delivery for orders above ₹${threshold}?`)) return;
    try {
      const res = await apiFetch('/api/delivery-charge', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charge: deliveryCharge, freeThreshold: threshold }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Free delivery above ₹${threshold}`);
        loadDeliverySettings();
      }
    } catch (err) { toast.error('Error'); }
  };

  // ============================================
  // CHART DATA HELPERS
  // ============================================
  const getWeeklySalesData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    return days.map((day, i) => {
      const dayOrders = orders.filter((o) => {
        if (!o.date) return false;
        const orderDate = new Date(o.date);
        const diffDays = Math.floor((today - orderDate) / (1000 * 60 * 60 * 24));
        return diffDays === (6 - i);
      });
      return {
        day,
        sales: dayOrders.reduce((s, o) => s + (parseFloat(o.total) || 0), 0),
      };
    });
  };

  const getMonthlySalesData = () => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const today = new Date();
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthOrders = orders.filter((o) => {
        if (!o.date) return false;
        const od = new Date(o.date);
        return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
      });
      data.push({
        month: monthNames[d.getMonth()],
        sales: monthOrders.reduce((s, o) => s + (parseFloat(o.total) || 0), 0),
      });
    }
    return data;
  };

  const getDailySalesData = () => {
    const today = new Date();
    const data = [];
    for (let i = 29; i >= 0; i -= 5) {
      const dayStart = new Date(today);
      dayStart.setDate(today.getDate() - i);
      const dayEnd = new Date(today);
      dayEnd.setDate(today.getDate() - i + 4);

      const rangeOrders = orders.filter((o) => {
        if (!o.date) return false;
        const d = new Date(o.date);
        return d >= dayStart && d <= dayEnd;
      });

      data.push({
        day: dayStart.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        sales: rangeOrders.reduce((s, o) => s + (parseFloat(o.total) || 0), 0),
      });
    }
    return data;
  };

  const getOrderStatusData = () => {
    const statusCount = { pending: 0, paid: 0, shipped: 0, delivered: 0, cancelled: 0 };
    orders.forEach((o) => {
      if (statusCount[o.status] !== undefined) statusCount[o.status]++;
    });
    return Object.entries(statusCount)
      .filter(([_, count]) => count > 0)
      .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));
  };

  const getTopProducts = () => {
    const productMap = new Map();
    orders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const id = item.id || item.name;
        if (!productMap.has(id)) {
          productMap.set(id, {
            name: item.name,
            image: products.find((p) => p.id === item.id)?.image,
            qty: 0,
            revenue: 0,
          });
        }
        const p = productMap.get(id);
        p.qty += item.quantity || 1;
        p.revenue += (item.price || 0) * (item.quantity || 1);
      });
    });
    return Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  };

  const getTopCustomers = () => {
    const customerMap = new Map();
    orders.forEach((o) => {
      const phone = o.customer?.phone;
      if (!phone) return;
      if (!customerMap.has(phone)) {
        customerMap.set(phone, { name: o.customer.name || 'Guest', phone, orders: 0, spent: 0 });
      }
      const c = customerMap.get(phone);
      c.orders += 1;
      c.spent += parseFloat(o.total) || 0;
    });
    return Array.from(customerMap.values()).sort((a, b) => b.spent - a.spent).slice(0, 5);
  };

  const getLowStockProducts = () => {
    return products
      .filter((p) => (p.stock || 0) <= 10 && (p.stock || 0) >= 0)
      .sort((a, b) => (a.stock || 0) - (b.stock || 0))
      .slice(0, 5);
  };

  const getRecentActivity = () => {
    return orders.slice(-5).reverse().map((o) => ({
      text: `New order from ${o.customer?.name || 'Guest'}`,
      amount: o.total,
      time: o.date ? new Date(o.date).toLocaleString() : 'Just now',
    }));
  };

  // COMPUTED
  const totalRevenue = orders.reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
  const uniqueCustomers = new Set(orders.map(o => o.customer?.phone).filter(Boolean)).size;
  const pendingReviews = reviews.filter(r => r.status === 'pending').length;
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;

  const thisMonthOrders = orders.filter((o) => {
    if (!o.date) return false;
    const d = new Date(o.date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const thisMonthRevenue = thisMonthOrders.reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
  const lastMonthOrders = orders.filter((o) => {
    if (!o.date) return false;
    const d = new Date(o.date);
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return d.getMonth() === lastMonth.getMonth() && d.getFullYear() === lastMonth.getFullYear();
  });
  const lastMonthRevenue = lastMonthOrders.reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
  const revenueChange = lastMonthRevenue > 0
    ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
    : 0;

  const salesChartData = chartPeriod === 'weekly' ? getWeeklySalesData()
    : chartPeriod === 'monthly' ? getMonthlySalesData()
    : getDailySalesData();

  const lowStockProducts = getLowStockProducts();
  const topProducts = getTopProducts();
  const topCustomers = getTopCustomers();
  const orderStatusData = getOrderStatusData();
  const recentActivity = getRecentActivity();
  const COLORS = ['#facc15', '#22c55e', '#3b82f6', '#8b5cf6', '#ef4444'];

  const deliveredOrders = orders.filter((o) => o.status === 'delivered');

  // 📊 ANALYTICS PRO — Advanced metrics (AFTER topProducts etc. are defined)
  const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
  const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
  const cancellationRate = orders.length > 0 ? (cancelledOrders / orders.length * 100).toFixed(1) : 0;

  // Customer Retention
  const customerOrderCounts = {};
  orders.forEach(o => {
    const phone = o.customer?.phone;
    if (phone) customerOrderCounts[phone] = (customerOrderCounts[phone] || 0) + 1;
  });
  const repeatCustomers = Object.values(customerOrderCounts).filter(c => c > 1).length;
  const retentionRate = uniqueCustomers > 0 ? (repeatCustomers / uniqueCustomers * 100).toFixed(1) : 0;

  // Payment Method Breakdown
  const paymentBreakdown = {};
  orders.forEach(o => {
    const method = o.customer?.paymentMethod || 'Unknown';
    paymentBreakdown[method] = (paymentBreakdown[method] || 0) + 1;
  });
  const paymentData = Object.entries(paymentBreakdown).map(([name, value]) => ({ name, value }));
  const PAYMENT_COLORS = ['#C49A45', '#22c55e', '#3b82f6', '#8b5cf6', '#ef4444'];

  // Product Performance Bar Chart Data (now topProducts is defined above)
  const productBarData = topProducts.map(p => ({
    name: p.name?.length > 12 ? p.name.substring(0, 10) + '...' : p.name,
    Revenue: Math.round(p.revenue),
    Qty: p.qty,
  }));

  // Monthly Revenue Comparison
  const monthlyComparisonData = [
    { month: 'Last Month', Revenue: Math.round(lastMonthRevenue), Orders: lastMonthOrders.length },
    { month: 'This Month', Revenue: Math.round(thisMonthRevenue), Orders: thisMonthOrders.length },
  ];

  // Growth Rate
  const growthRate = lastMonthRevenue > 0 ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1) : '0';

  // Revenue by City (top 5)
  const cityRevenue = {};
  orders.forEach(o => {
    const city = o.customer?.city || 'Unknown';
    if (!cityRevenue[city]) cityRevenue[city] = { revenue: 0, orders: 0 };
    cityRevenue[city].revenue += parseFloat(o.total) || 0;
    cityRevenue[city].orders += 1;
  });
  const topCities = Object.entries(cityRevenue)
    .map(([city, data]) => ({ city, ...data }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const menuItems = [
    { key: 'dashboard', icon: <FaChartPie />, label: 'Dashboard' },
    { key: 'products', icon: <FaBox />, label: 'Products', badge: products.length },
    { key: 'orders', icon: <FaShoppingBag />, label: 'Orders', badge: orders.length },
    { key: 'mail', icon: <FaEnvelope />, label: 'Mail Center', badge: deliveredOrders.length },
    { key: 'coupons', icon: <FaTicketAlt />, label: 'Coupons' },
    { key: 'reviews', icon: <FaStar />, label: 'Reviews', badge: pendingReviews },
    { key: 'returns', icon: <FaUndoAlt />, label: 'Returns', badge: returnRequests.filter(r => r.status === 'pending').length },
    { key: 'customers', icon: <FaUsers />, label: 'Customers', badge: customers.length },
    { key: 'wheel', icon: <FaGift />, label: 'Spin Wheel' },
    { key: 'announcement', icon: <FaBell />, label: 'Announcement' },
    { key: 'themes', icon: <FaPalette />, label: 'Themes' },
    { key: 'security', icon: <FaShieldAlt />, label: 'Login Security', badge: loginAttempts.filter(a => a.locked).length },
  ];

  return (
    <div className="admin-body">
      <div className="admin-wrapper">
        {/* SIDEBAR */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-brand">
            <img src="/logo.jpeg" alt="PRADH" onError={(e) => (e.target.style.display = 'none')} />
            <div>
              <h2>PRADH</h2>
              <span>Admin Panel</span>
            </div>
          </div>
          <nav>
            {menuItems.map((item) => (
              <button
                key={item.key}
                className={`nav-item ${section === item.key ? 'active' : ''}`}
                onClick={() => navigateTo(item.key)}
              >
                {item.icon}
                {item.label}
                {item.badge > 0 && <span className="badge">{item.badge}</span>}
              </button>
            ))}
            <button
              className="nav-item"
              onClick={handleLogout}
              style={{ marginTop: '20px', borderTop: '1px solid var(--pf-border, rgba(57, 37, 27, 0.10))', paddingTop: '16px', color: '#ef4444' }}
            >
              <FaSignOutAlt /> Logout
            </button>
          </nav>
        </aside>

        {/* MAIN */}
        <main className="main-content">
          <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <FaBars />
          </button>

          {/* ===== DASHBOARD ===== */}
          {section === 'dashboard' && (
            <div className="page-section">
              {/* HEADER */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--pf-chocolate, #39251B)', letterSpacing: '-0.5px' }}>📊 Dashboard</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px', marginTop: '4px' }}>Welcome back! Here's your business overview</p>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {pendingOrders > 0 && (
                    <span className="pending-badge">
                      <FaBell /> {pendingOrders} Pending
                    </span>
                  )}
                  <button className="btn-primary" onClick={() => { loadDashboard(); loadProducts(); loadOrders(); }}>
                    <FaSync /> Refresh
                  </button>
                </div>
              </div>

              {/* STAT CARDS */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                <div className="stat-card-enhanced">
                  <div className="stat-card-top">
                    <div className="stat-icon-box yellow"><FaBox /></div>
                  </div>
                  <div className="stat-value-enhanced">{products.length}</div>
                  <div className="stat-label-enhanced">Total Products</div>
                  <div className="stat-trend up"><FaArrowUp /> Active</div>
                </div>
                <div className="stat-card-enhanced">
                  <div className="stat-card-top">
                    <div className="stat-icon-box blue"><FaShoppingCart /></div>
                  </div>
                  <div className="stat-value-enhanced">{orders.length}</div>
                  <div className="stat-label-enhanced">Total Orders</div>
                  <div className="stat-trend up"><FaArrowUp /> {thisMonthOrders.length} this month</div>
                </div>
                <div className="stat-card-enhanced">
                  <div className="stat-card-top">
                    <div className="stat-icon-box green"><FaRupeeSign /></div>
                  </div>
                  <div className="stat-value-enhanced">₹{totalRevenue.toFixed(0)}</div>
                  <div className="stat-label-enhanced">Total Revenue</div>
                  <div className={`stat-trend ${revenueChange >= 0 ? 'up' : 'down'}`}>
                    {revenueChange >= 0 ? <FaArrowUp /> : <FaArrowDown />} {Math.abs(revenueChange)}% vs last month
                  </div>
                </div>
                <div className="stat-card-enhanced">
                  <div className="stat-card-top">
                    <div className="stat-icon-box purple"><FaUsers /></div>
                  </div>
                  <div className="stat-value-enhanced">{uniqueCustomers}</div>
                  <div className="stat-label-enhanced">Total Customers</div>
                  <div className="stat-trend neutral">All time</div>
                </div>
              </div>

              {/* 📊 ANALYTICS PRO — Second row stat cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                <div className="stat-card-enhanced">
                  <div className="stat-card-top">
                    <div className="stat-icon-box brown"><FaRupeeSign /></div>
                  </div>
                  <div className="stat-value-enhanced">₹{avgOrderValue.toFixed(0)}</div>
                  <div className="stat-label-enhanced">Avg Order Value</div>
                  <div className="stat-trend neutral">Per order</div>
                </div>
                <div className="stat-card-enhanced">
                  <div className="stat-card-top">
                    <div className="stat-icon-box green"><FaCheck /></div>
                  </div>
                  <div className="stat-value-enhanced">{retentionRate}%</div>
                  <div className="stat-label-enhanced">Customer Retention</div>
                  <div className="stat-trend up">{repeatCustomers} repeat customers</div>
                </div>
                <div className="stat-card-enhanced">
                  <div className="stat-card-top">
                    <div className="stat-icon-box red"><FaBan /></div>
                  </div>
                  <div className="stat-value-enhanced">{cancellationRate}%</div>
                  <div className="stat-label-enhanced">Cancellation Rate</div>
                  <div className="stat-trend down">{cancelledOrders} cancelled</div>
                </div>
                <div className="stat-card-enhanced">
                  <div className="stat-card-top">
                    <div className="stat-icon-box yellow"><FaChartLine /></div>
                  </div>
                  <div className="stat-value-enhanced">{growthRate}%</div>
                  <div className="stat-label-enhanced">Growth Rate</div>
                  <div className={`stat-trend ${growthRate >= 0 ? 'up' : 'down'}`}>
                    {growthRate >= 0 ? <FaArrowUp /> : <FaArrowDown />} vs last month
                  </div>
                </div>
              </div>

              {/* 📊 ANALYTICS PRO — Product Performance Bar Chart + Monthly Comparison */}
              <div className="dashboard-grid">
                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaBox className="chart-title-icon" /> Product Performance</div>
                  </div>
                  <div className="chart-body">
                    {productBarData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={productBarData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(57, 37, 27, 0.08)" />
                          <XAxis dataKey="name" stroke="#8A7560" fontSize={11} angle={-15} textAnchor="end" height={60} />
                          <YAxis stroke="#8A7560" fontSize={12} />
                          <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(57,37,27,0.18)', borderRadius: '10px', color: '#fff' }} formatter={(v, name) => name === 'Revenue' ? [`₹${v}`, 'Revenue'] : [v, 'Quantity']} />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Bar dataKey="Revenue" fill="#C49A45" radius={[8, 8, 0, 0]} />
                          <Bar dataKey="Qty" fill="#8A5A3C" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="empty-state"><FaBoxOpen /><p>No sales data yet</p></div>
                    )}
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaChartLine className="chart-title-icon" /> Monthly Comparison</div>
                  </div>
                  <div className="chart-body">
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={monthlyComparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(57, 37, 27, 0.08)" />
                        <XAxis dataKey="month" stroke="#8A7560" fontSize={12} />
                        <YAxis stroke="#8A7560" fontSize={12} />
                        <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(57,37,27,0.18)', borderRadius: '10px', color: '#fff' }} formatter={(v, name) => name === 'Revenue' ? [`₹${v}`, 'Revenue'] : [v, 'Orders']} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar dataKey="Revenue" fill="#C49A45" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="Orders" fill="#A67C2E" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* 📊 ANALYTICS PRO — Payment Methods + Top Cities */}
              <div className="dashboard-grid" style={{ marginBottom: '20px' }}>
                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaReceipt className="chart-title-icon" /> Payment Methods</div>
                  </div>
                  <div className="chart-body">
                    {paymentData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie data={paymentData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value">
                            {paymentData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(57,37,27,0.18)', borderRadius: '10px', color: '#fff' }} />
                          <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="empty-state"><FaReceipt /><p>No payment data</p></div>
                    )}
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaMapMarkerAlt className="chart-title-icon" /> Revenue by City</div>
                  </div>
                  <div className="chart-body">
                    {topCities.length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={topCities.map(c => ({ name: c.city?.length > 10 ? c.city.substring(0, 8) + '...' : c.city, Revenue: Math.round(c.revenue), Orders: c.orders }))} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(57, 37, 27, 0.08)" />
                          <XAxis type="number" stroke="#8A7560" fontSize={11} />
                          <YAxis type="category" dataKey="name" stroke="#8A7560" fontSize={11} width={80} />
                          <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(57,37,27,0.18)', borderRadius: '10px', color: '#fff' }} formatter={(v) => [`₹${v}`, 'Revenue']} />
                          <Bar dataKey="Revenue" fill="#C49A45" radius={[0, 8, 8, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="empty-state"><FaMapMarkerAlt /><p>No city data</p></div>
                    )}
                  </div>
                </div>
              </div>

              {/* CHARTS ROW */}
              <div className="dashboard-grid">
                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaChartLine className="chart-title-icon" /> Sales Overview</div>
                    <div className="chart-controls">
                      <button className={`chart-btn ${chartPeriod === 'weekly' ? 'active' : ''}`} onClick={() => setChartPeriod('weekly')}>Week</button>
                      <button className={`chart-btn ${chartPeriod === 'monthly' ? 'active' : ''}`} onClick={() => setChartPeriod('monthly')}>Month</button>
                      <button className={`chart-btn ${chartPeriod === 'daily' ? 'active' : ''}`} onClick={() => setChartPeriod('daily')}>30 Days</button>
                    </div>
                  </div>
                  <div className="chart-body">
                    <ResponsiveContainer width="100%" height={280}>
                      <AreaChart data={salesChartData}>
                        <defs>
                          <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#facc15" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#facc15" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(57, 37, 27, 0.08)" />
                        <XAxis dataKey={chartPeriod === 'weekly' ? 'day' : chartPeriod === 'monthly' ? 'month' : 'day'} stroke="#8A7560" fontSize={12} />
                        <YAxis stroke="#8A7560" fontSize={12} />
                        <Tooltip
                          contentStyle={{ background: '#1e293b', border: '1px solid var(--pf-border-strong, rgba(57, 37, 27, 0.18))', borderRadius: '10px', color: '#fff' }}
                          formatter={(value) => [`₹${value.toFixed(0)}`, 'Sales']}
                        />
                        <Area type="monotone" dataKey="sales" stroke="#facc15" strokeWidth={2.5} fillOpacity={1} fill="url(#salesGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaShoppingBag className="chart-title-icon" /> Order Status</div>
                  </div>
                  <div className="chart-body">
                    {orderStatusData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                          <Pie data={orderStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value">
                            {orderStatusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid var(--pf-border-strong, rgba(57, 37, 27, 0.18))', borderRadius: '10px', color: '#fff' }} />
                          <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '12px', color: 'var(--pf-text-muted, #8A7560)' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="empty-state"><FaBoxOpen /><p>No orders yet</p></div>
                    )}
                  </div>
                </div>
              </div>

              {/* TOP LISTS */}
              <div className="dashboard-grid-3">
                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaBox className="chart-title-icon" /> Top Products</div>
                  </div>
                  <div className="top-list">
                    {topProducts.length > 0 ? topProducts.map((p, i) => (
                      <div className="top-item" key={i}>
                        <div className={`top-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}`}>{i + 1}</div>
                        {p.image && <img src={p.image} alt={p.name} className="top-img" onError={(e) => (e.target.style.display = 'none')} />}
                        <div className="top-info">
                          <div className="top-name">{p.name}</div>
                          <div className="top-meta">{p.qty} sold</div>
                        </div>
                        <div className="top-value">₹{p.revenue.toFixed(0)}</div>
                      </div>
                    )) : <div className="empty-state"><FaBoxOpen /><p>No sales yet</p></div>}
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaUsers className="chart-title-icon" /> Top Customers</div>
                  </div>
                  <div className="top-list">
                    {topCustomers.length > 0 ? topCustomers.map((c, i) => (
                      <div className="top-item" key={i}>
                        <div className={`top-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}`}>{i + 1}</div>
                        <div className="top-info">
                          <div className="top-name">{c.name}</div>
                          <div className="top-meta">{c.phone} • {c.orders} orders</div>
                        </div>
                        <div className="top-value">₹{c.spent.toFixed(0)}</div>
                      </div>
                    )) : <div className="empty-state"><FaUsers /><p>No customers yet</p></div>}
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <div className="chart-title"><FaClock className="chart-title-icon" /> Recent Activity</div>
                  </div>
                  <div className="activity-feed">
                    {recentActivity.length > 0 ? recentActivity.map((a, i) => (
                      <div className="activity-item" key={i}>
                        <div className="activity-icon order"><FaShoppingCart /></div>
                        <div className="activity-content">
                          <div className="activity-text">{a.text} <strong>₹{(a.amount || 0).toFixed(0)}</strong></div>
                          <div className="activity-time">{a.time}</div>
                        </div>
                      </div>
                    )) : <div className="empty-state"><FaClock /><p>No activity yet</p></div>}
                  </div>
                </div>
              </div>

              {/* LOW STOCK */}
              {lowStockProducts.length > 0 && (
                <div className="chart-card" style={{ marginBottom: '20px', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                  <div className="chart-header">
                    <div className="chart-title" style={{ color: '#ef4444' }}>
                      <FaExclamationTriangle className="chart-title-icon" style={{ color: '#ef4444' }} /> Low Stock Alert ({lowStockProducts.length})
                    </div>
                  </div>
                  <div className="low-stock-list">
                    {lowStockProducts.map((p, i) => (
                      <div className="low-stock-item" key={i}>
                        {p.image && <img src={p.image} alt={p.name} className="top-img" onError={(e) => (e.target.style.display = 'none')} />}
                        <div className="low-stock-info">
                          <div className="low-stock-name">{p.name}</div>
                          <div className="low-stock-qty">Only {p.stock} left in stock!</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DELIVERY SETTINGS */}
              <div className="stat-card" style={{ borderColor: '#22c55e', marginTop: '20px' }}>
                <h3 style={{ color: '#15823f', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaTruck /> Delivery Settings
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'end' }}>
                  <div>
                    <label style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px', display: 'block', marginBottom: '5px' }}>Delivery Charge (₹)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-gold-deep, #A67C2E)' }}>₹</span>
                      <input type="number" value={deliveryCharge} onChange={(e) => setDeliveryCharge(parseFloat(e.target.value) || 0)} style={{ background: 'var(--pf-cream, #F8F5EF)', color: 'var(--pf-chocolate, #39251B)', border: '1px solid var(--pf-border-strong, rgba(57, 37, 27, 0.18))', borderRadius: '10px', padding: '10px 14px', fontSize: '18px', width: '140px', fontWeight: '600' }} step="0.5" min="0" />
                      <button onClick={updateDeliveryCharge} className="btn-primary" style={{ padding: '10px 20px' }}><FaSave /> Update</button>
                    </div>
                    <small style={{ color: 'var(--pf-text-muted, #8A7560)', display: 'block', marginTop: '5px' }}>Set 0 for FREE delivery</small>
                  </div>
                  <div>
                    <label style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px', display: 'block', marginBottom: '5px' }}>Free Delivery Threshold (₹)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-gold-deep, #A67C2E)' }}>₹</span>
                      <input type="number" value={freeThreshold} onChange={(e) => setFreeThreshold(parseFloat(e.target.value) || 0)} style={{ background: 'var(--pf-cream, #F8F5EF)', color: 'var(--pf-chocolate, #39251B)', border: '1px solid var(--pf-border-strong, rgba(57, 37, 27, 0.18))', borderRadius: '10px', padding: '10px 14px', fontSize: '18px', width: '140px', fontWeight: '600' }} step="100" min="0" />
                      <button onClick={updateFreeThreshold} className="btn-info" style={{ padding: '10px 20px', background: '#8b5cf6' }}><FaSave /> Set</button>
                    </div>
                    <small style={{ color: 'var(--pf-text-muted, #8A7560)', display: 'block', marginTop: '5px' }}>Orders above this get FREE delivery</small>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '20px', marginTop: '15px', paddingTop: '15px', borderTop: '1px solid var(--pf-border, rgba(57, 37, 27, 0.10))', flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px' }}>Current Status</span>
                    <div style={{ fontSize: '16px', fontWeight: '600', marginTop: '3px' }}>
                      {deliveryCharge === 0 ? (
                        <span className="status-badge" style={{ background: '#22c55e', color: '#0f172a' }}>🎉 FREE Delivery</span>
                      ) : (
                        <span className="status-badge status-active">₹{deliveryCharge.toFixed(2)} Delivery</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px' }}>Free Delivery Above</span>
                    <div style={{ fontSize: '16px', fontWeight: '600', marginTop: '3px', color: '#15823f' }}>₹{freeThreshold.toFixed(0)}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px' }}>Last Updated</span>
                    <div style={{ fontSize: '13px', marginTop: '3px', color: 'var(--pf-text-muted, #8A7560)' }}>{lastUpdated}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== PRODUCTS ===== */}
          {section === 'products' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>📦 Product Management</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Add, edit, and manage your products</p>
                </div>
                <button className="btn-primary" onClick={openAddProduct}><FaPlus /> Add New Product</button>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td><img src={p.image || '/product.jpeg'} className="product-img-thumb" onError={(e) => (e.target.src = '/product1.jpeg')} alt={p.name} /></td>
                        <td><strong>{p.name}</strong><br /><small style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{p.sku || 'No SKU'}</small></td>
                        <td style={{ color: 'var(--pf-gold-deep, #A67C2E)' }}>₹{parseFloat(p.price).toFixed(2)}</td>
                        <td>
                          <span className={`status-badge ${p.stock > 20 ? 'status-active' : p.stock > 0 ? 'status-low-stock' : 'status-inactive'}`}>
                            {p.stock > 20 ? 'In Stock' : p.stock > 0 ? 'Low Stock' : 'Out of Stock'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{p.category || 'General'}</td>
                        <td><span className={`status-badge ${p.status === 'active' ? 'status-active' : 'status-inactive'}`}>{p.status || 'active'}</span></td>
                        <td>
                          <button className="btn-warning" onClick={() => openEditProduct(p)} style={{ padding: '4px 12px', fontSize: '12px', marginRight: '5px' }}><FaEdit /></button>
                          <button className="btn-danger" onClick={() => deleteProduct(p.id)} style={{ padding: '4px 12px', fontSize: '12px' }}><FaTrash /></button>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && (
                      <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--pf-text-muted, #8A7560)', padding: '40px' }}>No products added yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== ORDERS ===== */}
          {section === 'orders' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>🚚 Orders</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>View and manage customer orders</p>
                </div>
                <button className="btn-primary" onClick={loadOrders}><FaSync /> Refresh</button>
              </div>

              {/* ✅ SEARCH + FILTER */}
              <div className="admin-order-search">
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder="🔍 Search by Order ID, customer name, phone, or email..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
                <select
                  className="admin-filter-select"
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="packed">Packed</option>
                  <option value="shipped">Shipped</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="return_requested">Return Requested</option>
                  <option value="returned">Returned</option>
                  <option value="refund_initiated">Refund Initiated</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((o) => (
                      <tr key={o.id || o.order_id}>
                        <td><span style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontFamily: 'monospace', fontSize: '13px' }}>{o.id || o.order_id}</span></td>
                        <td><strong>{o.customer?.name || 'Guest'}</strong></td>
                        <td style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{o.customer?.phone || 'N/A'}</td>
                        <td style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px' }}>{o.items ? o.items.length : 0} items</td>
                        <td style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontWeight: '600' }}>₹{(o.total || 0).toFixed(2)}</td>
                        <td>
                          <select value={o.status || 'pending'} onChange={(e) => updateOrderStatus(o.id || o.order_id, e.target.value)} style={{ background: 'var(--pf-cream, #F8F5EF)', color: 'var(--pf-chocolate, #39251B)', border: '1px solid var(--pf-border-strong, rgba(57, 37, 27, 0.18))', borderRadius: '6px', padding: '4px 8px' }}>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="packed">Packed</option>
                            <option value="shipped">Shipped</option>
                            <option value="out_for_delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="return_requested">Return Requested</option>
                            <option value="returned">Returned</option>
                            <option value="refund_initiated">Refund Initiated</option>
                            <option value="refunded">Refunded</option>
                          </select>
                        </td>
                        <td style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px' }}>{o.date ? new Date(o.date).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <button className="btn-info" onClick={() => { setSelectedOrder(o); setTrackingInfo({ trackingNumber: o.trackingNumber || '', shippingPartner: o.shippingPartner || '', estimatedDelivery: o.estimatedDelivery ? o.estimatedDelivery.split('T')[0] : '' }); }} style={{ padding: '4px 12px', fontSize: '12px' }}>
                            <FaEye /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--pf-text-muted, #8A7560)', padding: '40px' }}>No orders found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== COUPONS ===== */}
          {section === 'coupons' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>🎟️ Coupons</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Manage discount coupons</p>
                </div>
                <button className="btn-primary" onClick={() => setCouponModal(true)}><FaPlus /> Create Coupon</button>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Discount</th>
                      <th>Expiry</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.map((c) => {
                      const isExpired = c.expiry ? new Date(c.expiry) < new Date() : false;
                      return (
                        <tr key={c.code}>
                          <td><span style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontWeight: '700' }}>{c.code}</span></td>
                          <td style={{ color: '#15823f', fontWeight: '600' }}>{c.discount}%</td>
                          <td style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{c.expiry || 'No expiry'}</td>
                          <td><span className={`status-badge ${isExpired ? 'status-inactive' : 'status-active'}`}>{isExpired ? 'Expired' : 'Active'}</span></td>
                          <td><button className="btn-danger" onClick={() => deleteCoupon(c.code)} style={{ padding: '4px 12px' }}><FaTrash /></button></td>
                        </tr>
                      );
                    })}
                    {coupons.length === 0 && (
                      <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--pf-text-muted, #8A7560)', padding: '40px' }}>No coupons</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== REVIEWS ===== */}
          {section === 'reviews' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>⭐ Reviews</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Manage customer reviews</p>
                </div>
                <button className="btn-primary" onClick={loadReviews}><FaSync /> Refresh</button>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Customer</th>
                      <th>Rating</th>
                      <th>Comment</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map((r) => (
                      <tr key={r.id}>
                        <td style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{r.productName || 'Product'}</td>
                        <td>{r.userName || 'Anonymous'}</td>
                        <td style={{ color: 'var(--pf-gold-deep, #A67C2E)' }}>{'★'.repeat(r.rating)}</td>
                        <td style={{ color: 'var(--pf-text-muted, #8A7560)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.comment}</td>
                        <td><span className={`status-badge status-${r.status}`}>{r.status}</span></td>
                        <td>
                          {r.status === 'pending' ? (
                            <>
                              <button className="btn-success" onClick={() => updateReviewStatus(r.id, 'approved')} style={{ padding: '4px 8px', fontSize: '11px', marginRight: '4px' }}>Approve</button>
                              <button className="btn-danger" onClick={() => updateReviewStatus(r.id, 'rejected')} style={{ padding: '4px 8px', fontSize: '11px' }}>Reject</button>
                            </>
                          ) : (
                            <button className="btn-danger" onClick={() => deleteReview(r.id)} style={{ padding: '4px 8px', fontSize: '11px' }}><FaTrash /></button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {reviews.length === 0 && (
                      <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--pf-text-muted, #8A7560)', padding: '40px' }}>No reviews</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== RETURNS ===== */}
          {section === 'returns' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>↩️ Return / Replace Requests</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Manage customer return, replace & refund requests</p>
                </div>
                <button className="btn-primary" onClick={loadReturns}><FaSync /> Refresh</button>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Customer</th>
                      <th>Order ID</th>
                      <th>Type</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {returnRequests.map((r) => {
                      const typeLabel = { return: 'Return', replace: 'Replace', refund: 'Refund' }[r.requestType] || 'Return';
                      const typeColor = { return: '#3b82f6', replace: '#8b5cf6', refund: '#22c55e' }[r.requestType] || '#3b82f6';
                      const reasonLabel = {
                        damaged: 'Damaged', wrong: 'Wrong Product', missing: 'Missing Item',
                        quality: 'Quality Issue', other: 'Other',
                      }[r.reason] || r.reason;
                      const statusClass = {
                        pending: 'status-low-stock',
                        approved: 'status-active',
                        rejected: 'status-inactive',
                        resolved: 'status-active',
                      }[r.status] || 'status-pending';

                      return (
                        <tr key={r.id}>
                          <td>
                            <span style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontFamily: 'monospace', fontSize: '12px', fontWeight: '700' }}>{r.id}</span>
                          </td>
                          <td>
                            <strong>{r.name}</strong><br />
                            <small style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{r.phone}</small>
                          </td>
                          <td>
                            <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontFamily: 'monospace', fontSize: '12px' }}>{r.orderId}</span>
                            {r.productName && <><br /><small style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{r.productName}</small></>}
                          </td>
                          <td>
                            <span className="status-badge" style={{ background: `${typeColor}20`, color: typeColor, border: `1px solid ${typeColor}50` }}>
                              {typeLabel}
                            </span>
                          </td>
                          <td style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px' }}>{reasonLabel}</td>
                          <td>
                            <span className={`status-badge ${statusClass}`}>
                              {r.status}
                            </span>
                          </td>
                          <td style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px' }}>
                            {new Date(r.createdAt).toLocaleDateString('en-IN')}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                              <button
                                className="btn-info"
                                onClick={() => setSelectedReturn(r)}
                                style={{ padding: '4px 10px', fontSize: '11px' }}
                                title="View details"
                              >
                                <FaEye />
                              </button>
                              {r.status === 'pending' && (
                                <>
                                  <button
                                    className="btn-success"
                                    onClick={() => updateReturnStatus(r.id, 'approved')}
                                    style={{ padding: '4px 8px', fontSize: '11px' }}
                                    title="Approve"
                                  >
                                    <FaCheck />
                                  </button>
                                  <button
                                    className="btn-danger"
                                    onClick={() => updateReturnStatus(r.id, 'rejected')}
                                    style={{ padding: '4px 8px', fontSize: '11px' }}
                                    title="Reject"
                                  >
                                    <FaBan />
                                  </button>
                                </>
                              )}
                              {r.status === 'approved' && (
                                <button
                                  className="btn-primary"
                                  onClick={() => updateReturnStatus(r.id, 'resolved')}
                                  style={{ padding: '4px 8px', fontSize: '11px' }}
                                  title="Mark as resolved"
                                >
                                  <FaCheck /> Resolve
                                </button>
                              )}
                              {['rejected', 'resolved'].includes(r.status) && (
                                <button
                                  className="btn-danger"
                                  onClick={() => deleteReturn(r.id)}
                                  style={{ padding: '4px 8px', fontSize: '11px' }}
                                  title="Delete"
                                >
                                  <FaTrash />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {returnRequests.length === 0 && (
                      <tr>
                        <td colSpan="8" style={{ textAlign: 'center', color: 'var(--pf-text-muted, #8A7560)', padding: '40px' }}>
                          No return requests yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== CUSTOMERS ===== */}
          {section === 'customers' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>👥 Customers</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Manage your customer base</p>
                </div>
                <button className="btn-primary" onClick={loadCustomers}><FaSync /> Refresh</button>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Orders</th>
                      <th>Total Spent</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.sort((a, b) => b.totalSpent - a.totalSpent).map((c) => {
                      let status = 'Active', statusClass = 'status-active';
                      if (c.totalSpent > 5000) { status = 'VIP'; statusClass = 'status-vip'; }
                      return (
                        <tr key={c.phone}>
                          <td><strong>{c.name}</strong></td>
                          <td style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{c.email}</td>
                          <td style={{ color: 'var(--pf-text-muted, #8A7560)' }}>{c.phone}</td>
                          <td style={{ color: 'var(--pf-gold-deep, #A67C2E)' }}>{c.orders}</td>
                          <td style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontWeight: '600' }}>₹{c.totalSpent.toFixed(2)}</td>
                          <td><span className={`status-badge ${statusClass}`}>{status}</span></td>
                        </tr>
                      );
                    })}
                    {customers.length === 0 && (
                      <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--pf-text-muted, #8A7560)', padding: '40px' }}>No customers</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== SPIN WHEEL SETTINGS ===== */}
          {section === 'wheel' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>🎁 Spin Wheel Settings</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Configure the discount customers win on the wheel</p>
                </div>
                <button className="btn-primary" onClick={loadWheelSettings}><FaSync /> Refresh</button>
              </div>

              <div className="chart-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <div className="chart-header">
                  <div className="chart-title"><FaGift className="chart-title-icon" /> Wheel Configuration</div>
                </div>

                <div style={{ padding: '0 8px' }}>
                  {/* Enable/Disable Toggle */}
                  <div style={{ marginBottom: '20px', padding: '16px', background: 'var(--pf-cream, #F8F5EF)', borderRadius: '12px', border: '1px solid var(--pf-border, rgba(57, 37, 27, 0.10))', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '700', color: 'var(--pf-chocolate, #39251B)', fontSize: '15px' }}>Wheel Status</div>
                      <div style={{ fontSize: '13px', color: 'var(--pf-text-muted, #8A7560)', marginTop: '4px' }}>
                        {wheelSettings.enabled ? '✅ Wheel is ACTIVE — visitors will see it' : '⛔ Wheel is DISABLED — visitors won\'t see it'}
                      </div>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '56px', height: '30px', cursor: 'pointer', flexShrink: 0 }}>
                      <input
                        type="checkbox"
                        checked={wheelSettings.enabled}
                        onChange={(e) => setWheelSettings({ ...wheelSettings, enabled: e.target.checked })}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: 'absolute', inset: 0,
                        background: wheelSettings.enabled ? 'linear-gradient(135deg, #C49A45, #A67C2E)' : '#ccc',
                        borderRadius: '30px',
                        transition: '0.3s',
                      }}>
                        <span style={{
                          position: 'absolute',
                          top: '3px',
                          left: wheelSettings.enabled ? '29px' : '3px',
                          width: '24px', height: '24px',
                          background: '#fff',
                          borderRadius: '50%',
                          transition: '0.3s',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                        }} />
                      </span>
                    </label>
                  </div>

                  {/* Coupon Code */}
                  <div style={{ marginBottom: '16px' }}>
                    <label className="form-label">Coupon Code *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={wheelSettings.couponCode}
                      onChange={(e) => setWheelSettings({ ...wheelSettings, couponCode: e.target.value.toUpperCase() })}
                      placeholder="PRADH20"
                      style={{ letterSpacing: '2px', fontWeight: 700 }}
                    />
                    <small style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px', display: 'block', marginTop: '5px' }}>
                      This coupon must exist in the Coupons section. User will get this code after spinning.
                    </small>
                  </div>

                  {/* Discount Percent */}
                  <div style={{ marginBottom: '16px' }}>
                    <label className="form-label">Discount Percentage *</label>
                    <input
                      type="number"
                      className="form-input"
                      value={wheelSettings.discountPercent}
                      onChange={(e) => setWheelSettings({ ...wheelSettings, discountPercent: e.target.value })}
                      min="1"
                      max="90"
                      placeholder="20"
                    />
                    <small style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px', display: 'block', marginTop: '5px' }}>
                      This percentage will be shown on the wheel and result screen (1-90).
                    </small>
                  </div>

                  {/* Label */}
                  <div style={{ marginBottom: '20px' }}>
                    <label className="form-label">Wheel Label Text</label>
                    <input
                      type="text"
                      className="form-input"
                      value={wheelSettings.label}
                      onChange={(e) => setWheelSettings({ ...wheelSettings, label: e.target.value })}
                      placeholder="20% OFF"
                    />
                    <small style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px', display: 'block', marginTop: '5px' }}>
                      Text shown on wheel segments. Usually "{wheelSettings.discountPercent || 20}% OFF".
                    </small>
                  </div>

                  {/* Preview */}
                  <div style={{ marginBottom: '20px', padding: '16px', background: 'var(--pf-cream, #F8F5EF)', borderRadius: '12px', border: '1px dashed var(--pf-gold, #C49A45)' }}>
                    <div style={{ fontSize: '12px', color: 'var(--pf-text-muted, #8A7560)', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Preview</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #C49A45, #A67C2E)',
                        color: '#fff',
                        padding: '12px 24px',
                        borderRadius: '12px',
                        fontWeight: 800,
                        fontSize: '18px',
                        letterSpacing: '3px',
                        fontFamily: 'Playfair Display, serif',
                      }}>
                        {wheelSettings.couponCode || 'PRADH20'}
                      </div>
                      <div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--pf-gold-deep, #A67C2E)' }}>
                          {wheelSettings.discountPercent || 20}% OFF
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--pf-text-muted, #8A7560)' }}>
                          Label: "{wheelSettings.label || '20% OFF'}"
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Save Button */}
                  <button
                    className="btn-primary"
                    onClick={saveWheelSettings}
                    disabled={wheelSaving}
                    style={{ width: '100%', padding: '14px', fontSize: '15px' }}
                  >
                    {wheelSaving ? (
                      <><FaSync className="spin-icon" /> Saving...</>
                    ) : (
                      <><FaSave /> Save Wheel Settings</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ===== ANNOUNCEMENT + CTA SETTINGS ===== */}
          {section === 'announcement' && (
            <div className="page-section">
              <div style={{ marginBottom: '20px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>🔔 Announcement & CTA Settings</h1>
                <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Control the top announcement bar and the First Order Offer CTA banner</p>
              </div>

              {/* ANNOUNCEMENT BAR Section */}
              <div className="chart-card" style={{ maxWidth: '600px', margin: '0 auto 20px' }}>
                <div className="chart-header">
                  <div className="chart-title"><FaBell className="chart-title-icon" /> Top Announcement Bar</div>
                </div>
                <div style={{ padding: '0 8px' }}>
                  {/* Enable/Disable Toggle */}
                  <div style={{ marginBottom: '16px', padding: '14px', background: 'var(--pf-cream, #F8F5EF)', borderRadius: '12px', border: '1px solid var(--pf-border, rgba(57, 37, 27, 0.10))', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '700', color: 'var(--pf-chocolate, #39251B)', fontSize: '14px' }}>Show Announcement Bar</div>
                      <div style={{ fontSize: '12px', color: 'var(--pf-text-muted, #8A7560)', marginTop: '3px' }}>{announcementSettings.announcementEnabled ? '✅ Visible on homepage' : '⛔ Hidden on homepage'}</div>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px', cursor: 'pointer', flexShrink: 0 }}>
                      <input type="checkbox" checked={announcementSettings.announcementEnabled} onChange={(e) => setAnnouncementSettings({ ...announcementSettings, announcementEnabled: e.target.checked })} style={{ opacity: 0, width: 0, height: 0 }} />
                      <span style={{ position: 'absolute', inset: 0, background: announcementSettings.announcementEnabled ? 'linear-gradient(135deg, #C49A45, #A67C2E)' : '#ccc', borderRadius: '26px', transition: '0.3s' }}>
                        <span style={{ position: 'absolute', top: '3px', left: announcementSettings.announcementEnabled ? '27px' : '3px', width: '20px', height: '20px', background: '#fff', borderRadius: '50%', transition: '0.3s', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
                      </span>
                    </label>
                  </div>
                  {/* Announcement Text */}
                  <div style={{ marginBottom: '12px' }}>
                    <label className="form-label">Announcement Text</label>
                    <textarea className="form-input" rows={2} value={announcementSettings.announcementText} onChange={(e) => setAnnouncementSettings({ ...announcementSettings, announcementText: e.target.value })} placeholder="Use code PRADH20 for 20% OFF on your first order" />
                  </div>
                  {/* Coupon + Discount */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <label className="form-label">Coupon Code</label>
                      <input type="text" className="form-input" value={announcementSettings.announcementCoupon} onChange={(e) => setAnnouncementSettings({ ...announcementSettings, announcementCoupon: e.target.value.toUpperCase() })} placeholder="PRADH20" style={{ letterSpacing: '1px', fontWeight: 700 }} />
                    </div>
                    <div>
                      <label className="form-label">Discount %</label>
                      <input type="number" className="form-input" value={announcementSettings.announcementDiscount} onChange={(e) => setAnnouncementSettings({ ...announcementSettings, announcementDiscount: e.target.value })} min="1" max="90" />
                    </div>
                  </div>
                </div>
              </div>

              {/* CTA BANNER Section */}
              <div className="chart-card" style={{ maxWidth: '600px', margin: '0 auto 20px' }}>
                <div className="chart-header">
                  <div className="chart-title"><FaGift className="chart-title-icon" /> CTA Banner (First Order Offer)</div>
                </div>
                <div style={{ padding: '0 8px' }}>
                  {/* CTA Enable Toggle */}
                  <div style={{ marginBottom: '16px', padding: '14px', background: 'var(--pf-cream, #F8F5EF)', borderRadius: '12px', border: '1px solid var(--pf-border, rgba(57, 37, 27, 0.10))', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '700', color: 'var(--pf-chocolate, #39251B)', fontSize: '14px' }}>Show CTA Banner</div>
                      <div style={{ fontSize: '12px', color: 'var(--pf-text-muted, #8A7560)', marginTop: '3px' }}>{announcementSettings.ctaEnabled ? '✅ Visible on homepage' : '⛔ Hidden on homepage'}</div>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px', cursor: 'pointer', flexShrink: 0 }}>
                      <input type="checkbox" checked={announcementSettings.ctaEnabled} onChange={(e) => setAnnouncementSettings({ ...announcementSettings, ctaEnabled: e.target.checked })} style={{ opacity: 0, width: 0, height: 0 }} />
                      <span style={{ position: 'absolute', inset: 0, background: announcementSettings.ctaEnabled ? 'linear-gradient(135deg, #C49A45, #A67C2E)' : '#ccc', borderRadius: '26px', transition: '0.3s' }}>
                        <span style={{ position: 'absolute', top: '3px', left: announcementSettings.ctaEnabled ? '27px' : '3px', width: '20px', height: '20px', background: '#fff', borderRadius: '50%', transition: '0.3s', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
                      </span>
                    </label>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label className="form-label">CTA Title</label>
                    <input type="text" className="form-input" value={announcementSettings.ctaTitle} onChange={(e) => setAnnouncementSettings({ ...announcementSettings, ctaTitle: e.target.value })} placeholder="Ready to Fuel Your Desi Strength?" />
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label className="form-label">CTA Description</label>
                    <textarea className="form-input" rows={2} value={announcementSettings.ctaDesc} onChange={(e) => setAnnouncementSettings({ ...announcementSettings, ctaDesc: e.target.value })} placeholder="Use this coupon code and get flat 20% off on your first order." />
                  </div>
                  {/* Preview */}
                  <div style={{ marginBottom: '12px', padding: '12px', background: 'var(--pf-cream, #F8F5EF)', borderRadius: '10px', border: '1px dashed var(--pf-gold, #C49A45)' }}>
                    <div style={{ fontSize: '11px', color: 'var(--pf-text-muted, #8A7560)', fontWeight: 700, marginBottom: '6px', textTransform: 'uppercase' }}>Preview</div>
                    <div style={{ fontWeight: 700, color: 'var(--pf-chocolate, #39251B)', fontSize: '14px' }}>{announcementSettings.ctaTitle || 'Ready to Fuel Your Desi Strength?'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--pf-text-muted, #8A7560)', marginTop: '4px' }}>{announcementSettings.ctaDesc || 'Use this coupon code...'}</div>
                    <div style={{ display: 'inline-block', marginTop: '8px', padding: '4px 12px', background: 'rgba(196,154,69,0.10)', border: '1px dashed #C49A45', borderRadius: '8px', color: '#A67C2E', fontWeight: 700, fontSize: '13px', letterSpacing: '2px' }}>{announcementSettings.announcementCoupon || 'PRADH20'}</div>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                <button className="btn-primary" onClick={saveAnnouncementSettings} disabled={announcementSaving} style={{ width: '100%', padding: '14px', fontSize: '15px' }}>
                  {announcementSaving ? (<><FaSync className="spin-icon" /> Saving...</>) : (<><FaSave /> Save Announcement Settings</>)}
                </button>
              </div>
            </div>
          )}

          {/* ===== 📧 MAIL CENTER ===== */}
          {section === 'mail' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>📧 Mail Center</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Send delivery confirmation emails with invoice PDF — single click</p>
                </div>
                <button className="btn-primary" onClick={() => { loadOrders(); checkEmailStatus(); }}>
                  <FaSync /> Refresh
                </button>
              </div>

              {/* Email config status banner */}
              {!emailConfigured && (
                <div style={{ marginBottom: '20px', padding: '16px 20px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <FaExclamationTriangle style={{ color: '#ef4444', fontSize: '20px', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: '700', color: '#ef4444', fontSize: '14px' }}>Email Not Configured</div>
                    <div style={{ fontSize: '13px', color: 'var(--pf-text-muted, #8A7560)', marginTop: '4px' }}>
                      Set <code>EMAIL_USER</code> and <code>EMAIL_PASS</code> (Gmail App Password) in server .env file to enable email sending.
                    </div>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '24px' }}>
                <div className="stat-card-enhanced" style={{ padding: '16px' }}>
                  <div className="stat-icon-box green" style={{ width: '40px', height: '40px', fontSize: '18px' }}><FaCheck /></div>
                  <div className="stat-value-enhanced" style={{ fontSize: '24px', marginTop: '8px' }}>{deliveredOrders.length}</div>
                  <div className="stat-label-enhanced" style={{ fontSize: '12px' }}>Delivered Orders</div>
                </div>
                <div className="stat-card-enhanced" style={{ padding: '16px' }}>
                  <div className="stat-icon-box yellow" style={{ width: '40px', height: '40px', fontSize: '18px' }}><FaInbox /></div>
                  <div className="stat-value-enhanced" style={{ fontSize: '24px', marginTop: '8px' }}>{deliveredOrders.filter(o => o.customer?.email && o.customer.email !== 'N/A').length}</div>
                  <div className="stat-label-enhanced" style={{ fontSize: '12px' }}>With Email Address</div>
                </div>
                <div className="stat-card-enhanced" style={{ padding: '16px' }}>
                  <div className="stat-icon-box blue" style={{ width: '40px', height: '40px', fontSize: '18px' }}><FaPaperPlane /></div>
                  <div className="stat-value-enhanced" style={{ fontSize: '24px', marginTop: '8px' }}>pradhfoods@gmail.com</div>
                  <div className="stat-label-enhanced" style={{ fontSize: '12px' }}>Sender Email</div>
                </div>
              </div>

              {/* Search */}
              <div className="admin-order-search" style={{ marginBottom: '16px' }}>
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder="🔍 Search by Order ID, customer name, or email..."
                  value={mailSearch}
                  onChange={(e) => setMailSearch(e.target.value)}
                />
              </div>

              {/* Delivered orders list */}
              {deliveredOrders.length === 0 ? (
                <div className="empty-state" style={{ padding: '60px 20px', textAlign: 'center' }}>
                  <FaBoxOpen style={{ fontSize: '48px', color: 'var(--pf-text-muted, #8A7560)', marginBottom: '12px' }} />
                  <h3 style={{ color: 'var(--pf-chocolate, #39251B)' }}>No delivered orders yet</h3>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Once orders are marked as "Delivered", they'll appear here for email sending.</p>
                </div>
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Email</th>
                        <th>Total</th>
                        <th>Delivered Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deliveredOrders
                        .filter((o) => {
                          const q = mailSearch.toLowerCase().trim();
                          if (!q) return true;
                          return (o.id || '').toLowerCase().includes(q) ||
                            (o.customer?.name || '').toLowerCase().includes(q) ||
                            (o.customer?.email || '').toLowerCase().includes(q);
                        })
                        .map((o) => {
                          const hasEmail = o.customer?.email && o.customer.email !== 'N/A';
                          return (
                            <tr key={o.id || o.order_id}>
                              <td><span style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontFamily: 'monospace', fontSize: '13px', fontWeight: 700 }}>{o.id || o.order_id}</span></td>
                              <td><strong>{o.customer?.name || 'Guest'}</strong></td>
                              <td style={{ color: hasEmail ? 'var(--pf-text-soft, #5C4A3D)' : '#ef4444', fontSize: '13px' }}>
                                {hasEmail ? o.customer.email : 'No email'}
                              </td>
                              <td style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontWeight: 600 }}>₹{(o.total || 0).toFixed(2)}</td>
                              <td style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px' }}>
                                {o.date ? new Date(o.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                  <button
                                    className="btn-info"
                                    onClick={() => handlePreviewEmail(o.id || o.order_id)}
                                    style={{ padding: '8px 12px', fontSize: '11px' }}
                                    title="Preview email template (no sending)"
                                  >
                                    <FaEye /> Preview
                                  </button>
                                  <button
                                    className="btn-primary"
                                    onClick={() => handleSendDeliveryEmail(o.id || o.order_id, o.customer?.name || 'Customer')}
                                    disabled={!hasEmail || sendingEmailId === (o.id || o.order_id)}
                                    style={{
                                      padding: '8px 12px',
                                      fontSize: '11px',
                                      opacity: (!hasEmail || sendingEmailId === (o.id || o.order_id)) ? 0.5 : 1,
                                      cursor: (!hasEmail || sendingEmailId === (o.id || o.order_id)) ? 'not-allowed' : 'pointer',
                                    }}
                                    title={hasEmail ? 'Send delivery email with invoice PDF' : 'Customer has no email address'}
                                  >
                                    {sendingEmailId === (o.id || o.order_id) ? (
                                      <><FaSync className="spin-icon" /> Sending...</>
                                    ) : (
                                      <><FaPaperPlane /> Send</>
                                    )}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* How it works info */}
              <div style={{ marginTop: '24px', padding: '18px 22px', background: 'rgba(196, 154, 69, 0.08)', border: '1px dashed rgba(196, 154, 69, 0.3)', borderRadius: '12px' }}>
                <div style={{ fontWeight: 700, color: 'var(--pf-chocolate, #39251B)', fontSize: '14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaFilePdf style={{ color: 'var(--pf-gold-deep, #A67C2E)' }} /> How it works
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--pf-text-soft, #5C4A3D)', fontSize: '13px', lineHeight: 1.7 }}>
                  <li>Click "Send Email" next to any delivered order</li>
                  <li>Customer receives a branded email from <strong>pradhfoods@gmail.com</strong></li>
                  <li>Email includes: delivery confirmation message + order summary + review request</li>
                  <li><strong>Invoice PDF is automatically attached</strong> — no manual generation needed</li>
                  <li>Email template has PRADH DESI FUEL branding (chocolate/gold theme)</li>
                </ul>
              </div>
            </div>
          )}

          {/* ===== 🎨 THEMES SECTION ===== */}
          {section === 'themes' && (
            <div className="page-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--pf-chocolate, #39251B)' }}>🎨 Festival Themes</h1>
                  <p style={{ color: 'var(--pf-text-muted, #8A7560)' }}>Single click — change entire website theme for any festival</p>
                </div>
                <button className="btn-primary" onClick={loadThemeSettings}>
                  <FaSync /> Refresh
                </button>
              </div>

              {/* Active theme banner */}
              <div style={{ marginBottom: '24px', padding: '16px 22px', background: 'linear-gradient(135deg, rgba(196,154,69,0.08), rgba(57,37,27,0.04))', border: '1px solid rgba(196,154,69,0.25)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--pf-text-muted, #8A7560)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px' }}>Currently Active</div>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--pf-chocolate, #39251B)', marginTop: '4px' }}>
                    {FESTIVAL_THEMES[activeTheme]?.emoji} {FESTIVAL_THEMES[activeTheme]?.name}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--pf-text-muted, #8A7560)', marginTop: '2px' }}>{FESTIVAL_THEMES[activeTheme]?.desc}</div>
                </div>
                <div style={{ fontSize: '48px' }}>{FESTIVAL_THEMES[activeTheme]?.emoji}</div>
              </div>

              {/* Theme grid */}
              <div className="theme-grid">
                {/* Auto Mode card */}
                <div
                  className={`theme-card ${activeTheme === 'auto' ? 'active' : ''}`}
                  onClick={() => !themeSaving && applyTheme('auto')}
                  style={{ cursor: themeSaving ? 'wait' : 'pointer', opacity: themeSaving && activeTheme !== 'auto' ? 0.6 : 1 }}
                >
                  {activeTheme === 'auto' && (
                    <span className="theme-active-badge">
                      <FaCheck style={{ fontSize: '9px', marginRight: '3px' }} />
                      Active
                    </span>
                  )}
                  <div className="theme-preview theme-preview-default" style={{ background: 'linear-gradient(135deg, #8b5cf6, #C49A45)' }}>
                    🤖
                  </div>
                  <div className="theme-info">
                    <div className="theme-name">Auto Mode</div>
                    <div className="theme-desc">Auto festival detection</div>
                  </div>
                </div>

                {Object.entries(FESTIVAL_THEMES).map(([key, info]) => (
                  <div
                    key={key}
                    className={`theme-card ${activeTheme === key ? 'active' : ''}`}
                    onClick={() => !themeSaving && applyTheme(key)}
                    style={{ cursor: themeSaving ? 'wait' : 'pointer', opacity: themeSaving && activeTheme !== key ? 0.6 : 1 }}
                  >
                    {activeTheme === key && (
                      <span className="theme-active-badge">
                        <FaCheck style={{ fontSize: '9px', marginRight: '3px' }} />
                        Active
                      </span>
                    )}
                    <div className={`theme-preview theme-preview-${key}`}>
                      {info.emoji}
                    </div>
                    <div className="theme-info">
                      <div className="theme-name">{info.name}</div>
                      <div className="theme-desc">{info.tagline}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Info box */}
              <div style={{ marginTop: '24px', padding: '18px 22px', background: 'rgba(196, 154, 69, 0.08)', border: '1px dashed rgba(196, 154, 69, 0.3)', borderRadius: '12px' }}>
                <div style={{ fontWeight: 700, color: 'var(--pf-chocolate, #39251B)', fontSize: '14px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaPalette style={{ color: 'var(--pf-gold-deep, #A67C2E)' }} /> How it works
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--pf-text-soft, #5C4A3D)', fontSize: '13px', lineHeight: 1.8 }}>
                  <li><strong>Single click</strong> kisi bhi theme pe → poora website instantly change</li>
                  <li>Customers ko bhi naya theme dikhega (DB mein save hota hai)</li>
                  <li>Har theme ke saath <strong>festival decorations</strong> aate hain:
                    <ul style={{ marginTop: '4px' }}>
                      <li>🪔 Diwali → floating diyas + firework sparks</li>
                      <li>🎨 Holi → color splash bubbles</li>
                      <li>🧵 Rakshabandhan → rakhi thread + gold border</li>
                      <li>🇮🇳 Independence → tricolor top bar + flag</li>
                      <li>🎄 Christmas → snowfall animation</li>
                    </ul>
                  </li>
                  <li>"Default" theme pe click karke wapas normal Warm Editorial Luxury wapas la sakte ho</li>
                  <li>Theme <strong>3-4 second</strong> mein change hota hai — bina reload ke</li>
                </ul>
              </div>

              {/* Reset button */}
              {activeTheme !== 'default' && (
                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                  <button
                    className="btn-info"
                    onClick={() => applyTheme('default')}
                    disabled={themeSaving}
                    style={{ padding: '12px 28px', fontSize: '14px' }}
                  >
                    <FaSync /> Reset to Default Theme
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ============================================================
              🛡️ LOGIN SECURITY SECTION — Failed login attempts tracker
              ============================================================ */}
          {section === 'security' && (
            <div className="security-section">
              <div className="security-section-header">
                <div className="security-section-title">
                  <FaShieldAlt />
                  <div>
                    <h2>Login Security Center</h2>
                    <p>Brute-force protection • Configurable attempt limits & lock duration</p>
                  </div>
                </div>
                <div className="security-section-actions">
                  <button className="btn-refresh" onClick={loadLoginAttempts}>
                    <FaSync /> Refresh
                  </button>
                  <button className="btn-configure" onClick={openSecurityConfigModal}>
                    <FaEdit /> Configure
                  </button>
                </div>
              </div>

              {/* Config overview cards */}
              <div className="security-config-grid">
                <div className="config-card">
                  <div className="config-card-icon"><FaExclamationTriangle /></div>
                  <div className="config-card-body">
                    <div className="config-value">{loginSecurityConfig.warningThreshold}</div>
                    <div className="config-label">Warning threshold</div>
                  </div>
                </div>
                <div className="config-card warning">
                  <div className="config-card-icon"><FaLock /></div>
                  <div className="config-card-body">
                    <div className="config-value">{loginSecurityConfig.maxAttempts}</div>
                    <div className="config-label">Max attempts before lock</div>
                  </div>
                </div>
                <div className="config-card danger">
                  <div className="config-card-icon"><FaClock /></div>
                  <div className="config-card-body">
                    <div className="config-value">{loginSecurityConfig.lockDurationMinutes}<span className="unit">min</span></div>
                    <div className="config-label">Lock duration</div>
                  </div>
                </div>
                <div className="config-card info">
                  <div className="config-card-icon"><FaMobileAlt /></div>
                  <div className="config-card-body">
                    <div className="config-value">{loginAttempts.filter(a => a.whatsappAlertSent).length}</div>
                    <div className="config-label">WhatsApp alerts sent</div>
                  </div>
                </div>
              </div>

              {/* Attempts list */}
              <div className="attempts-list-wrap">
                <div className="attempts-list-header">
                  <h3><FaUserShield /> Failed Login Attempts History</h3>
                  {loginAttempts.length > 0 && (
                    <span className="attempts-count-pill">{loginAttempts.length} record{loginAttempts.length !== 1 ? 's' : ''}</span>
                  )}
                </div>

                {loginAttempts.length === 0 ? (
                  <div className="empty-state">
                    <FaShieldAlt />
                    <p>No failed login attempts recorded yet</p>
                    <span>All quiet on the security front 🛡️</span>
                  </div>
                ) : (
                  <div className="attempts-table-wrap">
                    <table className="admin-table attempts-table">
                      <thead>
                        <tr>
                          <th>Username</th>
                          <th>IP</th>
                          <th>Device</th>
                          <th>Failed</th>
                          <th>Status</th>
                          <th>WhatsApp</th>
                          <th>Last Attempt</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loginAttempts.map((a) => {
                          const isLocked = a.locked;
                          const minsLeft = a.lockedUntil ? Math.max(0, Math.ceil((new Date(a.lockedUntil) - Date.now()) / 60000)) : 0;
                          const dangerThreshold = loginSecurityConfig.maxAttempts;
                          const warningThreshold = loginSecurityConfig.warningThreshold;
                          return (
                            <tr key={a.attemptKey} className={isLocked ? 'row-locked' : ''}>
                              <td><strong>{a.username}</strong></td>
                              <td><code>{a.ip}</code></td>
                              <td><small>{a.userAgent}</small></td>
                              <td>
                                <span className={`attempts-badge ${a.failedAttempts >= dangerThreshold ? 'danger' : a.failedAttempts >= warningThreshold ? 'warning' : ''}`}>
                                  {a.failedAttempts}/{dangerThreshold}
                                </span>
                              </td>
                              <td>
                                {isLocked ? (
                                  <span className="status-pill locked">
                                    <FaLock /> Locked ({minsLeft}m)
                                  </span>
                                ) : a.failedAttempts > 0 ? (
                                  <span className="status-pill warned">
                                    <FaExclamationTriangle /> Watching
                                  </span>
                                ) : (
                                  <span className="status-pill ok">Cleared</span>
                                )}
                              </td>
                              <td>
                                {a.whatsappAlertSent ? (
                                  <span className="whatsapp-sent"><FaMobileAlt /> Sent</span>
                                ) : (
                                  <span className="muted">—</span>
                                )}
                              </td>
                              <td><small>{a.lastAttemptAt ? new Date(a.lastAttemptAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '—'}</small></td>
                              <td>
                                {(isLocked || a.failedAttempts > 0) && (
                                  <button
                                    className="btn-sm btn-info"
                                    onClick={() => handleClearLock(a.attemptKey)}
                                    title="Clear lock + reset counter"
                                  >
                                    <FaRedo /> Clear
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="security-info-note">
                  <FaShieldAlt />
                  <div>
                    <strong>How it works:</strong>
                    <ul>
                      <li>After <strong>{loginSecurityConfig.warningThreshold} failed attempts</strong> from same IP+username → warning + soft WhatsApp ping</li>
                      <li>After <strong>{loginSecurityConfig.maxAttempts} failed attempts</strong> → account locked for {loginSecurityConfig.lockDurationMinutes} minutes + full WhatsApp alert</li>
                      <li>Successful login resets the counter instantly</li>
                      <li>Locks auto-expire — no manual action needed</li>
                      <li>Use "Configure" button to change thresholds & lock duration</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* 🛡️ CONFIG EDIT MODAL */}
              {showSecurityConfigModal && securityConfigForm && (
                <div className="modal-overlay" onClick={() => !securityConfigSaving && setShowSecurityConfigModal(false)}>
                  <div className="modal-content security-config-modal" onClick={(e) => e.stopPropagation()}>
                    <button className="modal-close" onClick={() => setShowSecurityConfigModal(false)} disabled={securityConfigSaving}>&times;</button>
                    <h3><FaShieldAlt /> Configure Login Security</h3>
                    <p className="modal-subtitle">Adjust brute-force protection settings for admin login</p>

                    <form onSubmit={saveSecurityConfig}>
                      <div className="config-form-row">
                        <label>
                          <span className="config-form-label"><FaLock /> Max attempts before lock</span>
                          <input
                            type="number"
                            min="3"
                            max="20"
                            value={securityConfigForm.maxAttempts}
                            onChange={(e) => setSecurityConfigForm({ ...securityConfigForm, maxAttempts: parseInt(e.target.value, 10) })}
                            required
                          />
                          <small className="field-hint">Between 3 and 20 (recommended: 5)</small>
                        </label>
                        <label>
                          <span className="config-form-label"><FaExclamationTriangle /> Warning threshold</span>
                          <input
                            type="number"
                            min="1"
                            max={securityConfigForm.maxAttempts - 1}
                            value={securityConfigForm.warningThreshold}
                            onChange={(e) => setSecurityConfigForm({ ...securityConfigForm, warningThreshold: parseInt(e.target.value, 10) })}
                            required
                          />
                          <small className="field-hint">When to start showing "X attempts left" warning (must be less than max)</small>
                        </label>
                      </div>

                      <div className="config-form-row">
                        <label>
                          <span className="config-form-label"><FaClock /> Lock duration (minutes)</span>
                          <input
                            type="number"
                            min="1"
                            max="1440"
                            value={securityConfigForm.lockDurationMinutes}
                            onChange={(e) => setSecurityConfigForm({ ...securityConfigForm, lockDurationMinutes: parseInt(e.target.value, 10) })}
                            required
                          />
                          <small className="field-hint">Between 1 and 1440 (recommended: 30)</small>
                        </label>
                      </div>

                      <div className="config-form-toggles">
                        <label className="toggle-row">
                          <input
                            type="checkbox"
                            checked={securityConfigForm.whatsappSoftAlert}
                            onChange={(e) => setSecurityConfigForm({ ...securityConfigForm, whatsappSoftAlert: e.target.checked })}
                          />
                          <span>
                            <strong>Soft WhatsApp alert</strong>
                            <small>Send WhatsApp ping when warning threshold is hit</small>
                          </span>
                        </label>
                        <label className="toggle-row">
                          <input
                            type="checkbox"
                            checked={securityConfigForm.whatsappHardAlert}
                            onChange={(e) => setSecurityConfigForm({ ...securityConfigForm, whatsappHardAlert: e.target.checked })}
                          />
                          <span>
                            <strong>Hard WhatsApp alert</strong>
                            <small>Send full WhatsApp alert when account gets locked</small>
                          </span>
                        </label>
                      </div>

                      <div className="config-form-actions">
                        <button type="button" className="btn-cancel" onClick={() => setShowSecurityConfigModal(false)} disabled={securityConfigSaving}>
                          Cancel
                        </button>
                        <button type="submit" className="btn-save-config" disabled={securityConfigSaving}>
                          {securityConfigSaving ? (
                            <><FaSync className="spinner" /> Saving...</>
                          ) : (
                            <><FaSave /> Save Settings</>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* PRODUCT MODAL */}
      {productModal && (
        <div className="modal-overlay" onClick={() => setProductModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setProductModal(false)}>&times;</button>
            <h3>{productForm.id ? 'Edit Product' : 'Add New Product'}</h3>
            <form onSubmit={saveProduct}>
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Product Name *</label>
                <input type="text" className="form-input" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <div>
                  <label className="form-label">Price (₹) *</label>
                  <input type="number" className="form-input" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
                </div>
                <div>
                  <label className="form-label">Stock</label>
                  <input type="number" className="form-input" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} />
                </div>
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Max Purchase Per User (0 = Unlimited)</label>
                <input type="number" className="form-input" value={productForm.maxPurchase} onChange={(e) => setProductForm({ ...productForm, maxPurchase: e.target.value })} min="0" />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Category</label>
                <input type="text" className="form-input" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={3} value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}></textarea>
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Main Image URL *</label>
                <input type="text" className="form-input" value={productForm.image} onChange={(e) => setProductForm({ ...productForm, image: e.target.value })} placeholder="product1.jpeg" />
              </div>

              {/* 🛠️ MULTI-IMAGE GALLERY — admin se multiple product photos add kar sako */}
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Additional Gallery Images</label>
                {(productForm.images || []).map((img, i) => (
                  <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={img}
                      onChange={(e) => updateImageField(i, e.target.value)}
                      placeholder={`product${i + 2}.jpeg`}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => removeImageField(i)}
                      style={{ padding: '8px 12px', flexShrink: 0 }}
                      title="Remove this image"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
                <button type="button" className="btn-secondary" onClick={addImageField} style={{ marginTop: '5px', fontSize: '13px' }}>
                  <FaPlus /> Add Another Image
                </button>
                <p style={{ fontSize: '11px', color: 'var(--pf-text-muted, #8A7560)', marginTop: '8px', lineHeight: 1.4 }}>
                  ℹ️ Main image (above) + these gallery images dikhenge product page par. Save karte time <strong>duplicate URLs automatically remove</strong> ho jaate hain.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}><FaSave /> Save Product</button>
                <button type="button" className="btn-danger" onClick={() => setProductModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COUPON MODAL */}
      {couponModal && (
        <div className="modal-overlay" onClick={() => setCouponModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setCouponModal(false)}>&times;</button>
            <h3>Create Coupon</h3>
            <form onSubmit={saveCoupon}>
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Coupon Code *</label>
                <input type="text" className="form-input" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} required />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Discount (%) *</label>
                <input type="number" className="form-input" value={couponForm.discount} onChange={(e) => setCouponForm({ ...couponForm, discount: e.target.value })} required />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label className="form-label">Expiry Date</label>
                <input type="date" className="form-input" value={couponForm.expiry} onChange={(e) => setCouponForm({ ...couponForm, expiry: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}><FaPlus /> Create Coupon</button>
                <button type="button" className="btn-danger" onClick={() => setCouponModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RETURN DETAILS MODAL */}
      {selectedReturn && (
        <div className="modal-overlay" onClick={() => setSelectedReturn(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedReturn(null)}>&times;</button>
            <h3><FaUndoAlt /> Return Request Details</h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid var(--pf-border, rgba(57, 37, 27, 0.10))', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px' }}>Request ID</span>
                <div style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontWeight: '700', fontSize: '18px' }}>{selectedReturn.id}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px' }}>Status</span>
                <div><span className={`status-badge status-${selectedReturn.status === 'approved' ? 'active' : selectedReturn.status === 'rejected' ? 'inactive' : 'pending'}`}>{(selectedReturn.status || 'pending').toUpperCase()}</span></div>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-item"><div className="label">Customer Name</div><div className="value">{selectedReturn.name}</div></div>
              <div className="detail-item"><div className="label">Phone (WhatsApp)</div><div className="value">{selectedReturn.phone}</div></div>
              <div className="detail-item"><div className="label">Email</div><div className="value">{selectedReturn.email || 'N/A'}</div></div>
              <div className="detail-item"><div className="label">Order ID</div><div className="value gold">{selectedReturn.orderId}</div></div>
              <div className="detail-item"><div className="label">Product</div><div className="value">{selectedReturn.productName || 'N/A'}</div></div>
              <div className="detail-item"><div className="label">Request Type</div><div className="value">{selectedReturn.requestType || 'return'}</div></div>
              <div className="detail-item"><div className="label">Reason</div><div className="value">{selectedReturn.reason}</div></div>
              <div className="detail-item"><div className="label">Delivery Date</div><div className="value">{selectedReturn.issueDate || 'N/A'}</div></div>
              <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                <div className="label">Issue Description</div>
                <div className="value" style={{ lineHeight: 1.6 }}>{selectedReturn.description}</div>
              </div>
              <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                <div className="label">Submitted On</div>
                <div className="value">{new Date(selectedReturn.createdAt).toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div style={{ marginTop: '15px', padding: '12px 16px', background: 'rgba(37, 211, 102, 0.08)', border: '1px solid rgba(37, 211, 102, 0.3)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <FaWhatsapp style={{ color: '#25D366', fontSize: '20px' }} />
              <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px', flex: 1 }}>Contact customer on WhatsApp to resolve</span>
              <a
                href={`https://wa.me/${selectedReturn.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${selectedReturn.name}, regarding your ${selectedReturn.requestType} request (${selectedReturn.id}) for order ${selectedReturn.orderId}. Let's resolve this!`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-success"
                style={{ padding: '8px 16px', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <FaWhatsapp /> WhatsApp
              </a>
            </div>

            {selectedReturn.adminNote && (
              <div style={{ marginTop: '15px', padding: '10px 15px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid #3b82f6', borderRadius: '8px', color: '#3b82f6', fontSize: '13px' }}>
                <strong>Admin Note:</strong> {selectedReturn.adminNote}
              </div>
            )}

            {selectedReturn.status === 'pending' && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  className="btn-success"
                  onClick={() => { updateReturnStatus(selectedReturn.id, 'approved'); setSelectedReturn(null); }}
                  style={{ flex: 1, justifyContent: 'center', padding: '12px' }}
                >
                  <FaCheck /> Approve
                </button>
                <button
                  className="btn-danger"
                  onClick={() => { updateReturnStatus(selectedReturn.id, 'rejected'); setSelectedReturn(null); }}
                  style={{ flex: 1, justifyContent: 'center', padding: '12px' }}
                >
                  <FaBan /> Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedOrder(null)}>&times;</button>
            <h3><FaReceipt /> Order Details</h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid var(--pf-border, rgba(57, 37, 27, 0.10))', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px' }}>Order ID</span>
                <div style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontWeight: '700', fontSize: '18px' }}>{selectedOrder.id || selectedOrder.order_id}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '12px' }}>Status</span>
                <div><span className={`status-badge status-${selectedOrder.status || 'pending'}`}>{(selectedOrder.status || 'pending').toUpperCase()}</span></div>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <div className="label">Order Date</div>
                <div className="value">{selectedOrder.date ? new Date(selectedOrder.date).toLocaleString() : 'N/A'}</div>
              </div>
              <div className="detail-item">
                <div className="label">Payment ID</div>
                <div className="value gold" style={{ fontSize: '12px', fontFamily: 'monospace' }}>{selectedOrder.payment_id || 'N/A'}</div>
              </div>
              <div className="detail-item">
                <div className="label">Payment Method</div>
                <div className="value">{selectedOrder.customer?.paymentMethod || 'N/A'}</div>
              </div>
              <div className="detail-item">
                <div className="label">Coupon Applied</div>
                <div className="value" style={{ color: selectedOrder.coupon ? '#15823f' : 'var(--pf-text-muted, #8A7560)' }}>{selectedOrder.coupon || 'None'}</div>
              </div>
              <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                <div className="label">Customer Name</div>
                <div className="value">{selectedOrder.customer?.name || 'Guest'}</div>
              </div>
              <div className="detail-item">
                <div className="label">Email</div>
                <div className="value" style={{ fontSize: '13px' }}>{selectedOrder.customer?.email || 'N/A'}</div>
              </div>
              <div className="detail-item">
                <div className="label">Phone</div>
                <div className="value">{selectedOrder.customer?.phone || 'N/A'}</div>
              </div>
              <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                <div className="label">Delivery Address</div>
                <div className="value">{selectedOrder.customer?.address || 'N/A'}</div>
              </div>
              <div className="detail-item">
                <div className="label">City</div>
                <div className="value">{selectedOrder.customer?.city || 'N/A'}</div>
              </div>
              <div className="detail-item">
                <div className="label">Pincode</div>
                <div className="value">{selectedOrder.customer?.pincode || 'N/A'}</div>
              </div>
            </div>

            <div style={{ margin: '15px 0' }}>
              <div style={{ color: 'var(--pf-text-muted, #8A7560)', fontSize: '13px', marginBottom: '8px' }}>
                Order Items ({(selectedOrder.items || []).reduce((s, i) => s + (i.quantity || 0), 0)} items)
              </div>
              <div className="order-items-list">
                {(selectedOrder.items || []).length > 0 ? (
                  selectedOrder.items.map((item, i) => (
                    <div key={i} className="item-row">
                      <span className="item-name">
                        {item.name || 'Product'}
                        <span className="qty-badge">×{item.quantity || 1}</span>
                      </span>
                      <span className="item-price">₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ color: 'var(--pf-text-muted, #8A7560)', padding: '10px', textAlign: 'center' }}>No items in this order</div>
                )}
              </div>
            </div>

            <div style={{ background: 'var(--pf-cream, #F8F5EF)', borderRadius: '8px', padding: '15px', border: '1px solid var(--pf-border-strong, rgba(57, 37, 27, 0.18))' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', color: 'var(--pf-text-muted, #8A7560)' }}>
                <span>Subtotal</span>
                <span>₹{(selectedOrder.total || 0).toFixed(2)}</span>
              </div>
              {selectedOrder.deliveryCharge !== undefined && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', color: 'var(--pf-text-muted, #8A7560)' }}>
                  <span>Delivery Charge</span>
                  <span style={{ color: selectedOrder.deliveryCharge === 0 ? '#22c55e' : '#94a3b8' }}>
                    {selectedOrder.deliveryCharge === 0 ? 'FREE' : `₹${selectedOrder.deliveryCharge.toFixed(2)}`}
                  </span>
                </div>
              )}
              {selectedOrder.coupon && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', color: '#15823f' }}>
                  <span>Discount ({selectedOrder.coupon})</span>
                  <span>-₹{(selectedOrder.discount || 0).toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 5px 0', borderTop: '2px solid var(--pf-border, rgba(57, 37, 27, 0.10))', marginTop: '5px' }}>
                <span style={{ fontWeight: '700', fontSize: '18px' }}>Total</span>
                <span style={{ color: 'var(--pf-gold-deep, #A67C2E)', fontWeight: '700', fontSize: '20px' }}>₹{(selectedOrder.total || 0).toFixed(2)}</span>
              </div>
            </div>

            {selectedOrder.cancellation_reason && (
              <div style={{ marginTop: '15px', padding: '10px 15px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '8px', color: '#ef4444', fontSize: '14px' }}>
                <strong>Cancellation Reason:</strong> {selectedOrder.cancellation_reason}
              </div>
            )}

            {/* 📧 SEND DELIVERY EMAIL — only show for delivered orders */}
            {selectedOrder.status === 'delivered' && (
              <div style={{ marginTop: '16px', padding: '16px 20px', background: 'linear-gradient(135deg, rgba(196,154,69,0.08), rgba(57,37,27,0.04))', border: '1px solid rgba(196,154,69,0.3)', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--pf-chocolate, #39251B)', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FaEnvelope style={{ color: 'var(--pf-gold-deep, #A67C2E)' }} /> Send Delivery Email
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--pf-text-muted, #8A7560)', marginTop: '4px' }}>
                      {selectedOrder.customer?.email && selectedOrder.customer.email !== 'N/A'
                        ? <>Customer email: <strong>{selectedOrder.customer.email}</strong></>
                        : <span style={{ color: '#ef4444' }}>⚠️ Customer has no email address</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      className="btn-info"
                      onClick={() => handlePreviewEmail(selectedOrder.id || selectedOrder.order_id)}
                      style={{ padding: '10px 16px', fontSize: '13px' }}
                      title="Preview email template (no sending)"
                    >
                      <FaEye /> Preview
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => handleSendDeliveryEmail(selectedOrder.id || selectedOrder.order_id, selectedOrder.customer?.name || 'Customer')}
                      disabled={!selectedOrder.customer?.email || selectedOrder.customer.email === 'N/A' || sendingEmailId === (selectedOrder.id || selectedOrder.order_id)}
                      style={{
                        padding: '10px 20px',
                        fontSize: '13px',
                        opacity: (!selectedOrder.customer?.email || selectedOrder.customer.email === 'N/A' || sendingEmailId === (selectedOrder.id || selectedOrder.order_id)) ? 0.5 : 1,
                      }}
                    >
                      {sendingEmailId === (selectedOrder.id || selectedOrder.order_id) ? (
                        <><FaSync className="spin-icon" /> Sending...</>
                      ) : (
                        <><FaPaperPlane /> Send Email + Invoice</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ✅ TRACKING MANAGEMENT SECTION */}
            <div className="tracking-management-section">
              <div className="tracking-management-title"><FaTruck /> Shipping & Tracking</div>
              <div className="tracking-mgmt-grid">
                <div className="tracking-mgmt-field">
                  <label>Tracking Number</label>
                  <input
                    type="text"
                    value={trackingInfo.trackingNumber}
                    onChange={(e) => setTrackingInfo({ ...trackingInfo, trackingNumber: e.target.value })}
                    placeholder="e.g. DTDC123456"
                  />
                </div>
                <div className="tracking-mgmt-field">
                  <label>Shipping Partner</label>
                  <input
                    type="text"
                    value={trackingInfo.shippingPartner}
                    onChange={(e) => setTrackingInfo({ ...trackingInfo, shippingPartner: e.target.value })}
                    placeholder="e.g. DTDC, Bluedart, Delhivery"
                  />
                </div>
              </div>
              <div className="tracking-mgmt-field">
                <label>Estimated Delivery Date</label>
                <input
                  type="date"
                  value={trackingInfo.estimatedDelivery}
                  onChange={(e) => setTrackingInfo({ ...trackingInfo, estimatedDelivery: e.target.value })}
                />
              </div>
              <button
                className="btn-primary"
                onClick={saveTrackingInfo}
                disabled={trackingSaving}
                style={{ width: '100%', padding: '10px', fontSize: '14px', marginTop: '8px' }}
              >
                {trackingSaving ? (<><FaSync className="spin-icon" /> Saving...</>) : (<><FaSave /> Save Shipping Info</>)}
              </button>

              {/* ✅ Status History */}
              {selectedOrder.trackingHistory && selectedOrder.trackingHistory.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <div className="tracking-management-title" style={{ fontSize: '13px' }}>📋 Status History</div>
                  <div className="status-history-list">
                    {selectedOrder.trackingHistory.slice().reverse().map((h, idx) => (
                      <div className="status-history-item" key={idx}>
                        <span className="status-history-dot" style={{ background: h.status === 'cancelled' ? '#ef4444' : h.status === 'delivered' ? '#22c55e' : 'var(--pf-gold, #C49A45)' }}></span>
                        <span className="status-history-label">{h.status?.replace('_', ' ')}</span>
                        <span className="status-history-time">{new Date(h.timestamp).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;