package com.noorai.app.core.data

import com.noorai.app.core.model.CityCoordinate
import com.noorai.app.core.model.ModuleAvailability
import com.noorai.app.core.model.ModuleDescriptor
import com.noorai.app.core.model.QuranVerse
import com.noorai.app.core.model.TasbeehPreset

/**
 * Bundled offline repository so core Quran verses, prayer times, Qibla,
 * and Tasbeeh remain completely usable without internet connectivity.
 */
object OfflineContentRepository {

    val surahAlFatihah: List<QuranVerse> = listOf(
        QuranVerse(
            surahNumber = 1,
            ayahNumber = 1,
            arabicUthmani = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ ۝",
            transliteration = "Bismillāhi r-raḥmāni r-raḥīm",
            translationEn = "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
            translationUr = "شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے۔",
            sourceCitation = "Quran 1:1"
        ),
        QuranVerse(
            surahNumber = 1,
            ayahNumber = 2,
            arabicUthmani = "اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ ۝١ۙ",
            transliteration = "Al-ḥamdu lillāhi rabbi l-ʿālamīn",
            translationEn = "All praise is due to Allah, Lord of the worlds.",
            translationUr = "سب طرح کی تعریف اللہ ہی کو سزاوار ہے جو تمام مخلوقات کا پروردگار ہے۔",
            sourceCitation = "Quran 1:2"
        ),
        QuranVerse(
            surahNumber = 1,
            ayahNumber = 3,
            arabicUthmani = "الرَّحْمٰنِ الرَّحِيْمِ ۝٢ۙ",
            transliteration = "Ar-raḥmāni r-raḥīm",
            translationEn = "The Entirely Merciful, the Especially Merciful.",
            translationUr = "بڑا مہربان نہایت رحم والا۔",
            sourceCitation = "Quran 1:3"
        ),
        QuranVerse(
            surahNumber = 1,
            ayahNumber = 4,
            arabicUthmani = "مٰلِكِ يَوْمِ الدِّيْنِ ۝٣ؕ",
            transliteration = "Māliki yawmi d-dīn",
            translationEn = "Sovereign of the Day of Recompense.",
            translationUr = "انصاف کے دن کا مالک۔",
            sourceCitation = "Quran 1:4"
        ),
        QuranVerse(
            surahNumber = 1,
            ayahNumber = 5,
            arabicUthmani = "اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ ۝٤ؕ",
            transliteration = "Iyyāka naʿbudu wa-iyyāka nastaʿīn",
            translationEn = "It is You we worship and You we ask for help.",
            translationUr = "اے پروردگار! ہم تیری ہی عبادت کرتے ہیں اور تجھ ہی سے مدد مانگتے ہیں۔",
            sourceCitation = "Quran 1:5"
        ),
        QuranVerse(
            surahNumber = 1,
            ayahNumber = 6,
            arabicUthmani = "اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ ۝٥ۙ",
            transliteration = "Ihdinā ṣ-ṣirāṭa l-mustaqīm",
            translationEn = "Guide us to the straight path.",
            translationUr = "ہم کو سیدھے رستے چلا۔",
            sourceCitation = "Quran 1:6"
        ),
        QuranVerse(
            surahNumber = 1,
            ayahNumber = 7,
            arabicUthmani = "صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ\u202E٦࣢ۙ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّا࢜لِّيْنَ ۝٧ࣖ",
            transliteration = "Ṣirāṭa lladhīna anʿamta ʿalayhim ghayri l-maghḍūbi ʿalayhim wa-lā ḍ-ḍāllīn",
            translationEn = "The path of those upon whom You have bestowed favor, not of those who have evoked anger or of those who are astray.",
            translationUr = "ان لوگوں کے رستے جن پر تو اپنا فضل و کرم کرتا رہا، نہ ان کے جن پر غصے ہوتا رہا اور نہ گمراہوں کے۔",
            sourceCitation = "Quran 1:7"
        )
    )

