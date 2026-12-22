import type { ContentSourceType, LanguageCode } from '../model/types';

export interface UiStrings {
  brandName: string;
  brandArabic: string;
  navDashboard: string;
  navQuran: string;
  navModules: string;
  navAccessibility: string;
  navArchitecture: string;
  greetingSalam: string;
  heroTitle: string;
  heroSubtitle: string;
  offlineReadyLabel: string;
  freeForeverLabel: string;
  sourceLegendTitle: string;
  sourceLabels: Record<ContentSourceType, string>;
  sourceDescriptions: Record<ContentSourceType, string>;
  quranSectionTitle: string;
  quranSectionSubtitle: string;
  showTransliteration: string;
  viewFullSurah: string;
  viewVerseByVerse: string;
  previousAyah: string;
  nextAyah: string;
  bookmarkVerse: string;
  bookmarkedVerse: string;
  prayerSectionTitle: string;
  prayerSectionSubtitle: string;
  cityLabel: string;
  countryLabel: string;
  useGpsButton: string;
  refreshGpsButton: string;
  detectingLocation: string;
  manualLocationButton: string;
  locationStatusGps: string;
  locationStatusManual: string;
  locationStatusDenied: string;
  locationStatusPreviewBlocked: string;
  locationStatusUnsupported: string;
  locationPermissionPrompt: string;
  locationPermissionDeniedHint: string;
  locationPreviewBlockedHint: string;
  locationUnsupportedHint: string;
  locationOfflineApproximateHint: string;
  calculationMethodLabel: string;
  calculationMethodAuto: string;
  asrSchoolLabel: string;
  asrStandard: string;
  asrHanafi: string;
  localTimeLabel: string;
  dstActiveLabel: string;
  nextPrayerLabel: string;
  qiblaHeading: string;
  fromNorth: string;
  prayerNames: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  prayerDisclaimer: string;
  tasbeehTitle: string;
  tasbeehSubtitle: string;
  tapToCount: string;
  resetCounter: string;
  targetLabel: string;
  modulesTitle: string;
  modulesSubtitle: string;
  filterAll: string;
  filterReady: string;
  filterScheduled: string;
  statusFoundationReady: string;
  statusScheduledNext: string;
  offlineCapableTag: string;
  backendRequiredTag: string;
  accessibilityTitle: string;
  accessibilitySubtitle: string;
  languageSettingTitle: string;
  themeSettingTitle: string;
  themeLight: string;
  themeDark: string;
  textScaleTitle: string;
  textScaleStandard: string;
  textScaleLarge: string;
  textScaleElderly: string;
  securityTitle: string;
  securitySummary: string;
  architectureTitle: string;
  architectureSubtitle: string;
  copyCode: string;
  copiedCode: string;
  updateCenterTitle: string;
  updateCenterSubtitle: string;
  updateCurrentVersion: string;
  updateLatestVersion: string;
  updateLastChecked: string;
  updateReleaseNotes: string;
  updateCheckButton: string;
  updateChecking: string;
  updateUpToDate: string;
  updateAvailableLabel: string;
  updateRefreshButton: string;
  updateWebNotice: string;
  updateAndroidNote: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutFreeForever: string;
}

