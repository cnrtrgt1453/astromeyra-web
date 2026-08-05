import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Calendar, Clock, MapPin, Compass, Award, ArrowRight, Sun, Moon } from 'lucide-react';

interface ResultData {
  sunSign: string;
  risingSign: string;
  element: 'Ateş' | 'Toprak' | 'Hava' | 'Su';
  quality: 'Öncü' | 'Sabit' | 'Değişken';
  description: string;
}

const ZODIAC_DATES: { sign: string; start: [number, number]; end: [number, number]; element: 'Ateş' | 'Toprak' | 'Hava' | 'Su' }[] = [
  { sign: 'Koç', start: [3, 21], end: [4, 19], element: 'Ateş' },
  { sign: 'Boğa', start: [4, 20], end: [5, 20], element: 'Toprak' },
  { sign: 'İkizler', start: [5, 21], end: [6, 20], element: 'Hava' },
  { sign: 'Yengeç', start: [6, 21], end: [7, 22], element: 'Su' },
  { sign: 'Aslan', start: [7, 23], end: [8, 22], element: 'Ateş' },
  { sign: 'Başak', start: [8, 23], end: [9, 22], element: 'Toprak' },
  { sign: 'Terazi', start: [9, 23], end: [10, 22], element: 'Hava' },
  { sign: 'Akrep', start: [10, 23], end: [11, 21], element: 'Su' },
  { sign: 'Yay', start: [11, 22], end: [12, 21], element: 'Ateş' },
  { sign: 'Oğlak', start: [12, 22], end: [1, 19], element: 'Toprak' },
  { sign: 'Kova', start: [1, 20], end: [2, 18], element: 'Hava' },
  { sign: 'Balık', start: [2, 19], end: [3, 20], element: 'Su' }
];

export const HoroscopeCalculator: React.FC = () => {
  const { setIsAppointmentModalOpen } = useApp();

  const [birthDate, setBirthDate] = useState('1998-05-14');
  const [birthTime, setBirthTime] = useState('08:30');
  const [birthCity, setBirthCity] = useState('İstanbul');
  const [result, setResult] = useState<ResultData | null>(null);

  const calculateChart = (e: React.FormEvent) => {
    e.preventDefault();

    if (!birthDate) return;
    const dateObj = new Date(birthDate);
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();

    // Determine Sun Sign
    let foundSign = ZODIAC_DATES.find(z => {
      if (z.start[0] === month && day >= z.start[1]) return true;
      if (z.end[0] === month && day <= z.end[1]) return true;
      return false;
    });

    if (!foundSign) {
      foundSign = ZODIAC_DATES[9]; // Default Capricorn for late Dec / early Jan edge
    }

    // Determine Rising Sign approximation based on hour offset
    const hour = parseInt(birthTime.split(':')[0] || '12', 10);
    const signIndex = ZODIAC_DATES.findIndex(z => z.sign === foundSign?.sign);
    const shift = Math.floor(hour / 2);
    const risingIndex = (signIndex + shift) % 12;
    const risingSign = ZODIAC_DATES[risingIndex].sign;

    setResult({
      sunSign: foundSign.sign,
      risingSign: risingSign,
      element: foundSign.element,
      quality: ['Ateş', 'Su'].includes(foundSign.element) ? 'Öncü' : 'Sabit',
      description: `Haritanızda Güneş ${foundSign.sign} burcunda, Yükseleniniz ise ${risingSign} burcundadır. ${foundSign.element} elementinin yüksek enerjisi yaşam gücünüze yön vermektedir.`
    });
  };

  return (
    <section id="horoscope-calculator" style={{
      padding: '4rem 2rem',
      maxWidth: '1280px',
      margin: '0 auto'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div className="badge-gold" style={{ marginBottom: '0.75rem' }}>
          <Sparkles size={14} />
          <span>Ücretsiz İnteraktif Hesaplayıcı</span>
        </div>
        <h2 className="font-serif gradient-title" style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', fontWeight: 700 }}>
          Yükselen & Güneş Burcunuzu Hesaplayın
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '0.5rem', maxWidth: '600px', margin: '0.5rem auto 0' }}>
          Doğum tarihi, saati ve yerinizi girerek kozmik haritanızın temel yapı taşlarını anında öğrenin.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: result ? '1fr 1fr' : '1fr',
        gap: '2.5rem',
        maxWidth: '960px',
        margin: '0 auto',
        alignItems: 'start'
      }}>
        {/* Calculator Form */}
        <div className="glass-card" style={{ padding: '2.25rem', border: '1px solid var(--border-gold)' }}>
          <h3 className="font-serif" style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Compass size={20} color="var(--gold-primary)" />
            Doğum Bilgilerinizi Girin
          </h3>

          <form onSubmit={calculateChart}>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Calendar size={14} color="var(--gold-primary)" />
                Doğum Tarihi
              </label>
              <input 
                type="date"
                className="form-input"
                value={birthDate}
                onChange={e => setBirthDate(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={14} color="var(--gold-primary)" />
                  Doğum Saati
                </label>
                <input 
                  type="time"
                  className="form-input"
                  value={birthTime}
                  onChange={e => setBirthTime(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapPin size={14} color="var(--gold-primary)" />
                  Doğum Şehri
                </label>
                <input 
                  type="text"
                  className="form-input"
                  placeholder="Örn: İstanbul"
                  value={birthCity}
                  onChange={e => setBirthCity(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', marginTop: '0.5rem', fontSize: '0.95rem' }}
            >
              <Sparkles size={16} />
              Haritayı Hesapla & Analiz Et
            </button>
          </form>
        </div>

        {/* Results Card */}
        {result && (
          <div className="glass-card" style={{
            padding: '2.25rem',
            background: 'linear-gradient(135deg, rgba(38, 25, 74, 0.9) 0%, rgba(22, 17, 48, 0.95) 100%)',
            border: '1px solid var(--purple-accent)',
            boxShadow: '0 10px 30px rgba(157, 78, 221, 0.25)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--gold-primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                ✦ KOZMİK HARİTA ÖZETİ
              </span>
              <Award size={18} color="var(--gold-primary)" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '1rem', borderRadius: '12px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Sun size={24} color="#f3c642" style={{ margin: '0 auto 0.4rem' }} />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Güneş Burcu</div>
                <div className="font-serif glow-text" style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.2rem' }}>
                  {result.sunSign}
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '1rem', borderRadius: '12px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Moon size={24} color="#d8b4fe" style={{ margin: '0 auto 0.4rem' }} />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Yükselen Burç</div>
                <div className="font-serif glow-text" style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.2rem' }}>
                  {result.risingSign}
                </div>
              </div>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              {result.description}
            </p>

            <button 
              onClick={() => setIsAppointmentModalOpen(true)}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', fontSize: '0.9rem' }}
            >
              Bu Haritayı Astrologla İncele
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
