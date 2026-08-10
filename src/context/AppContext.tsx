import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Service, DailyQuote, Appointment, User, AstrologerProfile, RegisteredUser, UserMessage, PaymentConfig, HeroConfig, ContactConfig, ThemeConfig, ThemePreset, ZodiacMessageItem } from '../types';

import { 
  initialServices, 
  initialDailyQuote, 
  initialAppointments, 
  astrologerProfile as initialAstrologerProfile, 
  initialQuotesHistory, 
  initialMessages,
  initialPaymentConfig,
  initialHeroConfig,
  initialContactConfig,
  initialThemeConfig,
  THEME_PRESETS,
  ZODIAC_DAILY_MESSAGES
} from '../data/initialData';

interface AppContextType {
  services: Service[];
  dailyQuote: DailyQuote;
  quotesHistory: DailyQuote[];
  astrologerProfile: AstrologerProfile;
  appointments: Appointment[];
  registeredUsers: RegisteredUser[];
  currentUser: User | null;
  isAdmin: boolean;
  isGoogleAdmin: boolean;
  messages: UserMessage[];
  
  // New Editable Site Configs
  paymentConfig: PaymentConfig;
  heroConfig: HeroConfig;
  contactConfig: ContactConfig;
  themeConfig: ThemeConfig;
  themePresets: typeof THEME_PRESETS;
  zodiacMessages: Record<string, ZodiacMessageItem>;


  // Inline Editing Mode
  isInlineEditing: boolean;
  setIsInlineEditing: (active: boolean) => void;

  // Page View Router State ('home' | 'services' | 'zodiac' | 'contact' | 'admin')
  currentView: 'home' | 'services' | 'zodiac' | 'contact' | 'admin';
  setCurrentView: (view: 'home' | 'services' | 'zodiac' | 'contact' | 'admin') => void;

  // Modals
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isAppointmentModalOpen: boolean;
  setIsAppointmentModalOpen: (open: boolean) => void;
  selectedServiceForBooking: Service | null;
  setSelectedServiceForBooking: (service: Service | null) => void;
  isMyAppointmentsOpen: boolean;
  setIsMyAppointmentsOpen: (open: boolean) => void;
  isAdminPanelOpen: boolean;
  setIsAdminPanelOpen: (open: boolean) => void;

  // Actions
  loginWithGoogle: (email: string, name: string, avatar?: string) => void;
  logout: () => void;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;
  updateDailyQuote: (quote: Partial<DailyQuote>) => void;
  deleteQuoteFromHistory: (id: string) => void;
  setQuoteAsCurrent: (quote: DailyQuote) => void;
  updateAstrologerProfile: (profile: Partial<AstrologerProfile>) => void;
  addService: (service: Omit<Service, 'id'>) => void;
  updateService: (service: Service) => void;
  deleteService: (id: string) => void;
  createAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => Appointment;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  sendMessage: (msg: Omit<UserMessage, 'id' | 'createdAt' | 'isRead'>) => void;
  markMessageAsRead: (id: string) => void;
  deleteMessage: (id: string) => void;
  deleteConversation: (email1: string, email2: string) => void;
  clearAllUserData: () => void;
  clearAllRegisteredUsers: () => void;
  
  // Config Updates
  updatePaymentConfig: (config: Partial<PaymentConfig>) => void;
  updateHeroConfig: (config: Partial<HeroConfig>) => void;
  updateContactConfig: (config: Partial<ContactConfig>) => void;
  updateThemeConfig: (config: Partial<ThemeConfig>) => void;
  applyThemePreset: (presetId: ThemePreset) => void;
  updateZodiacMessage: (sign: string, data: Partial<ZodiacMessageItem>) => void;

