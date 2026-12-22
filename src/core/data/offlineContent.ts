import type { CityCoordinate, ModuleDescriptor, QuranVerse, TasbeehPreset } from '../model/types';

export const SURAH_AL_FATIHAH: QuranVerse[] = [
  {
    surahNumber: 1,
    ayahNumber: 1,
    arabicUthmani: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ ۝',
    transliteration: 'Bismillāhi r-raḥmāni r-raḥīm',
    translationEn: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
    translationUr: 'شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے۔',
    sourceCitation: 'Quran 1:1',
    sourceType: 'QURAN_PRIMARY'
  },
  {
    surahNumber: 1,
    ayahNumber: 2,
    arabicUthmani: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ ۝١ۙ',
    transliteration: 'Al-ḥamdu lillāhi rabbi l-ʿālamīn',
    translationEn: 'All praise is due to Allah, Lord of the worlds.',
    translationUr: 'سب طرح کی تعریف اللہ ہی کو سزاوار ہے جو تمام مخلوقات کا پروردگار ہے۔',
    sourceCitation: 'Quran 1:2',
    sourceType: 'QURAN_PRIMARY'
  },
  {
    surahNumber: 1,
    ayahNumber: 3,
    arabicUthmani: 'الرَّحْمٰنِ الرَّحِيْمِ ۝٢ۙ',
    transliteration: 'Ar-raḥmāni r-raḥīm',
    translationEn: 'The Entirely Merciful, the Especially Merciful.',
    translationUr: 'بڑا مہربان نہایت رحم والا۔',
    sourceCitation: 'Quran 1:3',
    sourceType: 'QURAN_PRIMARY'
  },
  {
    surahNumber: 1,
    ayahNumber: 4,
    arabicUthmani: 'مٰلِكِ يَوْمِ الدِّيْنِ ۝٣ؕ',
    transliteration: 'Māliki yawmi d-dīn',
    translationEn: 'Sovereign of the Day of Recompense.',
    translationUr: 'انصاف کے دن کا مالک۔',
    sourceCitation: 'Quran 1:4',
    sourceType: 'QURAN_PRIMARY'
  },
  {
    surahNumber: 1,
    ayahNumber: 5,
    arabicUthmani: 'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ ۝٤ؕ',
    transliteration: 'Iyyāka naʿbudu wa-iyyāka nastaʿīn',
    translationEn: 'It is You we worship and You we ask for help.',
    translationUr: 'اے پروردگار! ہم تیری ہی عبادت کرتے ہیں اور تجھ ہی سے مدد مانگتے ہیں۔',
    sourceCitation: 'Quran 1:5',
    sourceType: 'QURAN_PRIMARY'
  },
  {
    surahNumber: 1,
    ayahNumber: 6,
    arabicUthmani: 'اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ ۝٥ۙ',
    transliteration: 'Ihdinā ṣ-ṣirāṭa l-mustaqīm',
    translationEn: 'Guide us to the straight path.',
    translationUr: 'ہم کو سیدھے رستے چلا۔',
    sourceCitation: 'Quran 1:6',
    sourceType: 'QURAN_PRIMARY'
  },
  {
    surahNumber: 1,
    ayahNumber: 7,
    arabicUthmani: 'صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ\u202E٦࣢ۙ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّا࢜لِّيْنَ ۝٧ࣖ',
    transliteration: 'Ṣirāṭa lladhīna anʿamta ʿalayhim ghayri l-maghḍūbi ʿalayhim wa-lā ḍ-ḍāllīn',
    translationEn: 'The path of those upon whom You have bestowed favor, not of those who have evoked anger or of those who are astray.',
    translationUr: 'ان لوگوں کے رستے جن پر تو اپنا فضل و کرم کرتا رہا، نہ ان کے جن پر غصے ہوتا رہا اور نہ گمراہوں کے۔',
    sourceCitation: 'Quran 1:7',
    sourceType: 'QURAN_PRIMARY'
  }
];

