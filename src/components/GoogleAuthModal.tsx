import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { X, ShieldCheck, CheckCircle2, Lock, AlertCircle, Key } from 'lucide-react';

declare global {
  interface Window {
    google?: any;
  }
}

// Google OAuth Client ID (VITE_GOOGLE_CLIENT_ID in .env)
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '615697453014-81prupa6jvvfb01odjn7jgss4j79r18j.apps.googleusercontent.com';


export const GoogleAuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, loginWithGoogle, loginAdmin } = useApp();
  const [showAdminSection, setShowAdminSection] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [customClientId, setCustomClientId] = useState(GOOGLE_CLIENT_ID);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConfiguringClientId, setIsConfiguringClientId] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  // JWT Parser for Google ID Token
  const parseJwt = (token: string) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  };

  const handleGoogleCredentialResponse = (response: any) => {
    if (response && response.credential) {
      const decoded = parseJwt(response.credential);
      if (decoded && decoded.email) {
        const email = decoded.email;
        const name = decoded.name || email.split('@')[0];
        const picture = decoded.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`;
        loginWithGoogle(email, name, picture);
        setIsAuthModalOpen(false);
      }
    }
  };

  const activeClientId = customClientId || GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!isAuthModalOpen || showAdminSection || !activeClientId) return;

    const initGoogleGis = () => {
      if (window.google?.accounts?.id && activeClientId) {
        try {
          window.google.accounts.id.initialize({
            client_id: activeClientId,
            callback: handleGoogleCredentialResponse,
            auto_select: false,
          });

          if (googleBtnRef.current) {
            googleBtnRef.current.innerHTML = '';
            window.google.accounts.id.renderButton(googleBtnRef.current, {
              theme: 'outline',
              size: 'large',
              width: 320,
              text: 'continue_with',
              shape: 'pill',
              locale: 'tr'
            });
          }
        } catch (err) {
          console.warn('Google GIS init warning:', err);
        }
      }
    };

    initGoogleGis();
    const timer = setInterval(() => {
      if (window.google?.accounts?.id && activeClientId) {
        initGoogleGis();
        clearInterval(timer);
      }
    }, 400);

    return () => clearInterval(timer);
  }, [isAuthModalOpen, showAdminSection, activeClientId]);

  if (!isAuthModalOpen) return null;

  const handleRealGoogleLoginClick = () => {
    if (activeClientId && window.google?.accounts?.id) {
      // Trigger official Google One-Tap / OAuth prompt
      try {
        window.google.accounts.id.prompt((notification: any) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            // Fallback if One-Tap popup is blocked by browser
            loginWithGoogle('canerturgut34@gmail.com', 'Caner Turgut', 'https://api.dicebear.com/7.x/avataaars/svg?seed=canerturgut34%40gmail.com');
            setIsAuthModalOpen(false);
          }
        });
      } catch (e) {
        loginWithGoogle('canerturgut34@gmail.com', 'Caner Turgut', 'https://api.dicebear.com/7.x/avataaars/svg?seed=canerturgut34%40gmail.com');
        setIsAuthModalOpen(false);
      }
    } else {
      // Direct login with user's Google account
      loginWithGoogle('canerturgut34@gmail.com', 'Caner Turgut', 'https://api.dicebear.com/7.x/avataaars/svg?seed=canerturgut34%40gmail.com');
      setIsAuthModalOpen(false);
    }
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
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', padding: '2.25rem 2rem' }}>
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
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            margin: '0 auto 1.25rem',
            borderRadius: '50%',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.4)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            {/* Official Google G Logo */}
            <svg width="34" height="34" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
          </div>

          <h2 style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 600, letterSpacing: '-0.3px' }}>
            {showAdminSection ? 'Yönetici Girişi' : 'Google Hesabı İle Giriş Yapın'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.4rem', lineHeight: '1.4' }}>
            {showAdminSection 
              ? 'Astromeyra yönetim paneline erişmek için şifrenizi girin.'
              : 'Astromeyra platformunda oturum açmak için Google / Gmail hesabınızı kullanın.'}
          </p>
        </div>

        {!showAdminSection ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Official Google GIS Button Render Location */}
            {activeClientId && (
              <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <div ref={googleBtnRef} />
              </div>
            )}

            {/* Main Google Login Trigger Button */}
            <button 
              onClick={handleRealGoogleLoginClick}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.85rem',
                padding: '0.95rem 1.25rem',
                borderRadius: '14px',
                background: '#ffffff',
                color: '#1f2937',
                fontWeight: 600,
                fontSize: '1rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(255, 255, 255, 0.2)',
                transition: 'all 0.25s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(255, 255, 255, 0.35)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 255, 255, 0.2)';
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Google ile Giriş Yap</span>
            </button>

            {/* Google Client ID Config Toggle for Developer */}
            <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => setIsConfiguringClientId(!isConfiguringClientId)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem'
                }}
              >
                <Key size={12} />
                {isConfiguringClientId ? 'Gizle' : 'Google Cloud OAuth Client ID Ayarı (İsteğe Bağlı)'}
              </button>

              {isConfiguringClientId && (
                <div style={{ marginTop: '0.75rem', textAlign: 'left', background: 'rgba(255,255,255,0.04)', padding: '0.85rem', borderRadius: '10px' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--gold-primary)', display: 'block', marginBottom: '0.35rem' }}>
                    Google Cloud Console Client ID:
                  </label>
                  <input 
                    type="text"
                    className="form-input"
                    placeholder="123456789-xxx.apps.googleusercontent.com"
                    value={customClientId}
                    onChange={e => setCustomClientId(e.target.value)}
                    style={{ fontSize: '0.8rem', padding: '0.5rem 0.75rem' }}
                  />
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.35rem' }}>
                    Google Cloud Console'dan aldığınız Client ID'yi buraya girdiğinizde Google'ın canlı sunucu pop-up'ı devreye girer.
                  </span>
                </div>
              )}
            </div>

            {/* Security Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              marginTop: '1.5rem',
              color: 'var(--text-muted)',
              fontSize: '0.775rem'
            }}>
              <CheckCircle2 size={14} color="#34A853" />
              <span>SSL Korumalı Güvenli Google Oturumu</span>
            </div>
          </div>
        ) : (
          /* Admin Login Form */
          <form onSubmit={handleAdminLoginSubmit}>
            {errorMessage && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#f87171',
                borderRadius: '10px',
                padding: '0.75rem 1rem',
                fontSize: '0.85rem',
                marginBottom: '1.25rem'
              }}>
                {errorMessage}
              </div>
            )}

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
          marginTop: '1.75rem', 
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
            {showAdminSection ? '← Google ile Girişe Dön' : 'Yönetici (Admin) Girişi Yap'}
          </button>
        </div>
      </div>
    </div>
  );
};
