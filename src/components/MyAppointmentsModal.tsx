import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { X, Calendar, Clock, Sparkles, Plus, MessageSquare, Send, Copy, Check, CreditCard, ShieldCheck, Trash2 } from 'lucide-react';

export const MyAppointmentsModal: React.FC = () => {
  const { 
    currentUser, 
    isAdmin,
    appointments, 
    messages,
    registeredUsers,
    sendMessage,
    markMessageAsRead,
    deleteConversation,
    isMyAppointmentsOpen, 
    setIsMyAppointmentsOpen, 
    setIsAppointmentModalOpen,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'appointments' | 'messages'>('appointments');
  const [filterStatus, setFilterStatus] = useState<'Tümü' | 'Beklemede' | 'Onaylananlar' | 'İptal Edildi'>('Tümü');
  const [replyText, setReplyText] = useState('');
  const [copiedIbanId, setCopiedIbanId] = useState<string | null>(null);

  const userAppointments = useMemo(() => {
    if (!currentUser) return [];
    if (isAdmin) {
      // Admin view: show all active/upcoming appointments (Onaylandı & Beklemede)
      return appointments.filter(a => a.status === 'Onaylandı' || a.status === 'Beklemede');
    }
    // Normal user view: show own appointments
    return appointments.filter(a => (a.clientEmail || '').toLowerCase() === (currentUser.email || '').toLowerCase());
  }, [currentUser, isAdmin, appointments]);

  const filteredAppointments = userAppointments.filter(apt => {
    if (filterStatus === 'Beklemede') return apt.status === 'Beklemede';
    if (filterStatus === 'Onaylananlar') return apt.status === 'Onaylandı' || apt.status === 'Tamamlandı';
    if (filterStatus === 'İptal Edildi') return apt.status === 'İptal Edildi';
    return true;
  });

  const userMessages = useMemo(() => {
    if (!currentUser?.email) return [];
    const myEmail = currentUser.email.toLowerCase();
    return messages.filter(m => 
      (m.receiverEmail && m.receiverEmail.toLowerCase() === myEmail) ||
      (m.senderEmail && m.senderEmail.toLowerCase() === myEmail)
    );
  }, [currentUser, messages]);

  const [selectedPartnerEmail, setSelectedPartnerEmail] = useState<string | null>(null);

  // Group user messages by counterpart email
  const userChatGroups = useMemo(() => {
    if (!currentUser?.email) return [];
    const myEmail = currentUser.email.toLowerCase();

    const groupsMap: Record<string, {
      partnerEmail: string;
      partnerName: string;
      partnerAvatar: string;
      messages: typeof messages;
      unreadCount: number;
      lastMessage?: typeof messages[0];
    }> = {};

    userMessages.forEach(msg => {
      if (!msg || !msg.senderEmail || !msg.receiverEmail) return;
      const senderEmailLower = msg.senderEmail.toLowerCase();
      const receiverEmailLower = msg.receiverEmail.toLowerCase();
      const isCurrentUserSender = senderEmailLower === myEmail;
      
      const partnerEmail = isCurrentUserSender ? receiverEmailLower : senderEmailLower;
      const partnerName = isCurrentUserSender ? (msg.receiverName || msg.receiverEmail) : (msg.senderName || msg.senderEmail);

      if (!groupsMap[partnerEmail]) {
        const regUser = registeredUsers.find(u => (u.email || '').toLowerCase() === partnerEmail);
        const isPartnerAdmin = partnerEmail.includes('admin');
        const avatar = regUser?.avatar || (isPartnerAdmin ? '/astrologer_meyra.png' : `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(partnerEmail)}`);

        groupsMap[partnerEmail] = {
          partnerEmail,
          partnerName,
          partnerAvatar: avatar,
          messages: [],
          unreadCount: 0
        };
      }

      groupsMap[partnerEmail].messages.push(msg);

      if (!msg.isRead && !isCurrentUserSender) {
        groupsMap[partnerEmail].unreadCount += 1;
      }
    });

    return Object.values(groupsMap).map(group => {
      const sortedMessages = [...group.messages].sort((a, b) => (a.id || '').localeCompare(b.id || ''));
      return {
        ...group,
        messages: sortedMessages,
        lastMessage: sortedMessages[sortedMessages.length - 1]
      };
    }).sort((a, b) => (b.lastMessage?.id || '').localeCompare(a.lastMessage?.id || ''));
  }, [currentUser, userMessages, registeredUsers]);

  const activeChatGroup = useMemo(() => {
    if (userChatGroups.length === 0) return null;
    const found = selectedPartnerEmail 
      ? userChatGroups.find(g => (g.partnerEmail || '').toLowerCase() === selectedPartnerEmail.toLowerCase())
      : null;
    return found || userChatGroups[0];
  }, [selectedPartnerEmail, userChatGroups]);

  const unreadCount = currentUser
    ? messages.filter(m => (m.receiverEmail || '').toLowerCase() === currentUser.email.toLowerCase() && !m.isRead).length
    : 0;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !currentUser) return;

    const targetPartnerEmail = activeChatGroup?.partnerEmail || (currentUser.email.includes('admin') ? 'selin.aksoy@gmail.com' : 'admin@astromeyra.com');
    const targetPartnerName = activeChatGroup?.partnerName || (currentUser.email.includes('admin') ? 'Selin Aksoy' : 'Meyra Yıldız (Admin)');

    sendMessage({
      senderEmail: currentUser.email,
      senderName: currentUser.name,
      receiverEmail: targetPartnerEmail,
      receiverName: targetPartnerName,
      content: replyText.trim()
    });

    setReplyText('');
  };

  const handleCopyIban = (ibanText: string, msgId: string) => {
    navigator.clipboard.writeText(ibanText);
    setCopiedIbanId(msgId);
    showToast('IBAN bilgisi panoya kopyalandı! 📋');
    setTimeout(() => setCopiedIbanId(null), 3000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Onaylandı':
        return <span style={{ background: 'rgba(74, 222, 128, 0.15)', color: '#4ade80', border: '1px solid rgba(74, 222, 128, 0.3)', padding: '0.2rem 0.65rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>Onaylandı ✓</span>;
      case 'Tamamlandı':
        return <span style={{ background: 'rgba(157, 78, 221, 0.15)', color: '#d8b4fe', border: '1px solid rgba(157, 78, 221, 0.3)', padding: '0.2rem 0.65rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>Tamamlandı ✨</span>;
      case 'İptal Edildi':
        return <span style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '0.2rem 0.65rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>İptal Edildi</span>;
      default:
        return <span style={{ background: 'rgba(243, 198, 66, 0.15)', color: '#f3c642', border: '1px solid rgba(243, 198, 66, 0.3)', padding: '0.2rem 0.65rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>Onay Bekliyor ⏳</span>;
    }
  };

  if (!isMyAppointmentsOpen) return null;

  return (
    <div className="modal-overlay" onClick={() => setIsMyAppointmentsOpen(false)}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: activeTab === 'messages' ? '880px' : '680px', 
          width: '95%', 
          maxHeight: '90vh',
          height: activeTab === 'messages' ? '640px' : 'auto',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          padding: '1.75rem',
          transition: 'all 0.25s ease'
        }}
      >
        {/* Close Button */}
        <button 
          onClick={() => setIsMyAppointmentsOpen(false)}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255, 255, 255, 0.08)',
            border: 'none',
            color: 'var(--text-muted)',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <X size={16} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div className="badge-gold" style={{ marginBottom: '0.5rem' }}>
            <Sparkles size={14} />
            <span>Kişisel Kullanıcı Paneli</span>
          </div>
          <h2 className="font-serif gradient-title" style={{ fontSize: '1.8rem' }}>
            Randevularım & Mesaj Kutum
          </h2>
          {currentUser && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Hesap: <strong style={{ color: '#fff' }}>{currentUser.email}</strong>
            </p>
          )}
        </div>

        {/* Navigation Tabs (Randevularım vs. Mesajlarım) */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('appointments')}
            style={{
              flex: 1,
              padding: '0.65rem 1rem',
              borderRadius: '12px',
              border: 'none',
              background: activeTab === 'appointments' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'appointments' ? '#000' : '#fff',
              fontWeight: activeTab === 'appointments' ? 700 : 500,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <Calendar size={18} />
            Randevularım ({userAppointments.length})
          </button>

          <button
            onClick={() => {
              setActiveTab('messages');
              userMessages.forEach(m => {
                if (m.receiverEmail.toLowerCase() === currentUser?.email.toLowerCase() && !m.isRead) {
                  markMessageAsRead(m.id);
                }
              });
            }}
            style={{
              flex: 1,
              padding: '0.65rem 1rem',
              borderRadius: '12px',
              border: 'none',
              background: activeTab === 'messages' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'messages' ? '#000' : '#fff',
              fontWeight: activeTab === 'messages' ? 700 : 500,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              position: 'relative'
            }}
          >
            <MessageSquare size={18} />
            Mesajlarım & IBAN
            {unreadCount > 0 && (
              <span style={{
                background: '#ef4444',
                color: '#fff',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.72rem',
                fontWeight: 800
              }}>
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: RANDEVULARIM */}
        {activeTab === 'appointments' && (
          <div>
            {userAppointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '14px', border: '1px border-dashed rgba(255,255,255,0.08)' }}>
                <Calendar size={42} color="var(--text-muted)" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '0.5rem' }}>
                  {isAdmin ? 'Henüz Zamanı Gelmemiş Randevu Bulunmuyor' : 'Henüz Randevunuz Bulunmuyor'}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                  {isAdmin 
                    ? 'Danışanlar tarafından onaylanmış ve zamanı bekleyen aktif randevu bulunmamaktadır.'
                    : 'Astroloji danışmanlık hizmetlerimizden birini seçerek ilk randevunuzu kolayca oluşturabilirsiniz.'}
                </p>
                {!isAdmin && (
                  <button 
                    onClick={() => {
                      setIsMyAppointmentsOpen(false);
                      setIsAppointmentModalOpen(true);
                    }}
                    className="btn-primary"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <Plus size={16} />
                    Yeni Randevu Oluştur
                  </button>
                )}
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '340px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                  {filteredAppointments.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      Seçilen durum filtresine uygun randevu bulunamadı.
                    </div>
                  ) : (
                    filteredAppointments.map(apt => (
                      <div 
                        key={apt.id}
                        style={{
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '14px',
                          padding: '1.25rem',
                          transition: 'var(--transition)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                          <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--gold-primary)', fontWeight: 600 }}>
                              Kod: {apt.id} {isAdmin && apt.clientName && `• Danışan: ${apt.clientName}`}
                            </span>
                            <h4 className="font-serif" style={{ fontSize: '1.2rem', color: '#fff', marginTop: '0.2rem' }}>
                              {apt.serviceTitle}
                            </h4>
                          </div>
                          {getStatusBadge(apt.status)}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Calendar size={14} color="var(--gold-primary)" />
                            <span>Tarih: {apt.appointmentDate}</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Clock size={14} color="var(--gold-primary)" />
                            <span>Saat: {apt.timeSlot}</span>
                          </div>
                        </div>

                        <div style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-muted)',
                          paddingTop: '0.5rem',
                          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <span>Doğum Yeri: {apt.birthCity} ({apt.birthDate} - {apt.birthTime})</span>
                          <span style={{ color: '#fff', fontWeight: 600 }}>{apt.price} {apt.currency}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Status Filtering Bar at the Bottom */}
                <div style={{ 
                  marginTop: '1.25rem', 
                  paddingTop: '0.85rem', 
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.5rem'
                }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    Durum Filtresi:
                  </span>

                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setFilterStatus('Tümü')}
                      style={{
                        background: filterStatus === 'Tümü' ? 'var(--gold-primary)' : 'rgba(255, 255, 255, 0.05)',
                        color: filterStatus === 'Tümü' ? '#000' : '#fff',
                        fontWeight: filterStatus === 'Tümü' ? 700 : 400,
                        border: 'none',
                        padding: '0.3rem 0.7rem',
                        borderRadius: '20px',
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      Tümü
                    </button>

                    <button
                      onClick={() => setFilterStatus('Beklemede')}
                      style={{
                        background: filterStatus === 'Beklemede' ? 'rgba(243, 198, 66, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                        color: filterStatus === 'Beklemede' ? 'var(--gold-primary)' : '#fff',
                        fontWeight: filterStatus === 'Beklemede' ? 700 : 400,
                        border: filterStatus === 'Beklemede' ? '1px solid var(--gold-primary)' : 'none',
                        padding: '0.3rem 0.7rem',
                        borderRadius: '20px',
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      Onay Bekleyenler ⏳
                    </button>

                    <button
                      onClick={() => setFilterStatus('Onaylananlar')}
                      style={{
                        background: filterStatus === 'Onaylananlar' ? 'rgba(74, 222, 128, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                        color: filterStatus === 'Onaylananlar' ? '#4ade80' : '#fff',
                        fontWeight: filterStatus === 'Onaylananlar' ? 700 : 400,
                        border: filterStatus === 'Onaylananlar' ? '1px solid #4ade80' : 'none',
                        padding: '0.3rem 0.7rem',
                        borderRadius: '20px',
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      Tamamlanan / Onaylananlar ✨
                    </button>

                    <button
                      onClick={() => setFilterStatus('İptal Edildi')}
                      style={{
                        background: filterStatus === 'İptal Edildi' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                        color: filterStatus === 'İptal Edildi' ? '#ef4444' : '#fff',
                        fontWeight: filterStatus === 'İptal Edildi' ? 700 : 400,
                        border: filterStatus === 'İptal Edildi' ? '1px solid #ef4444' : 'none',
                        padding: '0.3rem 0.7rem',
                        borderRadius: '20px',
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      İptal Edilenler ❌
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: MESAJLARIM & IBAN (WHATSAPP WEB SPLIT VIEW) */}
        {activeTab === 'messages' && (
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
            {userChatGroups.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3.5rem 1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '14px', border: '1px dashed rgba(255,255,255,0.08)' }}>
                <MessageSquare size={36} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
                  Henüz mesaj bulunmuyor. Randevularınızla ilgili IBAN veya bilgilendirme mesajları burada listelenecektir.
                </p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(220px, 260px) 1fr',
                gap: '1px',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                flex: 1,
                minHeight: 0,
                height: '100%'
              }}>
                {/* WHATSAPP WEB LEFT SIDEBAR: VERTICALLY STACKED GROUPS */}
                <div style={{
                  background: 'rgba(12, 9, 28, 0.95)',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRight: '1px solid rgba(255, 255, 255, 0.08)',
                  height: '100%',
                  overflow: 'hidden'
                }}>
                  <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.08)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold-primary)' }}>
                    Sohbetler ({userChatGroups.length})
                  </div>

                  <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                    {userChatGroups.map(group => {
                      const isSelected = activeChatGroup?.partnerEmail.toLowerCase() === group.partnerEmail.toLowerCase();
                      return (
                        <div
                          key={group.partnerEmail}
                          onClick={() => setSelectedPartnerEmail(group.partnerEmail)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 0.85rem',
                            cursor: 'pointer',
                            background: isSelected ? 'rgba(157, 78, 221, 0.2)' : 'transparent',
                            borderLeft: isSelected ? '3px solid var(--gold-primary)' : '3px solid transparent',
                            borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                            transition: 'all 0.15s ease'
                          }}
                          onMouseEnter={(e) => {
                            if (!isSelected) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                          }}
                          onMouseLeave={(e) => {
                            if (!isSelected) e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <div style={{ position: 'relative' }}>
                            <img 
                              src={group.partnerAvatar} 
                              alt={group.partnerName} 
                              style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: isSelected ? '1.5px solid var(--gold-primary)' : '1px solid rgba(255,255,255,0.2)' }} 
                            />
                            {group.unreadCount > 0 && (
                              <span style={{
                                position: 'absolute',
                                top: '-2px',
                                right: '-2px',
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                background: '#ef4444',
                                border: '2px solid #0c091c'
                              }} />
                            )}
                          </div>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.15rem' }}>
                              <span style={{ color: '#fff', fontSize: '0.85rem', fontWeight: isSelected ? 700 : 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {group.partnerName}
                              </span>
                              {group.lastMessage && (
                                <span style={{ fontSize: '0.68rem', color: isSelected ? 'var(--gold-primary)' : 'var(--text-muted)' }}>
                                  {(group.lastMessage.createdAt || '').split(' ')[1] || group.lastMessage.createdAt || ''}
                                </span>
                              )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <p style={{ margin: 0, fontSize: '0.75rem', color: isSelected ? '#d8b4fe' : 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {group.lastMessage ? (
                                  <span>
                                    {group.lastMessage.senderEmail.toLowerCase() === currentUser?.email.toLowerCase() ? 'Siz: ' : ''}
                                    {group.lastMessage.content}
                                  </span>
                                ) : 'Mesaj yok'}
                              </p>

                              {group.unreadCount > 0 && (
                                <span style={{
                                  background: '#ef4444',
                                  color: '#fff',
                                  borderRadius: '10px',
                                  padding: '1px 5px',
                                  fontSize: '0.68rem',
                                  fontWeight: 800,
                                  marginLeft: '0.4rem'
                                }}>
                                  {group.unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* WHATSAPP WEB RIGHT PANE: ACTIVE CHAT CONVERSATION */}
                <div style={{
                  background: 'rgba(7, 5, 18, 0.98)',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  minHeight: 0,
                  overflow: 'hidden'
                }}>
                  {activeChatGroup ? (
                    <>
                      {/* Active Chat Header with "Sohbeti Sil" button on top right */}
                      <div style={{
                        padding: '0.75rem 1rem',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                        background: 'rgba(15, 11, 35, 0.9)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <img 
                            src={activeChatGroup.partnerAvatar} 
                            alt={activeChatGroup.partnerName} 
                            style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--gold-primary)' }} 
                          />
                          <div>
                            <h4 style={{ margin: 0, color: '#fff', fontSize: '0.95rem', fontWeight: 700 }}>
                              {activeChatGroup.partnerName}
                            </h4>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{activeChatGroup.partnerEmail}</span>
                          </div>
                        </div>

                        {/* Top Right "Sohbeti Sil" Button */}
                        <button
                          type="button"
                          onClick={() => {
                            if (!currentUser || !activeChatGroup) return;
                            if (window.confirm(`${activeChatGroup.partnerName} ile olan tüm sohbet geçmişinizi silmek istediğinize emin misiniz?`)) {
                              deleteConversation(currentUser.email, activeChatGroup.partnerEmail);
                            }
                          }}
                          title="Sohbeti Sil"
                          style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            color: '#ef4444',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            padding: '0.35rem 0.75rem',
                            borderRadius: '8px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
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
                          <Trash2 size={14} />
                          Sohbeti Sil
                        </button>
                      </div>

                      {/* Chat Messages List (Scrollable Area) */}
                      <div className="custom-scrollbar" style={{
                        flex: 1,
                        minHeight: 0,
                        padding: '1rem',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.85rem',
                        background: 'radial-gradient(circle at center, rgba(157,78,221,0.04) 0%, transparent 70%)'
                      }}>
                        {activeChatGroup.messages.length === 0 ? (
                          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 1rem', fontSize: '0.85rem' }}>
                            Bu sohbet geçmişi boş veya silinmiş.
                          </div>
                        ) : (
                          activeChatGroup.messages.map(msg => {
                            const isIncoming = (msg.receiverEmail || '').toLowerCase() === (currentUser?.email || '').toLowerCase();
                            return (
                              <div 
                                key={msg.id}
                                style={{
                                  alignSelf: isIncoming ? 'flex-start' : 'flex-end',
                                  maxWidth: '82%',
                                  width: 'fit-content'
                                }}
                              >
                                <div style={{
                                  background: isIncoming 
                                    ? 'linear-gradient(135deg, rgba(157, 78, 221, 0.25) 0%, rgba(100, 43, 153, 0.35) 100%)' 
                                    : 'rgba(243, 198, 66, 0.12)',
                                  border: isIncoming 
                                    ? '1px solid rgba(157, 78, 221, 0.4)' 
                                    : '1px solid rgba(243, 198, 66, 0.4)',
                                  borderRadius: isIncoming ? '16px 16px 16px 2px' : '16px 16px 2px 16px',
                                  padding: '0.8rem 1rem',
                                  boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                                }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', marginBottom: '0.35rem' }}>
                                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: isIncoming ? '#d8b4fe' : 'var(--gold-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                      {isIncoming ? <ShieldCheck size={14} color="#d8b4fe" /> : <MessageSquare size={14} />}
                                      {msg.senderName} {isIncoming && (msg.senderEmail || '').toLowerCase().includes('admin') && '(Admin)'}
                                    </span>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                                      {msg.createdAt}
                                    </span>
                                  </div>

                                  {msg.appointmentId && (
                                    <div style={{ fontSize: '0.72rem', color: 'var(--gold-primary)', marginBottom: '0.35rem', fontWeight: 600 }}>
                                      İlişkili Randevu: #{msg.appointmentId}
                                    </div>
                                  )}

                                  <p style={{ fontSize: '0.88rem', color: '#fff', lineHeight: 1.5, whiteSpace: 'pre-line', margin: 0 }}>
                                    {msg.content}
                                  </p>

                                  {/* IBAN Box inside Message if present */}
                                  {msg.ibanDetails && (
                                    <div style={{ 
                                      marginTop: '0.65rem', 
                                      padding: '0.6rem 0.85rem', 
                                      background: 'linear-gradient(135deg, rgba(243, 198, 66, 0.15), rgba(7, 5, 18, 0.8))', 
                                      border: '1px solid var(--border-gold)', 
                                      borderRadius: '10px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '0.75rem',
                                      flexWrap: 'wrap'
                                    }}>
                                      <div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--gold-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                          <CreditCard size={14} /> Ödeme & IBAN Bilgileri
                                        </div>
                                        <div style={{ fontSize: '0.82rem', color: '#fff', marginTop: '0.2rem', fontFamily: 'monospace' }}>
                                          {msg.ibanDetails}
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => handleCopyIban(msg.ibanDetails || '', msg.id)}
                                        style={{
                                          background: copiedIbanId === msg.id ? '#4ade80' : 'var(--gold-primary)',
                                          color: '#000',
                                          border: 'none',
                                          padding: '0.35rem 0.75rem',
                                          borderRadius: '8px',
                                          fontWeight: 700,
                                          fontSize: '0.75rem',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '0.35rem',
                                          transition: 'var(--transition)'
                                        }}
                                      >
                                        {copiedIbanId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                                        {copiedIbanId === msg.id ? 'Kopyalandı!' : 'IBAN Kopyala'}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Reply Form Footer */}
                      <form 
                        onSubmit={handleSendMessage} 
                        style={{ 
                          padding: '0.75rem 1rem', 
                          background: 'rgba(15, 11, 35, 0.95)', 
                          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                          display: 'flex', 
                          gap: '0.5rem' 
                        }}
                      >
                        <input
                          type="text"
                          className="form-input"
                          placeholder={`${activeChatGroup.partnerName} kişisine mesaj yazın...`}
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          style={{ flex: 1, fontSize: '0.85rem', height: '38px' }}
                          required
                        />
                        <button
                          type="submit"
                          className="btn-primary"
                          style={{ padding: '0 1.1rem', fontSize: '0.85rem', height: '38px' }}
                        >
                          <Send size={15} />
                        </button>
                      </form>
                    </>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>
                      <MessageSquare size={42} color="var(--gold-primary)" style={{ opacity: 0.4, marginBottom: '0.75rem' }} />
                      <h4 style={{ color: '#fff', margin: '0 0 0.25rem 0' }}>Sohbet Seçilmedi</h4>
                      <p style={{ fontSize: '0.82rem', margin: 0 }}>Mesajlaşmayı açmak için soldaki listeden bir sohbet seçin.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