const EN: UiStrings = {
  brandName: 'NOOR AI',
  brandArabic: 'نور',
  navDashboard: 'Dashboard',
  navQuran: 'Quran',
  navModules: 'Modules',
  navAccessibility: 'Accessibility',
  navArchitecture: 'Android Code',
  greetingSalam: 'As-salamu alaykum',
  heroTitle: 'Trusted Islamic learning built for every generation.',
  heroSubtitle: 'Completely free, offline-capable core curriculum designed for children, adults, families, and elderly learners.',
  offlineReadyLabel: 'Core Offline Ready',
  freeForeverLabel: 'Free & Open Access',
  sourceLegendTitle: 'Verified Source Attribution',
  sourceLabels: {
    QURAN_PRIMARY: 'Quran · Primary Text',
    HADITH_VERIFIED: 'Hadith · Verified Reference',
    SCHOLARLY_NOTE: 'Scholarly Explanation',
    AI_EDUCATIONAL_GUIDANCE: 'AI Educational Guidance'
  },
  sourceDescriptions: {
    QURAN_PRIMARY: 'Exact Uthmani script with cited translations.',
    HADITH_VERIFIED: 'Book, number, and authenticity grade included.',
    SCHOLARLY_NOTE: 'Human-authored context with cited provenance.',
    AI_EDUCATIONAL_GUIDANCE: 'Backend-assisted study aid; never a fatwa or primary source.'
  },
  quranSectionTitle: 'Offline Quran Reading',
  quranSectionSubtitle: 'Surah Al-Fatihah (Chapter 1) · Bundled offline',
  showTransliteration: 'Transliteration',
  viewFullSurah: 'Full Surah',
  viewVerseByVerse: 'Verse by Verse',
  previousAyah: 'Previous',
  nextAyah: 'Next Ayah',
  bookmarkVerse: 'Bookmark Ayah',
  bookmarkedVerse: 'Bookmarked',
  prayerSectionTitle: 'Worldwide Prayer Times & Qibla',
  prayerSectionSubtitle: 'GPS travel-aware & offline astronomical calculation',
  cityLabel: 'Select City',
  countryLabel: 'Select Country',
  useGpsButton: 'Use GPS Location',
  refreshGpsButton: 'Refresh GPS',
  detectingLocation: 'Detecting location…',
  manualLocationButton: 'Choose Manually',
  locationStatusGps: 'GPS detected',
  locationStatusManual: 'Manually selected',
  locationStatusDenied: 'Browser permission denied',
  locationStatusPreviewBlocked: 'GPS blocked in preview frame',
  locationStatusUnsupported: 'GPS unsupported in browser',
  locationPermissionPrompt: 'GPS permission has not been requested yet. Tap "Use GPS Location" to request browser location access, or select your country and city manually below.',
  locationPermissionDeniedHint: 'Browser location permission was denied. Enable location access for this site and tap "Use GPS Location", or select your country and city manually below.',
  locationPreviewBlockedHint: 'Browser GPS is blocked inside this embedded preview frame (Permissions Policy), even if your device GPS is ON. Live GPS testing requires opening the app directly in a supported standalone browser or installing the Android build. Manual selection works offline below.',
  locationUnsupportedHint: 'Geolocation is unsupported in this browser environment. Live GPS testing requires a supported browser or an installed Android build. Manual selection works offline below.',
  locationOfflineApproximateHint: 'Offline coordinate match using nearest regional city.',
  calculationMethodLabel: 'Calculation Method',
  calculationMethodAuto: 'Auto (Recommended for country)',
  asrSchoolLabel: 'Asr Juristic School',
  asrStandard: 'Standard (Shafi / Maliki / Hanbali)',
  asrHanafi: 'Hanafi',
  localTimeLabel: 'Local Time',
  dstActiveLabel: 'DST Active',
  nextPrayerLabel: 'Next',
  qiblaHeading: 'Qibla Bearing',
  fromNorth: 'from True North',
  prayerNames: {
    fajr: 'Fajr',
    sunrise: 'Sunrise',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha'
  },
  prayerDisclaimer: 'Calculated offline on your device using astronomical coordinates, DST-aware IANA time zones, and the active regional method.',
  tasbeehTitle: 'Daily Tasbeeh',
  tasbeehSubtitle: 'Large tactile counter saved on device',
  tapToCount: 'Tap to Count',
  resetCounter: 'Reset',
  targetLabel: 'Target',
  modulesTitle: 'Sequential Module Plan',
  modulesSubtitle: 'Only the project foundation and initial dashboard are active today. Upcoming modules are listed honestly in build order.',
  filterAll: 'All Modules',
  filterReady: 'Ready Today',
  filterScheduled: 'Scheduled Next',
  statusFoundationReady: 'Foundation Ready',
  statusScheduledNext: 'Scheduled Next',
  offlineCapableTag: 'Offline Capable',
  backendRequiredTag: 'Secure Backend Required',
  accessibilityTitle: 'Language, Theme & Accessibility',
  accessibilitySubtitle: 'Tailor reading comfort, RTL layout, and visual contrast for children, adults, and elderly family members.',
  languageSettingTitle: 'Interface Language & Direction',
  themeSettingTitle: 'Visual Theme',
  themeLight: 'Daylight Light',
  themeDark: 'Midnight Navy Dark',
  textScaleTitle: 'Reading Text Size',
  textScaleStandard: 'Standard (100%)',
  textScaleLarge: 'Large (115%)',
  textScaleElderly: 'Extra Large (130%)',
  securityTitle: 'Offline & AI Security Architecture',
  securitySummary: 'No AI keys are stored in the Android client. Future AI guidance routes strictly through a secure server endpoint and never fabricates Quranic verses, Hadith citations, or rulings.',
  architectureTitle: 'Native Android Kotlin & Jetpack Compose Foundation',
  architectureSubtitle: 'Inspect the modular Gradle, Material 3, RTL localization, and JUnit test files created in the /android workspace.',
  copyCode: 'Copy File',
  copiedCode: 'Copied',
  updateCenterTitle: 'Update Center',
  updateCenterSubtitle: 'Checks the deployed Web version manifest securely over HTTPS.',
  updateCurrentVersion: 'Current Version',
  updateLatestVersion: 'Latest Version',
  updateLastChecked: 'Last checked',
  updateReleaseNotes: 'Release Notes',
  updateCheckButton: 'Check for Updates',
  updateChecking: 'Checking latest deployed version…',
  updateUpToDate: 'You are on the latest deployed version.',
  updateAvailableLabel: 'New version available',
  updateRefreshButton: 'Refresh to Latest Version',
  updateWebNotice: 'Web updates load directly from the latest deployment — no APK download needed. Refreshing preserves your reading progress, bookmarks, and preferences.',
  updateAndroidNote: 'Android APK updates are delivered separately inside the native Android app via GitHub Releases with SHA-256 and signing-certificate checks.',
  aboutTitle: 'About & Version',
  aboutSubtitle: 'NOOR AI (نور) is an offline-ready Islamic educational platform built for children, adults, families, and elderly learners.',
  aboutFreeForever: '100% free forever — no subscriptions, paywalls, or paid update service.'
};

