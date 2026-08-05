import React from 'react';
import { useApp } from '../context/AppContext';
import { Moon, Sparkles, ShieldCheck, Mail, MapPin, User } from 'lucide-react';

const InstagramIcon: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

const TikTokIcon: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>
  </svg>
);

const WhatsAppIcon: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

export const Footer: React.FC = () => {
  const { setIsAdminPanelOpen, isAdmin } = useApp();

  const WHATSAPP_LINK = "https://wa.me/905331494693";
  const INSTAGRAM_LINK = "https://www.instagram.com/astromeyra/";
  const TIKTOK_LINK = "https://www.tiktok.com/@astromeyra";

  return (
    <footer id="about" style={{
      background: 'transparent',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '3.5rem clamp(1.25rem, 4vw, 4rem) 2rem',
      position: 'relative',
      marginTop: '4rem',
      width: '100%'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '100%',
        margin: '0 auto',
        marginBottom: '2.5rem'
      }}>
        {/* Contact & Danışmanlık (Shifted Left) */}
        <div style={{ maxWidth: '650px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f3c642 0%, #9d4edd 100%)',
              display: 'flex',
              alignItems: 'center',
              justify: 'center',
              boxShadow: '0 0 15px rgba(243, 198, 66, 0.3)'
            }}>
              <Moon size={20} color="#070512" />
            </div>
            <span className="font-serif gradient-title" style={{ fontSize: '1.6rem', fontWeight: 700 }}>
              Astromeyra
            </span>
          </div>

          <h4 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '1.25rem', fontFamily: 'Cormorant Garamond, serif', fontWeight: 700 }}>
            İletişim & Danışmanlık
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <User size={18} color="var(--gold-primary)" />
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.05rem' }}>Sümeyra Topdaş</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Mail size={18} color="var(--gold-primary)" />
              <a 
                href="mailto:sumeyrastro@gmail.com" 
                style={{ color: 'var(--gold-primary)', textDecoration: 'none', fontWeight: 600, transition: 'var(--transition)' }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                sumeyrastro@gmail.com
              </a>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <MapPin size={18} color="var(--gold-primary)" />
              <span>Nişantaşı, İstanbul / Online Randevu</span>
            </div>
          </div>

          <div style={{ marginTop: '1.75rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <a 
              href={INSTAGRAM_LINK} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-gold-outline"
              style={{ fontSize: '0.85rem', padding: '0.55rem 1.15rem', borderRadius: '25px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <InstagramIcon size={16} /> Instagram
            </a>

            <a 
              href={TIKTOK_LINK} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-secondary"
              style={{ fontSize: '0.85rem', padding: '0.55rem 1.15rem', borderRadius: '25px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <TikTokIcon size={16} /> TikTok
            </a>

            <a 
              href={WHATSAPP_LINK} 
              target="_blank" 
              rel="noopener noreferrer" 
              style={{
                background: 'linear-gradient(135deg, rgba(37, 211, 102, 0.2) 0%, rgba(37, 211, 102, 0.35) 100%)',
                color: '#4ade80',
                border: '1px solid rgba(37, 211, 102, 0.5)',
                padding: '0.55rem 1.15rem',
                borderRadius: '25px',
                fontSize: '0.85rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                textDecoration: 'none',
                transition: 'var(--transition)',
                boxShadow: '0 4px 15px rgba(37, 211, 102, 0.2)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#25d366';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(37, 211, 102, 0.2) 0%, rgba(37, 211, 102, 0.35) 100%)';
                e.currentTarget.style.color = '#4ade80';
              }}
            >
              <WhatsAppIcon size={16} /> WhatsApp
            </a>
          </div>

          {isAdmin && (
            <div style={{ marginTop: '1.5rem' }}>
              <button 
                onClick={() => setIsAdminPanelOpen(true)}
                className="btn-gold-outline"
                style={{ fontSize: '0.8rem', padding: '0.45rem 1rem', borderRadius: '20px' }}
              >
                <ShieldCheck size={14} />
                Admin Paneli
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Copyright */}
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        paddingTop: '1.5rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        justify: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        fontSize: '0.85rem',
        color: 'var(--text-muted)'
      }}>
        <div>
          © {new Date().getFullYear()} Astromeyra Astroloji Platformu. Tüm hakları saklıdır.
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <span>Yıldızların rehberliğinde sevgiyle tasarlandı</span>
          <Sparkles size={14} color="var(--gold-primary)" />
        </div>
      </div>
    </footer>
  );
};
