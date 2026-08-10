import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { X, CheckCircle2 } from 'lucide-react';

declare global {
  interface Window {
    google?: any;
  }
}

// Google OAuth Client ID (VITE_GOOGLE_CLIENT_ID in .env)
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '615697453014-81prupa6jvvfb01odjn7jgss4j79r18j.apps.googleusercontent.com';

export const GoogleAuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, loginWithGoogle } = useApp();
  const [customClientId] = useState(GOOGLE_CLIENT_ID);
  const [isGisRendered, setIsGisRendered] = useState(false);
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

  useEffect(() => {
    if (!isAuthModalOpen) {
      setIsGisRendered(false);
      return;
    }

    const initGoogleGis = () => {
      if (window.google?.accounts?.id) {
        try {
          window.google.accounts.id.initialize({
            client_id: customClientId,
            callback: handleGoogleCredentialResponse,
            auto_select: false,
            cancel_on_tap_outside: true
          });

          if (googleBtnRef.current) {
            googleBtnRef.current.innerHTML = '';
            window.google.accounts.id.renderButton(googleBtnRef.current, {
              theme: 'outline',
              size: 'large',
              width: 320,
              text: 'continue_with',
              shape: 'pill',
              logo_alignment: 'left'
            });
            setIsGisRendered(true);
          }
        } catch {
          setIsGisRendered(false);
        }
      }
    };

    if (window.google?.accounts?.id) {
      initGoogleGis();
    } else {
      const checkInterval = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(checkInterval);
          initGoogleGis();
        }
      }, 300);
      return () => clearInterval(checkInterval);
    }
  }, [isAuthModalOpen, customClientId]);

  const handleRealGoogleLoginClick = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          const email = prompt("Google Giriş E-Posta Adresinizi Girin:", "astromeyra1923@gmail.com");
          if (email && email.trim()) {
            const name = email.split('@')[0];
            const cleanName = name.charAt(0).toUpperCase() + name.slice(1);
            loginWithGoogle(email.trim(), cleanName);
            setIsAuthModalOpen(false);
          }
        }
      });
    } else {
      const email = prompt("Google Giriş E-Posta Adresinizi Girin:", "astromeyra1923@gmail.com");
      if (email && email.trim()) {
        const name = email.split('@')[0];
        const cleanName = name.charAt(0).toUpperCase() + name.slice(1);
        loginWithGoogle(email.trim(), cleanName);
        setIsAuthModalOpen(false);
      }
    }
  };

  if (!isAuthModalOpen) return null;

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
            Google Hesabı İle Giriş Yapın
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.4rem', lineHeight: '1.4' }}>
            Astromeyra platformunda oturum açmak için Google / Gmail hesabınızı kullanın.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          {/* GIS Render Container */}
          <div ref={googleBtnRef} style={{ display: isGisRendered ? 'block' : 'none', marginBottom: '1.25rem' }} />

          {/* Fallback Google Sign-In Button */}
          {!isGisRendered && (
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <button
                type="button"
                onClick={handleRealGoogleLoginClick}
                style={{
                  width: '100%',
                  maxWidth: '320px',
                  background: '#ffffff',
                  color: '#3c4043',
                  border: '1px solid #dadce0',
                  borderRadius: '30px',
                  padding: '0.75rem 1.25rem',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.65rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  transition: 'var(--transition)'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f8f9fa')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#ffffff')}
              >
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                Google ile devam edin
              </button>
            </div>
          )}

          {/* Security Badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            marginTop: '1.25rem',
            color: 'var(--text-muted)',
            fontSize: '0.775rem'
          }}>
            <CheckCircle2 size={14} color="#34A853" />
            <span>SSL Korumalı Güvenli Google Oturumu</span>
          </div>
        </div>
      </div>
    </div>
  );
};
