import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { DailyQuote } from '../types';
import { X, Download, Share2, Sparkles, Check, Image as ImageIcon } from 'lucide-react';

const InstagramIcon: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

interface InstagramShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  quote: DailyQuote;
}

export const InstagramShareModal: React.FC<InstagramShareModalProps> = ({ isOpen, onClose, quote }) => {
  const { showToast } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [format, setFormat] = useState<'story' | 'post'>('story'); // story: 1080x1920, post: 1080x1080
  const [theme, setTheme] = useState<'cosmic' | 'gold' | 'minimal'>('cosmic');
  const [copiedCaption, setCopiedCaption] = useState(false);

  useEffect(() => {
    if (isOpen) {
      renderCanvas();
    }
  }, [isOpen, quote, format, theme]);

  if (!isOpen) return null;

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = format === 'story' ? 1080 : 1080;
    const height = format === 'story' ? 1920 : 1080;
    canvas.width = width;
    canvas.height = height;

    // 1. Draw Background
    if (theme === 'cosmic') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#0c0728');
      grad.addColorStop(0.5, '#190e3d');
      grad.addColorStop(1, '#05030d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Star particles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      for (let i = 0; i < 120; i++) {
        const x = (Math.sin(i * 99) * 0.5 + 0.5) * width;
        const y = (Math.cos(i * 33) * 0.5 + 0.5) * height;
        const r = (i % 3) + 1;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer Gold Frame
      ctx.strokeStyle = 'rgba(243, 198, 66, 0.4)';
      ctx.lineWidth = 12;
      ctx.strokeRect(40, 40, width - 80, height - 80);

      // Inner subtle border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 2;
      ctx.strokeRect(55, 55, width - 110, height - 110);
    } else if (theme === 'gold') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#2d1e08');
      grad.addColorStop(0.5, '#120b02');
      grad.addColorStop(1, '#211504');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#f3c642';
      ctx.lineWidth = 14;
      ctx.strokeRect(40, 40, width - 80, height - 80);
    } else {
      // Minimal Dark
      ctx.fillStyle = '#090714';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(157, 78, 221, 0.5)';
      ctx.lineWidth = 8;
      ctx.strokeRect(40, 40, width - 80, height - 80);
    }

    // 2. Draw Top Branding Logo
    const topY = format === 'story' ? 260 : 160;
    
    // Moon Circle Glow
    ctx.save();
    ctx.shadowColor = '#f3c642';
    ctx.shadowBlur = 30;
    ctx.fillStyle = 'linear-gradient(135deg, #f3c642, #9d4edd)';
    ctx.beginPath();
    ctx.arc(width / 2, topY, 45, 0, Math.PI * 2);
    ctx.fillStyle = '#f3c642';
    ctx.fill();
    ctx.restore();

    // Crescent Moon Symbol in center
    ctx.fillStyle = '#070512';
    ctx.font = '50px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌙', width / 2, topY);

    // Title & Subtitle
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px Cormorant Garamond, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ASTROMEYRA', width / 2, topY + 90);

    ctx.fillStyle = '#f3c642';
    ctx.font = '600 24px sans-serif';
    ctx.letterSpacing = '4px';
    ctx.fillText('ASTROLOJİ & KOZMİK REHBERLİK', width / 2, topY + 135);

    // Date Badge
    const dateY = topY + 190;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(width / 2 - 160, dateY - 24, 320, 48, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243, 198, 66, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '500 24px sans-serif';
    ctx.fillText(`✦ ${quote.date}`, width / 2, dateY);

    // 3. Draw Quotation Mark Icon
    const quoteStartY = format === 'story' ? dateY + 160 : dateY + 120;
    ctx.fillStyle = 'rgba(243, 198, 66, 0.25)';
    ctx.font = 'bold 120px serif';
    ctx.fillText('“', width / 2, quoteStartY);

    // 4. Wrap Quote Text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 46px Georgia, Cormorant Garamond, serif';
    const maxTextWidth = width - 240;
    const words = quote.content.split(' ');
    let line = '';
    const lines: string[] = [];

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxTextWidth && i > 0) {
        lines.push(line.trim());
        line = words[i] + ' ';
      } else {
        line = testLine;
      }
    }
    lines.push(line.trim());

    // Render Quote Lines
    const lineHeight = 66;
    let currentY = quoteStartY + 70;
    lines.forEach((l) => {
      ctx.fillText(`"${l}"`, width / 2, currentY);
      currentY += lineHeight;
    });

    // 5. Draw Signature & Zodiac Tag
    const footerY = format === 'story' ? height - 260 : currentY + 90;

    // Zodiac Focus Tag
    if (quote.zodiacSign) {
      ctx.fillStyle = 'rgba(157, 78, 221, 0.3)';
      ctx.beginPath();
      ctx.roundRect(width / 2 - 180, footerY - 70, 360, 44, 20);
      ctx.fill();
      ctx.strokeStyle = '#9d4edd';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#d8b4fe';
      ctx.font = '600 22px sans-serif';
      ctx.fillText(`Odak Burç: ${quote.zodiacSign}`, width / 2, footerY - 48);
    }

    // Author Name
    ctx.fillStyle = '#f3c642';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillText(quote.author || 'Meyra Yıldız - Baş Astrolog', width / 2, footerY);

    // Instagram Tag / Website Link
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '400 22px sans-serif';
    ctx.fillText('@astromeyra ✦ www.astromeyra.com', width / 2, footerY + 45);
  };

  const handleDownloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `Astromeyra_Gunun_Sozu_${format}_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Görsel başarıyla indirildi! Instagram Hikaye veya Gönderi olarak paylaşabilirsiniz 📸');
  };

  const handleCopyCaption = () => {
    const caption = `✨ Günün Kozmik Mesajı (${quote.date}) ✨\n\n"${quote.content}"\n\n— ${quote.author}\nOdak Burç: ${quote.zodiacSign || 'Tüm Burçlar'}\n\n🔮 Kişisel doğum haritanız ve detaylı danışmanlık için profilimizdeki linkten randevunuzu oluşturun!\n\n#astromeyra #astroloji #gününsözü #burçlar #doğumharitası #astrolojidanışmanlığı`;
    navigator.clipboard.writeText(caption);
    setCopiedCaption(true);
    showToast('Instagram açıklama metni ve etiketleri kopyalandı! 📋');
    setTimeout(() => setCopiedCaption(false), 3000);
  };

  const handleOpenInstagram = () => {
    handleCopyCaption();
    window.open('https://www.instagram.com/', '_blank');
  };

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], 'astromeyra_gunun_sozu.png', { type: 'image/png' });

        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Astromeyra Günün Sözü',
            text: `"${quote.content}" - ${quote.author}`,
            files: [file]
          });
        } else {
          handleDownloadImage();
        }
      });
    } catch {
      handleDownloadImage();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '820px', width: '95%', maxHeight: '92vh', overflowY: 'auto' }}>
        {/* Close Button */}
        <button 
          onClick={onClose}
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
            justifyContent: 'center'
          }}
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div className="badge-gold" style={{ marginBottom: '0.5rem' }}>
            <InstagramIcon size={14} />
            <span>Instagram Görsel Paylaşım Oluşturucu</span>
          </div>
          <h2 className="font-serif gradient-title" style={{ fontSize: '1.75rem' }}>
            Günün Sözünü Instagram'da Paylaşın
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Yüksek çözünürlüklü estetik görselinizi tek tıkla indirin ve Instagram Hikaye veya Gönderi olarak yayınlayın.
          </p>
        </div>

        {/* Main Grid: Controls & Canvas Preview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.75rem', alignItems: 'start' }}>
          {/* Canvas Live Preview */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.4)',
            padding: '1.25rem',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <canvas 
              ref={canvasRef}
              style={{
                width: '100%',
                maxHeight: '480px',
                objectFit: 'contain',
                borderRadius: '12px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.6)'
              }}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--gold-primary)', marginTop: '0.75rem', fontWeight: 600 }}>
              ✦ Canlı Yüksek Çözünürlük (1080 HD Canvas Önizleme)
            </span>
          </div>

          {/* Controls & Share Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Format Selector */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '1rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <label className="form-label" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ImageIcon size={14} color="var(--gold-primary)" />
                Görsel Formatı Seçin
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setFormat('story')}
                  style={{
                    background: format === 'story' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.06)',
                    color: format === 'story' ? '#000' : '#fff',
                    fontWeight: format === 'story' ? 700 : 500,
                    border: 'none',
                    padding: '0.6rem',
                    borderRadius: '10px',
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Hikaye (9:16)
                </button>

                <button
                  type="button"
                  onClick={() => setFormat('post')}
                  style={{
                    background: format === 'post' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.06)',
                    color: format === 'post' ? '#000' : '#fff',
                    fontWeight: format === 'post' ? 700 : 500,
                    border: 'none',
                    padding: '0.6rem',
                    borderRadius: '10px',
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Gönderi (1:1)
                </button>
              </div>
            </div>

            {/* Theme Selector */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '1rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <label className="form-label" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={14} color="var(--purple-accent)" />
                Görsel Teması
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <button
                  type="button"
                  onClick={() => setTheme('cosmic')}
                  style={{
                    background: theme === 'cosmic' ? 'rgba(157, 78, 221, 0.25)' : 'rgba(255,255,255,0.04)',
                    color: theme === 'cosmic' ? '#d8b4fe' : '#fff',
                    border: theme === 'cosmic' ? '1px solid #9d4edd' : '1px solid rgba(255,255,255,0.08)',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '10px',
                    fontSize: '0.85rem',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  🌌 Kozmik Gece Teması (Yıldızlı Mor)
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('gold')}
                  style={{
                    background: theme === 'gold' ? 'rgba(243, 198, 66, 0.2)' : 'rgba(255,255,255,0.04)',
                    color: theme === 'gold' ? 'var(--gold-primary)' : '#fff',
                    border: theme === 'gold' ? '1px solid var(--gold-primary)' : '1px solid rgba(255,255,255,0.08)',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '10px',
                    fontSize: '0.85rem',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  ✨ Premium Altın Çerçeve
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('minimal')}
                  style={{
                    background: theme === 'minimal' ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.04)',
                    color: '#fff',
                    border: theme === 'minimal' ? '1px solid #fff' : '1px solid rgba(255,255,255,0.08)',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '10px',
                    fontSize: '0.85rem',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  🖤 Mistik Minimal Koyu
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.5rem' }}>
              <button 
                onClick={handleDownloadImage}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', fontSize: '0.95rem' }}
              >
                <Download size={18} />
                HD Görseli İndir (Instagram'a Yükle)
              </button>

              <button 
                onClick={handleOpenInstagram}
                className="btn-gold-outline"
                style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', fontSize: '0.9rem', background: 'linear-gradient(135deg, rgba(225, 48, 108, 0.2), rgba(225, 48, 108, 0.05))', borderColor: '#e1306c' }}
              >
                <InstagramIcon size={18} color="#e1306c" />
                {copiedCaption ? <Check size={18} color="#4ade80" /> : null}
                Instagram'ı Aç & Metni Kopyala
              </button>

              <button 
                onClick={handleNativeShare}
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.7rem', fontSize: '0.85rem' }}
              >
                <Share2 size={16} />
                Doğrudan Cihazda Paylaş
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
