import type { Service, DailyQuote, Appointment, AstrologerProfile, RegisteredUser, UserMessage } from '../types';

export const initialRegisteredUsers: RegisteredUser[] = [
  {
    id: 'usr-1',
    name: 'Selin Aksoy',
    email: 'selin.aksoy@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
    loginMethod: 'Gmail / Google OAuth',
    registeredAt: '2 Ağustos 2026',
    lastLoginAt: '4 Ağustos 2026 11:20',
    loginCount: 5
  },
  {
    id: 'usr-2',
    name: 'Caner Yılmaz',
    email: 'caner.yilmaz@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    loginMethod: 'Gmail / Google OAuth',
    registeredAt: '1 Ağustos 2026',
    lastLoginAt: '4 Ağustos 2026 09:45',
    loginCount: 3
  },
  {
    id: 'usr-3',
    name: 'Zeynep Kaya',
    email: 'zeynep.kaya@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    loginMethod: 'Gmail / Google OAuth',
    registeredAt: '31 Temmuz 2026',
    lastLoginAt: '3 Ağustos 2026 18:30',
    loginCount: 2
  }
];

export const initialServices: Service[] = [
  {
    id: 'srv-1',
    title: 'Doğum Haritası (Natal Harita) Analizi',
    price: 2400,
    currency: '₺',
    duration: 60,
    description: 'Doğum anınızdaki gökyüzü konumlanması ile potansiyellerinizi, yaşam amacınızı, kariyer ve ilişki dinamiklerinizi detaylıca keşfedin.',
    features: [
      '60 Dakika Birebir Online Görüşme',
      'Kişiselleştirilmiş PDF Harita Raporu',
      'Gezegen Konumları ve Açı Analizleri',
      'Ses ve Video Kaydı Hediyesi'
    ],
    popular: true,
    category: 'Natal',
    icon: 'Compass'
  },
  {
    id: 'srv-2',
    title: 'Sinastri & İlişki Uyum Analizi',
    price: 3200,
    currency: '₺',
    duration: 75,
    description: 'Partnerinizle aranızdaki astrolojik uyumu, karmik bağları, güçlü yönlerinizi ve dönüştürülmesi gereken dinamikleri öğrenin.',
    features: [
      '75 Dakika İki Kişilik Analiz',
      'Çift Harita Uyum Skorlama ve Raporu',
      'İletişim ve Duygusal Bağ Dinamikleri',
      'Karmik Geçmiş & Gelecek Öngörüsü'
    ],
    popular: false,
    category: 'İlişki',
    icon: 'HeartHandshake'
  },
  {
    id: 'srv-3',
    title: 'Yıllık Transit & Gelecek Öngörüsü',
    price: 2800,
    currency: '₺',
    duration: 60,
    description: 'Önümüzdeki 12 ay boyunca Jüpiter, Satürn ve tutulmaların yaşam alanlarınıza etkisini ve fırsat dönemlerini haritalandırın.',
    features: [
      '1 Yıllık Ay Ay Öngörü Takvimi',
      'Kariyer, Finans ve Aşk Fırsat Haritası',
      'Güneş Dönüşü (Solar Return) Analizi',
      'Soru-Cevap Odaklı Görüşme'
    ],
    popular: true,
    category: 'Öngörü',
    icon: 'Sparkles'
  },
// Removed Tarot service and TAROT_CARDS array
  {
    id: 'srv-5',
    title: 'Doğum Saati Tespiti (Rektifikasyon)',
    price: 3500,
    currency: '₺',
    duration: 90,
    description: 'Tam doğum saatinizi bilmiyorsanız, hayatınızdaki dönüm noktası olaylardan yola çıkarak matematiksel yöntemlerle doğum saatinizi netleştiriyoruz.',
    features: [
      'Yaşam Olayları Matris İncelemesi',
      'Dakik Hassasiyette Saat Tespiti',
      'Onaylı Rektifikasyon Raporu',
      'Doğum Haritası Özet Açıklaması'
    ],
    popular: false,
    category: 'Rektifikasyon',
    icon: 'Clock'
  }
];

