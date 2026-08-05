import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Service, DailyQuote, Appointment, User, AstrologerProfile, RegisteredUser, UserMessage } from '../types';
import { initialServices, initialDailyQuote, initialAppointments, astrologerProfile as initialAstrologerProfile, initialQuotesHistory, initialRegisteredUsers, initialMessages } from '../data/initialData';

interface AppContextType {
  services: Service[];
  dailyQuote: DailyQuote;
  quotesHistory: DailyQuote[];
  astrologerProfile: AstrologerProfile;
  appointments: Appointment[];
  registeredUsers: RegisteredUser[];
  currentUser: User | null;
  isAdmin: boolean;
  messages: UserMessage[];
  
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
  loginAdmin: (password: string) => boolean;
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
  MESSAGES: 'astromeyra_messages'
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS);
    if (!saved) return initialRegisteredUsers;
    try {
      const parsed: RegisteredUser[] = JSON.parse(saved);
      return parsed.filter(u => !DEMO_EMAILS.includes((u.email || '').toLowerCase()));
    } catch {
      return initialRegisteredUsers;
    }
  });

  // Current User State (Gmail Login)
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.USER);
    if (!saved) return null;
    try {
      const parsed: User = JSON.parse(saved);
      if (DEMO_EMAILS.includes((parsed.email || '').toLowerCase())) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  // Admin State
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    const savedUserStr = localStorage.getItem(LOCAL_STORAGE_KEYS.USER);
    if (savedUserStr) {
      try {
        const savedUser = JSON.parse(savedUserStr);
        if (savedUser?.email?.toLowerCase() === 'admin@astromeyra.com') {
          return true;
        }
      } catch (e) {
        // ignore
      }
    }
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ADMIN);
    return saved ? JSON.parse(saved) === 'true' : false;
  });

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
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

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

    if (email.toLowerCase() === 'admin@astromeyra.com') {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
      setIsAdminPanelOpen(false);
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
    showToast(`Hoş geldiniz, ${name}! Gmail hesabınızla giriş yapıldı ✨`);
  };

  const logout = () => {
    setCurrentUser(null);
    setIsAdmin(false);
    setIsAdminPanelOpen(false);
    showToast('Hesabınızdan başarıyla çıkış yapıldı.');
  };

  const loginAdmin = (password: string) => {
    if (password === 'admin123' || password === 'admin' || password === 'astro2026') {
      setIsAdmin(true);
      if (!currentUser || currentUser.email.toLowerCase() !== 'admin@astromeyra.com') {
        setCurrentUser({
          email: 'admin@astromeyra.com',
          name: 'Meyra Yıldız (Admin)',
          avatar: '/astrologer_meyra.png',
          isLoggedIn: true
        });
      }
      setIsAdminPanelOpen(true);
      showToast('Admin paneline başarıyla giriş yaptınız 👑');
      return true;
    } else {
      showToast('Hatalı admin şifresi! Lütfen tekrar deneyin.');
      return false;
    }
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    setIsAdminPanelOpen(false);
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
      messages,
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