const UR: UiStrings = {
  brandName: 'نور AI',
  brandArabic: 'نور',
  navDashboard: 'ڈیش بورڈ',
  navQuran: 'قرآنِ مجید',
  navModules: 'ماڈیولز',
  navAccessibility: 'سہولیات',
  navArchitecture: 'اینڈرائیڈ کوڈ',
  greetingSalam: 'السلام علیکم',
  heroTitle: 'ہر عمر کے لیے مستند اور مفت اسلامی تعلیم۔',
  heroSubtitle: 'بچوں، بڑوں، خاندانوں اور بزرگوں کے لیے آف لائن دستیاب تعلیمی نظام، اردو اور عربی RTL سپورٹ کے ساتھ۔',
  offlineReadyLabel: 'آف لائن دستیاب',
  freeForeverLabel: 'مکمل طور پر مفت',
  sourceLegendTitle: 'مستند حوالہ جات کی واضح درجہ بندی',
  sourceLabels: {
    QURAN_PRIMARY: 'قرآنِ مجید · اصل متن',
    HADITH_VERIFIED: 'حدیثِ نبوی · مستند حوالہ',
    SCHOLARLY_NOTE: 'علمی و فقہی تشریح',
    AI_EDUCATIONAL_GUIDANCE: 'AI تعلیمی رہنمائی'
  },
  sourceDescriptions: {
    QURAN_PRIMARY: 'عربی عثمانی رسم الخط اور مستند ترجمہ۔',
    HADITH_VERIFIED: 'کتاب، حدیث نمبر اور صحت کا درجہ شامل ہے۔',
    SCHOLARLY_NOTE: 'علماء کی مستند تشریح مع حوالہ۔',
    AI_EDUCATIONAL_GUIDANCE: 'صرف محفوظ سرور کے ذریعے تعلیمی معاونت، فتویٰ نہیں۔'
  },
  quranSectionTitle: 'آف لائن قرآن خوانی',
  quranSectionSubtitle: 'سورۃ الفاتحہ · انٹرنیٹ کے بغیر دستیاب',
  showTransliteration: 'تلفظ (رومن)',
  viewFullSurah: 'مکمل سورت',
  viewVerseByVerse: 'آیت بہ آیت',
  previousAyah: 'پچھلی آیت',
  nextAyah: 'اگلی آیت',
  bookmarkVerse: 'نشان لگائیں',
  bookmarkedVerse: 'محفوظ شدہ',
  prayerSectionTitle: 'عالمی اوقاتِ نماز اور سمتِ قبلہ',
  prayerSectionSubtitle: 'GPS اور آف لائن فلکیاتی حساب · سفر میں خودکار اپڈیٹ',
  cityLabel: 'شہر منتخب کریں',
  countryLabel: 'ملک منتخب کریں',
  useGpsButton: 'GPS لوکیشن استعمال کریں',
  refreshGpsButton: 'لوکیشن تازہ کریں',
  detectingLocation: 'مقام معلوم کیا جا رہا ہے…',
  manualLocationButton: 'دستی انتخاب',
  locationStatusGps: 'GPS سے خودکار شناخت شدہ',
  locationStatusManual: 'دستی منتخب شدہ',
  locationStatusDenied: 'براؤزر میں لوکیشن کی اجازت مسترد',
  locationStatusPreviewBlocked: 'پری ویو فریم میں GPS بلاک ہے',
  locationStatusUnsupported: 'براؤزر GPS کی سہولت نہیں رکھتا',
  locationPermissionPrompt: 'ابھی GPS کی اجازت طلب نہیں کی گئی۔ براؤزر سے اجازت لینے کے لیے "GPS لوکیشن استعمال کریں" دبائیں یا نیچے ملک و شہر دستی منتخب کریں۔',
  locationPermissionDeniedHint: 'براؤزر میں لوکیشن کی اجازت مسترد کر دی گئی ہے۔ براؤزر سیٹنگز میں اجازت دیں یا نیچے دستی انتخاب کریں۔',
  locationPreviewBlockedHint: 'اس ایمبیڈڈ پری ویو فریم میں براؤزر پالیسی کی وجہ سے GPS بلاک ہے (چاہے آلے کا GPS آن ہو)۔ حقیقی GPS ٹیسٹ کے لیے ایپ کو الگ براؤزر ٹیب میں کھولیں یا Android ایپ انسٹال کریں۔ دستی انتخاب نیچے مکمل طور پر فعال ہے۔',
  locationUnsupportedHint: 'اس براؤزر ماحول میں Geolocation دستیاب نہیں ہے۔ لائیو GPS کے لیے سپورٹڈ براؤزر یا Android بلڈ درکار ہے۔ دستی انتخاب نیچے فعال ہے۔',
  locationOfflineApproximateHint: 'انٹرنیٹ کے بغیر قریبی شہر کے مطابق حساب لگایا گیا ہے۔',
  calculationMethodLabel: 'طریقۂ حساب',
  calculationMethodAuto: 'خودکار (ملک کے مطابق)',
  asrSchoolLabel: 'فقہی مسلک برائے عصر',
  asrStandard: 'جمہور (شافعی / مالکی / حنبلی)',
  asrHanafi: 'حنفی',
  localTimeLabel: 'مقامی وقت',
  dstActiveLabel: 'ڈے لائٹ سیونگ (DST)',
  nextPrayerLabel: 'اگلی نماز',
  qiblaHeading: 'سمتِ قبلہ',
  fromNorth: 'حقیقی شمال سے',
  prayerNames: {
    fajr: 'فجر',
    sunrise: 'طلوعِ آفتاب',
    dhuhr: 'ظہر',
    asr: 'عصر',
    maghrib: 'مغرب',
    isha: 'عشاء'
  },
  prayerDisclaimer: 'آپ کے آلے پر فلکیاتی حساب، IANA ٹائم زون (DST سمیت) اور منتخب طریقۂ حساب کے مطابق آف لائن تیار کیا گیا ہے۔',
  tasbeehTitle: 'روزانہ تسبیح',
  tasbeehSubtitle: 'بزرگوں کے لیے بڑا اور آسان کاؤنٹر',
  tapToCount: 'تسبیح پڑھیں',
  resetCounter: 'دوبارہ شروع',
  targetLabel: 'ہدف',
  modulesTitle: 'تعلیمی ماڈیولز کا سلسلہ',
  modulesSubtitle: 'اس مرحلے میں صرف بنیاد اور ابتدائی ڈیش بورڈ فعال ہیں۔ آئندہ ماڈیولز ترتیب وار شامل کیے جائیں گے۔',
  filterAll: 'تمام ماڈیولز',
  filterReady: 'تیار شدہ',
  filterScheduled: 'آئندہ مرحلہ',
  statusFoundationReady: 'بنیاد تیار ہے',
  statusScheduledNext: 'آئندہ مرحلہ',
  offlineCapableTag: 'آف لائن دستیاب',
  backendRequiredTag: 'محفوظ سرور درکار',
  accessibilityTitle: 'زبان، تھیم اور پڑھنے کی سہولیات',
  accessibilitySubtitle: 'بچوں اور بزرگوں کے لیے خط کا سائز، اردو RTL اور روشنی یا رات کا تھیم منتخب کریں۔',
  languageSettingTitle: 'زبان اور سمت (RTL / LTR)',
  themeSettingTitle: 'بصری تھیم',
  themeLight: 'روشن دن کا تھیم',
  themeDark: 'گہرا نیوی تھیم',
  textScaleTitle: 'تحریر کا سائز',
  textScaleStandard: 'عام (100%)',
  textScaleLarge: 'بڑا (115%)',
  textScaleElderly: 'بزرگوں کے لیے بڑا (130%)',
  securityTitle: 'آف لائن اور AI سیکیورٹی اصول',
  securitySummary: 'اینڈرائیڈ ایپ میں کوئی AI خفیہ کلید شامل نہیں۔ مستقبل میں AI رہنمائی صرف محفوظ سرور کے ذریعے ہوگی۔',
  architectureTitle: 'نیٹو اینڈرائیڈ کوٹلن اور جیٹ پیک کمپوز بنیاد',
  architectureSubtitle: 'ایپ کی محفوظ اور ماڈیولر فائلوں کا جائزہ لیں۔',
  copyCode: 'کوڈ کاپی کریں',
  copiedCode: 'کاپی ہو گیا',
  updateCenterTitle: 'اپڈیٹ سینٹر',
  updateCenterSubtitle: 'ویب ورژن کی تازہ ترین ریلیز HTTPS کے ذریعے چیک کرتا ہے۔',
  updateCurrentVersion: 'موجودہ ورژن',
  updateLatestVersion: 'تازہ ترین ورژن',
  updateLastChecked: 'آخری جانچ',
  updateReleaseNotes: 'ریلیز نوٹس',
  updateCheckButton: 'اپڈیٹس چیک کریں',
  updateChecking: 'تازہ ترین ورژن چیک کیا جا رہا ہے…',
  updateUpToDate: 'آپ تازہ ترین ورژن استعمال کر رہے ہیں۔',
  updateAvailableLabel: 'نیا ورژن دستیاب ہے',
  updateRefreshButton: 'تازہ ترین ورژن لوڈ کریں',
  updateWebNotice: 'ویب اپڈیٹس خودکار طور پر نئی ڈپلائمنٹ سے ملتی ہیں — APK ڈاؤن لوڈ کی ضرورت نہیں۔ ریفریش سے آپ کا محفوظ ڈیٹا برقرار رہتا ہے۔',
  updateAndroidNote: 'Android APK اپڈیٹس علیحدہ طور پر GitHub Releases کے ذریعے تصدیق اور صارف کی اجازت کے ساتھ فراہم کی جاتی ہیں۔',
  aboutTitle: 'تعارف اور ورژن',
  aboutSubtitle: 'نور AI بچوں، بڑوں، خاندانوں اور بزرگوں کے لیے آف لائن اسلامی تعلیمی پلیٹ فارم ہے۔',
  aboutFreeForever: 'ہمیشہ کے لیے مکمل مفت — کوئی سبسکرپشن یا ادائیگی نہیں۔'
};

