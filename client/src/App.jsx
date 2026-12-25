import { useState, useEffect } from 'react';
import { lazy, Suspense } from 'react'; // pradh-fix-lazy-import
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { FaTimes } from 'react-icons/fa';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Signup from './pages/Signup';
import About from './pages/About';
import Contact from './pages/Contact';
import Payment from './pages/Payment';
import Account from './pages/Account';
import Dashboard from './pages/Dashboard';
const AdminPanel = lazy(() => import('./pages/Admin/AdminPanel')); // pradh-fix-admin-lazy
import AdminLogin from './pages/Admin/AdminLogin';
import NotFound from './pages/NotFound';
import DiscountWheel from './components/common/DiscountWheel';
import SeoWatcher from './components/common/SeoWatcher'; // pradh-fix-seo-import
import ScrollToTop from './components/ScrollToTop';
import NotificationPermissionBanner from './components/common/NotificationPermissionBanner';

// 🎨 Festival Theme System (admin-controlled only — no user selector)
import { FestivalProvider, useFestival } from './festival/FestivalProvider';
import FestivalIntro from './festival/FestivalIntro';

import './styles/global.css';
import './festival/festival.css';
import './styles/darkmode-pro.css';
import './styles/notification.css';

// Inner component that uses festival context
const AppContent = () => {
  const { themeInfo } = useFestival();
  const isFestival = themeInfo.isFestival;
  const [bannerClosed, setBannerClosed] = useState(false);

  return (
    <>
      {/* 🎬 Cinematic festival intro — shows on EVERY refresh */}
      <FestivalIntro />

      {/* 🎉 Festival banner — full-width elegant ribbon */}
      {isFestival && !bannerClosed && (
        <div className="festival-banner">
          <span className="festival-banner-emoji">{themeInfo.emoji}</span>
          <span className="festival-banner-text">Happy {themeInfo.name}</span>
          <span className="festival-banner-brand">PRADH DESI FUEL</span>
          <span className="festival-banner-emoji">{themeInfo.emoji}</span>
          <button
            className="festival-banner-close"
            onClick={() => setBannerClosed(true)}
            aria-label="Close banner"
          >
            <FaTimes />
          </button>
        </div>
      )}

      <div className="min-h-screen flex flex-col">
        <Navbar />
        <DiscountWheel />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/account" element={<Account />} />
            <Route path="/dashboard" element={<Dashboard />} />
            {/* pradh-fix-admin-suspense */}
            <Route path="/admin/panel" element={<Suspense fallback={<div style={{ minHeight: '60vh' }} />}><AdminPanel /></Suspense>} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </>
  );
};

function App() {
  // 🛎️ Register service worker (required for push notifications — tab-closed alerts)
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => console.log('SW registered:', reg.scope))
        .catch((err) => console.warn('SW registration failed:', err));
    }
  }, []);

  return (
    <FestivalProvider>
      <BrowserRouter>
        <ScrollToTop />
        <NotificationPermissionBanner />
        <Toaster position="bottom-right" />
          <SeoWatcher /> {/* pradh-fix-seo-mount */}
        <AppContent />
      </BrowserRouter>
    </FestivalProvider>
  );
}

export default App;