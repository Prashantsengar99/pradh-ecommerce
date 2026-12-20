import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// ============================================================
// 🔄 SCROLL TO TOP — har route change par page top se khule
// BrowserRouter ke andar lagaya jaata hai (App.jsx mein).
// Returns null — kuch render nahi karta, sirf scroll handle karta hai.
// ============================================================

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Instant scroll to top on every route change
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;