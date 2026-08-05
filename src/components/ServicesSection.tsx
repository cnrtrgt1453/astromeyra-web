import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Service } from '../types';
import { Sparkles, Clock, CheckCircle2, Calendar, Star, Edit, Trash2, Plus } from 'lucide-react';

export const ServicesSection: React.FC = () => {
  const { 
    services, 
    isAdmin, 
    setIsAppointmentModalOpen, 
    setSelectedServiceForBooking, 
    setIsAdminPanelOpen,
    deleteService 
  } = useApp();

  const [activeCategory, setActiveCategory] = useState<string>('Tümü');

  const categories = ['Tümü', 'Natal', 'İlişki', 'Öngörü', 'Rektifikasyon'];

  const filteredServices = activeCategory === 'Tümü' 
    ? services 
    : services.filter(s => s.category === activeCategory);

  const handleBookService = (service: Service) => {
    setSelectedServiceForBooking(service);
    setIsAppointmentModalOpen(true);
  };

  return (
    <section id="services" style={{
      padding: '5rem clamp(1.25rem, 4vw, 4rem)',
      width: '100%',
      maxWidth: '100%',
      margin: '0 auto'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div className="badge-gold" style={{ marginBottom: '0.75rem' }}>
          <Sparkles size={14} />
          <span>Danışmanlık Paketleri</span>
        </div>
        <h2 className="font-serif gradient-title" style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', fontWeight: 700 }}>
          Hizmetlerimiz & Fiyatlandırma
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '0.5rem', maxWidth: '600px', margin: '0.5rem auto 0' }}>
          İhtiyacınıza en uygun astroloji danışmanlık paketini seçin ve hemen online randevunuzu oluşturun.
        </p>
      </div>

      {/* Category Tabs */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '0.75rem',
        flexWrap: 'wrap',
        marginBottom: '3rem'
      }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{
              background: activeCategory === cat ? 'linear-gradient(135deg, #f3c642, #c49619)' : 'rgba(255, 255, 255, 0.05)',
              color: activeCategory === cat ? '#070512' : 'var(--text-main)',
              fontWeight: activeCategory === cat ? 700 : 500,
              border: activeCategory === cat ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
              padding: '0.6rem 1.4rem',
              borderRadius: '30px',
              cursor: 'pointer',
              transition: 'var(--transition)',
              fontSize: '0.9rem'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Service Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '2rem'
      }}>
        {filteredServices.map(service => (
          <div 
            key={service.id} 
            className="glass-card"
            style={{
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              border: service.popular ? '1px solid var(--gold-primary)' : '1px solid var(--glass-border)'
            }}
          >
            {/* Popular Ribbon Tag */}
            {service.popular && (
              <div style={{
                position: 'absolute',
                top: '-12px',
                right: '20px',
                background: 'linear-gradient(135deg, #f3c642, #9d4edd)',
                color: '#000',
                padding: '0.2rem 0.85rem',
                borderRadius: '12px',
                fontSize: '0.75rem',
                fontWeight: 800,
                letterSpacing: '0.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                boxShadow: '0 4px 12px rgba(243, 198, 66, 0.3)'
              }}>
                <Star size={12} fill="#000" />
                EN ÇOK TERCİH EDİLEN
              </div>
            )}

            <div>
              {/* Category & Duration */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{
                  fontSize: '0.8rem',
                  color: 'var(--purple-accent)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  {service.category}
                </span>

                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={14} />
                  {service.duration} Dakika
                </span>
              </div>

              {/* Title */}
              <h3 className="font-serif" style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '0.75rem', lineHeight: 1.3 }}>
                {service.title}
              </h3>

              {/* Description */}
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', minHeight: '54px' }}>
                {service.description}
              </p>

              {/* Features List */}
              <ul style={{ listStyle: 'none', marginBottom: '2rem' }}>
                {service.features.map((feature, idx) => (
                  <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-main)', fontSize: '0.875rem', marginBottom: '0.6rem' }}>
                    <CheckCircle2 size={16} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price & Action */}
            <div style={{ paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Paket Ücreti:</span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                  <span className="font-serif glow-text" style={{ fontSize: '2rem', fontWeight: 700 }}>
                    {service.price.toLocaleString('tr-TR')}
                  </span>
                  <span style={{ fontSize: '1.1rem', color: 'var(--gold-primary)', fontWeight: 600 }}>
                    {service.currency}
                  </span>
                </div>
              </div>

              {!isAdmin ? (
                <button 
                  onClick={() => handleBookService(service)}
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}
                >
                  <Calendar size={18} />
                  Randevu Oluştur
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    onClick={() => setIsAdminPanelOpen(true)}
                    className="btn-primary"
                    style={{ flex: 1, justifyContent: 'center', padding: '0.85rem' }}
                  >
                    <Edit size={18} /> Düzenle
                  </button>
                  <button 
                    onClick={() => deleteService(service.id)}
                    title="Hizmeti Sil"
                    style={{ 
                      background: 'rgba(239, 68, 68, 0.15)', 
                      color: '#ef4444', 
                      border: '1px solid rgba(239, 68, 68, 0.3)', 
                      padding: '0.85rem 1rem', 
                      borderRadius: '30px', 
                      cursor: 'pointer', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.35rem', 
                      fontSize: '0.85rem', 
                      fontWeight: 600,
                      transition: 'var(--transition)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#ef4444';
                      e.currentTarget.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                      e.currentTarget.style.color = '#ef4444';
                    }}
                  >
                    <Trash2 size={16} /> Sil
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Admin Quick Add Service Banner */}
      {isAdmin && (
        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
          <button 
            onClick={() => setIsAdminPanelOpen(true)}
            className="btn-gold-outline"
            style={{ padding: '0.75rem 1.75rem' }}
          >
            <Plus size={18} />
            Yeni Hizmet & Fiyat Paketi Ekle (Admin Paneli)
          </button>
        </div>
      )}
    </section>
  );
};
