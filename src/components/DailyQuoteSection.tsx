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

const ZODIAC_DETAILS: Record<string, { symbol: string }> = {
  'Tüm Burçlar': { symbol: '✨' },
  'Koç': { symbol: '♈' },
  'Boğa': { symbol: '♉' },
  'İkizler': { symbol: '♊' },
  'Yengeç': { symbol: '♋' },
  'Aslan': { symbol: '♌' },
  'Başak': { symbol: '♍' },
  'Terazi': { symbol: '♎' },
  'Akrep': { symbol: '♏' },
  'Yay': { symbol: '♐' },
  'Oğlak': { symbol: '♑' },
  'Kova': { symbol: '♒' },
  'Balık': { symbol: '♓' }
};

export const DailyQuoteSection: React.FC = () => {
  const { dailyQuote, isAdmin, isGoogleAdmin, isInlineEditing, showToast, zodiacMessages, updateZodiacMessage, updateDailyQuote } = useApp();
  const isEditingAllowed = isAdmin || (isGoogleAdmin && isInlineEditing);

  const [selectedSign, setSelectedSign] = useState<string>('Tüm Burçlar');
  const [selectedQuoteIndex, setSelectedQuoteIndex] = useState<number>(0);
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedZodiac, setCopiedZodiac] = useState(false);
  const [isInstagramModalOpen, setIsInstagramModalOpen] = useState(false);

  // Admin Main Quote Edit Modal State
  const [isEditingMainQuote, setIsEditingMainQuote] = useState(false);
  const [mainQuoteContentInput, setMainQuoteContentInput] = useState(dailyQuote.content);
  const [mainQuoteAuthorInput, setMainQuoteAuthorInput] = useState(dailyQuote.author);
  const [mainQuoteTagInput, setMainQuoteTagInput] = useState(dailyQuote.tag || 'Günün Sözü');

  // Admin Zodiac Edit Modal State
  const [editingZodiacSign, setEditingZodiacSign] = useState<string | null>(null);
  const [editZodiacQuote, setEditZodiacQuote] = useState('');
  const [editZodiacFocus, setEditZodiacFocus] = useState('');
  const [editZodiacColor, setEditZodiacColor] = useState('');
  const [editZodiacNumber, setEditZodiacNumber] = useState<number>(7);

  const carouselRef = useRef<HTMLDivElement>(null);

  const activeQuoteItem = PAST_30_QUOTES[selectedQuoteIndex] || PAST_30_QUOTES[0];

  const mainQuoteText = selectedQuoteIndex === 0 ? dailyQuote.content : activeQuoteItem.content;
  const mainQuoteAuthor = selectedQuoteIndex === 0 ? dailyQuote.author : activeQuoteItem.author;
  const mainQuoteDate = selectedQuoteIndex === 0 ? dailyQuote.date : activeQuoteItem.date;
  const mainQuoteTag = selectedQuoteIndex === 0 ? (dailyQuote.tag || 'Günün Sözü') : activeQuoteItem.tag;

  // Selected Zodiac Sign Message Data (Dynamic from AppContext / LocalStorage)
  const activeMessageData = (zodiacMessages && zodiacMessages[selectedSign]) || ZODIAC_DAILY_MESSAGES[selectedSign] || ZODIAC_DAILY_MESSAGES['Tüm Burçlar'];


  const quoteForInstagram = {
    ...dailyQuote,
    date: mainQuoteDate,
    tag: selectedSign === 'Tüm Burçlar' ? mainQuoteTag : `${selectedSign} Burcu Yorumu`,
    content: selectedSign === 'Tüm Burçlar' ? mainQuoteText : activeMessageData.quote,
    author: selectedSign === 'Tüm Burçlar' ? mainQuoteAuthor : `${selectedSign} Burcu Günlük Kozmik Yorumu`,
    zodiacSign: selectedSign
  };

  const handleCopyMainQuote = () => {
    const textToCopy = `"${mainQuoteText}" - ${mainQuoteAuthor} (${mainQuoteDate})`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedMain(true);
    showToast('Günün astroloji sözü kopyalandı! ✨');
    setTimeout(() => setCopiedMain(false), 3000);
  };

  const handleCopyZodiacQuote = () => {
    const textToCopy = `"${activeMessageData.quote}" - ${selectedSign} Burcu Günlük Kozmik Yorumu (${mainQuoteDate})`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedZodiac(true);
    showToast(`${selectedSign} burcu günlük yorumu kopyalandı! ✨`);
    setTimeout(() => setCopiedZodiac(false), 3000);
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
            <span>Günün Sözü & Astroloji Rehberliği</span>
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
                    transition: 'all 0.22s ease',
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
          margin: '0 auto 3.5rem auto',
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
              {mainQuoteDate}
            </span>

            <span style={{
              fontSize: '0.75rem',
              background: 'rgba(157, 78, 221, 0.2)',
              color: '#d8b4fe',
              padding: '0.25rem 0.75rem',
              borderRadius: '20px',
              border: '1px solid rgba(157, 78, 221, 0.4)'
            }}>
              {mainQuoteTag}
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
            "{mainQuoteText}"
          </blockquote>

          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ color: 'var(--gold-primary)', fontWeight: 600, fontSize: '1.05rem' }}>
              {mainQuoteAuthor}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Baş Astrolog & Gökyüzü Rehberi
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
              onClick={handleCopyMainQuote}
              className="btn-gold-outline"
              style={{ fontSize: '0.85rem' }}
            >
              {copiedMain ? <Check size={16} color="#4ade80" /> : <Share2 size={16} />}
              {copiedMain ? 'Kopyalandı!' : 'Sözü Kopyala'}
            </button>

            {isEditingAllowed && (
              <button 
                onClick={() => {
                  setMainQuoteContentInput(dailyQuote.content);
                  setMainQuoteAuthorInput(dailyQuote.author);
                  setMainQuoteTagInput(dailyQuote.tag || 'Günün Sözü');
                  setIsEditingMainQuote(true);
                }}
                className="btn-primary"
                style={{ fontSize: '0.85rem', background: 'linear-gradient(135deg, #f3c642, #c49619)', color: '#070512', fontWeight: 700 }}
              >
                <Edit3 size={16} />
                Günün Sözünü Canlı Düzenle ✏️
              </button>
            )}
          </div>
        </div>

        {/* Admin Main Quote Inline Edit Modal */}
        {isEditingMainQuote && (
          <div className="modal-overlay" onClick={() => setIsEditingMainQuote(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '560px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 className="font-serif gradient-title" style={{ fontSize: '1.4rem', margin: 0 }}>
                  ✏️ Günün Kozmik Mesajını Düzenle
                </h3>
                <button onClick={() => setIsEditingMainQuote(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <Check size={18} />
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                updateDailyQuote({
                  content: mainQuoteContentInput,
                  author: mainQuoteAuthorInput,
                  tag: mainQuoteTagInput
                });
                setIsEditingMainQuote(false);
              }}>
                <div className="form-group">
                  <label className="form-label">Kozmik Mesaj Metni</label>
                  <textarea 
                    className="form-textarea"
                    rows={4}
                    value={mainQuoteContentInput}
                    onChange={e => setMainQuoteContentInput(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Yazar Adı / Unvan</label>
                    <input 
                      type="text"
                      className="form-input"
                      value={mainQuoteAuthorInput}
                      onChange={e => setMainQuoteAuthorInput(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Etiket / Kategori</label>
                    <input 
                      type="text"
                      className="form-input"
                      value={mainQuoteTagInput}
                      onChange={e => setMainQuoteTagInput(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button type="button" className="btn-secondary" onClick={() => setIsEditingMainQuote(false)} style={{ flex: 1, justifyContent: 'center' }}>
                    İptal
                  </button>
                  <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                    <Sparkles size={16} /> Yayınla & Kaydet
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 2. ZODIAC SELECTION AREA & DEDICATED HOROSCOPE CARD BELOW */}
        <div style={{ textAlign: 'center' }}>
          <div className="badge-gold" style={{ marginBottom: '1rem', padding: '0.4rem 1.25rem', display: 'inline-flex' }}>
            <Sparkles size={14} />
            <span>Burçlara Özel Günlük Yorumlar</span>
          </div>

          <h3 className="font-serif" style={{ fontSize: '1.6rem', color: '#fff', marginBottom: '0.5rem', fontWeight: 600 }}>
            Burcunuzu Seçin ve Günlük Kozmik Yorumunuzu Okuyun
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Aşağıdaki burç butonlarına tıklayarak seçtiğiniz burcun özel yorumunu hemen altında inceleyebilirsiniz.
          </p>

          {/* Zodiac Buttons Bar with Symbols */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.6rem',
            justifyContent: 'center',
            maxWidth: '960px',
            margin: '0 auto 2.25rem auto'
          }}>
            {ZODIAC_SIGNS.map(sign => {
              const isSelected = selectedSign === sign;
              const symbol = ZODIAC_DETAILS[sign]?.symbol || '✨';
              return (
                <button
                  key={sign}
                  onClick={() => setSelectedSign(sign)}
                  style={{
                    background: isSelected 
                      ? 'linear-gradient(135deg, #f3c642 0%, #c49619 100%)' 
                      : 'rgba(255, 255, 255, 0.05)',
                    color: isSelected ? '#070512' : 'var(--text-muted)',
                    fontWeight: isSelected ? 700 : 500,
                    border: isSelected ? 'none' : '1px solid rgba(255, 255, 255, 0.12)',
                    padding: '0.5rem 1.15rem',
                    borderRadius: '25px',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    transition: 'all 0.22s ease',
                    boxShadow: isSelected ? '0 4px 18px rgba(243, 198, 66, 0.35)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.color = '#fff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.currentTarget.style.color = 'var(--text-muted)';
                    }
                  }}
                >
                  <span style={{ fontSize: '1.05rem' }}>{symbol}</span>
                  <span>{sign}</span>
                </button>
              );
            })}
          </div>

          {/* DEDICATED ZODIAC HOROSCOPE CARD (Rendered DIRECTLY BELOW Zodiac Buttons) */}
          <div className="glass-card" style={{
            maxWidth: '920px',
            width: '100%',
            margin: '0 auto',
            padding: '2.25rem 2rem',
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(28, 20, 52, 0.9) 0%, rgba(14, 10, 30, 0.95) 100%)',
            border: '1.5px solid var(--border-gold)',
            borderRadius: '24px',
            boxShadow: '0 12px 35px rgba(0,0,0,0.5), 0 0 25px rgba(243, 198, 66, 0.15)',
            transition: 'all 0.3s ease'
          }}>
            {/* Header Badge with Zodiac Symbol */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{
                fontSize: '1.85rem',
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #f3c642, #9d4edd)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#070512',
                boxShadow: '0 0 20px rgba(243, 198, 66, 0.45)'
              }}>
                {ZODIAC_DETAILS[selectedSign]?.symbol || '✨'}
              </div>
              <h3 className="font-serif gradient-title" style={{ fontSize: '1.75rem', margin: 0, fontWeight: 700 }}>
                {selectedSign === 'Tüm Burçlar' ? '✨ Tüm Burçlar İçin Kozmik Etkiler' : `${selectedSign} Burcu Günlük Kozmik Yorumu`}
              </h3>
            </div>

            {/* Horoscope Text */}
            <blockquote className="font-serif" style={{
              fontSize: '1.2rem',
              lineHeight: 1.65,
              color: '#fff',
              fontStyle: 'italic',
              maxWidth: '780px',
              margin: '0 auto 1.75rem auto',
              padding: '0 1rem'
            }}>
              "{activeMessageData.quote}"
            </blockquote>

            {/* Zodiac Focus, Lucky Color & Lucky Number Badges */}
            {selectedSign !== 'Tüm Burçlar' && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '0.85rem',
                flexWrap: 'wrap',
                marginBottom: '1.75rem',
                fontSize: '0.85rem'
              }}>
                <span style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  padding: '0.45rem 1rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: 'var(--text-muted)'
                }}>
                  🎯 Odak: <strong style={{ color: '#fff' }}>{activeMessageData.focus}</strong>
                </span>

                <span style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  padding: '0.45rem 1rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: 'var(--text-muted)'
                }}>
                  🎨 Uğurlu Rengi: <strong style={{ color: 'var(--gold-primary)' }}>{activeMessageData.luckyColor}</strong>
                </span>

                <span style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  padding: '0.45rem 1rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: 'var(--text-muted)'
                }}>
                  🔢 Şanslı Sayısı: <strong style={{ color: '#d8b4fe' }}>{activeMessageData.luckyNumber}</strong>
                </span>
              </div>
            )}

            {/* Zodiac Horoscope Actions */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              paddingTop: '1.25rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <button 
                onClick={handleCopyZodiacQuote}
                className="btn-gold-outline"
                style={{ fontSize: '0.85rem', padding: '0.55rem 1.35rem' }}
              >
                {copiedZodiac ? <Check size={16} color="#4ade80" /> : <Share2 size={16} />}
                {copiedZodiac ? 'Kopyalandı!' : `${selectedSign} Yorumunu Kopyala`}
              </button>

              <button 
                onClick={() => setIsInstagramModalOpen(true)}
                className="btn-secondary"
                style={{ fontSize: '0.85rem', padding: '0.55rem 1.35rem' }}
              >
                <InstagramIcon size={16} />
                Görsel Oluştur
              </button>

              {isEditingAllowed && (
                <button 
                  onClick={() => {
                    setEditingZodiacSign(selectedSign);
                    setEditZodiacQuote(activeMessageData.quote);
                    setEditZodiacFocus(activeMessageData.focus);
                    setEditZodiacColor(activeMessageData.luckyColor);
                    setEditZodiacNumber(activeMessageData.luckyNumber);
                  }}
                  className="btn-primary"
                  style={{ fontSize: '0.85rem', padding: '0.55rem 1.35rem', background: 'linear-gradient(135deg, #f3c642, #c49619)', color: '#070512', fontWeight: 700 }}
                >
                  <Edit3 size={16} />
                  Burç Yorumunu Canlı Düzenle ✏️
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Admin Zodiac Edit Modal */}
      {editingZodiacSign && (
        <div className="modal-overlay" onClick={() => setEditingZodiacSign(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 className="font-serif gradient-title" style={{ fontSize: '1.4rem', margin: 0 }}>
                🔮 {editingZodiacSign} Burcu Günlük Yorumunu Düzenle
              </h3>
              <button onClick={() => setEditingZodiacSign(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <Check size={18} />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              updateZodiacMessage(editingZodiacSign, {
                quote: editZodiacQuote,
                focus: editZodiacFocus,
                luckyColor: editZodiacColor,
                luckyNumber: Number(editZodiacNumber)
              });
              setEditingZodiacSign(null);
            }}>
              <div className="form-group">
                <label className="form-label">Günlük Yorum Metni</label>
                <textarea 
                  className="form-textarea"
                  rows={4}
                  value={editZodiacQuote}
                  onChange={e => setEditZodiacQuote(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Günün Odak Noktası</label>
                <input 
                  type="text"
                  className="form-input"
                  value={editZodiacFocus}
                  onChange={e => setEditZodiacFocus(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Uğurlu Rengi</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={editZodiacColor}
                    onChange={e => setEditZodiacColor(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Şanslı Sayısı</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={editZodiacNumber}
                    onChange={e => setEditZodiacNumber(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setEditingZodiacSign(null)} style={{ flex: 1, justifyContent: 'center' }}>
                  İptal
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  <Sparkles size={16} /> Güncelle ve Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <InstagramShareModal 
        isOpen={isInstagramModalOpen}
        onClose={() => setIsInstagramModalOpen(false)}
        quote={quoteForInstagram}
      />
    </>
  );
};


