import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Quote, Sparkles, Share2, Edit3, Calendar, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { ZODIAC_DAILY_MESSAGES } from '../data/initialData';
import { InstagramShareModal } from './InstagramShareModal';

const InstagramIcon: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

const ZODIAC_SIGNS = [
  'Tüm Burçlar', 'Koç', 'Boğa', 'İkizler', 'Yengeç', 
  'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'
];

export interface DailyQuoteItem {
  id: string;
  date: string;
  shortDate: string;
  tag: string;
  author: string;
  content: string;
}

const PAST_30_QUOTES: DailyQuoteItem[] = [
  { id: 'q-1', date: '5 Ağustos 2026', shortDate: '5 Ağu', tag: 'Günün Sözü', author: 'Meyra Yıldız', content: 'Evrenin ritmine kulak verin; her gecikme aslında ruhunuz için doğru zamana hazırlıktır.' },
  { id: 'q-2', date: '4 Ağustos 2026', shortDate: '4 Ağu', tag: 'Dolunay Enerjisi', author: 'Meyra Yıldız', content: 'Aslan Dolunayı içsel gücünüzü ve yaratıcı potansiyelinizi sahneye çıkarmanızı istiyor. Kendi değerinizi gölgelemeyin.' },
  { id: 'q-3', date: '3 Ağustos 2026', shortDate: '3 Ağu', tag: 'Merkür Uyum', author: 'Meyra Yıldız', content: 'Zihinsel netlik kazanmak için sessizliğe güvenin. Bugün iletişimde yapıcı ve şifalandırıcı kelimeler seçin.' },
  { id: 'q-4', date: '2 Ağustos 2026', shortDate: '2 Ağu', tag: 'Venüs Denge', author: 'Meyra Yıldız', content: 'Kalbinizi sevgiye ve kabule açtığınızda, kozmos en karmaşık düğümleri bile güzellikle çözer.' },
  { id: 'q-5', date: '1 Ağustos 2026', shortDate: '1 Ağu', tag: 'Yeni Ay Niyeti', author: 'Meyra Yıldız', content: 'Yeni bir ayın kapısını aralarken niyetlerinizi yüksek tutun. Cesaretle atılan adımlar kâinatça desteklenir.' },
  { id: 'q-6', date: '31 Temmuz 2026', shortDate: '31 Tem', tag: 'Sezgi Gücü', author: 'Meyra Yıldız', content: 'İçsel pusulanız hiçbir zaman yanılmaz. Başkalarının gürültüsü arasında kendi sezgisel sesinizi dinleyin.' },
  { id: 'q-7', date: '30 Temmuz 2026', shortDate: '30 Tem', tag: 'Mars Hareket', author: 'Meyra Yıldız', content: 'Mars’ın eylem enerjisi yanınızda. Yarım kalan işlerinizi tamamlamak için harika bir gün.' },
  { id: 'q-8', date: '29 Temmuz 2026', shortDate: '29 Tem', tag: 'Kozmik Sabır', author: 'Meyra Yıldız', content: 'Sabır, pasif bir bekleyiş değil; tohumun toprak altında büyüyeceği zamana duyulan derin inançtır.' },
  { id: 'q-9', date: '28 Temmuz 2026', shortDate: '28 Tem', tag: 'Ruhsal Arınma', author: 'Meyra Yıldız', content: 'Geçmişin yüklerini bırakmadan yeni mucizelere yer açamazsınız. Affedin ve hafifleyin.' },
  { id: 'q-10', date: '27 Temmuz 2026', shortDate: '27 Tem', tag: 'Jüpiter Kısmeti', author: 'Meyra Yıldız', content: 'Jüpiter bolluk ve bereket kapılarını aralıyor. Şükran duyduğunuz her an kısmetinizi artırır.' },
  { id: 'q-11', date: '26 Temmuz 2026', shortDate: '26 Tem', tag: 'Sürpriz Gelişme', author: 'Meyra Yıldız', content: 'Güneş-Uranüs açısı beklenmedik güzel sürprizleri müjdeliyor. Değişime direnmeyin, akışa güvenin.' },
  { id: 'q-12', date: '25 Temmuz 2026', shortDate: '25 Tem', tag: 'Öz Şefkat', author: 'Meyra Yıldız', content: 'Duygusal derinliğiniz en büyük gücünüzdür. Kendi öz şefkatinizi kimsenin onayına bağlamayın.' },
  { id: 'q-13', date: '24 Temmuz 2026', shortDate: '24 Tem', tag: 'Zihin Gücü', author: 'Meyra Yıldız', content: 'Düşünceleriniz kaderinizin mimarıdır. Bugün zihninizi olumlu ve büyütücü frekanslara ayarlayın.' },
  { id: 'q-14', date: '23 Temmuz 2026', shortDate: '23 Tem', tag: 'Güneş Aslan’da', author: 'Meyra Yıldız', content: 'Aslan burcu dönemi başlarken parlamaktan çekinmeyin. Işığınız dünyayı aydınlatacak kadar güçlü.' },
  { id: 'q-15', date: '22 Temmuz 2026', shortDate: '22 Tem', tag: 'İlişki Dengesi', author: 'Meyra Yıldız', content: 'İlişkilerde dürüstlük ve açıklık en sağlam köprüdür. Duygularınızı cesaretle ifade edin.' },
  { id: 'q-16', date: '21 Temmuz 2026', shortDate: '21 Tem', tag: 'Dönüşüm', author: 'Meyra Yıldız', content: 'Ruhunuzun derinliklerindeki potansiyeli keşfedin. Zorluklar sadece üstünüzdeki tozları silkelemek içindir.' },
  { id: 'q-17', date: '20 Temmuz 2026', shortDate: '20 Tem', tag: 'İlham & Sanat', author: 'Meyra Yıldız', content: 'Neptün hayal gücünüzü besliyor. Bugün sanat, meditasyon ve ilham verici fikirler için harika bir zaman.' },
  { id: 'q-18', date: '19 Temmuz 2026', shortDate: '19 Tem', tag: 'Satürn Disiplini', author: 'Meyra Yıldız', content: 'Satürn disiplini ve kararlılığı ödüllendirir. Küçük ama istikrarlı adımlar büyük başarılara dönüşür.' },
  { id: 'q-19', date: '18 Temmuz 2026', shortDate: '18 Tem', tag: 'Kader Çarkı', author: 'Meyra Yıldız', content: 'Kozmik düzen her şeyin doğru zamanda gerçekleşmesini sağlar. Zamanlamaya güvenin.' },
  { id: 'q-20', date: '17 Temmuz 2026', shortDate: '17 Tem', tag: 'Kişisel Sınırlar', author: 'Meyra Yıldız', content: 'Kendi sınırlarınızı sevgiyle çizin. Hayır diyebilmek, kendinize evet demenin ilk adımıdır.' },
  { id: 'q-21', date: '16 Temmuz 2026', shortDate: '16 Tem', tag: 'Yıldızların Işığı', author: 'Meyra Yıldız', content: 'Karanlık gece olmadan yıldızlar parlamaz. Yaşadığınız her sınav sizi daha parlak bir geleceğe hazırlar.' },
  { id: 'q-22', date: '15 Temmuz 2026', shortDate: '15 Tem', tag: 'İçsel Huzur', author: 'Meyra Yıldız', content: 'Huzur dışarıda aradığınız bir şey değil; kendi içinizde yarattığınız kozmik bir mabettir.' },
  { id: 'q-23', date: '14 Temmuz 2026', shortDate: '14 Tem', tag: 'Merkür Keşif', author: 'Meyra Yıldız', content: 'Bugün yeni öğrenmeler ve bilgi keşifleri için zihninizi açık tutun. Merakınız sizi doğru kapıya götürecek.' },
  { id: 'q-24', date: '13 Temmuz 2026', shortDate: '13 Tem', tag: 'Sevgi Frekansı', author: 'Meyra Yıldız', content: 'Sevgi paylaşıldıkça çoğalan tek kozmik kaynaktır. Çevrenize gülümseme ve neşe yayın.' },
  { id: 'q-25', date: '12 Temmuz 2026', shortDate: '12 Tem', tag: 'Kozmik Denge', author: 'Meyra Yıldız', content: 'Yengeç-Oğlak aksındaki kozmik hizalanma aile ve kariyer arasındaki ideal dengeyi bulmanızı destekliyor.' },
  { id: 'q-26', date: '11 Temmuz 2026', shortDate: '11 Tem', tag: 'Niyet & Teslimiyet', author: 'Meyra Yıldız', content: 'Cesur bir niyet tutun ve evrene teslim edin. Mucizeler inanan zihinlere kolayca akar.' },
  { id: 'q-27', date: '10 Temmuz 2026', shortDate: '10 Tem', tag: 'Kendi Yolun', author: 'Meyra Yıldız', content: 'Kendi hikayenizin başrolü sizsiniz. Senaryoyu başkalarının yazmasına izin vermeyin.' },
  { id: 'q-28', date: '9 Temmuz 2026', shortDate: '9 Tem', tag: 'Yenilenme Enerjisi', author: 'Meyra Yıldız', content: 'Plüton dönüştürücü gücüyle eski kalıpları yıkıyor. Güçlü bir yenilenme enerjisi altındasınız.' },
  { id: 'q-29', date: '8 Temmuz 2026', shortDate: '8 Tem', tag: 'Doğa & Uyum', author: 'Meyra Yıldız', content: 'Doğanın ve gökyüzünün eşsiz harmonisine uyum sağlayın. Açık havada geçireceğiniz vakit ruhunuzu tazeleyecek.' },
  { id: 'q-30', date: '7 Temmuz 2026', shortDate: '7 Tem', tag: 'Kozmik Uyanış', author: 'Meyra Yıldız', content: 'Gökyüzündeki her yıldız senin içindeki potansiyelin bir yansımasıdır. Kendine inanmaktan vazgeçme.' }
];

