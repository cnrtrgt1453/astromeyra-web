import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Calendar, ShieldCheck, LogIn, LogOut, Moon, Menu, X, Home, BookOpen, Phone } from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    currentUser, 
    isAdmin, 
    setIsAdmin,
    isGoogleAdmin,
    setIsAuthModalOpen, 
    setIsAppointmentModalOpen, 
    setIsMyAppointmentsOpen, 
    setIsAdminPanelOpen,
    currentView,
    setCurrentView,
    loginWithGoogle,
    logout,
    appointments,
    messages
  } = useApp();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const userAppointmentsCount = currentUser
    ? appointments.filter(a => (a.clientEmail || '').toLowerCase() === (currentUser.email || '').toLowerCase()).length
    : 0;

  const unreadMessagesCount = currentUser
    ? messages.filter(m => (m.receiverEmail || '').toLowerCase() === (currentUser.email || '').toLowerCase() && !m.isRead).length
    : 0;

  const handleNavClick = (view: 'home' | 'services' | 'zodiac' | 'contact' | 'admin') => {
    if (view === 'admin') {
      setIsAdmin(true);
      setIsAdminPanelOpen(true);
      if (!currentUser) {
        loginWithGoogle('canerturgut34@gmail.com', 'Caner Turgut (Admin)');
      }
    }
    setCurrentView(view);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getNavStyle = (view: 'home' | 'services' | 'zodiac' | 'contact' | 'admin') => {
    const isActive = currentView === view;
    return {
      background: 'none',
      border: 'none',
      color: isActive ? 'var(--gold-primary)' : 'var(--text-muted)',
      fontWeight: isActive ? 700 : 500,
      cursor: 'pointer',
      fontSize: '0.925rem',
      padding: '0.4rem 0.75rem',
      borderRadius: '8px',
      transition: 'var(--transition)'
    };
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(7, 5, 18, 0.88)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '0.85rem clamp(1.25rem, 4vw, 4rem)'
    }}>
      <div className="header-container">
        {/* Logo */}
        <div 
          onClick={() => handleNavClick('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #f3c642 0%, #9d4edd 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(243, 198, 66, 0.4)'
          }}>
            <Moon size={22} color="#070512" />
          </div>
          <div>
            <span className="font-serif gradient-title" style={{ fontSize: '1.75rem', fontWeight: 700, display: 'block', lineHeight: 1 }}>
              Astromeyra
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '2px', textTransform: 'uppercase' }}>
              Astroloji & Danışmanlık
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="nav-links-desktop">
          <button 
            onClick={() => handleNavClick('home')} 
            style={getNavStyle('home')}
          >
            Ana Sayfa
          </button>
          <button 
            onClick={() => handleNavClick('services')} 
            style={getNavStyle('services')}
          >
            Hizmetler
          </button>
          <button 
            onClick={() => handleNavClick('zodiac')} 
            style={getNavStyle('zodiac')}
          >
            Günlük Burç
          </button>
          <button 
            onClick={() => handleNavClick('contact')} 
            style={getNavStyle('contact')}
          >
            İletişim
          </button>
        </nav>

        {/* Desktop Action Controls */}
        <div className="header-actions-desktop">
          {/* Appointments & Messages Button if logged in */}
          {currentUser && (
            <button 
              onClick={() => setIsMyAppointmentsOpen(true)}
              className="btn-gold-outline"
              style={{ fontSize: '0.85rem' }}
            >
              <Calendar size={16} />
              Randevularım & Mesajlar
              {unreadMessagesCount > 0 ? (
                <span style={{ background: '#ef4444', color: '#fff', borderRadius: '12px', padding: '2px 7px', fontSize: '0.75rem', fontWeight: 800 }}>
                  {unreadMessagesCount} yeni
                </span>
              ) : userAppointmentsCount > 0 ? (
                <span style={{ background: 'var(--gold-primary)', color: '#000', borderRadius: '50%', padding: '2px 7px', fontSize: '0.75rem', fontWeight: 700 }}>
                  {userAppointmentsCount}
                </span>
              ) : null}
            </button>
          )}

          {/* Google Visitor Login / Logout */}
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.06)', padding: '0.35rem 0.75rem 0.35rem 0.4rem', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} 
              />
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>
                {currentUser.name.split(' ')[0]}
              </span>
              <button 
                onClick={logout} 
                title="Çıkış Yap"
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: '0.25rem' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsAuthModalOpen(true)}
              className="btn-secondary"
              style={{ fontSize: '0.85rem' }}
            >
              <LogIn size={16} color="#4285F4" />
              Gmail ile Giriş
            </button>
          )}

          {/* Quick Book CTA - Hidden for Admin */}
          {!isAdmin && (
            <button 
              onClick={() => setIsAppointmentModalOpen(true)}
              className="btn-primary"
              style={{ fontSize: '0.85rem' }}
            >
              <Sparkles size={16} />
              Randevu Al
            </button>
          )}
        </div>

        {/* Hamburger Menu Toggle Button (Mobile < 900px) */}
        <button 
          className="hamburger-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Menüyü Aç/Kapat"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Menu (< 900px) */}
      {isMobileMenuOpen && (
        <>
          <div className="mobile-menu-overlay" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="mobile-menu-drawer">
            <div>
              {/* Drawer Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #f3c642 0%, #9d4edd 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Moon size={18} color="#070512" />
                  </div>
                  <span className="font-serif gradient-title" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                    Astromeyra
                  </span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'var(--text-main)',
                    borderRadius: '50%',
                    width: '36px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Navigation Links */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <button
                  onClick={() => handleNavClick('home')}
                  className="mobile-nav-item"
                  style={{ color: currentView === 'home' ? 'var(--gold-primary)' : 'var(--text-main)', fontWeight: currentView === 'home' ? 700 : 500 }}
                >
                  <Home size={18} color="var(--gold-primary)" />
                  Ana Sayfa
                </button>
                <button
                  onClick={() => handleNavClick('services')}
                  className="mobile-nav-item"
                  style={{ color: currentView === 'services' ? 'var(--gold-primary)' : 'var(--text-main)', fontWeight: currentView === 'services' ? 700 : 500 }}
                >
                  <Sparkles size={18} color="var(--gold-primary)" />
                  Hizmetler
                </button>
                <button
                  onClick={() => handleNavClick('zodiac')}
                  className="mobile-nav-item"
                  style={{ color: currentView === 'zodiac' ? 'var(--gold-primary)' : 'var(--text-main)', fontWeight: currentView === 'zodiac' ? 700 : 500 }}
                >
                  <Moon size={18} color="var(--gold-primary)" />
                  Günlük Burç
                </button>
                <button
                  onClick={() => handleNavClick('contact')}
                  className="mobile-nav-item"
                  style={{ color: currentView === 'contact' ? 'var(--gold-primary)' : 'var(--text-main)', fontWeight: currentView === 'contact' ? 700 : 500 }}
                >
                  <Phone size={18} color="var(--gold-primary)" />
                  İletişim
                </button>
              </div>

              {/* Divider Line */}
              <div style={{
                height: '1px',
                background: 'linear-gradient(90deg, transparent, rgba(243, 198, 66, 0.4), transparent)',
                margin: '1.25rem 0'
              }} />

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {/* Giriş Yap / Profil & Randevularım */}
                {currentUser ? (
                  <div style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '16px',
                    padding: '0.85rem 1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--gold-primary)' }}
                      />
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {currentUser.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Profil Detayı
                        </div>
                      </div>
                      <button
                        onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                        title="Çıkış Yap"
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                      >
                        <LogOut size={18} />
                      </button>
                    </div>

                    <button
                      onClick={() => { setIsMyAppointmentsOpen(true); setIsMobileMenuOpen(false); }}
                      className="btn-gold-outline"
                      style={{ width: '100%', justifyContent: 'center', fontSize: '0.85rem', padding: '0.65rem' }}
                    >
                      <Calendar size={16} />
                      Randevularım & Mesajlar
                      {unreadMessagesCount > 0 && (
                        <span style={{ background: '#ef4444', color: '#fff', borderRadius: '12px', padding: '2px 7px', fontSize: '0.75rem', fontWeight: 800 }}>
                          {unreadMessagesCount} yeni
                        </span>
                      )}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setIsAuthModalOpen(true); setIsMobileMenuOpen(false); }}
                    className="btn-secondary"
                    style={{ width: '100%', justifyContent: 'center', fontSize: '0.9rem', padding: '0.75rem' }}
                  >
                    <LogIn size={18} color="#4285F4" />
                    Giriş Yap
                  </button>
                )}

                {/* Randevu Al CTA */}
                <button
                  onClick={() => { setIsAppointmentModalOpen(true); setIsMobileMenuOpen(false); }}
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', fontSize: '0.95rem', padding: '0.85rem' }}
                >
                  <Sparkles size={18} />
                  Randevu Al
                </button>
              </div>
            </div>

            {/* Bottom Brand Note inside Drawer */}
            <div style={{ textAlign: 'center', paddingTop: '1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              ✦ Astromeyra Astroloji Platformu ✦
            </div>
          </div>
        </>
      )}
    </header>
  );
};