const AR: UiStrings = {
  brandName: 'نور AI',
  brandArabic: 'نور',
  navDashboard: 'الرئيسية',
  navQuran: 'القرآن',
  navModules: 'الوحدات',
  navAccessibility: 'الإعدادات',
  navArchitecture: 'كود أندرويد',
  greetingSalam: 'السلام عليكم',
  heroTitle: 'تعليم إسلامي موثوق ومجاني لجميع الأجيال.',
  heroSubtitle: 'منصة تعليمية شاملة تعمل دون اتصال بالإنترنت للأطفال والكبار والعائلات وكبار السن.',
  offlineReadyLabel: 'يعمل دون اتصال',
  freeForeverLabel: 'مجاني بالكامل',
  sourceLegendTitle: 'توثيق المصادر العلمية',
  sourceLabels: {
    QURAN_PRIMARY: 'القرآن الكريم · النص الأصلي',
    HADITH_VERIFIED: 'الحديث النبوي · مرجع موثق',
    SCHOLARLY_NOTE: 'الشرح العلمي',
    AI_EDUCATIONAL_GUIDANCE: 'توجيه الذكاء الاصطناعي التعليمي'
  },
  sourceDescriptions: {
    QURAN_PRIMARY: 'الرسم العثماني الدقيق مع التراجم المعتمدة.',
    HADITH_VERIFIED: 'يشمل الكتاب والرقم ودرجة الصحة.',
    SCHOLARLY_NOTE: 'شروحات علمية موثقة المصادر.',
    AI_EDUCATIONAL_GUIDANCE: 'مساعدة تعليمية عبر خادم آمن؛ ليست مصدراً للفتوى.'
  },
  quranSectionTitle: 'قراءة القرآن دون اتصال',
  quranSectionSubtitle: 'سورة الفاتحة · محفوظة محلياً',
  showTransliteration: 'النطق الصوتي',
  viewFullSurah: 'السورة كاملة',
  viewVerseByVerse: 'آية بآية',
  previousAyah: 'السابقة',
  nextAyah: 'الآية التالية',
  bookmarkVerse: 'حفظ الموضع',
  bookmarkedVerse: 'تم الحفظ',
  prayerSectionTitle: 'مواقيت الصلاة العالمية واتجاه القبلة',
  prayerSectionSubtitle: 'تحديد تلقائي عبر GPS وحساب فلكي دون اتصال',
  cityLabel: 'اختر المدينة',
  countryLabel: 'اختر الدولة',
  useGpsButton: 'استخدام موقع GPS',
  refreshGpsButton: 'تحديث الموقع',
  detectingLocation: 'جارٍ تحديد الموقع…',
  manualLocationButton: 'تحديد يدوي',
  locationStatusGps: 'تم التحديد عبر GPS',
  locationStatusManual: 'محدد يدوياً',
  locationStatusDenied: 'تم رفض إذن المتصفح',
  locationStatusPreviewBlocked: 'نظام GPS محجوب في إطار المعاينة',
  locationStatusUnsupported: 'المتصفح لا يدعم تحديد الموقع',
  locationPermissionPrompt: 'لم يُطلب إذن الموقع بعد. اضغط على "استخدام موقع GPS" لطلب الإذن من المتصفح، أو اختر الدولة والمدينة يدوياً أدناه.',
  locationPermissionDeniedHint: 'تم رفض إذن الموقع في المتصفح. يمكنك تفعيل الإذن من إعدادات المتصفح أو الاعتماد على التحديد اليدوي أدناه.',
  locationPreviewBlockedHint: 'نظام GPS محجوب داخل إطار المعاينة المضمن هذا (سياسة الأذونات)، حتى لو كان GPS الهاتف مفعّلاً. يتطلب اختبار GPS المباشر فتح التطبيق في متصفح مدعوم مستقل أو تثبيت تطبيق أندرويد. التحديد اليدوي يعمل أدناه دون اتصال.',
  locationUnsupportedHint: 'تحديد الموقع الجغرافي غير مدعوم في هذا المتصفح. يتطلب اختبار GPS متصفحاً مدعوماً أو تطبيق أندرويد. التحديد اليدوي يعمل أدناه.',
  locationOfflineApproximateHint: 'تطابق إحصائي دون اتصال مع أقرب مدينة معتمدة.',
  calculationMethodLabel: 'طريقة الحساب',
  calculationMethodAuto: 'تلقائي (المعتمد للدولة)',
  asrSchoolLabel: 'مذهب صلاة العصر',
  asrStandard: 'الجمهور (الشافعي / المالكي / الحنبلي)',
  asrHanafi: 'الحنفي',
  localTimeLabel: 'الوقت المحلي',
  dstActiveLabel: 'التوقيت الصيفي مفعل',
  nextPrayerLabel: 'الصلاة القادمة',
  qiblaHeading: 'اتجاه القبلة',
  fromNorth: 'من الشمال الحقيقي',
  prayerNames: {
    fajr: 'الفجر',
    sunrise: 'الشروق',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء'
  },
  prayerDisclaimer: 'يتم الحساب فلكياً على جهازك مع مراعاة المنطقة الزمنية والتوقيت الصيفي والطريقة المعتمدة دون اتصال.',
  tasbeehTitle: 'التسبيح اليومي',
  tasbeehSubtitle: 'عداد كبير مريح لكبار السن محفوظ محلياً',
  tapToCount: 'اضغط للتسبيح',
  resetCounter: 'إعادة ضبط',
  targetLabel: 'الهدف',
  modulesTitle: 'خطة بناء الوحدات التعليمية',
  modulesSubtitle: 'تم تفعيل الأساس ولوحة البداية في هذه المرحلة، وستُبنى الوحدات القادمة تباعاً.',
  filterAll: 'جميع الوحدات',
  filterReady: 'جاهز الآن',
  filterScheduled: 'المراحل القادمة',
  statusFoundationReady: 'الأساس جاهز',
  statusScheduledNext: 'المرحلة القادمة',
  offlineCapableTag: 'يعمل دون اتصال',
  backendRequiredTag: 'يتطلب خادماً آمناً',
  accessibilityTitle: 'اللغة والمظهر وسهولة القراءة',
  accessibilitySubtitle: 'اضبط اتجاه الواجهة وحجم الخط والتباين بما يناسب الأطفال وكبار السن.',
  languageSettingTitle: 'لغة الواجهة والاتجاه',
  themeSettingTitle: 'المظهر البصري',
  themeLight: 'المظهر النهاري الفاتح',
  themeDark: 'المظهر الليلي الداكن',
  textScaleTitle: 'حجم خط القراءة',
  textScaleStandard: 'قياسي (100%)',
  textScaleLarge: 'كبير (115%)',
  textScaleElderly: 'كبير جداً (130%)',
  securityTitle: 'أمان الذكاء الاصطناعي والعمل دون اتصال',
  securitySummary: 'لا توجد أي مفاتيح سرية داخل تطبيق أندرويد. تمر جميع طلبات المساعد الذكي مستقبلاً عبر خادم آمن.',
  architectureTitle: 'بنية أندرويد الأصلية بلغة Kotlin و Jetpack Compose',
  architectureSubtitle: 'استعرض ملفات Gradle والسمات والتوطين والاختبارات المنشأة في مجلد /android.',
  copyCode: 'نسخ الملف',
  copiedCode: 'تم النسخ',
  updateCenterTitle: 'مركز التحديثات',
  updateCenterSubtitle: 'يتحقق من أحدث إصدار ويب منشور بشكل آمن عبر HTTPS.',
  updateCurrentVersion: 'الإصدار الحالي',
  updateLatestVersion: 'أحدث إصدار',
  updateLastChecked: 'آخر فحص',
  updateReleaseNotes: 'ملاحظات الإصدار',
  updateCheckButton: 'التحقق من التحديثات',
  updateChecking: 'جارٍ التحقق من أحدث إصدار…',
  updateUpToDate: 'أنت تستخدم أحدث إصدار منشور.',
  updateAvailableLabel: 'يتوفر إصدار جديد',
  updateRefreshButton: 'التحديث إلى آخر إصدار',
  updateWebNotice: 'تصل تحديثات الويب مباشرة عند النشر دون الحاجة لتنزيل ملف APK، مع الحفاظ على موضع القراءة والإعدادات.',
  updateAndroidNote: 'تتوفر تحديثات Android APK بشكل منفصل عبر GitHub Releases مع التحقق من البصمة الرقمية وموافقة المستخدم.',
  aboutTitle: 'حول التطبيق والإصدار',
  aboutSubtitle: 'منصة نور AI التعليمية الإسلامية المصممة للأطفال والكبار والعائلات وكبار السن.',
  aboutFreeForever: 'مجاني بالكامل مدى الحياة — بدون اشتراكات أو رسوم تحديث.'
};

export const UI_STRINGS: Record<LanguageCode, UiStrings> = { en: EN, ur: UR, ar: AR };

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ur' || lang === 'ar';
}