    val worldCities: List<CityCoordinate> = listOf(
        // United Arab Emirates
        CityCoordinate("dubai", "Dubai", "دبئی", "دبي", 25.2048, 55.2708, 4.0, "AE", "United Arab Emirates", "متحدہ عرب امارات", "الإمارات العربية المتحدة", "Dubai", "Asia/Dubai"),
        CityCoordinate("abu_dhabi", "Abu Dhabi", "ابوظہبی", "أبو ظبي", 24.4539, 54.3773, 4.0, "AE", "United Arab Emirates", "متحدہ عرب امارات", "الإمارات العربية المتحدة", "Abu Dhabi", "Asia/Dubai"),
        CityCoordinate("sharjah", "Sharjah", "شارجہ", "الشارقة", 25.3463, 55.4209, 4.0, "AE", "United Arab Emirates", "متحدہ عرب امارات", "الإمارات العربية المتحدة", "Sharjah", "Asia/Dubai"),
        CityCoordinate("al_ain", "Al Ain", "العین", "العين", 24.2075, 55.7447, 4.0, "AE", "United Arab Emirates", "متحدہ عرب امارات", "الإمارات العربية المتحدة", "Abu Dhabi", "Asia/Dubai"),
        CityCoordinate("ajman", "Ajman", "عجمان", "عجمان", 25.4052, 55.5136, 4.0, "AE", "United Arab Emirates", "متحدہ عرب امارات", "الإمارات العربية المتحدة", "Ajman", "Asia/Dubai"),
        CityCoordinate("ras_al_khaimah", "Ras Al Khaimah", "راس الخیمہ", "رأس الخيمة", 25.8007, 55.9762, 4.0, "AE", "United Arab Emirates", "متحدہ عرب امارات", "الإمارات العربية المتحدة", "Ras Al Khaimah", "Asia/Dubai"),
        CityCoordinate("fujairah", "Fujairah", "فجیرہ", "الفجيرة", 25.1288, 56.3265, 4.0, "AE", "United Arab Emirates", "متحدہ عرب امارات", "الإمارات العربية المتحدة", "Fujairah", "Asia/Dubai"),

        // Saudi Arabia & GCC
        CityCoordinate("makkah", "Makkah", "مکہ مکرمہ", "مكة المكرمة", 21.4225, 39.8262, 3.0, "SA", "Saudi Arabia", "سعودی عرب", "المملكة العربية السعودية", "Makkah Region", "Asia/Riyadh"),
        CityCoordinate("madinah", "Madinah", "مدینہ منورہ", "المدينة المنورة", 24.4672, 39.6111, 3.0, "SA", "Saudi Arabia", "سعودی عرب", "المملكة العربية السعودية", "Madinah Region", "Asia/Riyadh"),
        CityCoordinate("riyadh", "Riyadh", "ریاض", "الرياض", 24.7136, 46.6753, 3.0, "SA", "Saudi Arabia", "سعودی عرب", "المملكة العربية السعودية", "Riyadh Region", "Asia/Riyadh"),
        CityCoordinate("jeddah", "Jeddah", "جدہ", "جدة", 21.4858, 39.1925, 3.0, "SA", "Saudi Arabia", "سعودی عرب", "المملكة العربية السعودية", "Makkah Region", "Asia/Riyadh"),
        CityCoordinate("doha", "Doha", "دوحہ", "الدوحة", 25.2854, 51.5310, 3.0, "QA", "Qatar", "قطر", "قطر", "Doha", "Asia/Qatar"),
        CityCoordinate("kuwait_city", "Kuwait City", "کویت سٹی", "مدينة الكويت", 29.3759, 47.9774, 3.0, "KW", "Kuwait", "کویت", "الكويت", "Al Asimah", "Asia/Kuwait"),
        CityCoordinate("manama", "Manama", "منامہ", "المنامة", 26.2285, 50.5860, 3.0, "BH", "Bahrain", "بحرین", "البحرين", "Capital", "Asia/Bahrain"),
        CityCoordinate("muscat", "Muscat", "مسقط", "مسقط", 23.5880, 58.3829, 4.0, "OM", "Oman", "عمان", "عُمان", "Muscat", "Asia/Muscat"),

        // South Asia
        CityCoordinate("karachi", "Karachi", "کراچی", "كراتشي", 24.8607, 67.0011, 5.0, "PK", "Pakistan", "پاکستان", "باكستان", "Sindh", "Asia/Karachi"),
        CityCoordinate("lahore", "Lahore", "لاہور", "لاهور", 31.5204, 74.3587, 5.0, "PK", "Pakistan", "پاکستان", "باكستان", "Punjab", "Asia/Karachi"),
        CityCoordinate("islamabad", "Islamabad", "اسلام آباد", "إسلام أباد", 33.6844, 73.0479, 5.0, "PK", "Pakistan", "پاکستان", "باكستان", "Islamabad", "Asia/Karachi"),
        CityCoordinate("new_delhi", "New Delhi", "نئی دہلی", "نيودلهي", 28.6139, 77.2090, 5.5, "IN", "India", "بھارت", "الهند", "Delhi", "Asia/Kolkata"),
        CityCoordinate("mumbai", "Mumbai", "ممبئی", "مومباي", 19.0760, 72.8777, 5.5, "IN", "India", "بھارت", "الهند", "Maharashtra", "Asia/Kolkata"),
        CityCoordinate("dhaka", "Dhaka", "ڈھاکہ", "دكا", 23.8103, 90.4125, 6.0, "BD", "Bangladesh", "بنگلہ دیش", "بنغلاديش", "Dhaka Division", "Asia/Dhaka"),

        // Europe
        CityCoordinate("london", "London", "لندن", "لندن", 51.5072, -0.1276, 0.0, "GB", "United Kingdom", "برطانیہ", "المملكة المتحدة", "England", "Europe/London"),
        CityCoordinate("birmingham", "Birmingham", "برمنگھم", "برمنغهام", 52.4862, -1.8904, 0.0, "GB", "United Kingdom", "برطانیہ", "المملكة المتحدة", "England", "Europe/London"),
        CityCoordinate("manchester", "Manchester", "مانچسٹر", "مانشستر", 53.4808, -2.2426, 0.0, "GB", "United Kingdom", "برطانیہ", "المملكة المتحدة", "England", "Europe/London"),
        CityCoordinate("paris", "Paris", "پیرس", "باريس", 48.8566, 2.3522, 1.0, "FR", "France", "فرانس", "فرنسا", "Île-de-France", "Europe/Paris"),
        CityCoordinate("berlin", "Berlin", "برلن", "برلين", 52.5200, 13.4050, 1.0, "DE", "Germany", "جرمنی", "ألمانيا", "Berlin", "Europe/Berlin"),
        CityCoordinate("amsterdam", "Amsterdam", "ایمسٹرڈیم", "أمستردام", 52.3676, 4.9041, 1.0, "NL", "Netherlands", "نیدرلینڈز", "هولندا", "North Holland", "Europe/Amsterdam"),
        CityCoordinate("oslo", "Oslo", "اوسلو", "أوسلو", 59.9139, 10.7522, 1.0, "NO", "Norway", "ناروے", "النرويج", "Oslo", "Europe/Oslo"),

        // North America
        CityCoordinate("new_york", "New York", "نیویارک", "نيويورك", 40.7128, -74.0060, -5.0, "US", "United States", "ریاستہائے متحدہ", "الولايات المتحدة", "New York", "America/New_York"),
        CityCoordinate("chicago", "Chicago", "شکاگو", "شيكاغو", 41.8781, -87.6298, -6.0, "US", "United States", "ریاستہائے متحدہ", "الولايات المتحدة", "Illinois", "America/Chicago"),
        CityCoordinate("los_angeles", "Los Angeles", "لاس اینجلس", "لوس أنجلوس", 34.0522, -118.2437, -8.0, "US", "United States", "ریاستہائے متحدہ", "الولايات المتحدة", "California", "America/Los_Angeles"),
        CityCoordinate("toronto", "Toronto", "ٹورنٹو", "تورنتو", 43.6532, -79.3832, -5.0, "CA", "Canada", "کینیڈا", "كندا", "Ontario", "America/Toronto"),

        // Middle East, Africa, Asia-Pacific & South America
        CityCoordinate("cairo", "Cairo", "قاہرہ", "القاهرة", 30.0444, 31.2357, 2.0, "EG", "Egypt", "مصر", "مصر", "Cairo Governorate", "Africa/Cairo"),
        CityCoordinate("istanbul", "Istanbul", "استنبول", "إسطنبول", 41.0082, 28.9784, 3.0, "TR", "Türkiye", "ترکیہ", "تركيا", "Istanbul", "Europe/Istanbul"),
        CityCoordinate("casablanca", "Casablanca", "دارالبیضاء", "الدار البيضاء", 33.5731, -7.5898, 1.0, "MA", "Morocco", "مراکش", "المغرب", "Casablanca-Settat", "Africa/Casablanca"),
        CityCoordinate("johannesburg", "Johannesburg", "جوہانسبرگ", "جوهانسبرغ", -26.2041, 28.0473, 2.0, "ZA", "South Africa", "جنوبی افریقہ", "جنوب أفريقيا", "Gauteng", "Africa/Johannesburg"),
        CityCoordinate("kuala_lumpur", "Kuala Lumpur", "کوالالمپور", "كوالالمبور", 3.1390, 101.6869, 8.0, "MY", "Malaysia", "ملائیشیا", "ماليزيا", "Federal Territory", "Asia/Kuala_Lumpur"),
        CityCoordinate("singapore", "Singapore", "سنگاپور", "سنغافورة", 1.3521, 103.8198, 8.0, "SG", "Singapore", "سنگاپور", "سنغافورة", "Singapore", "Asia/Singapore"),
        CityCoordinate("jakarta", "Jakarta", "جکارتہ", "جاكرتا", -6.2088, 106.8456, 7.0, "ID", "Indonesia", "انڈونیشیا", "إندونيسيا", "DKI Jakarta", "Asia/Jakarta"),
        CityCoordinate("tokyo", "Tokyo", "ٹوکیو", "طوكيو", 35.6762, 139.6503, 9.0, "JP", "Japan", "جاپان", "اليابان", "Tokyo", "Asia/Tokyo"),
        CityCoordinate("sydney", "Sydney", "سڈنی", "سيدني", -33.8688, 151.2093, 10.0, "AU", "Australia", "آسٹریلیا", "أستراليا", "New South Wales", "Australia/Sydney"),
        CityCoordinate("sao_paulo", "São Paulo", "ساؤ پالو", "ساو باولو", -23.5505, -46.6333, -3.0, "BR", "Brazil", "برازیل", "البرازيل", "São Paulo", "America/Sao_Paulo")
    )