export const initialDailyQuote: DailyQuote = {
  id: 'quote-today',
  content: 'Gökyüzü bir tesadüf değil, ruhun yeryüzündeki pusulasıdır. Yıldızların açısı ne olursa olsun, kendi ışığını parlatma cesareti senin elindedir.',
  author: 'Meyra Yıldız - Baş Astrolog',
  zodiacSign: 'Tüm Burçlar',
  date: '4 Ağustos 2026',
  tag: 'Günün Kozmik Mesajı'
};

export const initialQuotesHistory: DailyQuote[] = [
  {
    id: 'quote-aug-4',
    content: 'Gökyüzü bir tesadüf değil, ruhun yeryüzündeki pusulasıdır. Yıldızların açısı ne olursa olsun, kendi ışığını parlatma cesareti senin elindedir.',
    author: 'Meyra Yıldız - Baş Astrolog',
    zodiacSign: 'Tüm Burçlar',
    date: '4 Ağustos 2026',
    tag: 'Günün Kozmik Mesajı'
  },
  {
    id: 'quote-aug-3',
    content: 'Merkür ve Venüs hizalanması bugün ikili ilişkilerde kalpten gelen dürüst konuşmaları destekliyor. İç sesinize güvenin.',
    author: 'Meyra Yıldız',
    zodiacSign: 'Terazi',
    date: '3 Ağustos 2026',
    tag: 'İlişki & İletişim'
  },
  {
    id: 'quote-aug-2',
    content: 'Aslan Dolunayı içsel gücünüzü ve yaratıcı potansiyelinizi sahneye çıkarmanızı istiyor. Kendi değerinizi gölgelemeyin.',
    author: 'Meyra Yıldız',
    zodiacSign: 'Aslan',
    date: '2 Ağustos 2026',
    tag: 'Dolunay Enerjisi'
  },
  {
    id: 'quote-aug-1',
    content: 'Ağustos ayına girerken Jüpiter şans Kapılarını aralıyor. Yeni niyetler ekmek için mükemmel bir zaman dilimi.',
    author: 'Meyra Yıldız',
    zodiacSign: 'Tüm Burçlar',
    date: '1 Ağustos 2026',
    tag: 'Yeni Ay & Niyetler'
  },
  {
    id: 'quote-jul-30',
    content: 'Akrep burcundaki Ay geçişi derin sezgilerinizi uyandırıyor. Gizli kalan hakikatler gün yüzüne çıkabilir.',
    author: 'Meyra Yıldız',
    zodiacSign: 'Akrep',
    date: '30 Temmuz 2026',
    tag: 'Sezgi & Dönüşüm'
  },
  {
    id: 'quote-jul-28',
    content: 'Satürn retrosu geçmiş sorumlulukları tamamlamak için bir fırsat. Sabır ve disiplin kapıları açar.',
    author: 'Meyra Yıldız',
    zodiacSign: 'Oğlak',
    date: '28 Temmuz 2026',
    tag: 'Karma & Disiplin'
  }
];

export const astrologerProfile: AstrologerProfile = {
  name: 'Meyra Yıldız',
  title: 'Karmik & Klasik Astroloji Uzmanı',
  bio: '12 yıllık akademik astroloji tecrübesi, ISAR ve ASA sertifikaları ile binlerce danışana gökyüzünün rehberliğini sundum.',
  avatar: '/astrologer_meyra.png',
  experienceYears: 12,
  totalConsultations: 3450
};

export const DEFAULT_REAL_AVATAR = '/astrologer_meyra.png';