export const DailyQuoteSection: React.FC = () => {
  const { dailyQuote, isAdmin, setIsAdminPanelOpen, showToast } = useApp();
  const [selectedSign, setSelectedSign] = useState<string>('Tüm Burçlar');
  const [selectedQuoteIndex, setSelectedQuoteIndex] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [isInstagramModalOpen, setIsInstagramModalOpen] = useState(false);

  const carouselRef = useRef<HTMLDivElement>(null);

  const activeQuoteItem = PAST_30_QUOTES[selectedQuoteIndex] || PAST_30_QUOTES[0];

  const activeMessageData = ZODIAC_DAILY_MESSAGES[selectedSign] || ZODIAC_DAILY_MESSAGES['Tüm Burçlar'];
  const displayQuoteText = selectedSign === 'Tüm Burçlar' ? (selectedQuoteIndex === 0 ? dailyQuote.content : activeQuoteItem.content) : activeMessageData.quote;
  const displayAuthor = selectedSign === 'Tüm Burçlar' ? (selectedQuoteIndex === 0 ? dailyQuote.author : activeQuoteItem.author) : `${selectedSign} Burcu Günlük Kozmik Yorumu`;
  const displayDate = selectedQuoteIndex === 0 ? dailyQuote.date : activeQuoteItem.date;
  const displayTag = selectedQuoteIndex === 0 ? (dailyQuote.tag || 'Günün Sözü') : activeQuoteItem.tag;

  const quoteForInstagram = {
    ...dailyQuote,
    date: displayDate,
    tag: displayTag,
    content: displayQuoteText,
    author: displayAuthor,
    zodiacSign: selectedSign
  };

  const handleCopyQuote = () => {
    const textToCopy = `"${displayQuoteText}" - ${displayAuthor} (${displayDate})`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    showToast(`${selectedSign} günlük kozmik mesajı kopyalandı! ✨`);
    setTimeout(() => setCopied(false), 3000);
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -280 : 280;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <>
      <section id="daily-quote" style={{
        padding: '4rem clamp(1.25rem, 4vw, 4rem)',
        width: '100%',
        maxWidth: '100%',
        margin: '0 auto',
        position: 'relative'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-gold" style={{ marginBottom: '0.75rem' }}>
            <Sparkles size={14} />
            <span>Günün Sözü & Astroloji Mesajı</span>
          </div>
          <h2 className="font-serif gradient-title" style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', fontWeight: 700 }}>
            Günün Kozmik Rehberliği
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '0.5rem' }}>
            Astrologumuz tarafından her gün özel olarak hazırlanan ilham verici mesajlar
          </p>
        </div>

        <div style={{
          maxWidth: '1100px',
          width: '100%',
          margin: '0 auto 2rem auto',
          position: 'relative'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.75rem',
            padding: '0 0.25rem'
          }}>
            <span style={{
              fontSize: '0.85rem',
              color: 'var(--gold-primary)',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              letterSpacing: '0.5px'
            }}>
              <Calendar size={15} /> Son 30 Günün Kozmik Sözleri ({PAST_30_QUOTES.length} Paylaşım)
            </span>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                title="Önceki Sözler"
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#fff',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                title="Sonraki Sözler"
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#fff',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="custom-scrollbar"
            style={{
              display: 'flex',
              gap: '0.75rem',
              overflowX: 'auto',
              padding: '0.35rem 0.25rem 0.85rem 0.25rem',
              scrollBehavior: 'smooth'
            }}
          >
            {PAST_30_QUOTES.map((q, idx) => {
              const isSelected = selectedQuoteIndex === idx;
              return (
                <div
                  key={q.id}
                  onClick={() => setSelectedQuoteIndex(idx)}
                  style={{
                    minWidth: '210px',
                    maxWidth: '210px',
                    background: isSelected 
                      ? 'linear-gradient(135deg, rgba(243, 198, 66, 0.22) 0%, rgba(157, 78, 221, 0.3) 100%)' 
                      : 'rgba(255, 255, 255, 0.04)',
                    border: isSelected ? '1.5px solid var(--gold-primary)' : '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '14px',
                    padding: '0.75rem 0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? '0 4px 18px rgba(243, 198, 66, 0.25)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.72rem', color: isSelected ? 'var(--gold-primary)' : 'var(--text-muted)', fontWeight: 700 }}>
                      {q.shortDate} {idx === 0 ? '(Bugün)' : ''}
                    </span>
                    <span style={{ fontSize: '0.65rem', background: 'rgba(157, 78, 221, 0.2)', color: '#d8b4fe', padding: '1px 6px', borderRadius: '8px' }}>
                      {q.tag}
                    </span>
                  </div>
                  <p style={{
                    margin: 0,
                    fontSize: '0.76rem',
                    color: isSelected ? '#fff' : 'rgba(255,255,255,0.75)',
                    lineHeight: 1.35,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    fontStyle: 'italic'
                  }}>
                    "{q.content}"
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-card" style={{
          padding: 'clamp(1.5rem, 4vw, 3rem) clamp(1.25rem, 4vw, 2.5rem)',
          maxWidth: '1100px',
          width: '100%',
          margin: '0 auto',
          position: 'relative',
          background: 'linear-gradient(135deg, rgba(22, 17, 48, 0.85) 0%, rgba(38, 25, 74, 0.7) 100%)',
          border: '1px solid var(--border-gold)',
          boxShadow: '0 15px 45px rgba(0, 0, 0, 0.4), 0 0 30px rgba(243, 198, 66, 0.15)'
        }}>
          <div style={{
            position: 'absolute',
            top: '-24px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #f3c642, #9d4edd)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(243, 198, 66, 0.5)'
          }}>
            <Quote size={24} color="#070512" />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--gold-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Calendar size={14} />
              {displayDate}
            </span>

            <span style={{
              fontSize: '0.75rem',
              background: 'rgba(157, 78, 221, 0.2)',
              color: '#d8b4fe',
              padding: '0.25rem 0.75rem',
              borderRadius: '20px',
              border: '1px solid rgba(157, 78, 221, 0.4)'
            }}>
              {selectedSign === 'Tüm Burçlar' ? displayTag : `${selectedSign} Burcu Yorumu`}
            </span>
          </div>

          <blockquote className="font-serif" style={{
            fontSize: 'clamp(1.25rem, 2.2vw, 1.75rem)',
            lineHeight: 1.6,
            fontStyle: 'italic',
            color: '#fff',
            textAlign: 'center',
            marginBottom: '1.75rem',
            position: 'relative',
            padding: '0 1rem'
          }}>
            "{displayQuoteText}"
          </blockquote>

          {selectedSign !== 'Tüm Burçlar' && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '1.5rem',
              fontSize: '0.825rem'
            }}>
              <span style={{ background: 'rgba(255,255,255,0.06)', padding: '0.35rem 0.75rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}>
                🎯 Odak: <strong style={{ color: '#fff' }}>{activeMessageData.focus}</strong>
              </span>
              <span style={{ background: 'rgba(255,255,255,0.06)', padding: '0.35rem 0.75rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}>
                🎨 Uğurlu Rengi: <strong style={{ color: 'var(--gold-primary)' }}>{activeMessageData.luckyColor}</strong>
              </span>
              <span style={{ background: 'rgba(255,255,255,0.06)', padding: '0.35rem 0.75rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}>
                🔢 Şanslı Sayısı: <strong style={{ color: '#d8b4fe' }}>{activeMessageData.luckyNumber}</strong>
              </span>
            </div>
          )}

          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ color: 'var(--gold-primary)', fontWeight: 600, fontSize: '1rem' }}>
              {displayAuthor}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              ✦ Seçili Burç: <strong style={{ color: '#fff' }}>{selectedSign}</strong>
            </div>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
            paddingTop: '1.5rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <button 
              onClick={() => setIsInstagramModalOpen(true)}
              className="btn-primary"
              style={{ fontSize: '0.85rem', background: 'linear-gradient(135deg, #e1306c 0%, #c13584 50%, #833ab4 100%)', border: 'none' }}
            >
              <InstagramIcon size={16} />
              Instagram Görseli Oluştur & Paylaş
            </button>

            <button 
              onClick={handleCopyQuote}
              className="btn-gold-outline"
              style={{ fontSize: '0.85rem' }}
            >
              {copied ? <Check size={16} color="#4ade80" /> : <Share2 size={16} />}
              {copied ? 'Kopyalandı!' : 'Metni Kopyala'}
            </button>

            {isAdmin && (
              <button 
                onClick={() => setIsAdminPanelOpen(true)}
                className="btn-secondary"
                style={{ fontSize: '0.85rem', borderColor: 'var(--purple-accent)' }}
              >
                <Edit3 size={16} color="var(--purple-accent)" />
                Sözü Düzenle (Admin)
              </button>
            )}
          </div>
        </div>

        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            Burcunuzu seçin:
          </p>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            justifyContent: 'center',
            maxWidth: '900px',
            margin: '0 auto'
          }}>
            {ZODIAC_SIGNS.map(sign => (
              <button
                key={sign}
                onClick={() => setSelectedSign(sign)}
                style={{
                  background: selectedSign === sign ? 'linear-gradient(135deg, #f3c642, #c49619)' : 'rgba(255, 255, 255, 0.05)',
                  color: selectedSign === sign ? '#070512' : 'var(--text-muted)',
                  fontWeight: selectedSign === sign ? 700 : 400,
                  border: selectedSign === sign ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '0.4rem 1rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                {sign}
              </button>
            ))}
          </div>
        </div>
      </section>

      <InstagramShareModal 
        isOpen={isInstagramModalOpen}
        onClose={() => setIsInstagramModalOpen(false)}
        quote={quoteForInstagram}
      />
    </>
  );
};
