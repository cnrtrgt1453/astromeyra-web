import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import type { Service, DailyQuote } from '../types';
import { DEFAULT_REAL_AVATAR } from '../data/initialData';
import {
  ShieldCheck,
  Quote,
  Tag,
  Calendar,
  BarChart3,
  Plus,
  Edit,
  Trash2,
  X,
  Sparkles,
  Save,
  LogOut,
  Image as ImageIcon,
  History as HistoryIcon,
  Search,
  Check,
  Users,
  MessageSquare,
  Send,
  CreditCard,
  Copy,
  ArrowLeft,
  User
} from 'lucide-react';
import { InstagramShareModal } from './InstagramShareModal';
import { Pagination } from './Pagination';

const InstagramIcon: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export const AdminPanel: React.FC = () => {
  const {
    isAdminPanelOpen,
    setIsAdminPanelOpen,
    setCurrentView,
    logoutAdmin,
    dailyQuote,
    updateDailyQuote,
    quotesHistory,
    deleteQuoteFromHistory,
    setQuoteAsCurrent,
    astrologerProfile,
    updateAstrologerProfile,
    services,
    addService,
    updateService,
    deleteService,
    appointments,
    updateAppointmentStatus,
    registeredUsers,
    messages,
    sendMessage,
    markMessageAsRead,
    deleteMessage,
    deleteConversation,
    clearAllUserData,
    paymentConfig,
    heroConfig,
    contactConfig,
    themeConfig,
    themePresets,
    updatePaymentConfig,
    updateHeroConfig,
    updateContactConfig,
    updateThemeConfig,
    applyThemePreset,
    zodiacMessages,
    updateZodiacMessage
  } = useApp();

  const [activeTab, setActiveTab] = useState<'quote' | 'history' | 'profile' | 'services' | 'appointments' | 'users' | 'messages' | 'stats' | 'siteSettings' | 'paymentSettings' | 'themeSettings' | 'zodiacMessages'>('quote');

  const [userSearch, setUserSearch] = useState('');

  // Admin Send Message Modal State
  const [sendMsgModalTarget, setSendMsgModalTarget] = useState<{ email: string; name: string; appointmentId?: string } | null>(null);
  const [sendMsgContent, setSendMsgContent] = useState('');
  const [sendMsgIban, setSendMsgIban] = useState('');

  // Grouped Member Messages State
  const [selectedMemberEmail, setSelectedMemberEmail] = useState<string | null>(null);
  const [msgSearchTerm, setMsgSearchTerm] = useState('');
  const [threadMessageContent, setThreadMessageContent] = useState('');
  const [threadIbanDetails, setThreadIbanDetails] = useState('');
  const [includeIbanInThread, setIncludeIbanInThread] = useState(false);

  // Group messages by member email (including all registered users)
  const memberGroups = useMemo(() => {
    const groupsMap: Record<string, {
      memberEmail: string;
      memberName: string;
      memberAvatar: string;
      messages: typeof messages;
      unreadCount: number;
    }> = {};

    // First populate all registered users
    registeredUsers.forEach(u => {
      if (!u.email || u.email.toLowerCase().includes('admin')) return;
      const emailLower = u.email.toLowerCase();
      groupsMap[emailLower] = {
        memberEmail: emailLower,
        memberName: u.name || u.email,
        memberAvatar: u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(emailLower)}`,
        messages: [],
        unreadCount: 0
      };
    });

    // Then add/populate all messages
    messages.forEach(msg => {
      if (!msg || !msg.senderEmail || !msg.receiverEmail) return;
      const isAdminSender = (msg.senderEmail || '').toLowerCase().includes('admin');
      const memberEmail = (isAdminSender ? msg.receiverEmail : msg.senderEmail).toLowerCase();
      const memberName = isAdminSender ? (msg.receiverName || msg.receiverEmail) : (msg.senderName || msg.senderEmail);

      if (!groupsMap[memberEmail]) {
        const regUser = registeredUsers.find(u => (u.email || '').toLowerCase() === memberEmail);
        const avatar = regUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(memberEmail)}`;

        groupsMap[memberEmail] = {
          memberEmail,
          memberName,
          memberAvatar: avatar,
          messages: [],
          unreadCount: 0
        };
      }

      groupsMap[memberEmail].messages.push(msg);

      if (!msg.isRead && !isAdminSender) {
        groupsMap[memberEmail].unreadCount += 1;
      }
    });

    const list = Object.values(groupsMap).map(group => {
      const sortedMessages = [...group.messages].sort((a, b) => b.id.localeCompare(a.id));
      return {
        ...group,
        messages: sortedMessages,
        lastMessage: sortedMessages[0]
      };
    });

    return list.sort((a, b) => {
      if (a.unreadCount !== b.unreadCount) return b.unreadCount - a.unreadCount;
      if (a.lastMessage && b.lastMessage) return (b.lastMessage.id || '').localeCompare(a.lastMessage.id || '');
      if (a.lastMessage) return -1;
      if (b.lastMessage) return 1;
      return a.memberName.localeCompare(b.memberName);
    });
  }, [messages, registeredUsers]);

  // Selected member's active group (defaults to first group in list if none explicitly selected)
  const activeSelectedGroup = useMemo(() => {
    if (memberGroups.length === 0) return null;
    const found = selectedMemberEmail
      ? memberGroups.find(g => g.memberEmail.toLowerCase() === selectedMemberEmail.toLowerCase())
      : null;
    return found || memberGroups[0];
  }, [selectedMemberEmail, memberGroups]);

  // Last 100 messages for active selected member (chronological order: oldest to newest for chat layout)
  const activeThreadMessages = useMemo(() => {
    if (!activeSelectedGroup) return [];
    return activeSelectedGroup.messages.slice(0, 100).reverse();
  }, [activeSelectedGroup]);

  // Mark unread messages in active thread as read
  React.useEffect(() => {
    if (activeSelectedGroup) {
      activeSelectedGroup.messages.forEach(msg => {
        if (!msg.isRead && !msg.senderEmail.toLowerCase().includes('admin')) {
          markMessageAsRead(msg.id);
        }
      });
    }
  }, [activeSelectedGroup]);

  // Pagination State
  const ITEMS_PER_PAGE = 5;
  const [appointmentsPage, setAppointmentsPage] = useState(1);
  const [usersPage, setUsersPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);

  // Daily Quote Form State
  const [quoteContent, setQuoteContent] = useState(dailyQuote.content);
  const [quoteAuthor, setQuoteAuthor] = useState(dailyQuote.author);
  const [quoteZodiac, setQuoteZodiac] = useState(dailyQuote.zodiacSign || 'Tüm Burçlar');
  const [quoteTag, setQuoteTag] = useState(dailyQuote.tag || 'Günün Kozmik Mesajı');
  const [instagramModalQuote, setInstagramModalQuote] = useState<DailyQuote | null>(null);

  // Profile Form State
  const [profileName, setProfileName] = useState(astrologerProfile.name);
  const [profileTitle, setProfileTitle] = useState(astrologerProfile.title);
  const [profileBio, setProfileBio] = useState(astrologerProfile.bio);
  const [profileAvatar, setProfileAvatar] = useState(astrologerProfile.avatar);
  const [profileExp, setProfileExp] = useState(astrologerProfile.experienceYears);
  const [profileConsultations, setProfileConsultations] = useState(astrologerProfile.totalConsultations);

  // Quote History Filter & Search
  const [historySearch, setHistorySearch] = useState('');
  const [historyMonthFilter, setHistoryMonthFilter] = useState<string>('Tümü');

  // Add/Edit Service Form State
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceTitle, setServiceTitle] = useState('');
  const [serviceCategory, setServiceCategory] = useState<Service['category']>('Natal');
  const [servicePrice, setServicePrice] = useState<number>(2500);
  const [serviceCurrency, setServiceCurrency] = useState('₺');
  const [serviceDuration, setServiceDuration] = useState<number>(60);
  const [serviceDescription, setServiceDescription] = useState('');
  const [serviceFeaturesText, setServiceFeaturesText] = useState('');
  const [servicePopular, setServicePopular] = useState(false);

  // Hero & Announcement Form State
  const [heroTitle, setHeroTitle] = useState(heroConfig.title);
  const [heroSubtitle, setHeroSubtitle] = useState(heroConfig.subtitle);
  const [announcementBanner, setAnnouncementBanner] = useState(heroConfig.announcementBanner);
  const [isBannerActive, setIsBannerActive] = useState(heroConfig.isBannerActive);
  const [primaryBtnText, setPrimaryBtnText] = useState(heroConfig.primaryBtnText);
  const [secondaryBtnText, setSecondaryBtnText] = useState(heroConfig.secondaryBtnText);

  // Contact & Social Form State
  const [whatsappNumber, setWhatsappNumber] = useState(contactConfig.whatsappNumber);
  const [instagramUsername, setInstagramUsername] = useState(contactConfig.instagramUsername);
  const [contactEmail, setContactEmail] = useState(contactConfig.email);
  const [contactPhone, setContactPhone] = useState(contactConfig.phone);
  const [workingHours, setWorkingHours] = useState(contactConfig.workingHours);

  // Payment & IBAN Form State
  const [bankName, setBankName] = useState(paymentConfig.bankName);
  const [iban, setIban] = useState(paymentConfig.iban);
  const [accountHolder, setAccountHolder] = useState(paymentConfig.accountHolder);
  const [paymentInstructions, setPaymentInstructions] = useState(paymentConfig.paymentInstructions);

  // Theme Form State
  const [themePrimaryColor, setThemePrimaryColor] = useState(themeConfig.primaryColor);
  const [themeAccentColor, setThemeAccentColor] = useState(themeConfig.accentColor);
  const [themeBgDark, setThemeBgDark] = useState(themeConfig.bgDark);

  // Zodiac Messages Admin Tab Form State
  const [adminSelectedZodiacSign, setAdminSelectedZodiacSign] = useState<string>('Koç');
  const [adminZodiacQuote, setAdminZodiacQuote] = useState<string>('');
  const [adminZodiacFocus, setAdminZodiacFocus] = useState<string>('');
  const [adminZodiacColor, setAdminZodiacColor] = useState<string>('');
  const [adminZodiacNumber, setAdminZodiacNumber] = useState<number>(1);

  // Sync state when admin changes selected sign tab
  useEffect(() => {
    const current = zodiacMessages[adminSelectedZodiacSign];
    if (current) {
      setAdminZodiacQuote(current.quote);
      setAdminZodiacFocus(current.focus);
      setAdminZodiacColor(current.luckyColor);
      setAdminZodiacNumber(current.luckyNumber);
    }
  }, [adminSelectedZodiacSign, zodiacMessages]);

  const handleAdminZodiacSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateZodiacMessage(adminSelectedZodiacSign, {
      quote: adminZodiacQuote,
      focus: adminZodiacFocus,
      luckyColor: adminZodiacColor,
      luckyNumber: Number(adminZodiacNumber)
    });
  };



  // useMemo must be called before early return (Rules of Hooks)
  const filteredUsers = useMemo(() => registeredUsers.filter(u =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  ), [registeredUsers, userSearch]);

  if (!isAdminPanelOpen) return null;

  // Handle Daily Quote Submit
  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateDailyQuote({
      content: quoteContent,
      author: quoteAuthor,
      zodiacSign: quoteZodiac,
      tag: quoteTag
    });
  };

  // Handle Profile Update Submit
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAstrologerProfile({
      name: profileName,
      title: profileTitle,
      bio: profileBio,
      avatar: profileAvatar,
      experienceYears: Number(profileExp),
      totalConsultations: Number(profileConsultations)
    });
  };

  const handleSiteSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateHeroConfig({
      title: heroTitle,
      subtitle: heroSubtitle,
      announcementBanner,
      isBannerActive,
      primaryBtnText,
      secondaryBtnText
    });
    updateContactConfig({
      whatsappNumber,
      instagramUsername,
      email: contactEmail,
      phone: contactPhone,
      workingHours
    });
  };

  const handlePaymentSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaymentConfig({
      bankName,
      iban,
      accountHolder,
      paymentInstructions
    });
  };

  const handleThemeSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateThemeConfig({
      primaryColor: themePrimaryColor,
      accentColor: themeAccentColor,
      bgDark: themeBgDark
    });
  };


  // Handle Thread Message Send
  const handleSendThreadMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSelectedGroup || !threadMessageContent.trim()) return;

    sendMessage({
      senderEmail: 'admin@astromeyra.com',
      senderName: 'Meyra Yıldız (Admin 👑)',
      receiverEmail: activeSelectedGroup.memberEmail,
      receiverName: activeSelectedGroup.memberName,
      content: threadMessageContent.trim(),
      ibanDetails: includeIbanInThread ? (threadIbanDetails.trim() || 'TR45 0006 2000 0000 1234 5678 90 - Meyra Yıldız') : undefined
    });

    setThreadMessageContent('');
    setThreadIbanDetails('');
    setIncludeIbanInThread(false);
  };

  // Service Form Actions
  const startEditingService = (srv: Service) => {
    setEditingService(srv);
    setServiceTitle(srv.title);
    setServiceCategory(srv.category);
    setServicePrice(srv.price);
    setServiceCurrency(srv.currency);
    setServiceDuration(srv.duration);
    setServiceDescription(srv.description);
    setServiceFeaturesText(srv.features.join('\n'));
    setServicePopular(!!srv.popular);
  };

  const resetServiceForm = () => {
    setEditingService(null);
    setServiceTitle('');
    setServiceCategory('Natal');
    setServicePrice(2500);
    setServiceCurrency('₺');
    setServiceDuration(60);
    setServiceDescription('');
    setServiceFeaturesText('');
    setServicePopular(false);
  };

  const handleServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const features = serviceFeaturesText
      .split('\n')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    if (editingService) {
      updateService({
        ...editingService,
        title: serviceTitle,
        category: serviceCategory,
        price: Number(servicePrice),
        currency: serviceCurrency,
        duration: Number(serviceDuration),
        description: serviceDescription,
        features: features.length > 0 ? features : editingService.features,
        popular: servicePopular
      });
      resetServiceForm();
    } else {
      addService({
        title: serviceTitle,
        category: serviceCategory,
        price: Number(servicePrice),
        currency: serviceCurrency,
        duration: Number(serviceDuration),
        description: serviceDescription,
        features: features.length > 0 ? features : ['60 Dakika Görüşme', 'Özel Harita Analizi'],
        popular: servicePopular,
        icon: 'Sparkles'
      });
      resetServiceForm();
    }
  };

  // Filtered Quote History
  const filteredQuotesHistory = quotesHistory.filter(q => {
    const matchesSearch = q.content.toLowerCase().includes(historySearch.toLowerCase()) ||
      q.author.toLowerCase().includes(historySearch.toLowerCase()) ||
      q.date.toLowerCase().includes(historySearch.toLowerCase());
    if (historyMonthFilter === 'Tümü') return matchesSearch;
    return matchesSearch && q.date.includes(historyMonthFilter);
  });

  // Unique months in history for filter
  const monthsInHistory = Array.from(new Set(quotesHistory.map(q => {
    const parts = q.date.split(' ');
    return parts.length >= 2 ? `${parts[1]} ${parts[2] || ''}`.trim() : q.date;
  })));


  // Pagination calculations
  const historyTotalPages = Math.max(1, Math.ceil(filteredQuotesHistory.length / ITEMS_PER_PAGE));
  const appointmentsTotalPages = Math.max(1, Math.ceil(appointments.length / ITEMS_PER_PAGE));
  const usersTotalPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE));

  // Paginated slices
  const paginatedHistory = filteredQuotesHistory.slice(
    (historyPage - 1) * ITEMS_PER_PAGE,
    historyPage * ITEMS_PER_PAGE
  );
  const paginatedAppointments = appointments.slice(
    (appointmentsPage - 1) * ITEMS_PER_PAGE,
    appointmentsPage * ITEMS_PER_PAGE
  );
  const paginatedUsers = filteredUsers.slice(
    (usersPage - 1) * ITEMS_PER_PAGE,
    usersPage * ITEMS_PER_PAGE
  );

  // Reset pages when filters change
  const handleHistorySearchChange = (val: string) => {
    setHistorySearch(val);
    setHistoryPage(1);
  };
  const handleHistoryMonthChange = (val: string) => {
    setHistoryMonthFilter(val);
    setHistoryPage(1);
  };
  const handleUserSearchChange = (val: string) => {
    setUserSearch(val);
    setUsersPage(1);
  };

  // Statistics Calculations
  const totalBookings = appointments.length;
  const confirmedBookings = appointments.filter(a => a.status === 'Onaylandı' || a.status === 'Tamamlandı').length;
  const pendingBookings = appointments.filter(a => a.status === 'Beklemede').length;
  const totalRevenue = appointments
    .filter(a => a.status === 'Onaylandı' || a.status === 'Tamamlandı')
    .reduce((sum, a) => sum + a.price, 0);

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: 'linear-gradient(135deg, #070512 0%, #120e2e 50%, #09071b 100%)',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Full Page Header Bar */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(7, 5, 18, 0.95)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '1.1rem 2.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 4px 25px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #9d4edd 0%, #642b99 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(157, 78, 221, 0.4)'
          }}>
            <ShieldCheck size={24} color="#fff" />
          </div>
          <div>
            <h2 className="font-serif gradient-title" style={{ fontSize: '1.6rem', margin: 0, fontWeight: 700 }}>
              Astromeyra Yönetim Paneli
            </h2>
            <span style={{ fontSize: '0.78rem', color: 'var(--gold-primary)', fontWeight: 600 }}>
              Yönetici Yetkili Oturum 👑 (Fotoğraf, Söz Arşivi & Fiyat Yönetimi)
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <button
            type="button"
            onClick={() => {
              setCurrentView('home');
              setIsAdminPanelOpen(false);
            }}
            className="btn-gold-outline"
            style={{ fontSize: '0.88rem', padding: '0.55rem 1.15rem', gap: '0.45rem', borderRadius: '30px' }}
          >
            <ArrowLeft size={17} />
            Siteye Geri Dön
          </button>

          <button
            type="button"
            onClick={logoutAdmin}
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              color: '#ef4444',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              padding: '0.55rem 1.1rem',
              borderRadius: '30px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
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
            <LogOut size={15} /> Çıkış Yap
          </button>
        </div>
      </header>

      {/* Main Full-Width Dashboard Content Container */}
      <main style={{
        flex: 1,
        maxWidth: '1380px',
        width: '100%',
        margin: '0 auto',
        padding: '2rem 2.5rem',
        display: 'flex',
        flexDirection: 'column'
      }}>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.4rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveTab('quote')}
            style={{
              background: activeTab === 'quote' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'quote' ? '#000' : '#fff',
              fontWeight: activeTab === 'quote' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <Quote size={16} /> Günün Sözünü Paylaş
          </button>

          <button
            onClick={() => setActiveTab('history')}
            style={{
              background: activeTab === 'history' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'history' ? '#000' : '#fff',
              fontWeight: activeTab === 'history' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <HistoryIcon size={16} /> Aylık Söz Geçmişi & Arşivi ({quotesHistory.length})
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            style={{
              background: activeTab === 'profile' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'profile' ? '#000' : '#fff',
              fontWeight: activeTab === 'profile' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <ImageIcon size={16} /> Fotoğraf & Profil Yönetimi
          </button>

          <button
            onClick={() => setActiveTab('services')}
            style={{
              background: activeTab === 'services' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'services' ? '#000' : '#fff',
              fontWeight: activeTab === 'services' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <Tag size={16} /> Hizmetler & Paketler
          </button>

          <button
            onClick={() => setActiveTab('appointments')}
            style={{
              background: activeTab === 'appointments' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'appointments' ? '#000' : '#fff',
              fontWeight: activeTab === 'appointments' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <Calendar size={16} /> Randevular ({pendingBookings > 0 ? `${pendingBookings} Bekliyor` : totalBookings})
          </button>

          <button
            onClick={() => setActiveTab('users')}
            style={{
              background: activeTab === 'users' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'users' ? '#000' : '#fff',
              fontWeight: activeTab === 'users' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <Users size={16} /> Kayıtlı Danışanlar ({registeredUsers.length})
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            style={{
              background: activeTab === 'messages' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'messages' ? '#000' : '#fff',
              fontWeight: activeTab === 'messages' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <MessageSquare size={16} /> Mesajlar & IBAN ({messages.length})
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            style={{
              background: activeTab === 'stats' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'stats' ? '#000' : '#fff',
              fontWeight: activeTab === 'stats' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <BarChart3 size={16} /> Gelir & İstatistik
          </button>

          <button
            onClick={() => setActiveTab('siteSettings')}
            style={{
              background: activeTab === 'siteSettings' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'siteSettings' ? '#000' : '#fff',
              fontWeight: activeTab === 'siteSettings' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <Sparkles size={16} /> Manşet & Duyurular
          </button>

          <button
            onClick={() => setActiveTab('paymentSettings')}
            style={{
              background: activeTab === 'paymentSettings' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'paymentSettings' ? '#000' : '#fff',
              fontWeight: activeTab === 'paymentSettings' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <CreditCard size={16} /> Banka & IBAN
          </button>

          <button
            onClick={() => setActiveTab('themeSettings')}
            style={{
              background: activeTab === 'themeSettings' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'themeSettings' ? '#000' : '#fff',
              fontWeight: activeTab === 'themeSettings' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <Edit size={16} /> Tema & Renkler
          </button>

          <button
            onClick={() => setActiveTab('zodiacMessages')}
            style={{
              background: activeTab === 'zodiacMessages' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.05)',
              color: activeTab === 'zodiacMessages' ? '#000' : '#fff',
              fontWeight: activeTab === 'zodiacMessages' ? 700 : 500,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <Sparkles size={16} /> 12 Burç Yorumları
          </button>

        </div>

        {/* TAB 12: ZODIAC MESSAGES EDITING */}
        {activeTab === 'zodiacMessages' && (
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem' }}>
              <h3 className="font-serif gradient-title" style={{ fontSize: '1.5rem', margin: 0, fontWeight: 700 }}>
                🔮 12 Burç Günlük Yorumları Yönetimi
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.35rem' }}>
                Sitede ziyaretçilerin göreceği 12 burcun günlük yorum metnini, odak noktasını, uğurlu rengini ve şanslı sayısını doğrudan buradan güncelleyebilirsiniz.
              </p>
            </div>

            {/* Sign Selection Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
              {ZODIAC_SIGNS.map(sign => {
                const isSelected = adminSelectedZodiacSign === sign;
                return (
                  <button
                    key={sign}
                    type="button"
                    onClick={() => setAdminSelectedZodiacSign(sign)}
                    style={{
                      background: isSelected ? 'linear-gradient(135deg, #f3c642, #c49619)' : 'rgba(255, 255, 255, 0.05)',
                      color: isSelected ? '#070512' : '#fff',
                      fontWeight: isSelected ? 700 : 500,
                      border: isSelected ? 'none' : '1px solid rgba(255, 255, 255, 0.15)',
                      padding: '0.45rem 1rem',
                      borderRadius: '20px',
                      cursor: 'pointer',
                      fontSize: '0.85rem'
                    }}
                  >
                    {sign}
                  </button>
                );
              })}
            </div>

            {/* Form for selected sign */}
            <form onSubmit={handleAdminZodiacSubmit} style={{ maxWidth: '650px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 600, color: 'var(--gold-primary)' }}>
                  {adminSelectedZodiacSign} Burcu Günlük Kozmik Yorum Metni
                </label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  value={adminZodiacQuote}
                  onChange={e => setAdminZodiacQuote(e.target.value)}
                  placeholder={`${adminSelectedZodiacSign} burcu için günlük yorum yazın...`}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Günün Odak Noktası</label>
                <input
                  type="text"
                  className="form-input"
                  value={adminZodiacFocus}
                  onChange={e => setAdminZodiacFocus(e.target.value)}
                  placeholder="Örn: Kariyer, Denge ve Şifa"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Uğurlu Rengi</label>
                  <input
                    type="text"
                    className="form-input"
                    value={adminZodiacColor}
                    onChange={e => setAdminZodiacColor(e.target.value)}
                    placeholder="Örn: Zümrüt Yeşili"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Şanslı Sayısı</label>
                  <input
                    type="number"
                    className="form-input"
                    value={adminZodiacNumber}
                    onChange={e => setAdminZodiacNumber(Number(e.target.value))}
                    placeholder="Örn: 7"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '1rem', width: '100%', justifyContent: 'center' }}>
                <Sparkles size={16} /> {adminSelectedZodiacSign} Burcu Yorumunu Kaydet
              </button>
            </form>
          </div>
        )}

        {/* TAB 1: POST DAILY QUOTE */}
        {activeTab === 'quote' && (

          <div>
            <div style={{ background: 'rgba(157, 78, 221, 0.1)', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', border: '1px solid rgba(157, 78, 221, 0.3)' }}>
              <h3 style={{ fontSize: '1.1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                <Sparkles size={18} color="var(--gold-primary)" />
                Günün Sözünü & Astroloji Mesajını Paylaşın
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Yayınladığınız söz canlı sitede "Günün Sözü" alanında görünecek ve otomatik olarak aylık söz arşivinize kaydedilecektir.
              </p>
            </div>

            <form onSubmit={handleQuoteSubmit}>
              <div className="form-group">
                <label className="form-label">Günün Astroloji Sözü / Yorumu</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  value={quoteContent}
                  onChange={e => setQuoteContent(e.target.value)}
                  placeholder="Günün kozmik mesajını yazın..."
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Yazar / İmza</label>
                  <input
                    type="text"
                    className="form-input"
                    value={quoteAuthor}
                    onChange={e => setQuoteAuthor(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Odak Burç</label>
                  <select
                    className="form-select"
                    value={quoteZodiac}
                    onChange={e => setQuoteZodiac(e.target.value)}
                  >
                    <option value="Tüm Burçlar">Tüm Burçlar</option>
                    <option value="Koç">Koç</option>
                    <option value="Boğa">Boğa</option>
                    <option value="İkizler">İkizler</option>
                    <option value="Yengeç">Yengeç</option>
                    <option value="Aslan">Aslan</option>
                    <option value="Başak">Başak</option>
                    <option value="Terazi">Terazi</option>
                    <option value="Akrep">Akrep</option>
                    <option value="Yay">Yay</option>
                    <option value="Oğlak">Oğlak</option>
                    <option value="Kova">Kova</option>
                    <option value="Balık">Balık</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Etiket / Kategori</label>
                  <input
                    type="text"
                    className="form-input"
                    value={quoteTag}
                    onChange={e => setQuoteTag(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '0.85rem 1.75rem', fontSize: '0.95rem' }}
                >
                  <Save size={18} />
                  Günün Sözünü Yayınla & Arşive Ekle
                </button>

                <button
                  type="button"
                  onClick={() => setInstagramModalQuote({
                    id: 'temp-preview',
                    content: quoteContent,
                    author: quoteAuthor,
                    zodiacSign: quoteZodiac,
                    date: dailyQuote.date,
                    tag: quoteTag
                  })}
                  className="btn-primary"
                  style={{ padding: '0.85rem 1.5rem', fontSize: '0.95rem', background: 'linear-gradient(135deg, #e1306c 0%, #c13584 50%, #833ab4 100%)', border: 'none' }}
                >
                  <InstagramIcon size={18} />
                  Instagram Görseli Oluştur & Paylaş
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: MONTHLY QUOTES ARCHIVE */}
        {activeTab === 'history' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', color: '#fff', margin: 0 }}>
                  Aylık Günün Sözü Arşivi ve Geçmişi
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>
                  Yayınlanan tüm geçmiş günlük sözleri inceleyin, filtreleyin veya tekrardan günün sözü yapın.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Sözlerde ara..."
                    value={historySearch}
                    onChange={e => handleHistorySearchChange(e.target.value)}
                    style={{ paddingLeft: '2.25rem', fontSize: '0.85rem', width: '200px' }}
                  />
                  <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                </div>

                <select
                  className="form-select"
                  value={historyMonthFilter}
                  onChange={e => handleHistoryMonthChange(e.target.value)}
                  style={{ fontSize: '0.85rem', width: '150px' }}
                >
                  <option value="Tümü">Tüm Aylar</option>
                  {monthsInHistory.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredQuotesHistory.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', background: 'rgba(255,255,255,0.03)', borderRadius: '14px', border: '1px border-dashed rgba(255,255,255,0.08)' }}>
                <HistoryIcon size={36} color="var(--text-muted)" style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                <div style={{ color: '#fff', fontSize: '1rem' }}>Filtrenize Uygun Söz Bulunamadı</div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {paginatedHistory.map(q => {
                    const isCurrent = dailyQuote.id === q.id || dailyQuote.content === q.content;
                    return (
                      <div
                        key={q.id}
                        style={{
                          background: isCurrent ? 'rgba(243, 198, 66, 0.08)' : 'rgba(255, 255, 255, 0.04)',
                          border: isCurrent ? '1px solid var(--gold-primary)' : '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '12px',
                          padding: '1.25rem',
                          position: 'relative'
                        }}
                      >
                        {isCurrent && (
                          <span style={{ position: 'absolute', top: '12px', right: '16px', background: 'var(--gold-primary)', color: '#000', fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
                            ŞU AN YAYINDA 🌟
                          </span>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--gold-primary)', fontWeight: 600 }}>
                          <Calendar size={14} />
                          <span>{q.date}</span>
                          <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
                          <span style={{ color: '#d8b4fe' }}>Odak: {q.zodiacSign || 'Tüm Burçlar'}</span>
                          <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
                          <span style={{ color: 'var(--text-muted)' }}>{q.tag}</span>
                        </div>

                        <blockquote className="font-serif" style={{ fontSize: '1.05rem', fontStyle: 'italic', color: '#fff', margin: '0.4rem 0 0.8rem', lineHeight: 1.5 }}>
                          "{q.content}"
                        </blockquote>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.6rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Yazar: <strong>{q.author}</strong></span>

                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <button
                              onClick={() => setInstagramModalQuote(q)}
                              style={{ background: 'linear-gradient(135deg, rgba(225, 48, 108, 0.2), rgba(131, 58, 180, 0.2))', border: '1px solid #e1306c', color: '#e1306c', padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                            >
                              <InstagramIcon size={14} /> Instagram Görseli
                            </button>

                            {!isCurrent && (
                              <button
                                onClick={() => setQuoteAsCurrent(q)}
                                style={{ background: 'rgba(74, 222, 128, 0.15)', border: '1px solid #4ade80', color: '#4ade80', padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                              >
                                <Check size={14} /> Bugünün Sözü Yap
                              </button>
                            )}

                            <button
                              onClick={() => deleteQuoteFromHistory(q.id)}
                              style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '0.35rem 0.6rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                            >
                              <Trash2 size={14} /> Sil
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Pagination
                  currentPage={historyPage}
                  totalPages={historyTotalPages}
                  totalItems={filteredQuotesHistory.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setHistoryPage}
                  itemLabel="söz"
                />
              </>
            )}
          </div>
        )}

        {/* TAB 3: PHOTO & PROFILE MANAGEMENT */}
        {activeTab === 'profile' && (
          <div>
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--gold-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ImageIcon size={18} /> Astrolog Profil Fotoğrafı ve Bilgilerini Değiştirin
              </h3>

              <form onSubmit={handleProfileSubmit}>
                {/* Photo Preview & Selection */}
                <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'start' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '120px', height: '120px', margin: '0 auto 0.5rem', borderRadius: '50%', overflow: 'hidden', border: '3px solid var(--gold-primary)', boxShadow: '0 0 20px rgba(243, 198, 66, 0.3)' }}>
                      <img
                        src={profileAvatar}
                        alt="Profil Önizleme"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mevcut Görsel</span>
                  </div>

                  <div>
                    {/* File Upload */}
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ImageIcon size={14} /> Bilgisayardan Fotoğraf Yükle
                      </label>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.6rem',
                          padding: '0.85rem 1.25rem',
                          background: 'linear-gradient(135deg, rgba(157, 78, 221, 0.15), rgba(243, 198, 66, 0.1))',
                          border: '2px dashed rgba(243, 198, 66, 0.4)',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          color: 'var(--gold-primary)',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          transition: 'var(--transition)'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.borderColor = 'var(--gold-primary)';
                          e.currentTarget.style.background = 'linear-gradient(135deg, rgba(157, 78, 221, 0.25), rgba(243, 198, 66, 0.2))';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.borderColor = 'rgba(243, 198, 66, 0.4)';
                          e.currentTarget.style.background = 'linear-gradient(135deg, rgba(157, 78, 221, 0.15), rgba(243, 198, 66, 0.1))';
                        }}
                      >
                        <ImageIcon size={20} />
                        📂 Dosya Seç (JPG, PNG, WebP)
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 10 * 1024 * 1024) {
                                alert('Dosya boyutu 10 MB\'den küçük olmalıdır.');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (reader.result) {
                                  setProfileAvatar(reader.result as string);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                        Maks. 10 MB · Tüm görsel formatları (JPG, PNG, WebP vb.) desteklenir
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '0.75rem 0' }}>
                      <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>VEYA</span>
                      <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                    </div>

                    {/* URL Input */}
                    <div className="form-group">
                      <label className="form-label">Profil Fotoğrafı Bağlantısı (URL, Resim Linki veya Görsel Yolu)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="https://... veya /astrologer_meyra.png"
                        value={profileAvatar}
                        onChange={e => setProfileAvatar(e.target.value)}
                      />
                    </div>

                    <div style={{ marginTop: '0.75rem' }}>
                      <button
                        type="button"
                        onClick={() => setProfileAvatar(DEFAULT_REAL_AVATAR)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          background: profileAvatar === DEFAULT_REAL_AVATAR ? 'rgba(243, 198, 66, 0.15)' : 'rgba(255,255,255,0.05)',
                          color: 'var(--gold-primary)',
                          fontWeight: 500,
                          border: '1px solid var(--border-gold)',
                          padding: '0.4rem 0.85rem',
                          borderRadius: '20px',
                          fontSize: '0.8rem',
                          cursor: 'pointer'
                        }}
                      >
                        <Check size={14} /> Varsayılan Gerçek Astrolog Fotoğrafını Yükle (/astrologer_meyra.png)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Profile Details Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Astrolog İsim Soyisim</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profileName}
                      onChange={e => setProfileName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Uzmanlık Unvanı</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profileTitle}
                      onChange={e => setProfileTitle(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Biyografi & Özgeçmiş Metni</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={profileBio}
                    onChange={e => setProfileBio(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Mesleki Tecrübe Süresi (Yıl)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={profileExp}
                      onChange={e => setProfileExp(Number(e.target.value))}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Tamamlanan Analiz / Danışmanlık Sayısı</label>
                    <input
                      type="number"
                      className="form-input"
                      value={profileConsultations}
                      onChange={e => setProfileConsultations(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '0.8rem 1.75rem', marginTop: '0.5rem', fontSize: '0.95rem' }}
                >
                  <Save size={18} />
                  Profil Fotoğrafını ve Bilgilerini Kaydet
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: SERVICES & PRICING MANAGEMENT */}
        {activeTab === 'services' && (
          <div>
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--gold-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                {editingService ? <Edit size={16} /> : <Plus size={16} />}
                {editingService ? 'Hizmet Paketi ve Fiyatı Düzenle' : 'Yeni Hizmet ve Fiyat Paketi Ekle'}
              </h3>

              <form onSubmit={handleServiceSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Hizmet Başlığı</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Örn: Karma Astroloji Analizi"
                      value={serviceTitle}
                      onChange={e => setServiceTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Kategori</label>
                    <select
                      className="form-select"
                      value={serviceCategory}
                      onChange={e => setServiceCategory(e.target.value as Service['category'])}
                    >
                      <option value="Natal">Natal</option>
                      <option value="İlişki">İlişki</option>
                      <option value="Öngörü">Öngörü</option>
                      <option value="Rektifikasyon">Rektifikasyon</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Fiyat ({serviceCurrency})</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="2500"
                      value={servicePrice}
                      onChange={e => setServicePrice(Number(e.target.value))}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Süre (Dk)</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="60"
                      value={serviceDuration}
                      onChange={e => setServiceDuration(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Hizmet Açıklaması</label>
                  <textarea
                    className="form-textarea"
                    rows={2}
                    placeholder="Danışmanlığın detaylarını açıklayın..."
                    value={serviceDescription}
                    onChange={e => setServiceDescription(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Paket İçerik Maddeleri (Her satıra 1 madde yazın)</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    placeholder="60 Dakika Birebir Görüşme&#10;PDF Harita Raporu&#10;Ses Kaydı"
                    value={serviceFeaturesText}
                    onChange={e => setServiceFeaturesText(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={servicePopular}
                      onChange={e => setServicePopular(e.target.checked)}
                      style={{ width: '16px', height: '16px', accentColor: 'var(--gold-primary)' }}
                    />
                    <span>"En Çok Tercih Edilen" Etiketi Ekle</span>
                  </label>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
                    <Save size={16} />
                    {editingService ? 'Değişiklikleri Kaydet' : 'Hizmeti Yayınla'}
                  </button>

                  {editingService && (
                    <button type="button" onClick={resetServiceForm} className="btn-secondary" style={{ padding: '0.65rem 1.25rem' }}>
                      İptal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List of Active Services */}
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '1rem' }}>Aktif Hizmet ve Fiyat Listesi ({services.length})</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {services.map(srv => (
                <div
                  key={srv.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <strong style={{ color: '#fff', fontSize: '1.05rem' }}>{srv.title}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--gold-primary)', background: 'rgba(243, 198, 66, 0.1)', padding: '2px 8px', borderRadius: '10px' }}>
                        {srv.category}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {srv.duration} Dk | {srv.description}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div className="font-serif glow-text" style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                      {srv.price.toLocaleString('tr-TR')} {srv.currency}
                    </div>

                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        onClick={() => startEditingService(srv)}
                        style={{ background: 'rgba(255, 255, 255, 0.08)', border: 'none', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem' }}
                      >
                        <Edit size={14} /> Düzenle
                      </button>

                      <button
                        onClick={() => deleteService(srv.id)}
                        style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '0.4rem 0.6rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem' }}
                      >
                        <Trash2 size={14} /> Sil
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: APPOINTMENT MANAGEMENT TABLE */}
        {activeTab === 'appointments' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: '#fff' }}>
                Danışan Randevu Talepleri ({appointments.length})
              </h3>
            </div>

            {appointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                Henüz verilmiş randevu kaydı bulunmuyor.
              </div>
            ) : (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--gold-primary)' }}>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Kod / Danışan</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Hizmet</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Randevu Tarihi & Saati</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Doğum Bilgileri</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Durum</th>
                        <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedAppointments.map(apt => (
                        <tr key={apt.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '0.75rem 0.5rem' }}>
                            <div style={{ fontWeight: 600, color: '#fff' }}>{apt.clientName}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{apt.clientEmail}</div>
                            <span style={{ fontSize: '0.7rem', color: 'var(--gold-primary)' }}>{apt.id}</span>
                          </td>

                          <td style={{ padding: '0.75rem 0.5rem' }}>
                            <div style={{ color: '#fff' }}>{apt.serviceTitle}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--gold-primary)', fontWeight: 600 }}>{apt.price} {apt.currency}</div>
                          </td>

                          <td style={{ padding: '0.75rem 0.5rem' }}>
                            <div style={{ color: '#fff' }}>{apt.appointmentDate}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{apt.timeSlot}</div>
                          </td>

                          <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            <div>Tarih: {apt.birthDate}</div>
                            <div>Saat: {apt.birthTime}</div>
                            <div>Yer: {apt.birthCity}</div>
                            {apt.notes && <div style={{ color: '#d8b4fe', fontStyle: 'italic', marginTop: '2px' }}>Not: "{apt.notes}"</div>}
                          </td>

                          <td style={{ padding: '0.75rem 0.5rem' }}>
                            <span style={{
                              padding: '0.2rem 0.6rem',
                              borderRadius: '10px',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              background: apt.status === 'Onaylandı' ? 'rgba(74,222,128,0.15)' : apt.status === 'Tamamlandı' ? 'rgba(157,78,221,0.15)' : apt.status === 'İptal Edildi' ? 'rgba(239,68,68,0.15)' : 'rgba(243,198,66,0.15)',
                              color: apt.status === 'Onaylandı' ? '#4ade80' : apt.status === 'Tamamlandı' ? '#d8b4fe' : apt.status === 'İptal Edildi' ? '#ef4444' : '#f3c642'
                            }}>
                              {apt.status}
                            </span>
                          </td>

                          <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                              <button
                                onClick={() => {
                                  setSelectedMemberEmail(apt.clientEmail);
                                  setActiveTab('messages');
                                }}
                                title="Mesaj & IBAN Bilgisi Gönder"
                                style={{ background: 'rgba(243, 198, 66, 0.2)', border: '1px solid var(--gold-primary)', color: 'var(--gold-primary)', padding: '0.3rem 0.6rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600 }}
                              >
                                <MessageSquare size={13} /> IBAN / Mesaj
                              </button>

                              {apt.status !== 'Onaylandı' && (
                                <button
                                  onClick={() => updateAppointmentStatus(apt.id, 'Onaylandı')}
                                  title="Randevuyu Onayla"
                                  style={{ background: 'rgba(74, 222, 128, 0.2)', border: '1px solid #4ade80', color: '#4ade80', padding: '0.3rem 0.6rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem' }}
                                >
                                  Onayla
                                </button>
                              )}

                              {apt.status !== 'Tamamlandı' && (
                                <button
                                  onClick={() => updateAppointmentStatus(apt.id, 'Tamamlandı')}
                                  title="Tamamlandı Olarak İşaretle"
                                  style={{ background: 'rgba(157, 78, 221, 0.2)', border: '1px solid #9d4edd', color: '#d8b4fe', padding: '0.3rem 0.6rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem' }}
                                >
                                  Tamamlandı
                                </button>
                              )}

                              {apt.status !== 'İptal Edildi' && (
                                <button
                                  onClick={() => updateAppointmentStatus(apt.id, 'İptal Edildi')}
                                  title="İptal Et"
                                  style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#ef4444', padding: '0.3rem 0.5rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem' }}
                                >
                                  İptal
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  currentPage={appointmentsPage}
                  totalPages={appointmentsTotalPages}
                  totalItems={appointments.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setAppointmentsPage}
                  itemLabel="randevu"
                />
              </>
            )}
          </div>
        )}

        {/* TAB 6: REGISTERED GMAIL USERS DATABASE */}
        {activeTab === 'users' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users size={20} color="var(--gold-primary)" />
                  Kayıtlı Danışanlar & Gmail Kullanıcı Veritabanı ({registeredUsers.length})
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>
                  Gmail / Google OAuth ile siteye giriş yapan tüm danışanların veritabanı kayıtları
                </p>
              </div>

              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="İsim veya Gmail ara..."
                  value={userSearch}
                  onChange={e => handleUserSearchChange(e.target.value)}
                  style={{ paddingLeft: '2.25rem', fontSize: '0.85rem', width: '220px' }}
                />
                <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            {registeredUsers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                Henüz veritabanına kaydolmuş Gmail kullanıcısı bulunmuyor.
              </div>
            ) : (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--gold-primary)' }}>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Danışan Profil</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Gmail Adresi</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Oturum Yöntemi</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Kayıt Tarihi</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>Son Giriş</th>
                        <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>Giriş Sayısı</th>
                        <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>Randevuları</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedUsers.map(u => {
                        const userApts = appointments.filter(a => a.clientEmail.toLowerCase() === u.email.toLowerCase()).length;
                        return (
                          <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <td style={{ padding: '0.75rem 0.5rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                <img
                                  src={u.avatar}
                                  alt={u.name}
                                  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--gold-primary)' }}
                                />
                                <div>
                                  <div style={{ fontWeight: 600, color: '#fff' }}>{u.name}</div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>ID: {u.id}</div>
                                </div>
                              </div>
                            </td>

                            <td style={{ padding: '0.75rem 0.5rem', color: '#d8b4fe', fontWeight: 500 }}>
                              {u.email}
                            </td>

                            <td style={{ padding: '0.75rem 0.5rem' }}>
                              <span style={{ background: 'rgba(66, 133, 244, 0.15)', color: '#4285F4', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600, border: '1px solid rgba(66, 133, 244, 0.3)' }}>
                                {u.loginMethod || 'Gmail / Google OAuth'}
                              </span>
                            </td>

                            <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>
                              {u.registeredAt}
                            </td>

                            <td style={{ padding: '0.75rem 0.5rem', color: '#fff', fontSize: '0.8rem' }}>
                              {u.lastLoginAt}
                            </td>

                            <td style={{ padding: '0.75rem 0.5rem', textAlign: 'center', fontWeight: 700, color: 'var(--gold-primary)' }}>
                              {u.loginCount || 1} kez
                            </td>

                            <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>
                              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                                <span style={{
                                  padding: '0.2rem 0.6rem',
                                  borderRadius: '10px',
                                  fontSize: '0.75rem',
                                  fontWeight: 600,
                                  background: userApts > 0 ? 'rgba(74, 222, 128, 0.15)' : 'rgba(255,255,255,0.05)',
                                  color: userApts > 0 ? '#4ade80' : 'var(--text-muted)'
                                }}>
                                  {userApts > 0 ? `${userApts} Randevu` : 'Randevusuz'}
                                </span>

                                <button
                                  onClick={() => {
                                    setSelectedMemberEmail(u.email);
                                    setActiveTab('messages');
                                  }}
                                  title="Danışana Mesaj & IBAN Gönder"
                                  style={{ background: 'rgba(243, 198, 66, 0.2)', border: '1px solid var(--gold-primary)', color: 'var(--gold-primary)', padding: '0.3rem 0.6rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600 }}
                                >
                                  <MessageSquare size={13} /> IBAN / Mesaj
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  currentPage={usersPage}
                  totalPages={usersTotalPages}
                  totalItems={filteredUsers.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setUsersPage}
                  itemLabel="danışan"
                />
              </>
            )}
          </div>
        )}

        {/* TAB 6: STATS & OVERVIEW */}
        {activeTab === 'stats' && (
          <div>
            <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '1.25rem' }}>
              Astromeyra Genel Performans ve Gelir Özeti
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Toplam Randevu Talebi</div>
                <div className="font-serif glow-text" style={{ fontSize: '2.2rem', fontWeight: 700, marginTop: '0.25rem' }}>
                  {totalBookings}
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Onaylı / Tamamlanan</div>
                <div className="font-serif" style={{ fontSize: '2.2rem', fontWeight: 700, color: '#4ade80', marginTop: '0.25rem' }}>
                  {confirmedBookings}
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Bekleyen Talepler</div>
                <div className="font-serif" style={{ fontSize: '2.2rem', fontWeight: 700, color: '#f3c642', marginTop: '0.25rem' }}>
                  {pendingBookings}
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Tahmini Toplam Ciro</div>
                <div className="font-serif glow-text" style={{ fontSize: '2.2rem', fontWeight: 700, marginTop: '0.25rem' }}>
                  {totalRevenue.toLocaleString('tr-TR')} ₺
                </div>
              </div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <h4 style={{ color: '#fff', marginBottom: '0.5rem' }}>Hızlı Sistem Durumu</h4>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <div>✦ Veritabanındaki Kayıtlı Gmail Danışanı: <strong style={{ color: '#4285F4' }}>{registeredUsers.length} kişi</strong></div>
                <div>✦ Aktif Hizmet Paketi Sayısı: <strong style={{ color: '#fff' }}>{services.length} adet</strong></div>
                <div>✦ Arşivdeki Toplam Günün Sözü Sayısı: <strong style={{ color: '#fff' }}>{quotesHistory.length} adet</strong></div>
                <div>✦ Bugünün Yayınlanan Sözü: <strong style={{ color: 'var(--gold-primary)' }}>"{dailyQuote.content.slice(0, 65)}..."</strong></div>
                <div>✦ Mevcut Astrolog: <strong style={{ color: '#d8b4fe' }}>{astrologerProfile.name} ({astrologerProfile.title})</strong></div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: MESSAGES MANAGEMENT & IBAN (WHATSAPP STYLE SPLIT-VIEW) */}
        {activeTab === 'messages' && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '620px', height: 'calc(100vh - 240px)' }}>
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={22} color="var(--gold-primary)" />
                Mesajlar & Danışan Sohbetleri (WhatsApp Stil)
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>
                Soldaki listeden danışan seçerek mesaj geçmişini ve son 100 mesajlaşmayı görüntüleyin.
              </p>
            </div>

            {memberGroups.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                <MessageSquare size={36} color="var(--gold-primary)" style={{ opacity: 0.5, marginBottom: '0.75rem' }} />
                <p style={{ margin: 0, fontSize: '1rem', color: '#fff' }}>Henüz sistemde mesaj veya IBAN bildirimi bulunmuyor.</p>
                <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Randevular veya Kullanıcılar sekmesinden üyelerle ilk mesajlaşmayı başlatabilirsiniz.</p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(280px, 340px) 1fr',
                gap: '1px',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                flex: 1,
                minHeight: 0,
                height: '100%'
              }}>
                {/* WHATSAPP LEFT SIDEBAR: CHATS LIST */}
                <div style={{
                  background: 'rgba(12, 9, 28, 0.95)',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRight: '1px solid rgba(255, 255, 255, 0.08)',
                  height: '100%',
                  minHeight: 0,
                  overflow: 'hidden'
                }}>
                  {/* Search Bar */}
                  <div style={{ padding: '0.85rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Sohbet ara..."
                        value={msgSearchTerm}
                        onChange={e => setMsgSearchTerm(e.target.value)}
                        style={{ paddingLeft: '2.2rem', fontSize: '0.82rem', height: '36px', background: 'rgba(255,255,255,0.05)' }}
                      />
                    </div>
                  </div>

                  {/* Member Contacts List */}
                  <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                    {memberGroups
                      .filter(g =>
                        !msgSearchTerm ||
                        g.memberName.toLowerCase().includes(msgSearchTerm.toLowerCase()) ||
                        g.memberEmail.toLowerCase().includes(msgSearchTerm.toLowerCase())
                      )
                      .map(group => {
                        const isSelected = (selectedMemberEmail || memberGroups[0]?.memberEmail)?.toLowerCase() === group.memberEmail.toLowerCase();
                        return (
                          <div
                            key={group.memberEmail}
                            onClick={() => setSelectedMemberEmail(group.memberEmail)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.85rem',
                              padding: '0.85rem 1rem',
                              cursor: 'pointer',
                              background: isSelected ? 'rgba(157, 78, 221, 0.18)' : 'transparent',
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
                                src={group.memberAvatar}
                                alt={group.memberName}
                                style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: isSelected ? '1.5px solid var(--gold-primary)' : '1px solid rgba(255,255,255,0.2)' }}
                              />
                              {group.unreadCount > 0 && (
                                <span style={{
                                  position: 'absolute',
                                  top: '-2px',
                                  right: '-2px',
                                  width: '12px',
                                  height: '12px',
                                  borderRadius: '50%',
                                  background: '#ef4444',
                                  border: '2px solid #0c091c'
                                }} />
                              )}
                            </div>

                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                                <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: isSelected ? 700 : 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {group.memberName}
                                </span>
                                {group.lastMessage && (
                                  <span style={{ fontSize: '0.7rem', color: isSelected ? 'var(--gold-primary)' : 'var(--text-muted)' }}>
                                    {(group.lastMessage.createdAt || '').split(' ')[1] || group.lastMessage.createdAt || ''}
                                  </span>
                                )}
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <p style={{ margin: 0, fontSize: '0.78rem', color: isSelected ? '#d8b4fe' : 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {group.lastMessage ? (
                                    <span>
                                      {group.lastMessage.senderEmail.includes('admin') ? 'Siz: ' : ''}
                                      {group.lastMessage.content}
                                    </span>
                                  ) : 'Henüz mesaj yok'}
                                </p>

                                {group.unreadCount > 0 && (
                                  <span style={{
                                    background: '#ef4444',
                                    color: '#fff',
                                    borderRadius: '10px',
                                    padding: '1px 6px',
                                    fontSize: '0.7rem',
                                    fontWeight: 800,
                                    marginLeft: '0.5rem'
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

                {/* WHATSAPP RIGHT PANE: ACTIVE CONVERSATION CHAT */}
                <div style={{
                  background: 'rgba(7, 5, 18, 0.98)',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  minHeight: 0,
                  overflow: 'hidden'
                }}>
                  {activeSelectedGroup ? (
                    <>
                      {/* Active Chat Header */}
                      <div style={{
                        padding: '0.85rem 1.25rem',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                        background: 'rgba(15, 11, 35, 0.9)',
                        display: 'flex',
                        justify: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <img
                            src={activeSelectedGroup.memberAvatar}
                            alt={activeSelectedGroup.memberName}
                            style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--gold-primary)' }}
                          />
                          <div>
                            <h4 style={{ margin: 0, color: '#fff', fontSize: '1.05rem', fontWeight: 700 }}>
                              {activeSelectedGroup.memberName}
                            </h4>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{activeSelectedGroup.memberEmail}</span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span style={{
                            background: 'rgba(157, 78, 221, 0.2)',
                            border: '1px solid #9d4edd',
                            color: '#d8b4fe',
                            padding: '0.3rem 0.75rem',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}>
                            ⚡ Son {activeThreadMessages.length} Mesajlaşma
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`${activeSelectedGroup.memberName} kişisi ile olan tüm sohbet geçmişini silmek istediğinize emin misiniz?`)) {
                                deleteConversation('admin@astromeyra.com', activeSelectedGroup.memberEmail);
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
                      </div>

                      {/* Chat Messages List (Scrollable Window) */}
                      <div className="custom-scrollbar" style={{
                        flex: 1,
                        minHeight: 0,
                        padding: '1.25rem',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.85rem',
                        background: 'radial-gradient(circle at center, rgba(157,78,221,0.05) 0%, transparent 70%)'
                      }}>
                        {activeThreadMessages.map(msg => {
                          const isAdminMsg = msg.senderEmail.toLowerCase().includes('admin');
                          return (
                            <div
                              key={msg.id}
                              style={{
                                alignSelf: isAdminMsg ? 'flex-end' : 'flex-start',
                                maxWidth: '78%',
                                width: 'fit-content'
                              }}
                            >
                              <div style={{
                                background: isAdminMsg
                                  ? 'linear-gradient(135deg, rgba(157, 78, 221, 0.3) 0%, rgba(100, 43, 153, 0.45) 100%)'
                                  : 'rgba(255, 255, 255, 0.07)',
                                border: isAdminMsg
                                  ? '1px solid rgba(157, 78, 221, 0.5)'
                                  : '1px solid rgba(255, 255, 255, 0.12)',
                                borderRadius: isAdminMsg ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                                padding: '0.85rem 1.1rem',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                              }}>
                                {/* Message Sender & Time */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', marginBottom: '0.35rem' }}>
                                  <span style={{ fontWeight: 700, fontSize: '0.82rem', color: isAdminMsg ? 'var(--gold-primary)' : '#fff', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                    {isAdminMsg ? <ShieldCheck size={14} color="var(--gold-primary)" /> : <User size={14} />}
                                    {msg.senderName} {isAdminMsg && '(Admin)'}
                                  </span>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    {msg.createdAt}
                                  </span>
                                </div>

                                {msg.appointmentId && (
                                  <div style={{ marginBottom: '0.35rem' }}>
                                    <span style={{ background: 'rgba(157, 78, 221, 0.25)', color: '#d8b4fe', padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600 }}>
                                      Randevu: #{msg.appointmentId}
                                    </span>
                                  </div>
                                )}

                                <p style={{ margin: 0, color: '#fff', fontSize: '0.88rem', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                                  {msg.content}
                                </p>

                                {msg.ibanDetails && (
                                  <div style={{
                                    marginTop: '0.6rem',
                                    background: 'rgba(243, 198, 66, 0.12)',
                                    border: '1px solid var(--border-gold)',
                                    borderRadius: '8px',
                                    padding: '0.55rem 0.75rem',
                                    fontSize: '0.8rem',
                                    color: 'var(--gold-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                  }}>
                                    <CreditCard size={15} />
                                    <div>
                                      <strong>IBAN:</strong> {msg.ibanDetails}
                                    </div>
                                  </div>
                                )}

                                <div style={{ marginTop: '0.4rem', textAlign: 'right' }}>
                                  <button
                                    onClick={() => deleteMessage(msg.id)}
                                    style={{ background: 'none', border: 'none', color: '#ef4444', opacity: 0.7, cursor: 'pointer', fontSize: '0.7rem', textDecoration: 'underline' }}
                                  >
                                    Sil
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Chat Input & Reply Footer */}
                      <form
                        onSubmit={handleSendThreadMessage}
                        style={{
                          padding: '0.85rem 1.25rem',
                          background: 'rgba(15, 11, 35, 0.95)',
                          borderTop: '1px solid rgba(255, 255, 255, 0.08)'
                        }}
                      >
                        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', marginBottom: includeIbanInThread ? '0.6rem' : '0' }}>
                          <input
                            type="text"
                            className="form-input"
                            placeholder={`${activeSelectedGroup.memberName} kişisine mesaj yazın...`}
                            value={threadMessageContent}
                            onChange={e => setThreadMessageContent(e.target.value)}
                            required
                            style={{ flex: 1, fontSize: '0.875rem', height: '42px' }}
                          />

                          <button
                            type="button"
                            onClick={() => {
                              setIncludeIbanInThread(!includeIbanInThread);
                              if (!includeIbanInThread && !threadIbanDetails) {
                                setThreadIbanDetails('Garanti BBVA | IBAN: TR12 0006 2000 0000 0000 0000 00 | Alıcı: Meyra Yıldız Astroloji Danışmanlık');
                              }
                            }}
                            title="IBAN Ekle"
                            style={{
                              background: includeIbanInThread ? 'var(--gold-primary)' : 'rgba(255,255,255,0.06)',
                              color: includeIbanInThread ? '#000' : 'var(--gold-primary)',
                              border: '1px solid var(--border-gold)',
                              borderRadius: '10px',
                              padding: '0 0.85rem',
                              height: '42px',
                              cursor: 'pointer',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            <CreditCard size={16} />
                            IBAN
                          </button>

                          <button
                            type="submit"
                            className="btn-primary"
                            style={{ height: '42px', padding: '0 1.25rem', fontSize: '0.88rem' }}
                          >
                            <Send size={16} />
                          </button>
                        </div>

                        {includeIbanInThread && (
                          <input
                            type="text"
                            className="form-input"
                            placeholder="IBAN Detayı..."
                            value={threadIbanDetails}
                            onChange={e => setThreadIbanDetails(e.target.value)}
                            style={{ fontSize: '0.82rem', height: '36px' }}
                          />
                        )}
                      </form>
                    </>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>
                      <MessageSquare size={48} color="var(--gold-primary)" style={{ opacity: 0.4, marginBottom: '1rem' }} />
                      <h4 style={{ color: '#fff', margin: '0 0 0.5rem 0' }}>Sohbet Seçilmedi</h4>
                      <p style={{ fontSize: '0.88rem', margin: 0 }}>Mesaj geçmişini görüntülemek ve yanıt yazmak için soldaki listeden bir danışan seçin.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: SITE SETTINGS (HERO, ANNOUNCEMENT, CONTACT) */}
        {activeTab === 'siteSettings' && (
          <div>
            <div style={{ background: 'rgba(157, 78, 221, 0.1)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid rgba(157, 78, 221, 0.3)' }}>
              <h3 style={{ fontSize: '1.1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                <Sparkles size={18} color="var(--gold-primary)" />
                Ana Sayfa Manşet, Kampanya Bandı ve İletişim Bilgileri
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Sitenin ana sayfa manşet başlığını, kampanya duyurularını, WhatsApp hattını ve sosyal medya adreslerini buradan anında güncelleyebilirsiniz.
              </p>
            </div>

            <form onSubmit={handleSiteSettingsSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Left Card: Hero & Announcement */}
                <div className="glass-card" style={{ padding: '1.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <h4 style={{ color: 'var(--gold-primary)', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Sparkles size={16} /> Manşet (Hero) & Banner
                  </h4>

                  <div className="form-group">
                    <label className="form-label">Ana Sayfa Büyük Başlık</label>
                    <input
                      type="text"
                      className="form-input"
                      value={heroTitle}
                      onChange={e => setHeroTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alt Açıklama Yazısı</label>
                    <textarea
                      className="form-textarea"
                      rows={3}
                      value={heroSubtitle}
                      onChange={e => setHeroSubtitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Kampanya / Duyuru Bandı Metni</label>
                    <input
                      type="text"
                      className="form-input"
                      value={announcementBanner}
                      onChange={e => setAnnouncementBanner(e.target.value)}
                      placeholder="Örn: ✨ Ağustos Ayına Özel %20 İndirim Fırsatı"
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', marginBottom: '1rem' }}>
                    <input
                      type="checkbox"
                      id="bannerActive"
                      checked={isBannerActive}
                      onChange={e => setIsBannerActive(e.target.checked)}
                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                    <label htmlFor="bannerActive" style={{ color: '#fff', fontSize: '0.9rem', cursor: 'pointer' }}>
                      Duyuru Bandını Sitede Göster (Aktif)
                    </label>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">1. Buton Yazısı</label>
                      <input
                        type="text"
                        className="form-input"
                        value={primaryBtnText}
                        onChange={e => setPrimaryBtnText(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">2. Buton Yazısı</label>
                      <input
                        type="text"
                        className="form-input"
                        value={secondaryBtnText}
                        onChange={e => setSecondaryBtnText(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Right Card: Contact & Social */}
                <div className="glass-card" style={{ padding: '1.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <h4 style={{ color: 'var(--gold-primary)', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Users size={16} /> İletişim & Sosyal Medya
                  </h4>

                  <div className="form-group">
                    <label className="form-label">WhatsApp Numarası (Uluslararası Kod İle)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={whatsappNumber}
                      onChange={e => setWhatsappNumber(e.target.value)}
                      placeholder="+90 530 000 00 00"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Instagram Kullanıcı Adı</label>
                    <input
                      type="text"
                      className="form-input"
                      value={instagramUsername}
                      onChange={e => setInstagramUsername(e.target.value)}
                      placeholder="astromeyra"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">İletişim E-posta Adresi</label>
                    <input
                      type="email"
                      className="form-input"
                      value={contactEmail}
                      onChange={e => setContactEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Çalışma Saatleri & Konum Bilgisi</label>
                    <input
                      type="text"
                      className="form-input"
                      value={workingHours}
                      onChange={e => setWorkingHours(e.target.value)}
                      placeholder="Pazartesi - Cumartesi: 10:00 - 19:00"
                      required
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
                <Save size={18} /> Manşet & İletişim Ayarlarını Kaydet
              </button>
            </form>
          </div>
        )}

        {/* TAB: PAYMENT & IBAN SETTINGS */}
        {activeTab === 'paymentSettings' && (
          <div>
            <div style={{ background: 'rgba(157, 78, 221, 0.1)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid rgba(157, 78, 221, 0.3)' }}>
              <h3 style={{ fontSize: '1.1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                <CreditCard size={18} color="var(--gold-primary)" />
                Banka & IBAN Hesap Yönetimi
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Randevu onaylarında ve mesajlarda danışanlara iletilen banka hesabı ve ödeme talimatlarını buradan güncelleyin.
              </p>
            </div>

            <form onSubmit={handlePaymentSettingsSubmit}>
              <div className="glass-card" style={{ padding: '1.5rem', maxWidth: '720px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Banka Adı</label>
                  <input
                    type="text"
                    className="form-input"
                    value={bankName}
                    onChange={e => setBankName(e.target.value)}
                    placeholder="Örn: Garanti BBVA"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">IBAN Numarası</label>
                  <input
                    type="text"
                    className="form-input"
                    value={iban}
                    onChange={e => setIban(e.target.value)}
                    placeholder="TR12 0006 2000 0000 0000 0000 00"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Alıcı İsmi (Hesap Sahibi)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={accountHolder}
                    onChange={e => setAccountHolder(e.target.value)}
                    placeholder="Meyra Yıldız Astroloji Danışmanlık"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Danışanlara İletilen Ödeme Talimatı Yazısı</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={paymentInstructions}
                    onChange={e => setPaymentInstructions(e.target.value)}
                    placeholder="Ödeme açıklama kısmına randevu kodunuzu yazınız..."
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
                <Save size={18} /> Banka & IBAN Bilgilerini Kaydet
              </button>
            </form>
          </div>
        )}

        {/* TAB: THEME & COLOR PRESETS */}
        {activeTab === 'themeSettings' && (
          <div>
            <div style={{ background: 'rgba(157, 78, 221, 0.1)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid rgba(157, 78, 221, 0.3)' }}>
              <h3 style={{ fontSize: '1.1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                <Edit size={18} color="var(--gold-primary)" />
                Tema Renkleri ve Hazır Renk Paletleri
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Astromeyra platformunun tüm canlı renk paletini tek tıkla değiştirebilir, hazır temaları uygulayabilir veya özel renk kombinasyonları oluşturabilirsiniz.
              </p>
            </div>

            {/* Presets List */}
            <h4 style={{ color: '#fff', marginBottom: '1rem' }}>Hazır Tema Paletleri:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
              {themePresets.map(preset => {
                const isSelected = themeConfig.presetId === preset.id;
                return (
                  <div
                    key={preset.id}
                    onClick={() => {
                      applyThemePreset(preset.id);
                      setThemePrimaryColor(preset.primaryColor);
                      setThemeAccentColor(preset.accentColor);
                      setThemeBgDark(preset.bgDark);
                    }}
                    className="glass-card"
                    style={{
                      padding: '1.25rem',
                      cursor: 'pointer',
                      border: isSelected ? `2px solid ${preset.primaryColor}` : '1px solid rgba(255,255,255,0.1)',
                      boxShadow: isSelected ? `0 0 20px ${preset.primaryColor}40` : 'none',
                      transition: 'all 0.25s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                      <strong style={{ color: '#fff', fontSize: '0.95rem', lineHeight: 1.3 }}>{preset.name}</strong>
                      {isSelected && <Check size={16} color={preset.primaryColor} style={{ minWidth: '16px' }} />}
                    </div>
                    {preset.description && (
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0 0 0.85rem 0', lineHeight: 1.3 }}>
                        {preset.description}
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: '0.5rem', height: '28px', borderRadius: '8px', overflow: 'hidden' }}>
                      <div style={{ flex: 2, background: preset.primaryColor }} title="Ana Renk" />
                      <div style={{ flex: 1.5, background: preset.accentColor }} title="Vurgu Rengi" />
                      <div style={{ flex: 1, background: preset.bgDark, border: '1px solid rgba(255,255,255,0.2)' }} title="Arka Plan" />
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Custom Color Selector Form */}
            <h4 style={{ color: '#fff', marginBottom: '1rem' }}>Özel Renk İnce Ayarı:</h4>
            <form onSubmit={handleThemeSettingsSubmit}>
              <div className="glass-card" style={{ padding: '1.5rem', maxWidth: '640px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.25rem' }}>
                  <div className="form-group">
                    <label className="form-label">Ana Vurgu Rengi (Gold/Altın)</label>
                    <input
                      type="color"
                      value={themePrimaryColor}
                      onChange={e => setThemePrimaryColor(e.target.value)}
                      style={{ width: '100%', height: '44px', padding: '2px', background: 'none', border: 'none', cursor: 'pointer' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">İkincil Vurgu Rengi (Mor/Işık)</label>
                    <input
                      type="color"
                      value={themeAccentColor}
                      onChange={e => setThemeAccentColor(e.target.value)}
                      style={{ width: '100%', height: '44px', padding: '2px', background: 'none', border: 'none', cursor: 'pointer' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Sanal Arka Plan (Koyu Ton)</label>
                    <input
                      type="color"
                      value={themeBgDark}
                      onChange={e => setThemeBgDark(e.target.value)}
                      style={{ width: '100%', height: '44px', padding: '2px', background: 'none', border: 'none', cursor: 'pointer' }}
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
                <Save size={18} /> Özel Renk Ayarlarını Kaydet
              </button>
            </form>
          </div>
        )}


        {/* Admin Direct Send Message & IBAN Modal */}
        {sendMsgModalTarget && (
          <div className="modal-overlay" onClick={() => setSendMsgModalTarget(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 className="font-serif gradient-title" style={{ fontSize: '1.4rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MessageSquare size={20} /> Danışana Mesaj & IBAN Gönder
                </h3>
                <button
                  onClick={() => setSendMsgModalTarget(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '0.75rem 1rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
                <div>Alıcı: <strong style={{ color: '#fff' }}>{sendMsgModalTarget.name}</strong></div>
                <div>Gmail: <strong style={{ color: '#d8b4fe' }}>{sendMsgModalTarget.email}</strong></div>
                {sendMsgModalTarget.appointmentId && <div>Randevu Kodu: <strong style={{ color: 'var(--gold-primary)' }}>#{sendMsgModalTarget.appointmentId}</strong></div>}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSendMsgIban('Garanti BBVA | IBAN: TR12 0006 2000 0000 0000 0000 00 | Alıcı: Meyra Yıldız Astroloji Danışmanlık');
                    setSendMsgContent(`Merhaba ${sendMsgModalTarget.name},\n\nRandevu talebiniz alınmıştır. Görüşme öncesinde ödemenizi aşağıdaki IBAN hesabına açıklama kısmına Randevu Kodunuzu (${sendMsgModalTarget.appointmentId || 'Randevunuz'}) yazarak gerçekleştirebilirsiniz.`);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    background: 'linear-gradient(135deg, rgba(243, 198, 66, 0.2), rgba(157, 78, 221, 0.2))',
                    border: '1px solid var(--border-gold)',
                    borderRadius: '10px',
                    color: 'var(--gold-primary)',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <CreditCard size={16} /> 💳 Otomatik Hazır IBAN & Ödeme Mesajı Ekle
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                if (!sendMsgContent.trim()) return;

                sendMessage({
                  senderEmail: 'admin@astromeyra.com',
                  senderName: 'Meyra Yıldız (Baş Astrolog)',
                  receiverEmail: sendMsgModalTarget.email,
                  receiverName: sendMsgModalTarget.name,
                  appointmentId: sendMsgModalTarget.appointmentId,
                  content: sendMsgContent.trim(),
                  ibanDetails: sendMsgIban.trim() || undefined
                });

                setSendMsgModalTarget(null);
                setSendMsgContent('');
                setSendMsgIban('');
              }}>
                <div className="form-group">
                  <label className="form-label">Mesaj İçeriği</label>
                  <textarea
                    className="form-textarea"
                    rows={4}
                    value={sendMsgContent}
                    onChange={e => setSendMsgContent(e.target.value)}
                    placeholder="Danışana iletmek istediğiniz mesajı yazın..."
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">IBAN / Ödeme Bilgileri (İsteğe Bağlı)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={sendMsgIban}
                    onChange={e => setSendMsgIban(e.target.value)}
                    placeholder="Örn: Garanti BBVA TR12 0006..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setSendMsgModalTarget(null)}
                  >
                    İptal
                  </button>

                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    <Send size={16} /> Mesajı Gönder
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Instagram Visual Share Modal */}
        {instagramModalQuote && (
          <InstagramShareModal
            isOpen={!!instagramModalQuote}
            onClose={() => setInstagramModalQuote(null)}
            quote={instagramModalQuote}
          />
        )}
      </main>
    </div>
  );
};
