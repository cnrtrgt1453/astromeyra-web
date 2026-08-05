import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Calendar, ShieldCheck, LogIn, LogOut, Moon } from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    currentUser, 
    isAdmin, 
    setIsAuthModalOpen, 
    setIsAppointmentModalOpen, 
    setIsMyAppointmentsOpen, 
    setIsAdminPanelOpen,
    logout,
    appointments,
    messages,
    loginAdmin
  } = useApp();

  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);
  const [adminPassInput, setAdminPassInput] = useState('');

  const userAppointmentsCount = currentUser 
    ? appointments.filter(a => (a.clientEmail || '').toLowerCase() === (currentUser.email || '').toLowerCase()).length
    : 0;

  const unreadMessagesCount = currentUser
    ? messages.filter(m => (m.receiverEmail || '').toLowerCase() === (currentUser.email || '').toLowerCase() && !m.isRead).length
    : 0;

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginAdmin(adminPassInput)) {
      setIsAdminLoginModalOpen(false);
      setAdminPassInput('');
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(7, 5, 18, 0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '0.85rem clamp(1.25rem, 4vw, 4rem)'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '100%',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          {/* Logo */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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

          {/* Navigation Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }} className="nav-links">
            <button 
              onClick={() => scrollToSection('daily-quote')} 
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem', transition: 'var(--transition)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--gold-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              Günün Sözü
            </button>
            <button 
              onClick={() => scrollToSection('services')} 
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem', transition: 'var(--transition)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--gold-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              Hizmetler & Fiyatlar
            </button>
            <button 
              onClick={() => scrollToSection('about')} 
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem', transition: 'var(--transition)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--gold-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              Hakkımızda
            </button>
          </nav>

          {/* Action Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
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

            {/* Admin Panel Button - Always accessible */}
            <button 
              onClick={() => {
                if (isAdmin) {
                  setIsAdminPanelOpen(true);
                } else {
                  setIsAdminLoginModalOpen(true);
                }
              }}
              style={{
                background: 'linear-gradient(135deg, #9d4edd 0%, #642b99 100%)',
                color: '#fff',
                border: 'none',
                padding: '0.55rem 1rem',
                borderRadius: '30px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                boxShadow: '0 0 15px rgba(157, 78, 221, 0.4)'
              }}
            >
              <ShieldCheck size={16} />
              {isAdmin ? 'Admin Paneli 👑' : 'Admin Girişi 👑'}
            </button>
          </div>
        </div>
      </header>


      {/* Admin Login Modal */}
      {isAdminLoginModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAdminLoginModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{
                width: '54px',
                height: '54px',
                margin: '0 auto 1rem',
                borderRadius: '50%',
                background: 'rgba(157, 78, 221, 0.2)',
                border: '1px solid #9d4edd',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <ShieldCheck size={28} color="#9d4edd" />
              </div>
              <h2 className="font-serif gradient-title" style={{ fontSize: '1.75rem' }}>Admin Paneli Girişi</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
                Yönetici yetkileri ile oturum açın (Varsayılan şifre: <code style={{ color: 'var(--gold-primary)' }}>admin123</code>)
              </p>
            </div>

            <form onSubmit={handleAdminSubmit}>
              <div className="form-group">
                <label className="form-label">Yönetici Şifresi</label>
                <input 
                  type="password"
                  className="form-input"
                  placeholder="Şifrenizi girin..."
                  value={adminPassInput}
                  onChange={e => setAdminPassInput(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button 
                  type="button" 
                  className="btn-secondary" 
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setIsAdminLoginModalOpen(false)}
                >
                  İptal
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  Giriş Yap
                </button>
              </div>
            </form>

            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center' }}>
              <button 
                onClick={() => {
                  loginAdmin('admin123');
                  setIsAdminLoginModalOpen(false);
                }}
                style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}
              >
                ⚡ Hızlı Tek Tıkla Admin Girişi (Demo)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
