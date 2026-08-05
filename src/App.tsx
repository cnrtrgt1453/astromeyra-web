import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { DailyQuoteSection } from './components/DailyQuoteSection';
import { ServicesSection } from './components/ServicesSection';
import { AppointmentModal } from './components/AppointmentModal';
import { GoogleAuthModal } from './components/GoogleAuthModal';
import { MyAppointmentsModal } from './components/MyAppointmentsModal';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { Sparkles } from 'lucide-react';

const MainContent: React.FC = () => {
  const { toastMessage, isAdminPanelOpen } = useApp();

  if (isAdminPanelOpen) {
    return (
      <div style={{ position: 'relative', minHeight: '100vh', background: '#070512', color: '#fff' }}>
        <div className="stars-bg" />
        <AdminPanel />
        {toastMessage && (
          <div className="toast-container">
            <div className="toast">
              <Sparkles size={18} color="var(--gold-primary)" />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Animated background stars */}
      <div className="stars-bg" />

      {/* Header Navigation */}
      <Header />

      {/* Main Page Layout */}
      <main>
        <Hero />
        <DailyQuoteSection />
        <ServicesSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Interactive Modals */}
      <AppointmentModal />
      <GoogleAuthModal />
      <MyAppointmentsModal />

      {/* Toast Notifications */}
      {toastMessage && (
        <div className="toast-container">
          <div className="toast">
            <Sparkles size={18} color="var(--gold-primary)" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

export default App;
