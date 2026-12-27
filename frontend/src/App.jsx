import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import ChatbotWidget from './components/ChatbotWidget';
import LookupModal from './components/LookupModal';
import OmniSearchModal from './components/OmniSearchModal';
import ScrollToTop from './components/ScrollToTop';

// Multi-page Views
import HomePage from './pages/HomePage';
import SpecialtiesPage from './pages/SpecialtiesPage';
import DoctorsPage from './pages/DoctorsPage';
import PricingPage from './pages/PricingPage';
import NewsPage from './pages/NewsPage';
import BookingPage from './pages/BookingPage';
import ContactPage from './pages/ContactPage';
import FaqPage from './pages/FaqPage';
import MediaPage from './pages/MediaPage';
import BiddingPage from './pages/BiddingPage';
import AboutPage from './pages/AboutPage';
import AdminPage from './pages/AdminPage';
import AccountPage from './pages/AccountPage';

import './App.css';

function AppRoutes() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [bookingDraft, setBookingDraft] = useState(null);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (isAdminRoute) return undefined;
    const selectors = [
      '.bv7a-home-section',
      '.bv7a-section',
      '.bv7a-contact-split',
      '.bv7a-faq-form',
      '.bv7a-faq-accordion',
      '.hosp-booking-box',
      '.patient-auth-shell'
    ].join(', ');
    const targets = Array.from(document.querySelectorAll(selectors));
    if (targets.length === 0) return undefined;

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach((el) => {
      el.classList.add('bv7a-scroll-reveal');
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [location.pathname, isAdminRoute]);

  const handleQuickBooking = (criteria) => {
    setBookingDraft({
      specialtyId: criteria.specialtyId,
      doctorId: criteria.doctorId,
      date: criteria.date
    });
  };

  const handleSelectSpecialty = (spec) => {
    setBookingDraft({
      specialtyId: spec.id
    });
  };

  const handleSelectDoctor = (doctor) => {
    setBookingDraft({
      specialtyId: doctor.specialtyId,
      doctorId: doctor.id
    });
  };

  const handleSelectPackage = (pkg) => {
    setBookingDraft({
      symptoms: `Đăng ký gói khám: ${pkg.name} (${pkg.price})`
    });
  };

  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/admin/*" element={<AdminPage />} />
      </Routes>
    );
  }

  return (
    <div className="hosp-site-app">
      {/* Persistent Portal Header */}
      <Header 
        onOpenLookup={() => setLookupOpen(true)} 
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Dynamic Route View Switching */}
      <main className="portal-main-content">
        <Routes>
          <Route 
            path="/" 
            element={
              <HomePage 
                onSelectSpecialty={handleSelectSpecialty}
                onSelectDoctor={handleSelectDoctor}
                onSelectPackage={handleSelectPackage}
                onQuickBooking={handleQuickBooking}
                bookingDraft={bookingDraft}
              />
            } 
          />
          <Route 
            path="/chuyen-khoa" 
            element={
              <SpecialtiesPage 
                onSelectSpecialty={handleSelectSpecialty} 
              />
            } 
          />
          <Route 
            path="/bac-si" 
            element={
              <DoctorsPage 
                onSelectDoctor={handleSelectDoctor} 
              />
            } 
          />
          <Route 
            path="/bang-gia" 
            element={
              <PricingPage 
                onSelectPackage={handleSelectPackage} 
              />
            } 
          />
          <Route 
            path="/gioi-thieu" 
            element={<AboutPage />} 
          />
          <Route 
            path="/dau-thau" 
            element={<BiddingPage />} 
          />
          <Route 
            path="/tin-tuc" 
            element={<NewsPage />} 
          />
          <Route 
            path="/dat-lich" 
            element={
              <BookingPage 
                bookingDraft={bookingDraft} 
              />
            } 
          />
          <Route 
            path="/truyen-thong" 
            element={<MediaPage />} 
          />
          <Route 
            path="/hoi-dap" 
            element={<FaqPage />} 
          />
          <Route 
            path="/lien-he" 
            element={<ContactPage />} 
          />
          <Route 
            path="/tai-khoan" 
            element={<AccountPage />} 
          />
          {/* Fallback to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Persistent Portal Footer */}
      <Footer />

      {/* Floating Quick Action Bar */}
      <FloatingActions />

      {/* AI RAG Patient Assistant (T08.01 - T08.02) */}
      <ChatbotWidget onBookSuggestion={setBookingDraft} />

      {/* Appointment Lookup Modal */}
      <LookupModal 
        isOpen={lookupOpen} 
        onClose={() => setLookupOpen(false)} 
      />

      {/* Global Medical Omni-Search Modal */}
      <OmniSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Scroll window to top whenever route changes */}
      <ScrollToTop />
      <AppRoutes />
    </BrowserRouter>
  );
}
