import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Edit3, CheckCircle2, Sparkles } from 'lucide-react';

export const AdminBar: React.FC = () => {
  const { isGoogleAdmin, isInlineEditing, setIsInlineEditing, showToast, currentUser } = useApp();

  if (!isGoogleAdmin) return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(157, 78, 221, 0.95) 0%, rgba(99, 40, 150, 0.95) 100%)',
      backdropFilter: 'blur(10px)',
      color: '#fff',
      padding: '0.5rem clamp(1.25rem, 4vw, 4rem)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontSize: '0.85rem',
      fontWeight: 600,
      borderBottom: '1px solid rgba(243, 198, 66, 0.4)',
      boxShadow: '0 4px 20px rgba(157, 78, 221, 0.3)',
      zIndex: 101,
      position: 'relative'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <ShieldCheck size={18} color="var(--gold-primary)" />
        <span>Yönetici Canlı Düzenleme Modu ({currentUser?.name || 'Admin'})</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={() => {
            const nextState = !isInlineEditing;
            setIsInlineEditing(nextState);
            showToast(nextState ? '✏️ Canlı Düzenleme Modu Açıldı' : '🔒 Canlı Düzenleme Modu Kapatıldı');
          }}
          style={{
            background: isInlineEditing ? 'var(--gold-primary)' : 'rgba(255,255,255,0.15)',
            color: isInlineEditing ? '#070512' : '#fff',
            border: 'none',
            padding: '0.35rem 0.9rem',
            borderRadius: '20px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            transition: 'all 0.2s ease'
          }}
        >
          <Edit3 size={14} />
          {isInlineEditing ? 'Düzenleme Modu: AÇIK ✏️' : 'Düzenleme Modu: KAPALI 🔒'}
        </button>

        {isInlineEditing && (
          <span style={{ fontSize: '0.78rem', color: '#f3c642', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Sparkles size={13} />
            Metinlerin veya Kartların Üzerine Tıklayarak Düzenleyin
          </span>
        )}
      </div>
    </div>
  );
};
