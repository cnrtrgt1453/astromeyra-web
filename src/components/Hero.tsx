import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Star, Calendar, ArrowRight, Edit3, Check, X, Upload, Camera, Image } from 'lucide-react';

export const Hero: React.FC = () => {
  const { 
    setIsAppointmentModalOpen, 
    astrologerProfile, 
    updateAstrologerProfile,
    heroConfig, 
    updateHeroConfig,
    setCurrentView,
    isAdmin,
    isGoogleAdmin,
    isInlineEditing,
    showToast 
  } = useApp();

  const isEditingAllowed = isAdmin || (isGoogleAdmin && isInlineEditing);

  const [isEditingHero, setIsEditingHero] = useState(false);
  const [heroTitleInput, setHeroTitleInput] = useState(heroConfig.title);
  const [heroSubtitleInput, setHeroSubtitleInput] = useState(heroConfig.subtitle);
  const [bannerInput, setBannerInput] = useState(heroConfig.announcementBanner);

  // Astrologer Profile Edit Modal State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileNameInput, setProfileNameInput] = useState(astrologerProfile.name);
  const [profileTitleInput, setProfileTitleInput] = useState(astrologerProfile.title);
  const [profileBioInput, setProfileBioInput] = useState(astrologerProfile.bio);
  const [profileAvatarInput, setProfileAvatarInput] = useState(astrologerProfile.avatar);
  const [profileYearsInput, setProfileYearsInput] = useState(astrologerProfile.experienceYears);
  const [profileConsultationsInput, setProfileConsultationsInput] = useState(astrologerProfile.totalConsultations);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        showToast('Lütfen geçerli bir görsel dosyası seçin (PNG, JPG, WEBP vs.).');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast('Görsel boyutu çok yüksek. Lütfen 5 MB altında bir dosya seçin.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setProfileAvatarInput(event.target.result as string);
          showToast('📸 Fotoğraf cihazdan başarıyla yüklendi!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault();
    updateHeroConfig({
      title: heroTitleInput,
      subtitle: heroSubtitleInput,
      announcementBanner: bannerInput
    });
    setIsEditingHero(false);
    showToast('✨ Ana sayfa başlıkları canlı olarak güncellendi!');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateAstrologerProfile({
      name: profileNameInput,
      title: profileTitleInput,
      bio: profileBioInput,
      avatar: profileAvatarInput,
      experienceYears: Number(profileYearsInput),
      totalConsultations: Number(profileConsultationsInput)
    });
    setIsEditingProfile(false);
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
      <div style={{ position: 'relative' }}>
        {isEditingAllowed && (
          <button
            onClick={() => setIsEditingHero(!isEditingHero)}
            style={{
              marginBottom: '1rem',
              background: 'rgba(243, 198, 66, 0.15)',
              color: 'var(--gold-primary)',
              border: '1px solid var(--gold-primary)',
              padding: '0.35rem 0.85rem',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Edit3 size={14} /> {isEditingHero ? 'Düzenlemeyi Kapat' : 'Ana Sayfa Yazılarını Canlı Düzenle ✏️'}
          </button>
        )}

        {isEditingHero ? (
          <form onSubmit={handleSaveHero} style={{ background: 'rgba(255,255,255,0.04)', padding: '1.5rem', borderRadius: '18px', border: '1px solid var(--gold-primary)', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h4 style={{ color: 'var(--gold-primary)', margin: 0 }}>✏️ Ana Sayfa Başlıklarını Düzenle</h4>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Duyuru Bandı</label>
              <input className="form-input" value={bannerInput} onChange={e => setBannerInput(e.target.value)} required />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ana Başlık</label>
              <input className="form-input" value={heroTitleInput} onChange={e => setHeroTitleInput(e.target.value)} required />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Alt Açıklama Metni</label>
              <textarea className="form-input" value={heroSubtitleInput} onChange={e => setHeroSubtitleInput(e.target.value)} rows={3} required />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1, padding: '0.5rem' }}>
                <Check size={16} /> Değişiklikleri Kaydet
              </button>
              <button type="button" onClick={() => setIsEditingHero(false)} className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                <X size={16} /> İptal
              </button>
            </div>
          </form>
        ) : (
          <>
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
          </>
        )}

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
          <button 
            onClick={() => setIsAppointmentModalOpen(true)}
            className="btn-primary" 
            style={{ padding: '0.9rem 2rem', fontSize: '1rem' }}
          >
            <Calendar size={18} />
            {heroConfig.primaryBtnText}
          </button>
          
          <button 
            onClick={() => setCurrentView('services')}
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
          padding: '1.5rem',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '380px',
          textAlign: 'center',
          boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
          border: '1px solid var(--border-gold)'
        }}>
          {isEditingAllowed && (
            <button
              onClick={() => {
                setProfileNameInput(astrologerProfile.name);
                setProfileTitleInput(astrologerProfile.title);
                setProfileBioInput(astrologerProfile.bio);
                setProfileAvatarInput(astrologerProfile.avatar);
                setProfileYearsInput(astrologerProfile.experienceYears);
                setProfileConsultationsInput(astrologerProfile.totalConsultations);
                setIsEditingProfile(true);
              }}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'rgba(243, 198, 66, 0.2)',
                color: 'var(--gold-primary)',
                border: '1px solid var(--gold-primary)',
                padding: '0.3rem 0.65rem',
                borderRadius: '16px',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}
            >
              <Edit3 size={13} /> Profili Düzenle ✏️
            </button>
          )}

          <div style={{
            width: '130px',
            height: '130px',
            margin: '0 auto 1.25rem',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '3px solid var(--gold-primary)',
            boxShadow: '0 0 25px rgba(243, 198, 66, 0.4)'
          }}>
            <img 
              src={astrologerProfile.avatar} 
              alt={astrologerProfile.name} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <h3 className="font-serif gradient-title" style={{ fontSize: '1.5rem', margin: 0, fontWeight: 700 }}>
            {astrologerProfile.name}
          </h3>
          <p style={{ color: 'var(--gold-primary)', fontSize: '0.9rem', marginTop: '0.2rem', fontWeight: 600 }}>
            {astrologerProfile.title}
          </p>

          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '1rem 0 1.25rem', lineHeight: '1.5', fontStyle: 'italic' }}>
            "{astrologerProfile.bio}"
          </p>

          <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            borderRadius: '16px',
            padding: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <Star size={16} color="var(--gold-primary)" fill="var(--gold-primary)" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
              Karma & Natal Harita Uzmanı
            </span>
          </div>
        </div>
      </div>

      {/* Admin Profile Edit Modal */}
      {isEditingProfile && (
        <div className="modal-overlay" onClick={() => setIsEditingProfile(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 className="font-serif gradient-title" style={{ fontSize: '1.4rem', margin: 0 }}>
                📸 Astrolog Profilini Düzenle
              </h3>
              <button onClick={() => setIsEditingProfile(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Astrolog Adı</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={profileNameInput}
                    onChange={e => setProfileNameInput(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Unvan</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={profileTitleInput}
                    onChange={e => setProfileTitleInput(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Device Photo Selection & Preview */}
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Camera size={16} color="var(--gold-primary)" /> Astrolog Profil Fotoğrafı
                </label>
                
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  background: 'rgba(255, 255, 255, 0.03)',
                  padding: '1rem',
                  borderRadius: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  {/* Live Avatar Preview */}
                  <div style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '2px solid var(--gold-primary)',
                    flexShrink: 0,
                    boxShadow: '0 0 15px rgba(243, 198, 66, 0.3)'
                  }}>
                    <img 
                      src={profileAvatarInput || astrologerProfile.avatar} 
                      alt="Profil Önizleme" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                    <input 
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleAvatarFileChange}
                    />
                    
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-primary"
                      style={{
                        padding: '0.6rem 1.1rem',
                        fontSize: '0.85rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        justifyContent: 'center',
                        background: 'linear-gradient(135deg, #f3c642, #c49619)',
                        color: '#070512',
                        fontWeight: 700
                      }}
                    >
                      <Upload size={16} /> Cihazdan Fotoğraf Seç 📁
                    </button>

                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Bilgisayar veya telefonunuzdan dilediğiniz resmi (PNG, JPG, WEBP) yükleyin.
                    </span>
                  </div>
                </div>

                <details style={{ marginTop: '0.6rem' }}>
                  <summary style={{ fontSize: '0.78rem', color: 'var(--gold-primary)', cursor: 'pointer' }}>
                    Veya Görsel URL'si ile düzenle (Gelişmiş)
                  </summary>
                  <input 
                    type="text"
                    className="form-input"
                    style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}
                    placeholder="https://..."
                    value={profileAvatarInput}
                    onChange={e => setProfileAvatarInput(e.target.value)}
                  />
                </details>
              </div>

              <div className="form-group">
                <label className="form-label">Biyografi Metni</label>
                <textarea 
                  className="form-textarea"
                  rows={3}
                  value={profileBioInput}
                  onChange={e => setProfileBioInput(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Deneyim Yılı</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={profileYearsInput}
                    onChange={e => setProfileYearsInput(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tamamlanan Analiz Sayısı</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={profileConsultationsInput}
                    onChange={e => setProfileConsultationsInput(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsEditingProfile(false)} style={{ flex: 1, justifyContent: 'center' }}>
                  İptal
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  <Check size={18} /> Profili Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

