import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { Service } from '../types';
import { X, Calendar, Clock, CheckCircle2, Sparkles, LogIn, AlertCircle } from 'lucide-react';

const TIME_SLOTS = [
  '10:00 - 11:00',
  '11:30 - 12:30',
  '14:00 - 15:00',
  '15:30 - 16:30',
  '17:00 - 18:00',
  '19:00 - 20:00'
];

export const AppointmentModal: React.FC = () => {
  const { 
    services, 
    currentUser, 
    isAppointmentModalOpen, 
    setIsAppointmentModalOpen, 
    selectedServiceForBooking, 
    setSelectedServiceForBooking,
    setIsAuthModalOpen,
    createAppointment,
    setIsMyAppointmentsOpen
  } = useApp();

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0] // Default tomorrow
  );
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>(TIME_SLOTS[2]);

  // Form Fields
  const [clientName, setClientName] = useState<string>('');
  const [birthDate, setBirthDate] = useState<string>('1996-06-15');
  const [birthTime, setBirthTime] = useState<string>('14:30');
  const [birthCity, setBirthCity] = useState<string>('İstanbul');
  const [notes, setNotes] = useState<string>('');

  const [step, setStep] = useState<'form' | 'success'>('form');
  const [createdAptId, setCreatedAptId] = useState<string>('');

  useEffect(() => {
    if (selectedServiceForBooking) {
      setSelectedService(selectedServiceForBooking);
    } else if (services.length > 0) {
      setSelectedService(services[0]);
    }
  }, [selectedServiceForBooking, services]);

  useEffect(() => {
    if (currentUser) {
      setClientName(currentUser.name);
    }
  }, [currentUser]);

  if (!isAppointmentModalOpen) return null;

  const handleClose = () => {
    setIsAppointmentModalOpen(false);
    setSelectedServiceForBooking(null);
    setStep('form');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedService) return;

    if (!currentUser) {
      // Must login with Gmail first
      setIsAuthModalOpen(true);
      return;
    }

    const apt = createAppointment({
      serviceId: selectedService.id,
      serviceTitle: selectedService.title,
      price: selectedService.price,
      currency: selectedService.currency,
      clientName: clientName || currentUser.name,
      clientEmail: currentUser.email,
      birthDate,
      birthTime,
      birthCity,
      notes,
      appointmentDate: selectedDate,
      timeSlot: selectedTimeSlot
    });

    setCreatedAptId(apt.id);
    setStep('success');
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px' }}>
        {/* Modal Close Button */}
        <button 
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255, 255, 255, 0.08)',
            border: 'none',
            color: 'var(--text-muted)',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'var(--transition)'
          }}
        >
          <X size={18} />
        </button>

        {step === 'form' ? (
          <>
            <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
              <div className="badge-gold" style={{ marginBottom: '0.5rem' }}>
                <Sparkles size={14} />
                <span>Online Astroloji Randevusu</span>
              </div>
              <h2 className="font-serif gradient-title" style={{ fontSize: '1.85rem' }}>
                Randevunuzu Oluşturun
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Doğum haritası hesaplaması için doğum saati ve yeri bilgileriniz eksiksiz olmalıdır.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Service Picker */}
              <div className="form-group">
                <label className="form-label">Seçilen Danışmanlık Paketi</label>
                <select 
                  className="form-select"
                  value={selectedService?.id || ''}
                  onChange={e => {
                    const found = services.find(s => s.id === e.target.value);
                    if (found) setSelectedService(found);
                  }}
                  required
                >
                  {services.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.price.toLocaleString('tr-TR')} {s.currency} - {s.duration} Dk)
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Time Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={14} color="var(--gold-primary)" />
                    Randevu Tarihi
                  </label>
                  <input 
                    type="date"
                    className="form-input"
                    value={selectedDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setSelectedDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Clock size={14} color="var(--gold-primary)" />
                    Saat Dilimi
                  </label>
                  <select 
                    className="form-select"
                    value={selectedTimeSlot}
                    onChange={e => setSelectedTimeSlot(e.target.value)}
                    required
                  >
                    {TIME_SLOTS.map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Birth Chart Data Header */}
              <div style={{ 
                background: 'rgba(157, 78, 221, 0.12)', 
                border: '1px dashed rgba(157, 78, 221, 0.3)', 
                padding: '0.75rem 1rem', 
                borderRadius: '10px',
                marginBottom: '1.25rem',
                fontSize: '0.85rem',
                color: '#e9d5ff',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Sparkles size={16} color="var(--purple-accent)" />
                <span>Doğum Haritası Analiz Bilgileri (Zorunlu)</span>
              </div>

              {/* Full Name */}
              <div className="form-group">
                <label className="form-label">Adınız Soyadınız</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text"
                    className="form-input"
                    placeholder="Örn: Ayşe Yılmaz"
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Birth Details Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Doğum Tarihi</label>
                  <input 
                    type="date"
                    className="form-input"
                    value={birthDate}
                    onChange={e => setBirthDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Doğum Saati</label>
                  <input 
                    type="time"
                    className="form-input"
                    value={birthTime}
                    onChange={e => setBirthTime(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Doğum Yeri/Şehir</label>
                  <input 
                    type="text"
                    className="form-input"
                    placeholder="Örn: İzmir"
                    value={birthCity}
                    onChange={e => setBirthCity(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Special Notes */}
              <div className="form-group">
                <label className="form-label">Astrologumuza Not / Özel Sorunuz (İsteğe Bağlı)</label>
                <textarea 
                  className="form-textarea"
                  rows={2}
                  placeholder="Haritanızda özellikle incelenmesini istediğiniz alanları veya sorularınızı yazabilirsiniz..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>

              {/* Gmail Auth Check Box */}
              {!currentUser ? (
                <div style={{
                  background: 'rgba(234, 67, 53, 0.1)',
                  border: '1px solid rgba(234, 67, 53, 0.3)',
                  padding: '1rem',
                  borderRadius: '12px',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <AlertCircle size={20} color="#ea4335" />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#fff' }}>
                        Gmail ile Giriş Yapmanız Gerekiyor
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Randevunuzun takibi ve onay maili için Gmail hesabınızla oturum açmalısınız.
                      </div>
                    </div>
                  </div>

                  <button 
                    type="button"
                    onClick={() => setIsAuthModalOpen(true)}
                    className="btn-primary"
                    style={{ fontSize: '0.8rem', padding: '0.5rem 1rem', flexShrink: 0 }}
                  >
                    <LogIn size={14} />
                    Gmail ile Giriş Yap
                  </button>
                </div>
              ) : (
                <div style={{
                  background: 'rgba(74, 222, 128, 0.1)',
                  border: '1px solid rgba(74, 222, 128, 0.25)',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <CheckCircle2 size={16} color="#4ade80" />
                    <span>Giriş Yapılan Gmail: <strong>{currentUser.email}</strong></span>
                  </div>
                </div>
              )}

              {/* Submit CTA */}
              <button 
                type="submit"
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem' }}
              >
                <CheckCircle2 size={18} />
                {currentUser ? 'Randevu Talebini Onayla & Gönder' : 'Gmail ile Giriş Yap ve Randevuyu Tamamla'}
              </button>
            </form>
          </>
        ) : (
          /* Success Screen */
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <div style={{
              width: '70px',
              height: '70px',
              margin: '0 auto 1.5rem',
              borderRadius: '50%',
              background: 'rgba(74, 222, 128, 0.15)',
              border: '2px solid #4ade80',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 30px rgba(74, 222, 128, 0.3)'
            }}>
              <CheckCircle2 size={36} color="#4ade80" />
            </div>

            <h2 className="font-serif gradient-title" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Randevunuz Başarıyla Alındı! ✦
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Randevu Kodunuz: <strong style={{ color: 'var(--gold-primary)' }}>{createdAptId}</strong>
            </p>

            <div style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '1.25rem',
              textAlign: 'left',
              marginBottom: '2rem',
              fontSize: '0.9rem'
            }}>
              <div style={{ marginBottom: '0.5rem' }}><strong>Danışmanlık:</strong> {selectedService?.title}</div>
              <div style={{ marginBottom: '0.5rem' }}><strong>Tarih & Saat:</strong> {selectedDate} ({selectedTimeSlot})</div>
              <div style={{ marginBottom: '0.5rem' }}><strong>Danışan:</strong> {clientName} ({currentUser?.email})</div>
              <div><strong>Doğum Bilgisi:</strong> {birthDate} | {birthTime} | {birthCity}</div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                onClick={() => {
                  handleClose();
                  setIsMyAppointmentsOpen(true);
                }}
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Randevularıma Git
              </button>
              <button 
                onClick={handleClose}
                className="btn-secondary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Kapat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
