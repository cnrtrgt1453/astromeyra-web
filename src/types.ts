export interface Service {
  id: string;
  title: string;
  price: number;
  currency: string;
  duration: number; // minutes
  description: string;
  features: string[];
  popular?: boolean;
  category: 'Natal' | 'İlişki' | 'Öngörü' | 'Rektifikasyon';
  icon: string;
}

export interface Appointment {
  id: string;
  serviceId: string;
  serviceTitle: string;
  price: number;
  currency: string;
  clientName: string;
  clientEmail: string;
  birthDate: string;
  birthTime: string;
  birthCity: string;
  notes?: string;
  appointmentDate: string;
  timeSlot: string;
  status: 'Beklemede' | 'Onaylandı' | 'Tamamlandı' | 'İptal Edildi';
  createdAt: string;
}

export interface DailyQuote {
  id: string;
  content: string;
  author: string;
  zodiacSign?: string;
  date: string;
  tag: string;
}

export interface User {
  email: string;
  name: string;
  avatar: string;
  isLoggedIn: boolean;
}

export interface AstrologerProfile {
  name: string;
  title: string;
  bio: string;
  avatar: string;
  experienceYears: number;
  totalConsultations: number;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  loginMethod: string;
  registeredAt: string;
  lastLoginAt: string;
  loginCount: number;
}

export interface UserMessage {
  id: string;
  senderEmail: string;
  senderName: string;
  receiverEmail: string;
  receiverName: string;
  appointmentId?: string;
  content: string;
  ibanDetails?: string;
  createdAt: string;
  isRead: boolean;
}

export interface PaymentConfig {
  bankName: string;
  iban: string;
  accountHolder: string;
  paymentInstructions: string;
}

export interface HeroConfig {
  title: string;
  subtitle: string;
  announcementBanner: string;
  isBannerActive: boolean;
  primaryBtnText: string;
  secondaryBtnText: string;
}

export interface ContactConfig {
  whatsappNumber: string;
  instagramUsername: string;
  email: string;
  phone: string;
  workingHours: string;
}

export type ThemePreset = 
  | 'cosmic-gold' 
  | 'lunar-silver' 
  | 'amethyst-portal' 
  | 'saturn-karma' 
  | 'emerald-gaia' 
  | 'neptune-vision' 
  | 'martian-ruby';

export interface ThemeConfig {
  presetId: ThemePreset;
  primaryColor: string;
  accentColor: string;
  bgDark: string;
}

export interface ZodiacMessageItem {
  quote: string;
  focus: string;
  luckyColor: string;
  luckyNumber: number;
}




