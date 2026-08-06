import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesPage } from './components/pages/ServicesPage';
import { ZodiacPage } from './components/pages/ZodiacPage';
import { ContactPage } from './components/pages/ContactPage';
import { AppointmentModal } from './components/AppointmentModal';
import { GoogleAuthModal } from './components/GoogleAuthModal';
import { MyAppointmentsModal } from './components/MyAppointmentsModal';
import { AdminPanel } from './components/AdminPanel';
import { AdminBar } from './components/AdminBar';
import { Footer } from './components/Footer';
import { Sparkles } from 'lucide-react';

const MainContent: React.FC = () => {
  const { toastMessage, currentView } = useApp();

  const renderPageContent = () => {
    switch (currentView) {
      case 'services':
        return <ServicesPage />;
      case 'zodiac':
        return <ZodiacPage />;
      case 'contact':
        return <ContactPage />;
      case 'admin':
        return <AdminPanel />;
      case 'home':
      default:
        return <Hero />;
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Animated background stars */}
      <div className="stars-bg" />

      {/* Admin Live Inline Editing Control Bar */}
      <AdminBar />

      {/* Header Navigation */}
      <Header />

      {/* Main Page Content based on Active Tab */}
      <main style={{ flex: 1 }}>
        {renderPageContent()}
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