export const ZODIAC_DAILY_MESSAGES: Record<string, { quote: string; focus: string; luckyColor: string; luckyNumber: number }> = {
  'Tüm Burçlar': {
    quote: 'Gökyüzü bir tesadüf değil, ruhun yeryüzündeki pusulasıdır. Yıldızların açısı ne olursa olsun, kendi ışığını parlatma cesareti senin elindedir.',
    focus: 'Evrensel Denge ve İletişim',
    luckyColor: 'Altın Sarısı',
    luckyNumber: 7
  },
  'Koç': {
    quote: 'Mars hareketlilik katıyor! Cesur kararlar almak ve uzun süredir ertelediğiniz adımları atmak için mükemmel bir gün. İçinizdeki lideri serbest bırakın.',
    focus: 'Eylem, İnisiyatif ve Cesaret',
    luckyColor: 'Alev Kırmızı',
    luckyNumber: 1
  },
  'Boğa': {
    quote: 'Venüs bugün maddi ve manevi güvenliğinizi pekiştiriyor. Doğayla bağ kurun, kendinize küçük şımarmalar hediye edin.',
    focus: 'Huzur, Özdeğer ve Bereket',
    luckyColor: 'Zümrüt Yeşili',
    luckyNumber: 6
  },
  'İkizler': {
    quote: 'Zihniniz ışık hızında çalışıyor! İletişim, yeni fikirler ve anlaşmalar için harika bir akış var. Merakınızın peşinden gidin.',
    focus: 'İletişim, Öğrenme ve Fikirler',
    luckyColor: 'Güneş Sarısı',
    luckyNumber: 5
  },
  'Yengeç': {
    quote: 'Ayın yumuşak açısı sezgilerinizi güçlendiriyor. Sevdiklerinizle derin bağlar kurabilir, evinizde dinginliği bulabilirsiniz.',
    focus: 'Duygusal Şifa ve Yuva',
    luckyColor: 'İnci Beyazı',
    luckyNumber: 2
  },
  'Aslan': {
    quote: 'Güneş burcunuzda ışıldıyor! Yaratıcılığınızı ve tutkularınızı serbest bırakın. Sahne sizin, kendi ışığınızdan korkmayın.',
    focus: 'Yaratıcılık, Özgüven ve Neşe',
    luckyColor: 'Parlak Altın',
    luckyNumber: 11
  },
  'Başak': {
    quote: 'Detaylardaki ustalığınız bugün hayatınızdaki karmaşayı çözüyor. Zihinsel ve fiziksel arınma için çok verimli bir gün.',
    focus: 'Düzen, Sağlık ve Hizmet',
    luckyColor: 'Toprak Taba',
    luckyNumber: 4
  },
  'Terazi': {
    quote: 'Uyum ve zarafet ön planda. İkili ilişkilerde diplomasi ile aşamayacağınız engel yok. Estetik duygularınızı besleyin.',
    focus: 'Adalet, Denge ve Aşk',
    luckyColor: 'Pudra Pembe',
    luckyNumber: 8
  },
  'Akrep': {
    quote: 'Derin sezgileriniz size rehberlik ediyor. Dönüştürmek istediğiniz alışkanlıkları ve korkuları geride bırakma zamanı.',
    focus: 'Dönüşüm, Güç ve Tutku',
    luckyColor: 'Mistik Mor',
    luckyNumber: 9
  },
  'Yay': {
    quote: 'Jüpiter ufkunuzu genişletiyor! Yeni bir eğitim, seyahat veya felsefi bakış açısı ruhunuza çok iyi gelecek. Macera çağırıyor.',
    focus: 'Keşif, Özgürlük ve Bilgelik',
    luckyColor: 'Gece Mavisi',
    luckyNumber: 3
  },
  'Oğlak': {
    quote: 'Satürn uzun vadeli hedeflerinize güç veriyor. Attığınız somut adımlar yakında meyvesini verecek. Sabır en büyük gücünüz.',
    focus: 'Kariyer, Hedef ve Başarı',
    luckyColor: 'Kömür Grisi',
    luckyNumber: 10
  },
  'Kova': {
    quote: 'Özgün düşüncelerinizle çevrenize ilham veriyorsunuz. Toplumsal projelere ve yenilikçi fikirlere odaklanın.',
    focus: 'Yenilik, Özgürlük ve Gelecek',
    luckyColor: 'Turkuaz',
    luckyNumber: 12
  },
  'Balık': {
    quote: 'Hayal gücünüz ve empati yeteneğiniz tavan yapıyor. Sanatsal ve ruhsal çalışmalar için mucizevi bir gün.',
    focus: 'Ruhsallık, Sanat ve İlham',
    luckyColor: 'Deniz Yeşili',
    luckyNumber: 33
  }
};