export const WORLD_CITIES: CityCoordinate[] = [
  // United Arab Emirates
  { id: 'dubai', nameEn: 'Dubai', nameUr: 'دبئی', nameAr: 'دبي', countryCode: 'AE', countryEn: 'United Arab Emirates', countryUr: 'متحدہ عرب امارات', countryAr: 'الإمارات العربية المتحدة', regionEn: 'Dubai', latitude: 25.2048, longitude: 55.2708, timeZoneId: 'Asia/Dubai', timeZoneOffsetHours: 4 },
  { id: 'abu_dhabi', nameEn: 'Abu Dhabi', nameUr: 'ابوظہبی', nameAr: 'أبو ظبي', countryCode: 'AE', countryEn: 'United Arab Emirates', countryUr: 'متحدہ عرب امارات', countryAr: 'الإمارات العربية المتحدة', regionEn: 'Abu Dhabi', latitude: 24.4539, longitude: 54.3773, timeZoneId: 'Asia/Dubai', timeZoneOffsetHours: 4 },
  { id: 'sharjah', nameEn: 'Sharjah', nameUr: 'شارجہ', nameAr: 'الشارقة', countryCode: 'AE', countryEn: 'United Arab Emirates', countryUr: 'متحدہ عرب امارات', countryAr: 'الإمارات العربية المتحدة', regionEn: 'Sharjah', latitude: 25.3463, longitude: 55.4209, timeZoneId: 'Asia/Dubai', timeZoneOffsetHours: 4 },
  { id: 'al_ain', nameEn: 'Al Ain', nameUr: 'العین', nameAr: 'العين', countryCode: 'AE', countryEn: 'United Arab Emirates', countryUr: 'متحدہ عرب امارات', countryAr: 'الإمارات العربية المتحدة', regionEn: 'Abu Dhabi', latitude: 24.2075, longitude: 55.7447, timeZoneId: 'Asia/Dubai', timeZoneOffsetHours: 4 },
  { id: 'ajman', nameEn: 'Ajman', nameUr: 'عجمان', nameAr: 'عجمان', countryCode: 'AE', countryEn: 'United Arab Emirates', countryUr: 'متحدہ عرب امارات', countryAr: 'الإمارات العربية المتحدة', regionEn: 'Ajman', latitude: 25.4052, longitude: 55.5136, timeZoneId: 'Asia/Dubai', timeZoneOffsetHours: 4 },
  { id: 'ras_al_khaimah', nameEn: 'Ras Al Khaimah', nameUr: 'راس الخیمہ', nameAr: 'رأس الخيمة', countryCode: 'AE', countryEn: 'United Arab Emirates', countryUr: 'متحدہ عرب امارات', countryAr: 'الإمارات العربية المتحدة', regionEn: 'Ras Al Khaimah', latitude: 25.8007, longitude: 55.9762, timeZoneId: 'Asia/Dubai', timeZoneOffsetHours: 4 },
  { id: 'fujairah', nameEn: 'Fujairah', nameUr: 'فجیرہ', nameAr: 'الفجيرة', countryCode: 'AE', countryEn: 'United Arab Emirates', countryUr: 'متحدہ عرب امارات', countryAr: 'الإمارات العربية المتحدة', regionEn: 'Fujairah', latitude: 25.1288, longitude: 56.3265, timeZoneId: 'Asia/Dubai', timeZoneOffsetHours: 4 },

  // Saudi Arabia & GCC
  { id: 'makkah', nameEn: 'Makkah', nameUr: 'مکہ مکرمہ', nameAr: 'مكة المكرمة', countryCode: 'SA', countryEn: 'Saudi Arabia', countryUr: 'سعودی عرب', countryAr: 'المملكة العربية السعودية', regionEn: 'Makkah Region', latitude: 21.4225, longitude: 39.8262, timeZoneId: 'Asia/Riyadh', timeZoneOffsetHours: 3 },
  { id: 'madinah', nameEn: 'Madinah', nameUr: 'مدینہ منورہ', nameAr: 'المدينة المنورة', countryCode: 'SA', countryEn: 'Saudi Arabia', countryUr: 'سعودی عرب', countryAr: 'المملكة العربية السعودية', regionEn: 'Madinah Region', latitude: 24.4672, longitude: 39.6111, timeZoneId: 'Asia/Riyadh', timeZoneOffsetHours: 3 },
  { id: 'riyadh', nameEn: 'Riyadh', nameUr: 'ریاض', nameAr: 'الرياض', countryCode: 'SA', countryEn: 'Saudi Arabia', countryUr: 'سعودی عرب', countryAr: 'المملكة العربية السعودية', regionEn: 'Riyadh Region', latitude: 24.7136, longitude: 46.6753, timeZoneId: 'Asia/Riyadh', timeZoneOffsetHours: 3 },
  { id: 'jeddah', nameEn: 'Jeddah', nameUr: 'جدہ', nameAr: 'جدة', countryCode: 'SA', countryEn: 'Saudi Arabia', countryUr: 'سعودی عرب', countryAr: 'المملكة العربية السعودية', regionEn: 'Makkah Region', latitude: 21.4858, longitude: 39.1925, timeZoneId: 'Asia/Riyadh', timeZoneOffsetHours: 3 },
  { id: 'doha', nameEn: 'Doha', nameUr: 'دوحہ', nameAr: 'الدوحة', countryCode: 'QA', countryEn: 'Qatar', countryUr: 'قطر', countryAr: 'قطر', regionEn: 'Doha', latitude: 25.2854, longitude: 51.531, timeZoneId: 'Asia/Qatar', timeZoneOffsetHours: 3 },
  { id: 'kuwait_city', nameEn: 'Kuwait City', nameUr: 'کویت سٹی', nameAr: 'مدينة الكويت', countryCode: 'KW', countryEn: 'Kuwait', countryUr: 'کویت', countryAr: 'الكويت', regionEn: 'Al Asimah', latitude: 29.3759, longitude: 47.9774, timeZoneId: 'Asia/Kuwait', timeZoneOffsetHours: 3 },
  { id: 'manama', nameEn: 'Manama', nameUr: 'منامہ', nameAr: 'المنامة', countryCode: 'BH', countryEn: 'Bahrain', countryUr: 'بحرین', countryAr: 'البحرين', regionEn: 'Capital', latitude: 26.2285, longitude: 50.586, timeZoneId: 'Asia/Bahrain', timeZoneOffsetHours: 3 },
  { id: 'muscat', nameEn: 'Muscat', nameUr: 'مسقط', nameAr: 'مسقط', countryCode: 'OM', countryEn: 'Oman', countryUr: 'عمان', countryAr: 'عُمان', regionEn: 'Muscat', latitude: 23.588, longitude: 58.3829, timeZoneId: 'Asia/Muscat', timeZoneOffsetHours: 4 },

  // Pakistan, India & Bangladesh
  { id: 'karachi', nameEn: 'Karachi', nameUr: 'کراچی', nameAr: 'كراتشي', countryCode: 'PK', countryEn: 'Pakistan', countryUr: 'پاکستان', countryAr: 'باكستان', regionEn: 'Sindh', latitude: 24.8607, longitude: 67.0011, timeZoneId: 'Asia/Karachi', timeZoneOffsetHours: 5 },
  { id: 'lahore', nameEn: 'Lahore', nameUr: 'لاہور', nameAr: 'لاهور', countryCode: 'PK', countryEn: 'Pakistan', countryUr: 'پاکستان', countryAr: 'باكستان', regionEn: 'Punjab', latitude: 31.5204, longitude: 74.3587, timeZoneId: 'Asia/Karachi', timeZoneOffsetHours: 5 },
  { id: 'islamabad', nameEn: 'Islamabad', nameUr: 'اسلام آباد', nameAr: 'إسلام أباد', countryCode: 'PK', countryEn: 'Pakistan', countryUr: 'پاکستان', countryAr: 'باكستان', regionEn: 'Islamabad Capital Territory', latitude: 33.6844, longitude: 73.0479, timeZoneId: 'Asia/Karachi', timeZoneOffsetHours: 5 },
  { id: 'peshawar', nameEn: 'Peshawar', nameUr: 'پشاور', nameAr: 'بيشاور', countryCode: 'PK', countryEn: 'Pakistan', countryUr: 'پاکستان', countryAr: 'باكستان', regionEn: 'Khyber Pakhtunkhwa', latitude: 34.0151, longitude: 71.5249, timeZoneId: 'Asia/Karachi', timeZoneOffsetHours: 5 },
  { id: 'new_delhi', nameEn: 'New Delhi', nameUr: 'نئی دہلی', nameAr: 'نيودلهي', countryCode: 'IN', countryEn: 'India', countryUr: 'بھارت', countryAr: 'الهند', regionEn: 'Delhi', latitude: 28.6139, longitude: 77.209, timeZoneId: 'Asia/Kolkata', timeZoneOffsetHours: 5.5 },
  { id: 'mumbai', nameEn: 'Mumbai', nameUr: 'ممبئی', nameAr: 'مومباي', countryCode: 'IN', countryEn: 'India', countryUr: 'بھارت', countryAr: 'الهند', regionEn: 'Maharashtra', latitude: 19.076, longitude: 72.8777, timeZoneId: 'Asia/Kolkata', timeZoneOffsetHours: 5.5 },
  { id: 'hyderabad_in', nameEn: 'Hyderabad', nameUr: 'حیدرآباد', nameAr: 'حيدر أباد', countryCode: 'IN', countryEn: 'India', countryUr: 'بھارت', countryAr: 'الهند', regionEn: 'Telangana', latitude: 17.385, longitude: 78.4867, timeZoneId: 'Asia/Kolkata', timeZoneOffsetHours: 5.5 },
  { id: 'dhaka', nameEn: 'Dhaka', nameUr: 'ڈھاکہ', nameAr: 'دكا', countryCode: 'BD', countryEn: 'Bangladesh', countryUr: 'بنگلہ دیش', countryAr: 'بنغلاديش', regionEn: 'Dhaka Division', latitude: 23.8103, longitude: 90.4125, timeZoneId: 'Asia/Dhaka', timeZoneOffsetHours: 6 },

  // Europe
  { id: 'london', nameEn: 'London', nameUr: 'لندن', nameAr: 'لندن', countryCode: 'GB', countryEn: 'United Kingdom', countryUr: 'برطانیہ', countryAr: 'المملكة المتحدة', regionEn: 'England', latitude: 51.5072, longitude: -0.1276, timeZoneId: 'Europe/London', timeZoneOffsetHours: 0 },
  { id: 'birmingham', nameEn: 'Birmingham', nameUr: 'برمنگھم', nameAr: 'برمنغهام', countryCode: 'GB', countryEn: 'United Kingdom', countryUr: 'برطانیہ', countryAr: 'المملكة المتحدة', regionEn: 'England', latitude: 52.4862, longitude: -1.8904, timeZoneId: 'Europe/London', timeZoneOffsetHours: 0 },
  { id: 'manchester', nameEn: 'Manchester', nameUr: 'مانچسٹر', nameAr: 'مانشستر', countryCode: 'GB', countryEn: 'United Kingdom', countryUr: 'برطانیہ', countryAr: 'المملكة المتحدة', regionEn: 'England', latitude: 53.4808, longitude: -2.2426, timeZoneId: 'Europe/London', timeZoneOffsetHours: 0 },
  { id: 'paris', nameEn: 'Paris', nameUr: 'پیرس', nameAr: 'باريس', countryCode: 'FR', countryEn: 'France', countryUr: 'فرانس', countryAr: 'فرنسا', regionEn: 'Île-de-France', latitude: 48.8566, longitude: 2.3522, timeZoneId: 'Europe/Paris', timeZoneOffsetHours: 1 },
  { id: 'berlin', nameEn: 'Berlin', nameUr: 'برلن', nameAr: 'برلين', countryCode: 'DE', countryEn: 'Germany', countryUr: 'جرمنی', countryAr: 'ألمانيا', regionEn: 'Berlin', latitude: 52.52, longitude: 13.405, timeZoneId: 'Europe/Berlin', timeZoneOffsetHours: 1 },
  { id: 'frankfurt', nameEn: 'Frankfurt', nameUr: 'فرینکفرٹ', nameAr: 'فرانكفورت', countryCode: 'DE', countryEn: 'Germany', countryUr: 'جرمنی', countryAr: 'ألمانيا', regionEn: 'Hesse', latitude: 50.1109, longitude: 8.6821, timeZoneId: 'Europe/Berlin', timeZoneOffsetHours: 1 },
  { id: 'amsterdam', nameEn: 'Amsterdam', nameUr: 'ایمسٹرڈیم', nameAr: 'أمستردام', countryCode: 'NL', countryEn: 'Netherlands', countryUr: 'نیدرلینڈز', countryAr: 'هولندا', regionEn: 'North Holland', latitude: 52.3676, longitude: 4.9041, timeZoneId: 'Europe/Amsterdam', timeZoneOffsetHours: 1 },
  { id: 'madrid', nameEn: 'Madrid', nameUr: 'میڈرڈ', nameAr: 'مدريد', countryCode: 'ES', countryEn: 'Spain', countryUr: 'اسپین', countryAr: 'إسبانيا', regionEn: 'Community of Madrid', latitude: 40.4168, longitude: -3.7038, timeZoneId: 'Europe/Madrid', timeZoneOffsetHours: 1 },
  { id: 'rome', nameEn: 'Rome', nameUr: 'روم', nameAr: 'روما', countryCode: 'IT', countryEn: 'Italy', countryUr: 'اٹلی', countryAr: 'إيطاليا', regionEn: 'Lazio', latitude: 41.9028, longitude: 12.4964, timeZoneId: 'Europe/Rome', timeZoneOffsetHours: 1 },
  { id: 'oslo', nameEn: 'Oslo', nameUr: 'اوسلو', nameAr: 'أوسلو', countryCode: 'NO', countryEn: 'Norway', countryUr: 'ناروے', countryAr: 'النرويج', regionEn: 'Oslo', latitude: 59.9139, longitude: 10.7522, timeZoneId: 'Europe/Oslo', timeZoneOffsetHours: 1 },

  // North America
  { id: 'new_york', nameEn: 'New York', nameUr: 'نیویارک', nameAr: 'نيويورك', countryCode: 'US', countryEn: 'United States', countryUr: 'ریاستہائے متحدہ', countryAr: 'الولايات المتحدة', regionEn: 'New York', latitude: 40.7128, longitude: -74.006, timeZoneId: 'America/New_York', timeZoneOffsetHours: -5 },
  { id: 'chicago', nameEn: 'Chicago', nameUr: 'شکاگو', nameAr: 'شيكاغو', countryCode: 'US', countryEn: 'United States', countryUr: 'ریاستہائے متحدہ', countryAr: 'الولايات المتحدة', regionEn: 'Illinois', latitude: 41.8781, longitude: -87.6298, timeZoneId: 'America/Chicago', timeZoneOffsetHours: -6 },
  { id: 'houston', nameEn: 'Houston', nameUr: 'ہیوسٹن', nameAr: 'هيوستن', countryCode: 'US', countryEn: 'United States', countryUr: 'ریاستہائے متحدہ', countryAr: 'الولايات المتحدة', regionEn: 'Texas', latitude: 29.7604, longitude: -95.3698, timeZoneId: 'America/Chicago', timeZoneOffsetHours: -6 },
  { id: 'los_angeles', nameEn: 'Los Angeles', nameUr: 'لاس اینجلس', nameAr: 'لوس أنجلوس', countryCode: 'US', countryEn: 'United States', countryUr: 'ریاستہائے متحدہ', countryAr: 'الولايات المتحدة', regionEn: 'California', latitude: 34.0522, longitude: -118.2437, timeZoneId: 'America/Los_Angeles', timeZoneOffsetHours: -8 },
  { id: 'toronto', nameEn: 'Toronto', nameUr: 'ٹورنٹو', nameAr: 'تورنتو', countryCode: 'CA', countryEn: 'Canada', countryUr: 'کینیڈا', countryAr: 'كندا', regionEn: 'Ontario', latitude: 43.6532, longitude: -79.3832, timeZoneId: 'America/Toronto', timeZoneOffsetHours: -5 },
  { id: 'vancouver', nameEn: 'Vancouver', nameUr: 'وینکوور', nameAr: 'فانكوفر', countryCode: 'CA', countryEn: 'Canada', countryUr: 'کینیڈا', countryAr: 'كندا', regionEn: 'British Columbia', latitude: 49.2827, longitude: -123.1207, timeZoneId: 'America/Vancouver', timeZoneOffsetHours: -8 },

  // Middle East & Africa
  { id: 'cairo', nameEn: 'Cairo', nameUr: 'قاہرہ', nameAr: 'القاهرة', countryCode: 'EG', countryEn: 'Egypt', countryUr: 'مصر', countryAr: 'مصر', regionEn: 'Cairo Governorate', latitude: 30.0444, longitude: 31.2357, timeZoneId: 'Africa/Cairo', timeZoneOffsetHours: 2 },
  { id: 'alexandria', nameEn: 'Alexandria', nameUr: 'اسکندریہ', nameAr: 'الإسكندرية', countryCode: 'EG', countryEn: 'Egypt', countryUr: 'مصر', countryAr: 'مصر', regionEn: 'Alexandria Governorate', latitude: 31.2001, longitude: 29.9187, timeZoneId: 'Africa/Cairo', timeZoneOffsetHours: 2 },
  { id: 'istanbul', nameEn: 'Istanbul', nameUr: 'استنبول', nameAr: 'إسطنبول', countryCode: 'TR', countryEn: 'Türkiye', countryUr: 'ترکیہ', countryAr: 'تركيا', regionEn: 'Istanbul', latitude: 41.0082, longitude: 28.9784, timeZoneId: 'Europe/Istanbul', timeZoneOffsetHours: 3 },
  { id: 'ankara', nameEn: 'Ankara', nameUr: 'انقرہ', nameAr: 'أنقرة', countryCode: 'TR', countryEn: 'Türkiye', countryUr: 'ترکیہ', countryAr: 'تركيا', regionEn: 'Ankara', latitude: 39.9334, longitude: 32.8597, timeZoneId: 'Europe/Istanbul', timeZoneOffsetHours: 3 },
  { id: 'amman', nameEn: 'Amman', nameUr: 'عمان', nameAr: 'عمّان', countryCode: 'JO', countryEn: 'Jordan', countryUr: 'اردن', countryAr: 'الأردن', regionEn: 'Amman', latitude: 31.9454, longitude: 35.9284, timeZoneId: 'Asia/Amman', timeZoneOffsetHours: 3 },
  { id: 'casablanca', nameEn: 'Casablanca', nameUr: 'دارالبیضاء', nameAr: 'الدار البيضاء', countryCode: 'MA', countryEn: 'Morocco', countryUr: 'مراکش', countryAr: 'المغرب', regionEn: 'Casablanca-Settat', latitude: 33.5731, longitude: -7.5898, timeZoneId: 'Africa/Casablanca', timeZoneOffsetHours: 1 },
  { id: 'lagos', nameEn: 'Lagos', nameUr: 'لاگوس', nameAr: 'لاغوس', countryCode: 'NG', countryEn: 'Nigeria', countryUr: 'نائجیریا', countryAr: 'نيجيريا', regionEn: 'Lagos', latitude: 6.5244, longitude: 3.3792, timeZoneId: 'Africa/Lagos', timeZoneOffsetHours: 1 },
  { id: 'johannesburg', nameEn: 'Johannesburg', nameUr: 'جوہانسبرگ', nameAr: 'جوهانسبرغ', countryCode: 'ZA', countryEn: 'South Africa', countryUr: 'جنوبی افریقہ', countryAr: 'جنوب أفريقيا', regionEn: 'Gauteng', latitude: -26.2041, longitude: 28.0473, timeZoneId: 'Africa/Johannesburg', timeZoneOffsetHours: 2 },

  // Southeast Asia, East Asia, Oceania & South America
  { id: 'kuala_lumpur', nameEn: 'Kuala Lumpur', nameUr: 'کوالالمپور', nameAr: 'كوالالمبور', countryCode: 'MY', countryEn: 'Malaysia', countryUr: 'ملائیشیا', countryAr: 'ماليزيا', regionEn: 'Federal Territory', latitude: 3.139, longitude: 101.6869, timeZoneId: 'Asia/Kuala_Lumpur', timeZoneOffsetHours: 8 },
  { id: 'singapore', nameEn: 'Singapore', nameUr: 'سنگاپور', nameAr: 'سنغافورة', countryCode: 'SG', countryEn: 'Singapore', countryUr: 'سنگاپور', countryAr: 'سنغافورة', regionEn: 'Singapore', latitude: 1.3521, longitude: 103.8198, timeZoneId: 'Asia/Singapore', timeZoneOffsetHours: 8 },
  { id: 'jakarta', nameEn: 'Jakarta', nameUr: 'جکارتہ', nameAr: 'جاكرتا', countryCode: 'ID', countryEn: 'Indonesia', countryUr: 'انڈونیشیا', countryAr: 'إندونيسيا', regionEn: 'DKI Jakarta', latitude: -6.2088, longitude: 106.8456, timeZoneId: 'Asia/Jakarta', timeZoneOffsetHours: 7 },
  { id: 'tokyo', nameEn: 'Tokyo', nameUr: 'ٹوکیو', nameAr: 'طوكيو', countryCode: 'JP', countryEn: 'Japan', countryUr: 'جاپان', countryAr: 'اليابان', regionEn: 'Tokyo', latitude: 35.6762, longitude: 139.6503, timeZoneId: 'Asia/Tokyo', timeZoneOffsetHours: 9 },
  { id: 'sydney', nameEn: 'Sydney', nameUr: 'سڈنی', nameAr: 'سيدني', countryCode: 'AU', countryEn: 'Australia', countryUr: 'آسٹریلیا', countryAr: 'أستراليا', regionEn: 'New South Wales', latitude: -33.8688, longitude: 151.2093, timeZoneId: 'Australia/Sydney', timeZoneOffsetHours: 10 },
  { id: 'auckland', nameEn: 'Auckland', nameUr: 'آکلینڈ', nameAr: 'أوكلاند', countryCode: 'NZ', countryEn: 'New Zealand', countryUr: 'نیوزی لینڈ', countryAr: 'نيوزيلندا', regionEn: 'Auckland', latitude: -36.8485, longitude: 174.7633, timeZoneId: 'Pacific/Auckland', timeZoneOffsetHours: 12 },
  { id: 'sao_paulo', nameEn: 'São Paulo', nameUr: 'ساؤ پالو', nameAr: 'ساو باولو', countryCode: 'BR', countryEn: 'Brazil', countryUr: 'برازیل', countryAr: 'البرازيل', regionEn: 'São Paulo', latitude: -23.5505, longitude: -46.6333, timeZoneId: 'America/Sao_Paulo', timeZoneOffsetHours: -3 }
];