    val tasbeehPresets: List<TasbeehPreset> = listOf(
        TasbeehPreset(
            id = "subhanallah",
            arabic = "سُبْحَانَ اللَّهِ",
            transliteration = "SubhanAllah",
            meaningEn = "Glory be to Allah",
            meaningUr = "اللہ پاک ہے",
            defaultTarget = 33
        ),
        TasbeehPreset(
            id = "alhamdulillah",
            arabic = "الْحَمْدُ لِلَّهِ",
            transliteration = "Alhamdulillah",
            meaningEn = "All praise is due to Allah",
            meaningUr = "تمام تعریفیں اللہ کے لیے ہیں",
            defaultTarget = 33
        ),
        TasbeehPreset(
            id = "allahuakbar",
            arabic = "اللَّهُ أَكْبَرُ",
            transliteration = "Allahu Akbar",
            meaningEn = "Allah is the Greatest",
            meaningUr = "اللہ سب سے بڑا ہے",
            defaultTarget = 34
        )
    )

    val moduleRoadmap: List<ModuleDescriptor> = listOf(
        ModuleDescriptor(0, "foundation_dashboard", "Foundation & Initial Dashboard", "بنیاد اور ابتدائی ڈیش بورڈ", "الأساس ولوحة البداية", "Theme, RTL localization, adaptive navigation, offline Quran sample, prayer calculator, and Tasbeeh.", true, ModuleAvailability.FOUNDATION_READY),
        ModuleDescriptor(1, "quran_reader", "Quran Learning & Reading", "قرآن کی تعلیم اور تلاوت", "تعلم القرآن وقراءته", "Complete 114-Surah, 30-Juz offline Uthmani Mushaf, English & Urdu translations, search, and bookmarks.", true, ModuleAvailability.FOUNDATION_READY),
        ModuleDescriptor(2, "noorani_qaida", "Noorani Qaida & Arabic Letters", "نورانی قاعدہ اور حروفِ تہجی", "القاعدة النورانية والحروف", "Interactive letter recognition, joining forms, and child-friendly drills.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(3, "tajweed", "Tajweed & Pronunciation", "تجوید اور تلفظ", "التجويد ومخارج الحروف", "Makharij articulatory guides and rules with future voice-assisted feedback.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(4, "salah_wudu", "Salah & Wudu Step-by-Step", "وضو اور نماز کی مکمل رہنمائی", "تعليم الوضوء والصلاة خطوة بخطوة", "Illustrated offline step-by-step postures, recitations, and conditions.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(5, "prayer_3d", "Interactive 3D Prayer Learning", "تھری ڈی انٹرایکٹو نماز", "تعلم الصلاة ثلاثي الأبعاد", "3D/AR-ready posture explorer built cleanly on top of core geometry abstractions.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(6, "hadith_library", "Hadith Library", "کتبِ حدیث", "مكتبة الحديث النبوي", "Arabic text, translations, authenticity grading, and verified book citations.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(7, "fazail_e_amaal", "Fazail-e-Amaal Library", "فضائلِ اعمال لائبریری", "مكتبة فضائل الأعمال", "Original chapter structure with documented publication permissions and attribution.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(8, "duas_azkar", "Daily Duas, Azkar & Tasbeeh", "مسنون دعائیں اور اذکار", "الأدعية والأذكار اليومية", "Morning/evening Azkar collections, reminders, and full Tasbeeh tracker.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(9, "kids_quizzes", "Islamic Quizzes & Children's Games", "بچوں کے لیے اسلامی کوئز اور کھیل", "المسابقات والألعاب التعليمية", "Age-appropriate educational games and family learning challenges.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(10, "ai_assistant", "AI Islamic Learning Assistant", "مستند ذرائع کے ساتھ AI رہنما", "المساعد التعليمي بالذكاء الاصطناعي", "Secure backend proxy with verified scholarly source citations; offline fallback when unavailable.", false, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(11, "qibla_prayer_full", "Qibla & Worldwide Prayer Times", "قبلہ اور عالمی اوقاتِ نماز", "القبلة ومواقيت الصلاة العالمية", "Full compass sensor calibration, calculation methods, and offline global city database.", true, ModuleAvailability.SCHEDULED_NEXT),
        ModuleDescriptor(12, "family_progress", "Family Learning & Progress", "خاندانی تعلیمی پیش رفت", "تقدم الأسرة والمتابعة", "Private family profiles, accessible elderly mode, and local/synced milestones.", true, ModuleAvailability.SCHEDULED_NEXT)
    )
}
