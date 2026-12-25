import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// 🛡️ SEO Watcher (pradh-fix) — har route par unique title, description,
// canonical + Open Graph tags update karta hai.
const SITE = 'https://pradh-ecommerce.vercel.app';

const ROUTE_META = {
  '/': {
    title: 'PRADH DESI FUEL | 100% Natural Desi Protein Cereal Mix',
    description: 'PRADH Desi Fuel — 100% natural desi protein cereal mix with roasted chana, almonds, cashews, ashwagandha & shatavari. No refined sugar, no preservatives. Order online across India.',
  },
  '/products': {
    title: 'Shop Natural Protein Cereal Mixes | PRADH DESI FUEL',
    description: 'Browse PRADH Desi Fuel products — premium & classic desi protein mixes. 100% natural, no refined sugar, no preservatives.',
  },
  '/about': {
    title: 'About Us | PRADH DESI FUEL',
    description: 'PRADH Desi Fuel ki kahani — pure desi nutrition, traditional ingredients aur modern quality standards ke saath ek cleaner protein mix.',
  },
  '/contact': {
    title: 'Contact Us | PRADH DESI FUEL',
    description: 'PRADH Desi Fuel se contact karo — WhatsApp, phone ya email. Customer support 7 days a week.',
  },
  '/login': {
    title: 'Login | PRADH DESI FUEL',
    description: 'Log in to your PRADH Desi Fuel account to track orders and manage your profile.',
  },
  '/signup': {
    title: 'Create Account | PRADH DESI FUEL',
    description: 'Create your PRADH Desi Fuel account for faster checkout and order tracking.',
  },
  '/cart': {
    title: 'Your Cart | PRADH DESI FUEL',
    description: 'Review your PRADH Desi Fuel cart and proceed to secure checkout.',
  },
  '/payment': {
    title: 'Secure Payment | PRADH DESI FUEL',
    description: 'Complete your PRADH Desi Fuel order with secure Razorpay payment.',
  },
};

function setTag(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(path) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = SITE + path;
}

export default function SeoWatcher() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith('/admin')) return;
    if (path.startsWith('/product/')) return;
    const meta = ROUTE_META[path] || {
      title: 'PRADH DESI FUEL | 100% Natural Desi Nutrition',
      description: '100% natural desi protein cereal mix — roasted chana, almonds, cashews, ashwagandha & shatavari. No refined sugar. Delivery across India.',
    };
    document.title = meta.title;
    setTag('name', 'description', meta.description);
    setTag('property', 'og:title', meta.title);
    setTag('property', 'og:description', meta.description);
    setTag('property', 'og:url', SITE + path);
    setCanonical(path);
  }, [location.pathname]);

  return null;
}