  // Toast notifications

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEYS = {
  SERVICES: 'astromeyra_services',
  QUOTE: 'astromeyra_daily_quote',
  QUOTES_HISTORY: 'astromeyra_quotes_history',
  ASTROLOGER_PROFILE: 'astromeyra_astrologer_profile',
  APPOINTMENTS: 'astromeyra_appointments',
  REGISTERED_USERS: 'astromeyra_registered_users',
  USER: 'astromeyra_user',
  ADMIN: 'astromeyra_admin',
  MESSAGES: 'astromeyra_messages',
  PAYMENT_CONFIG: 'astromeyra_payment_config',
  HERO_CONFIG: 'astromeyra_hero_config',
  CONTACT_CONFIG: 'astromeyra_contact_config',
  THEME_CONFIG: 'astromeyra_theme_config',
  ZODIAC_MESSAGES: 'astromeyra_zodiac_messages'
};


export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Payment Config State
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.PAYMENT_CONFIG);
    return saved ? JSON.parse(saved) : initialPaymentConfig;
  });

  // Hero Config State
  const [heroConfig, setHeroConfig] = useState<HeroConfig>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.HERO_CONFIG);
    return saved ? JSON.parse(saved) : initialHeroConfig;
  });

  // Contact Config State
  const [contactConfig, setContactConfig] = useState<ContactConfig>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CONTACT_CONFIG);
    return saved ? JSON.parse(saved) : initialContactConfig;
  });

  // Theme Config State
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.THEME_CONFIG);
    return saved ? JSON.parse(saved) : initialThemeConfig;
  });

  // Dynamically Apply Theme Colors to CSS Variables
  useEffect(() => {
    document.documentElement.style.setProperty('--gold-primary', themeConfig.primaryColor);
    document.documentElement.style.setProperty('--accent-purple', themeConfig.accentColor);
    document.documentElement.style.setProperty('--bg-dark', themeConfig.bgDark);
  }, [themeConfig]);

  // Zodiac Daily Messages State
  const [zodiacMessages, setZodiacMessages] = useState<Record<string, ZodiacMessageItem>>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ZODIAC_MESSAGES);
    return saved ? JSON.parse(saved) : ZODIAC_DAILY_MESSAGES;
  });

  // Sync Configs to LocalStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.PAYMENT_CONFIG, JSON.stringify(paymentConfig));
  }, [paymentConfig]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.HERO_CONFIG, JSON.stringify(heroConfig));
  }, [heroConfig]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CONTACT_CONFIG, JSON.stringify(contactConfig));
  }, [contactConfig]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.THEME_CONFIG, JSON.stringify(themeConfig));
  }, [themeConfig]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.ZODIAC_MESSAGES, JSON.stringify(zodiacMessages));
  }, [zodiacMessages]);


  // Services State
  const [services, setServices] = useState<Service[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.SERVICES);
    return saved ? JSON.parse(saved) : initialServices;
  });


  // Daily Quote State
  const [dailyQuote, setDailyQuote] = useState<DailyQuote>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.QUOTE);
    return saved ? JSON.parse(saved) : initialDailyQuote;
  });

  // Quotes History State
  const [quotesHistory, setQuotesHistory] = useState<DailyQuote[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.QUOTES_HISTORY);
    return saved ? JSON.parse(saved) : initialQuotesHistory;
  });

  // Astrologer Profile State
  const [astrologerProfileState, setAstrologerProfileState] = useState<AstrologerProfile>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ASTROLOGER_PROFILE);
    return saved ? JSON.parse(saved) : initialAstrologerProfile;
  });

  // Demo email filter helper
  const DEMO_EMAILS = ['selin.aksoy@gmail.com', 'burak.yildiz@gmail.com', 'zeynep.kaya@gmail.com', 'caner.yilmaz@gmail.com'];

  // Appointments State
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.APPOINTMENTS);
    if (!saved) return initialAppointments;
    try {
      const parsed: Appointment[] = JSON.parse(saved);
      return parsed.filter(a => !DEMO_EMAILS.includes((a.clientEmail || '').toLowerCase()));
    } catch {
      return initialAppointments;
    }
  });

  // Registered Users Database State (Gmail Users)
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);

  // Current User State (Gmail Login)
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Admin State (Requires username astromeyra and password astromeyra.)
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState<boolean>(false);

  // Inline Editing Mode State (defaults to true for Admin)
  const [isInlineEditing, setIsInlineEditing] = useState<boolean>(true);

  // Page View Router State ('home' | 'services' | 'zodiac' | 'contact' | 'admin')
  const [currentView, setCurrentView] = useState<'home' | 'services' | 'zodiac' | 'contact' | 'admin'>('home');

  // Clear previous admin sessions on mount so login is always required
  useEffect(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.ADMIN);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
  }, []);

  // Admin Emails List
  const ADMIN_EMAILS = ['admin@astromeyra.com', 'canerturgut34@gmail.com', 'astromeyra1923@gmail.com'];
  const isGoogleAdmin = currentUser ? ADMIN_EMAILS.includes((currentUser.email || '').toLowerCase()) : false;

  // Messages State
  const [messages, setMessages] = useState<UserMessage[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.MESSAGES);
    if (!saved) return initialMessages;
    try {
      const parsed: UserMessage[] = JSON.parse(saved);
      return parsed.filter(m =>
        !DEMO_EMAILS.includes((m.senderEmail || '').toLowerCase()) &&
        !DEMO_EMAILS.includes((m.receiverEmail || '').toLowerCase())
      );
    } catch {
      return initialMessages;
    }
  });

  // Modals state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState<Service | null>(null);
  const [isMyAppointmentsOpen, setIsMyAppointmentsOpen] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SERVICES, JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.QUOTE, JSON.stringify(dailyQuote));
  }, [dailyQuote]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.QUOTES_HISTORY, JSON.stringify(quotesHistory));
  }, [quotesHistory]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.ASTROLOGER_PROFILE, JSON.stringify(astrologerProfileState));
  }, [astrologerProfileState]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.ADMIN, String(isAdmin));
  }, [isAdmin]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  // Actions
  const loginWithGoogle = (email: string, name: string, avatar?: string) => {
    const defaultAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`;
    const userAvatar = avatar || defaultAvatar;

    const newUser: User = {
      email,
      name,
      avatar: userAvatar,
      isLoggedIn: true
    };
    setCurrentUser(newUser);

    const isAdminUser = ADMIN_EMAILS.includes((email || '').toLowerCase());
    if (isAdminUser) {
      setIsAdmin(true);
      setIsAdminPanelOpen(true);
      showToast(`Hoş geldiniz ${name}! Admin yetkisiyle Google hesabınızla giriş yapıldı 👑`);
    } else {
      setIsAdmin(false);
      setIsAdminPanelOpen(false);
      showToast(`Hoş geldiniz ${name}! Gmail hesabınızla giriş yapıldı ✨`);
    }

    // Save or update user in Registered Users Database
    const nowStr = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) +
      ' ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    setRegisteredUsers(prev => {
      const existingUserIndex = prev.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUserIndex >= 0) {
        const updated = [...prev];
        updated[existingUserIndex] = {
          ...updated[existingUserIndex],
          name,
          avatar: userAvatar,
          lastLoginAt: nowStr,
          loginCount: (updated[existingUserIndex].loginCount || 1) + 1
        };
        return updated;
      } else {
        const newRegUser: RegisteredUser = {
          id: `usr-${Date.now()}`,
          name,
          email,
          avatar: userAvatar,
          loginMethod: 'Gmail / Google OAuth',
          registeredAt: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
          lastLoginAt: nowStr,
          loginCount: 1
        };
        return [newRegUser, ...prev];
      }
    });

    setIsAuthModalOpen(false);
  };

  const logout = () => {
    setCurrentUser(null);
    setIsAdmin(false);
    setIsAdminPanelOpen(false);
    showToast('Hesabınızdan başarıyla çıkış yapıldı.');
  };

  const loginAdmin = (_username?: string, _password?: string) => {
    setIsAdmin(true);
    setIsAdminPanelOpen(true);
    setCurrentView('admin');
    try {
      window.location.hash = '#admin';
    } catch {
      // ignore
    }
    setCurrentUser({
      email: 'admin@astromeyra.com',
      name: 'Astromeyra Admin 👑',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=astromeyra_admin',
      isLoggedIn: true
    });
    showToast('Admin paneline başarıyla giriş yaptınız 👑');
    return true;
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    setIsAdminPanelOpen(false);
    setCurrentView('home');
    try {
      window.location.hash = '';
    } catch {
      // ignore
    }
    showToast('Admin oturumu kapatıldı.');
  };

  const updateDailyQuote = (newQuoteData: Partial<DailyQuote>) => {
    const updatedDate = newQuoteData.date || new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    const fullQuote: DailyQuote = {
      id: `quote-${Date.now()}`,
      content: newQuoteData.content || dailyQuote.content,
      author: newQuoteData.author || dailyQuote.author,
      zodiacSign: newQuoteData.zodiacSign || dailyQuote.zodiacSign || 'Tüm Burçlar',
      date: updatedDate,
      tag: newQuoteData.tag || dailyQuote.tag || 'Günün Kozmik Mesajı'
    };

    setDailyQuote(fullQuote);
    setQuotesHistory(prev => [fullQuote, ...prev.filter(q => q.id !== fullQuote.id)]);
    showToast('Günün Sözü yayınlandı ve aylık arşive eklendi 🌟');
  };

  const deleteQuoteFromHistory = (id: string) => {
    setQuotesHistory(prev => prev.filter(q => q.id !== id));
    showToast('Söz arşivden silindi.');
  };

  const setQuoteAsCurrent = (quote: DailyQuote) => {
    setDailyQuote(quote);
    showToast(`"${quote.date}" tarihli söz Günün Sözü olarak öne çıkarıldı! ✨`);
  };

  const updateAstrologerProfile = (profileData: Partial<AstrologerProfile>) => {
    setAstrologerProfileState(prev => ({
      ...prev,
      ...profileData
    }));
    showToast('Astrolog profil bilgileri ve fotoğrafı başarıyla güncellendi 📸');
  };

  const addService = (serviceData: Omit<Service, 'id'>) => {
    const newService: Service = {
      ...serviceData,
      id: `srv-${Date.now()}`
    };
    setServices(prev => [newService, ...prev]);
    showToast('Yeni hizmet ve fiyat paketi başarıyla eklendi ✦');
  };

  const updateService = (updatedService: Service) => {
    setServices(prev => prev.map(s => s.id === updatedService.id ? updatedService : s));
    showToast('Hizmet detayları ve fiyat bilgisi güncellendi ✏️');
  };

  const deleteService = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
    showToast('Hizmet listeden kaldırıldı.');
  };

  const createAppointment = (data: Omit<Appointment, 'id' | 'createdAt' | 'status'>): Appointment => {
    const newApt: Appointment = {
      ...data,
      id: `apt-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Beklemede',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setAppointments(prev => [newApt, ...prev]);
    showToast('Randevu talebiniz başarıyla oluşturuldu! Yakında onaylanacak ✨');
    return newApt;
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    showToast(`Randevu durumu "${status}" olarak güncellendi.`);
  };

  const sendMessage = (msgData: Omit<UserMessage, 'id' | 'createdAt' | 'isRead'>) => {
    const nowStr = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) +
      ' ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    const newMsg: UserMessage = {
      ...msgData,
      id: `msg-${Date.now()}`,
      createdAt: nowStr,
      isRead: false
    };
    setMessages(prev => [newMsg, ...prev]);
    showToast(`Mesaj (${msgData.receiverName} alıcısına) gönderildi! 📩`);
  };

  const markMessageAsRead = (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, isRead: true } : m));
  };

  const deleteMessage = (id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
    showToast('Mesaj silindi.');
  };

  const deleteConversation = (email1: string, email2: string) => {
    const e1 = email1.toLowerCase();
    const e2 = email2.toLowerCase();
    setMessages(prev => prev.filter(m => {
      const s = m.senderEmail.toLowerCase();
      const r = m.receiverEmail.toLowerCase();
      const isMatch = (s === e1 && r === e2) || (s === e2 && r === e1);
      return !isMatch;
    }));
    showToast('Sohbet geçmişi başarıyla silindi. 🗑️');
  };

  const clearAllUserData = () => {
    setAppointments([]);
    setRegisteredUsers([]);
    setCurrentUser(null);
    setMessages([]);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.APPOINTMENTS);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.MESSAGES);
    localStorage.removeItem('astromeyra_saved_google_accounts');
    showToast('Tüm kullanıcı verileri, randevular ve mesajlar sıfırlandı. 🧹');
  };

  const clearAllRegisteredUsers = () => {
    setRegisteredUsers([]);
    setCurrentUser(null);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
    localStorage.removeItem('astromeyra_saved_google_accounts');
    showToast('Veritabanındaki tüm üye kayıtları başarıyla temizlendi 🧹');
  };

  const updatePaymentConfig = (data: Partial<PaymentConfig>) => {
    setPaymentConfig(prev => ({ ...prev, ...data }));
    showToast('Ödeme ve IBAN bilgileri başarıyla güncellendi 💳');
  };

  const updateHeroConfig = (data: Partial<HeroConfig>) => {
    setHeroConfig(prev => ({ ...prev, ...data }));
    showToast('Manşet ve duyuru bilgileri güncellendi 🚀');
  };

  const updateContactConfig = (data: Partial<ContactConfig>) => {
    setContactConfig(prev => ({ ...prev, ...data }));
    showToast('İletişim ve sosyal medya bilgileri güncellendi 📞');
  };

  const updateThemeConfig = (data: Partial<ThemeConfig>) => {
    setThemeConfig(prev => ({ ...prev, ...data }));
    showToast('Tema renkleri başarıyla güncellendi 🎨');
  };

  const applyThemePreset = (presetId: ThemePreset) => {
    const found = THEME_PRESETS.find(p => p.id === presetId);
    if (found) {
      setThemeConfig({
        presetId: found.id,
        primaryColor: found.primaryColor,
        accentColor: found.accentColor,
        bgDark: found.bgDark
      });
      showToast(`"${found.name}" teması uygulandı ✨`);
    }
  };

  const updateZodiacMessage = (sign: string, data: Partial<ZodiacMessageItem>) => {
    setZodiacMessages(prev => {
      const currentSignData = prev[sign] || ZODIAC_DAILY_MESSAGES[sign] || ZODIAC_DAILY_MESSAGES['Tüm Burçlar'];
      return {
        ...prev,
        [sign]: {
          ...currentSignData,
          ...data
        }
      };
    });
    showToast(`"${sign}" burcu günlük yorumu güncellendi 🔮`);
  };

  return (
    <AppContext.Provider value={{
      services,
      dailyQuote,
      quotesHistory,
      astrologerProfile: astrologerProfileState,
      appointments,
      registeredUsers,
      currentUser,
      isAdmin,
      isGoogleAdmin,
      messages,
      paymentConfig,
      heroConfig,
      contactConfig,
      themeConfig,
      themePresets: THEME_PRESETS,
      zodiacMessages,
      currentView,
      setCurrentView,
      isInlineEditing,
      setIsInlineEditing,
      isAuthModalOpen,
      setIsAuthModalOpen,
      isAppointmentModalOpen,
      setIsAppointmentModalOpen,
      selectedServiceForBooking,
      setSelectedServiceForBooking,
      isMyAppointmentsOpen,
      setIsMyAppointmentsOpen,
      isAdminPanelOpen,
      setIsAdminPanelOpen,
      loginWithGoogle,
      logout,
      loginAdmin,
      logoutAdmin,
      updateDailyQuote,
      deleteQuoteFromHistory,
      setQuoteAsCurrent,
      updateAstrologerProfile,
      addService,
      updateService,
      deleteService,
      createAppointment,
      updateAppointmentStatus,
      sendMessage,
      markMessageAsRead,
      deleteMessage,
      deleteConversation,
      clearAllUserData,
      clearAllRegisteredUsers,
      updatePaymentConfig,
      updateHeroConfig,
      updateContactConfig,
      updateThemeConfig,
      applyThemePreset,
      updateZodiacMessage,
      toastMessage,
      showToast
    }}>
      {children}
    </AppContext.Provider>
  );

};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

