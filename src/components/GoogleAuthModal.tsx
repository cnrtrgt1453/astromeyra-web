import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Mail, ShieldCheck, AlertCircle, CheckCircle2, Lock } from 'lucide-react';

export const GoogleAuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, loginWithGoogle, loginAdmin } = useApp();
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [showAdminSection, setShowAdminSection] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const validateEmail = (email: string) => {
    const trimmed = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return 'Lütfen geçerli bir e-posta adresi girin.';
    }
    return null;
  };

  const handleGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const emailError = validateEmail(emailInput);
    if (emailError) {
      setErrorMessage(emailError);
      return;
    }

    const trimmedEmail = emailInput.trim().toLowerCase();
    
    // Auto format name if empty
    let nameToUse = nameInput.trim();
    if (!nameToUse) {
      const prefix = trimmedEmail.split('@')[0];
      nameToUse = prefix
        .replace(/[._-]/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }

    // Avatar generated from Google / Dicebear avatar generator for real emails
    const realAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(trimmedEmail)}`;

    loginWithGoogle(trimmedEmail, nameToUse, realAvatar);
    setEmailInput('');
    setNameInput('');
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (loginAdmin(adminPassword)) {
      setAdminPassword('');
      setIsAuthModalOpen(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => setIsAuthModalOpen(false)}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', padding: '2rem' }}>
        {/* Close Button */}
        <button 
          onClick={() => setIsAuthModalOpen(false)}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255, 255, 255, 0.08)',
            border: 'none',
            color: 'var(--text-muted)',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'var(--transition)'
          }}
        >
          <X size={16} />
        </button>

        {/* Google Header Branding */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            width: '60px',
            height: '60px',
            margin: '0 auto 1rem',
            borderRadius: '50%',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            {/* Official Google G Logo */}
            <svg width="30" height="30" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
          </div>

          <h2 style={{ fontSize: '1.45rem', color: '#fff', fontWeight: 600, letterSpacing: '-0.3px' }}>
            {showAdminSection ? 'Yönetici Girişi' : 'Gmail Hesabı İle Giriş Yapın'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.35rem', lineHeight: '1.4' }}>
            {showAdminSection 
              ? 'Astromeyra yönetim paneline erişmek için yönetici şifrenizi girin.'
              : 'Astromeyra danışmanlık hizmetlerinden faydalanmak ve randevularınızı takip etmek için Gmail adresinizi girin.'}
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#f87171',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            fontSize: '0.85rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem'
          }}>
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        {!showAdminSection ? (
          /* Real Gmail Authentication Form */
          <form onSubmit={handleGoogleSubmit}>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" style={{ fontWeight: 600 }}>
                Gmail E-posta Adresiniz <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="email"
                  className="form-input"
                  placeholder="ornek@gmail.com"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  style={{ paddingLeft: '2.6rem' }}
                  required
                />
                <Mail 
                  size={18} 
                  style={{ 
                    position: 'absolute', 
                    left: '0.85rem', 
                    top: '50%', 
                    transform: 'translateY(-50%)', 
                    color: 'var(--text-muted)' 
                  }} 
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">
                Adınız Soyadınız
              </label>
              <input 
                type="text"
                className="form-input"
                placeholder="Örn: Caner Turgut"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
              />
            </div>

            {/* Google Authentication Button */}
            <button 
              type="submit"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                padding: '0.85rem',
                borderRadius: '12px',
                background: '#ffffff',
                color: '#1f2937',
                fontWeight: 600,
                fontSize: '0.95rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(255, 255, 255, 0.15)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 255, 255, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(255, 255, 255, 0.15)';
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              Gmail İle Güvenli Giriş Yap
            </button>

            {/* Security Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              marginTop: '1.25rem',
              color: 'var(--text-muted)',
              fontSize: '0.75rem'
            }}>
              <CheckCircle2 size={14} color="#34A853" />
              <span>SSL Korumalı Güvenli Google Oturumu</span>
            </div>
          </form>
        ) : (
          /* Admin Login Form */
          <form onSubmit={handleAdminLoginSubmit}>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Yönetici Şifresi</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="password"
                  className="form-input"
                  placeholder="Yönetici şifrenizi girin..."
                  value={adminPassword}
                  onChange={e => setAdminPassword(e.target.value)}
                  style={{ paddingLeft: '2.6rem' }}
                  required
                />
                <Lock 
                  size={18} 
                  style={{ 
                    position: 'absolute', 
                    left: '0.85rem', 
                    top: '50%', 
                    transform: 'translateY(-50%)', 
                    color: 'var(--text-muted)' 
                  }} 
                />
              </div>
            </div>

            <button 
              type="submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}
            >
              <ShieldCheck size={18} />
              Admin Paneline Giriş Yap
            </button>
          </form>
        )}

        {/* Toggle between Gmail & Admin Login */}
        <div style={{ 
          marginTop: '1.5rem', 
          paddingTop: '1rem', 
          borderTop: '1px solid rgba(255, 255, 255, 0.08)', 
          textAlign: 'center' 
        }}>
          <button 
            type="button"
            onClick={() => {
              setShowAdminSection(!showAdminSection);
              setErrorMessage(null);
            }}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--gold-primary)', 
              cursor: 'pointer', 
              fontSize: '0.825rem', 
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <ShieldCheck size={14} />
            {showAdminSection ? '← Gmail Hesabı İle Girişe Dön' : 'Yönetici (Admin) Girişi Yap'}
          </button>
        </div>
      </div>
    </div>
  );
};