export const TASBEEH_PRESETS: TasbeehPreset[] = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubhanAllah',
    meaningEn: 'Glory be to Allah',
    meaningUr: 'اللہ پاک ہے',
    meaningAr: 'سبحان الله وتنزيهه عن كل نقص',
    defaultTarget: 33
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    meaningEn: 'All praise is due to Allah',
    meaningUr: 'تمام تعریفیں اللہ کے لیے ہیں',
    meaningAr: 'الثناء الكامل والشكر لله وحده',
    defaultTarget: 33
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    meaningEn: 'Allah is the Greatest',
    meaningUr: 'اللہ سب سے بڑا ہے',
    meaningAr: 'الله أعظم وأجل من كل شيء',
    defaultTarget: 34
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullah',
    meaningEn: 'I seek forgiveness from Allah',
    meaningUr: 'میں اللہ سے معافی مانگتا ہوں',
    meaningAr: 'أطلب المغفرة من الله',
    defaultTarget: 33
  }
];

export const MODULE_ROADMAP: ModuleDescriptor[] = [
  {
    sequenceOrder: 0,
    id: 'foundation_dashboard',
    titleEn: 'Project Foundation & Initial Dashboard',
    titleUr: 'بنیادی ڈھانچہ اور ابتدائی ڈیش بورڈ',
    titleAr: 'الأساس المعماري ولوحة البداية',
    summaryEn: 'Adaptive phone/tablet navigation, light/dark themes, Urdu/Arabic RTL, offline Surah Al-Fatihah, offline solar prayer times, Qibla bearing, and Tasbeeh.',
    summaryUr: 'فون اور ٹیبلیٹ نیویگیشن، لائٹ اور ڈارک تھیم، اردو و عربی RTL، آف لائن سورۃ الفاتحہ، اوقاتِ نماز، سمتِ قبلہ اور تسبیح۔',
    summaryAr: 'تصفح متكيف للهاتف واللوحي، المظهر الفاتح والداكن، دعم العربية والأردية، سورة الفاتحة، ومواقيت الصلاة والقبلة.',
    offlineCapable: true,
    availability: 'FOUNDATION_READY',
    phaseLabel: 'Phase 1 · Active'
  },
  {
    sequenceOrder: 1,
    id: 'quran_reader',
    titleEn: 'Quran Learning & Reading',
    titleUr: 'قرآنِ مجید کی تعلیم اور تلاوت',
    titleAr: 'تعلم القرآن الكريم وتلاوته',
    summaryEn: 'Complete 114-Surah, 30-Juz offline Indo-Pak Mushaf database (6,236 verses), Urdu, English & Arabic Al-Muyassar translations, search, and bookmarks.',
    summaryUr: 'مکمل 114 سورتوں اور 30 پاروں کا آف لائن برصغیری رسم الخط (6,236 آیات)، مستند اردو، انگریزی و عربی تفسیر الميسر، تلاش اور نشانات۔',
    summaryAr: 'المصحف الكامل بالخط الهندوباكستاني دون اتصال (114 سورة و30 جزءاً و6236 آية) مع التراجم والتفسير الميسر والبحث والحفظ.',
    offlineCapable: true,
    availability: 'FOUNDATION_READY',
    phaseLabel: 'Phase 2.1 · Indo-Pak Active'
  },
  {
    sequenceOrder: 2,
    id: 'noorani_qaida',
    titleEn: 'Noorani Qaida & Arabic Letters',
    titleUr: 'نورانی قاعدہ اور عربی حروف',
    titleAr: 'القاعدة النورانية والحروف العربية',
    summaryEn: 'Interactive letter recognition, Harakaat, joining forms, and child-friendly guided practice.',
    summaryUr: 'حروفِ تہجی، حرکات، مرکب الفاظ اور بچوں کے لیے آسان مشقیں۔',
    summaryAr: 'تعرف تفاعلي على الحروف والحركات وأشكال الوصل للأطفال.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 2 · Quran & Tajweed'
  },
  {
    sequenceOrder: 3,
    id: 'tajweed',
    titleEn: 'Tajweed & Pronunciation',
    titleUr: 'تجوید اور مخارج کی تعلیم',
    titleAr: 'أحكام التجويد ومخارج الحروف',
    summaryEn: 'Articulation point diagrams, color-coded Tajweed rules, and foundation hooks for future voice feedback.',
    summaryUr: 'مخارج کے نقشے، تجوید کے قواعد اور مستقبل کی آواز پر مبنی رہنمائی۔',
    summaryAr: 'مخارج الحروف وأحكام التجويد مع بنية جاهزة للتدريب الصوتي مستقبلاً.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 2 · Quran & Tajweed'
  },
  {
    sequenceOrder: 4,
    id: 'salah_wudu',
    titleEn: 'Salah & Wudu Step-by-Step',
    titleUr: 'وضو اور نماز کا مکمل طریقہ',
    titleAr: 'تعليم الوضوء والصلاة خطوة بخطوة',
    summaryEn: 'Illustrated offline sequences, exact Arabic supplications, and clear distinctions between fard and sunnah acts.',
    summaryUr: 'تصویری مراحل، مسنون دعائیں اور فرائض و سنن کی واضح وضاحت۔',
    summaryAr: 'خطوات مصورة دون اتصال مع الأدعية الصحيحة والتمييز بين الفرض والسنة.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 3 · Worship & 3D'
  },
  {
    sequenceOrder: 5,
    id: 'prayer_3d',
    titleEn: 'Interactive 3D Prayer Learning',
    titleUr: 'تھری ڈی انٹرایکٹو نماز لرننگ',
    titleAr: 'تعلم الصلاة التفاعلي ثلاثي الأبعاد',
    summaryEn: 'Interactive posture angles and future AR/3D scene integration built cleanly on top of core posture state models.',
    summaryUr: 'تھری ڈی اور مستقبل کے AR ماڈلز کے لیے تیار تعلیمی نظام۔',
    summaryAr: 'استعراض حركات الصلاة بزوايا تفاعلية ثلاثية الأبعاد وقابلية التوسع للواقع المعزز.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 3 · Worship & 3D'
  },
  {
    sequenceOrder: 6,
    id: 'hadith_library',
    titleEn: 'Hadith Library',
    titleUr: 'مستند کتبِ حدیث',
    titleAr: 'مكتبة الحديث النبوي الشريف',
    summaryEn: 'Arabic text, translations, scholarly explanations, exact book/hadith citations, and authenticity grading (Sahih, Hasan, Daif).',
    summaryUr: 'عربی متن، ترجمہ، تشریح، کتاب و باب کا حوالہ اور صحت کا درجہ۔',
    summaryAr: 'النص العربي والشرح والتخريج الكامل مع بيان درجة الحديث.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 4 · Verified Texts'
  },
  {
    sequenceOrder: 7,
    id: 'fazail_e_amaal',
    titleEn: 'Fazail-e-Amaal Library',
    titleUr: 'فضائلِ اعمال لائبریری',
    titleAr: 'مكتبة فضائل الأعمال',
    summaryEn: 'Original chapter hierarchy preserved with verified publication permissions and clear source notes.',
    summaryUr: 'اصل ابواب کی ترتیب اور اشاعتی اجازت ناموں کے ساتھ مستند پیشکش۔',
    summaryAr: 'بنية الأبواب الأصلية مع توثيق حقوق النشر والإذن الرسمي.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 4 · Verified Texts'
  },
  {
    sequenceOrder: 8,
    id: 'duas_azkar',
    titleEn: 'Daily Duas, Azkar & Reminders',
    titleUr: 'مسنون دعائیں اور اذکار',
    titleAr: 'الأدعية والأذكار اليومية',
    summaryEn: 'Morning and evening Azkar from verified collections, contextual daily duas, and quiet local reminders.',
    summaryUr: 'صبح و شام کے اذکار، روزمرہ دعائیں اور مقامی یاددہانیاں۔',
    summaryAr: 'أذكار الصباح والمساء والأدعية المأثورة مع تنبيهات محلية.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 4 · Verified Texts'
  },
  {
    sequenceOrder: 9,
    id: 'kids_quizzes',
    titleEn: 'Islamic Quizzes & Children Learning',
    titleUr: 'اسلامی کوئز اور بچوں کی تعلیم',
    titleAr: 'المسابقات والألعاب التعليمية للأطفال',
    summaryEn: 'Gentle, ad-free educational games, prophet stories, and milestone quizzes for young learners.',
    summaryUr: 'اشتہارات سے پاک تعلیمی کھیل، انبیاء کے قصے اور بچوں کے سوالات۔',
    summaryAr: 'ألعاب تعليمية هادفة خالية من الإعلانات وقصص تعليمية للأطفال.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 5 · Family & AI'
  },
  {
    sequenceOrder: 10,
    id: 'ai_assistant',
    titleEn: 'AI Islamic Learning Assistant',
    titleUr: 'مستند ذرائع والا AI معاون',
    titleAr: 'المساعد التعليمي بالذكاء الاصطناعي',
    summaryEn: 'Communicates exclusively with a secure backend proxy, returns source citations, and cleanly falls back offline without fabricated answers.',
    summaryUr: 'صرف محفوظ سرور سے منسلک، مستند حوالوں کے ساتھ اور انٹرنیٹ نہ ہونے پر دیانتدارانہ پیغام۔',
    summaryAr: 'يعمل عبر خادم آمن مع توثيق المصادر ويتوقف بأمان عند انقطاع الإنترنت.',
    offlineCapable: false,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 5 · Family & AI'
  },
  {
    sequenceOrder: 11,
    id: 'qibla_prayer_full',
    titleEn: 'Qibla Compass & Worldwide Prayer Times',
    titleUr: 'مکمل قبلہ کمپاس اور عالمی اوقات',
    titleAr: 'بوصلة القبلة ومواقيت الصلاة العالمية',
    summaryEn: 'Magnetometer compass alignment, selectable calculation schools, and offline global coordinate gazetteer.',
    summaryUr: 'سینسر کمپاس، فقہی اوقات کے طریقے اور عالمی شہروں کا آف لائن ڈیٹا بیس۔',
    summaryAr: 'بوصلة حية وتعدد المذاهب الفقهية للحساب وقاعدة بيانات عالمية.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 3 · Worship & 3D'
  },
  {
    sequenceOrder: 12,
    id: 'family_progress',
    titleEn: 'Family Learning & Personal Progress',
    titleUr: 'خاندانی تعلیم اور ذاتی پیش رفت',
    titleAr: 'تقدم الأسرة والمتابعة الشخصية',
    summaryEn: 'Parent-child reading logs, elderly-friendly daily checklists, and privacy-respecting local persistence.',
    summaryUr: 'والدین اور بچوں کی تعلیمی پیش رفت اور بزرگوں کے لیے سادہ روزانہ ریکارڈ۔',
    summaryAr: 'متابعة حفظ وقراءة الأسرة بخصوصية تامة دون تعقب خارجي.',
    offlineCapable: true,
    availability: 'SCHEDULED_NEXT',
    phaseLabel: 'Phase 5 · Family & AI'
  }
];
