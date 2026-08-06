import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles, Mail, Clock, ShieldCheck, CreditCard, Copy, ExternalLink, Edit3, Check, X } from 'lucide-react';

const WhatsAppIcon: React.FC<{ size?: number; color?: string }> = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

export const ContactPage: React.FC = () => {
  const { 
    contactConfig, 
    astrologerProfile, 
    paymentConfig, 
    showToast,
    isGoogleAdmin,
    isInlineEditing,
    updatePaymentConfig,
    updateContactConfig,
    updateAstrologerProfile
  } = useApp();

  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [bankNameInput, setBankNameInput] = useState(paymentConfig.bankName);
  const [accountHolderInput, setAccountHolderInput] = useState(paymentConfig.accountHolder);
  const [ibanInput, setIbanInput] = useState(paymentConfig.iban);
  const [paymentInstructionsInput, setPaymentInstructionsInput] = useState(paymentConfig.paymentInstructions);

  const [isEditingContact, setIsEditingContact] = useState(false);
  const [emailInput, setEmailInput] = useState(contactConfig.email);
  const [whatsappInput, setWhatsappInput] = useState(contactConfig.whatsappNumber);
  const [workingHoursInput, setWorkingHoursInput] = useState(contactConfig.workingHours);

  const formattedWhatsapp = contactConfig.whatsappNumber.replace(/[^0-9]/g, '');
  const WHATSAPP_LINK = `https://wa.me/${formattedWhatsapp}`;
  const INSTAGRAM_LINK = `https://www.instagram.com/${contactConfig.instagramUsername.replace('@', '')}/`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} kopyalandı! ✨`);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaymentConfig({
      bankName: bankNameInput,
      accountHolder: accountHolderInput,
      iban: ibanInput,
      paymentInstructions: paymentInstructionsInput
    });
    setIsEditingPayment(false);
    showToast('✨ Banka & IBAN bilgileri canlı olarak güncellendi!');
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    updateContactConfig({
      email: emailInput,
      whatsappNumber: whatsappInput,
      workingHours: workingHoursInput
    });
    setIsEditingContact(false);
    showToast('✨ İletişim bilgileri canlı olarak güncellendi!');
  };

  return (
    <div style={{ minHeight: '80vh', padding: '3rem clamp(1.25rem, 4vw, 4rem) 5rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
        <div className="badge-gold" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>
          <Sparkles size={14} />
          <span>İletişim & Danışmanlık</span>
        </div>
        <h1 className="font-serif gradient-title" style={{ fontSize: 'clamp(2rem, 3.5vw, 3.2rem)', fontWeight: 700, margin: 0 }}>
          Gökyüzünün Rehberliğinde İletişime Geçin
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginTop: '0.75rem', maxWidth: '650px', margin: '0.75rem auto 0' }}>
          Astroloji danışmanlıkları, harita analizi ve sorularınız için bizimle doğrudan iletişime geçebilirsiniz.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Astrologer Profile & Contact Card */}
        <div className="glass-card" style={{ padding: '2.25rem', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative' }}>
          {isGoogleAdmin && isInlineEditing && (
            <button
              onClick={() => setIsEditingContact(!isEditingContact)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'rgba(243, 198, 66, 0.15)',
                color: 'var(--gold-primary)',
                border: '1px solid var(--gold-primary)',
                padding: '0.35rem 0.75rem',
                borderRadius: '20px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <Edit3 size={13} /> {isEditingContact ? 'Kapat' : 'Canlı Düzenle'}
            </button>
          )}

          {isEditingContact ? (
            <form onSubmit={handleSaveContact} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h4 style={{ color: 'var(--gold-primary)', margin: 0 }}>✏️ İletişim Bilgilerini Düzenle</h4>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>E-Posta</label>
                <input className="form-input" value={emailInput} onChange={e => setEmailInput(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>WhatsApp Numarası</label>
                <input className="form-input" value={whatsappInput} onChange={e => setWhatsappInput(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Çalışma Saatleri</label>
                <input className="form-input" value={workingHoursInput} onChange={e => setWorkingHoursInput(e.target.value)} required />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, padding: '0.5rem' }}>
                  <Check size={16} /> Kaydet
                </button>
                <button type="button" onClick={() => setIsEditingContact(false)} className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                  <X size={16} /> İptal
                </button>
              </div>
            </form>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', overflow: 'hidden', border: '2.5px solid var(--gold-primary)', boxShadow: '0 0 20px rgba(243, 198, 66, 0.3)' }}>
                  <img src={astrologerProfile.avatar} alt={astrologerProfile.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <h3 className="font-serif gradient-title" style={{ fontSize: '1.45rem', margin: 0, fontWeight: 700 }}>
                    {astrologerProfile.name}
                  </h3>
                  <p style={{ color: 'var(--gold-primary)', fontSize: '0.9rem', margin: '0.25rem 0 0', fontWeight: 600 }}>
                    {astrologerProfile.title}
                  </p>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {astrologerProfile.experienceYears}+ Yıl Deneyim • {astrologerProfile.totalConsultations.toLocaleString('tr-TR')}+ Danışmanlık
                  </span>
                </div>
              </div>

              <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', lineHeight: 1.6, fontStyle: 'italic', background: 'rgba(255,255,255,0.03)', padding: '1rem 1.25rem', borderRadius: '14px', borderLeft: '3px solid var(--gold-primary)' }}>
                "{astrologerProfile.bio}"
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(243, 198, 66, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={20} color="var(--gold-primary)" />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>E-Posta İletişim</div>
                    <a href={`mailto:${contactConfig.email}`} style={{ color: '#fff', fontWeight: 600, textDecoration: 'none' }}>
                      {contactConfig.email}
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(157, 78, 221, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={20} color="#d8b4fe" />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Çalışma Saatleri</div>
                    <div style={{ color: '#fff', fontWeight: 600 }}>{contactConfig.workingHours || 'Pazartesi - Cumartesi: 10:00 - 19:00'}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    flex: 1,
                    padding: '0.85rem 1.25rem',
                    borderRadius: '30px',
                    background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
                    color: '#fff',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.6rem',
                    fontSize: '0.95rem',
                    boxShadow: '0 4px 15px rgba(37, 211, 102, 0.3)'
                  }}
                >
                  <WhatsAppIcon size={18} />
                  WhatsApp Hızlı Destek
                </a>

                <a
                  href={INSTAGRAM_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '0.85rem 1.25rem',
                    borderRadius: '30px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#fff',
                    fontWeight: 600,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    fontSize: '0.9rem'
                  }}
                >
                  Instagram @{contactConfig.instagramUsername.replace('@', '')}
                  <ExternalLink size={14} />
                </a>
              </div>
            </>
          )}
        </div>

        {/* Bank & Payment Info Card */}
        <div className="glass-card" style={{ padding: '2.25rem', borderRadius: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}>
          {isGoogleAdmin && isInlineEditing && (
            <button
              onClick={() => setIsEditingPayment(!isEditingPayment)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'rgba(243, 198, 66, 0.15)',
                color: 'var(--gold-primary)',
                border: '1px solid var(--gold-primary)',
                padding: '0.35rem 0.75rem',
                borderRadius: '20px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <Edit3 size={13} /> {isEditingPayment ? 'Kapat' : 'Canlı Düzenle'}
            </button>
          )}

          {isEditingPayment ? (
            <form onSubmit={handleSavePayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h4 style={{ color: 'var(--gold-primary)', margin: 0 }}>💳 Banka & IBAN Bilgilerini Düzenle</h4>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Banka Adı</label>
                <input className="form-input" value={bankNameInput} onChange={e => setBankNameInput(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hesap Sahibi</label>
                <input className="form-input" value={accountHolderInput} onChange={e => setAccountHolderInput(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>IBAN Numarası</label>
                <input className="form-input" value={ibanInput} onChange={e => setIbanInput(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ödeme Talimatı</label>
                <textarea className="form-input" value={paymentInstructionsInput} onChange={e => setPaymentInstructionsInput(e.target.value)} rows={2} required />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, padding: '0.5rem' }}>
                  <Check size={16} /> Kaydet
                </button>
                <button type="button" onClick={() => setIsEditingPayment(false)} className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                  <X size={16} /> İptal
                </button>
              </div>
            </form>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(243, 198, 66, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CreditCard size={22} color="var(--gold-primary)" />
                </div>
                <div>
                  <h3 className="font-serif" style={{ fontSize: '1.35rem', margin: 0, fontWeight: 700, color: '#fff' }}>
                    Banka & Havale / EFT Bilgileri
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Randevu ödemeleri için resmi banka hesabı</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Banka Adı</span>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: '1.05rem', marginTop: '2px' }}>{paymentConfig.bankName}</div>
                </div>

                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Hesap Sahibi</span>
                  <div style={{ color: 'var(--gold-primary)', fontWeight: 700, fontSize: '1rem', marginTop: '2px' }}>{paymentConfig.accountHolder}</div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>IBAN Numarası</span>
                    <button
                      onClick={() => copyToClipboard(paymentConfig.iban, 'IBAN')}
                      style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}
                    >
                      <Copy size={13} /> Kopyala
                    </button>
                  </div>
                  <div style={{ color: '#fff', fontFamily: 'monospace', fontSize: '1rem', fontWeight: 700, letterSpacing: '0.5px', background: 'rgba(0,0,0,0.3)', padding: '0.6rem 0.85rem', borderRadius: '8px', border: '1px dashed rgba(243, 198, 66, 0.4)' }}>
                    {paymentConfig.iban}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <strong style={{ color: '#fff' }}>Ödeme Talimatı:</strong> {paymentConfig.paymentInstructions}
              </div>
            </div>
          )}

          <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--gold-primary)' }}>
            <ShieldCheck size={16} />
            <span>Resmi Astromeyra Hizmet Hesabıdır. Güvenli Ödeme Garantisi.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