export const initialAppointments: Appointment[] = [
  {
    id: 'apt-101',
    serviceId: 'srv-1',
    serviceTitle: 'Doğum Haritası (Natal Harita) Analizi',
    price: 2400,
    currency: '₺',
    clientName: 'Selin Aksoy',
    clientEmail: 'selin.aksoy@gmail.com',
    birthDate: '1995-04-18',
    birthTime: '14:30',
    birthCity: 'İstanbul, Türkiye',
    notes: 'Kariyer değişimi ve yükselen burç yöneticisi hakkında detaylı bilgi almak istiyorum.',
    appointmentDate: '2026-08-10',
    timeSlot: '14:00 - 15:00',
    status: 'Beklemede',
    createdAt: '2026-08-02'
  },
  {
    id: 'apt-102',
    serviceId: 'srv-3',
    serviceTitle: 'Yıllık Transit & Gelecek Öngörüsü',
    price: 2800,
    currency: '₺',
    clientName: 'Caner Yılmaz',
    clientEmail: 'caner.yilmaz@gmail.com',
    birthDate: '1990-11-22',
    birthTime: '08:15',
    birthCity: 'Ankara, Türkiye',
    notes: 'Güneş Dönüşü haritamda 10. ev konularına odaklanmak istiyorum.',
    appointmentDate: '2026-08-08',
    timeSlot: '16:00 - 17:00',
    status: 'Onaylandı',
    createdAt: '2026-08-01'
  }
];

export const initialMessages: UserMessage[] = [
  {
    id: 'msg-101',
    senderEmail: 'admin@astromeyra.com',
    senderName: 'Meyra Yıldız (Baş Astrolog)',
    receiverEmail: 'selin.aksoy@gmail.com',
    receiverName: 'Selin Aksoy',
    appointmentId: 'apt-101',
    content: 'Merhaba Selin Hanım, Doğum Haritası Analizi randevunuz oluşturuldu. Ödeme onayı için aşağıdaki IBAN hesabına randevu kodunuzu (apt-101) belirterek transfer sağlayabilirsiniz.',
    ibanDetails: 'Garanti BBVA | IBAN: TR12 0006 2000 0000 0000 0000 00 | Alıcı: Meyra Yıldız Astroloji Danışmanlık',
    createdAt: '2026-08-04 14:30',
    isRead: false
  },
  {
    id: 'msg-102',
    senderEmail: 'admin@astromeyra.com',
    senderName: 'Meyra Yıldız (Baş Astrolog)',
    receiverEmail: 'caner.yilmaz@gmail.com',
    receiverName: 'Caner Yılmaz',
    appointmentId: 'apt-102',
    content: 'Caner Bey merhaba, 8 Ağustos randevunuz onaylanmıştır. Görüşme öncesi ödeme veya sorularınız için bu mesaj kutusundan bize yazabilirsiniz.',
    ibanDetails: 'Garanti BBVA | IBAN: TR12 0006 2000 0000 0000 0000 00 | Alıcı: Meyra Yıldız Astroloji Danışmanlık',
    createdAt: '2026-08-04 15:45',
    isRead: true
  }
];

