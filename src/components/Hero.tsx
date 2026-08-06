import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Star, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';

export const Hero: React.FC = () => {
  const { setIsAppointmentModalOpen, astrologerProfile, isAdmin, heroConfig } = useApp();

  const scrollToServices = () => {
    const el = document.getElementById('services');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="hero" style={{
      position: 'relative',
      padding: '3rem clamp(1.25rem, 4vw, 4rem) 5rem',
      width: '100%',
      maxWidth: '100%',
      margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      gap: '3.5rem',
      alignItems: 'center'
    }}>
      {/* Left Column: Text & CTAs */}
      <div>
        {/* Announcement Banner */}
        {heroConfig.isBannerActive && (
          <div className="badge-gold" style={{ marginBottom: '1.25rem', padding: '0.5rem 1.25rem', display: 'inline-flex' }}>
            <Sparkles size={14} />
            <span>{heroConfig.announcementBanner}</span>
          </div>
        )}

        <h1 className="font-serif gradient-title" style={{ fontSize: 'clamp(2.4rem, 4.5vw, 3.8rem)', lineHeight: 1.15, fontWeight: 700, marginBottom: '1.25rem' }}>
          {heroConfig.title}
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '2rem', maxWidth: '540px', lineHeight: '1.6' }}>
          {heroConfig.subtitle}
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
          {!isAdmin && (
            <button 
              onClick={() => setIsAppointmentModalOpen(true)}
              className="btn-primary" 
              style={{ padding: '0.9rem 2rem', fontSize: '1rem' }}
            >
              <Calendar size={18} />
              {heroConfig.primaryBtnText}
            </button>
          )}
          
          <button 
            onClick={scrollToServices}
            className="btn-secondary" 
            style={{ padding: '0.9rem 1.75rem', fontSize: '1rem' }}
          >
            {heroConfig.secondaryBtnText}
            <ArrowRight size={16} />
          </button>
        </div>


        {/* Stats Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1.25rem',
          paddingTop: '2rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div>
            <div className="font-serif glow-text" style={{ fontSize: '2rem', fontWeight: 700 }}>
              {astrologerProfile.experienceYears}+ Yıl
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Profesyonel Deneyim</div>
          </div>
          <div>
            <div className="font-serif glow-text" style={{ fontSize: '2rem', fontWeight: 700 }}>
              {astrologerProfile.totalConsultations.toLocaleString('tr-TR')}+
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Tamamlanan Analiz</div>
          </div>
          <div>
            <div className="font-serif glow-text" style={{ fontSize: '2rem', fontWeight: 700 }}>
              %99
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Danışan Memnuniyeti</div>
          </div>
        </div>
      </div>

      {/* Right Column: Visual Astrologer Card & Celestial Wheel */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
        {/* Glow backdrop */}
        <div style={{
          position: 'absolute',
          width: '320px',
          height: '320px',
          background: 'radial-gradient(circle, rgba(157, 78, 221, 0.35) 0%, rgba(243, 198, 66, 0.15) 50%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(40px)',
          zIndex: 0
        }} />

        <div className="glass-card" style={{
          position: 'relative',
          zIndex: 1,
          padding: '2rem',
          maxWidth: '420px',
          width: '100%',
          textAlign: 'center',
          border: '1px solid var(--border-gold)'
        }}>
          <div style={{ position: 'relative', width: '130px', height: '130px', margin: '0 auto 1.5rem' }}>
            <img 
              src={astrologerProfile.avatar} 
              alt={astrologerProfile.name}
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid var(--gold-primary)',
                boxShadow: '0 0 25px rgba(243, 198, 66, 0.4)'
              }}
            />
            <div style={{
              position: 'absolute',
              bottom: '0',
              right: '0',
              background: 'linear-gradient(135deg, #f3c642, #9d4edd)',
              borderRadius: '50%',
              padding: '6px',
              color: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Star size={18} fill="#000" />
            </div>
          </div>

          <h3 className="font-serif" style={{ fontSize: '1.6rem', color: '#fff', marginBottom: '0.25rem' }}>
            {astrologerProfile.name}
          </h3>
          <p style={{ color: 'var(--gold-primary)', fontSize: '0.9rem', fontWeight: 500, marginBottom: '1rem' }}>
            {astrologerProfile.title}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
            "{astrologerProfile.bio}"
          </p>

          <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            padding: '0.75rem 1rem',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            border: '1px solid rgba(255,255,255,0.06)'
          }}>
            <ShieldCheck size={16} color="var(--gold-primary)" />
            <span>ISAR & ASA Uluslararası Sertifikalı Astrolog</span>
          </div>
        </div>
      </div>
    </section>
  );
};
