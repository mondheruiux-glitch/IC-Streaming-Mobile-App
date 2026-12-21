export type AdhkarCategory = "morning" | "evening" | "after-prayer" | "daily";

export interface DhikrItem {
  id: string;
  category: AdhkarCategory;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  targetCount: number;
}

export const ADHKAR_CATEGORIES: Array<{
  id: AdhkarCategory;
  label: string;
  subtitle: string;
}> = [
  {
    id: "morning",
    label: "Morning",
    subtitle: "Fajr until sunrise",
  },
  {
    id: "evening",
    label: "Evening",
    subtitle: "Asr until sunset",
  },
  {
    id: "after-prayer",
    label: "After Prayer",
    subtitle: "Following obligatory salah",
  },
  {
    id: "daily",
    label: "Daily & Sleep",
    subtitle: "Home, travel & rest",
  },
];

export const ADHKAR_ITEMS: DhikrItem[] = [
  // Morning Adhkar
  {
    id: "m-ayat-kursi",
    category: "morning",
    title: "Ayat al-Kursi",
    arabic:
      "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    transliteration:
      "Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta'khudhuhu sinatun wa la nawm, lahu ma fis-samawati wa ma fil-ard...",
    translation:
      "Allah — there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth.",
    source: "Surah Al-Baqarah 2:255 · Al-Hakim",
    targetCount: 1,
  },
  {
    id: "m-sayyid-istighfar",
    category: "morning",
    title: "Sayyid al-Istighfar",
    arabic:
      "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    transliteration:
      "Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastata'tu, a'udhu bika min sharri ma sana'tu, abu'u laka bini'matika 'alayya, wa abu'u bidhanbi faghfir li fa'innahu la yaghfirudh-dhunuba illa Anta.",
    translation:
      "O Allah, You are my Lord, there is none worthy of worship except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. Forgive me, for none forgives sins except You.",
    source: "Sahih al-Bukhari 6306",
    targetCount: 1,
  },
  {
    id: "m-asbahna",
    category: "morning",
    title: "Entering the Morning",
    arabic:
      "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration:
      "Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir.",
    translation:
      "We have reached the morning and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner.",
    source: "Sahih Muslim 2723",
    targetCount: 1,
  },
  {
    id: "m-bismillah-protection",
    category: "morning",
    title: "Protection Through His Name",
    arabic:
      "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    transliteration:
      "Bismillahilladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Alim.",
    translation:
      "In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.",
    source: "Abu Dawud 5088 · At-Tirmidhi 3388",
    targetCount: 3,
  },
  {
    id: "m-hasbiyallah",
    category: "morning",
    title: "Sufficiency in Allah",
    arabic:
      "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    transliteration:
      "Hasbiyallahu la ilaha illa Huwa, 'alayhi tawakkaltu, wa Huwa Rabbul-'Arshil-'Azim.",
    translation:
      "Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.",
    source: "Surah At-Tawbah 9:129 · Abu Dawud 5081",
    targetCount: 7,
  },
  {
    id: "m-subhanallah-100",
    category: "morning",
    title: "Glory & Praise Be to Allah",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdihi.",
    translation: "Glory be to Allah and praise be to Him.",
    source: "Sahih Muslim 2692",
    targetCount: 100,
  },

  // Evening Adhkar
  {
    id: "e-amsayna",
    category: "evening",
    title: "Entering the Evening",
    arabic:
      "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration:
      "Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir.",
    translation:
      "We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone.",
    source: "Sahih Muslim 2723",
    targetCount: 1,
  },
  {
    id: "e-kalimat-tammat",
    category: "evening",
    title: "Refuge in the Perfect Words",
    arabic:
      "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    transliteration:
      "A'udhu bikalimatillahit-tammati min sharri ma khalaq.",
    translation:
      "I seek refuge in the perfect words of Allah from the evil of what He has created.",
    source: "Sahih Muslim 2709",
    targetCount: 3,
  },
  {
    id: "e-raditu",
    category: "evening",
    title: "Contentment With Faith",
    arabic:
      "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    transliteration:
      "Raditu billahi Rabban, wa bil-Islami dinan, wa bi-Muhammadin (sallallahu 'alayhi wa sallam) nabiyya.",
    translation:
      "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace and blessings be upon him) as my Prophet.",
    source: "Abu Dawud 5072 · Ahmad",
    targetCount: 3,
  },
  {
    id: "e-ya-hayyu",
    category: "evening",
    title: "Seeking Assistance & Rectification",
    arabic:
      "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    transliteration:
      "Ya Hayyu ya Qayyum birahmatika astaghith, aslih li sha'ni kullahu wa la takilni ila nafsi tarfata 'ayn.",
    translation:
      "O Ever-Living, O Sustainer, in Your mercy I seek relief. Rectify all of my affairs and do not leave me to myself even for the blink of an eye.",
    source: "An-Nasa'i · Al-Hakim",
    targetCount: 1,
  },
  {
    id: "e-subhanallah-100",
    category: "evening",
    title: "Glory & Praise Be to Allah",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdihi.",
    translation: "Glory be to Allah and praise be to Him.",
    source: "Sahih Muslim 2692",
    targetCount: 100,
  },

  // After Prayer Adhkar
  {
    id: "ap-istighfar",
    category: "after-prayer",
    title: "Seeking Forgiveness",
    arabic:
      "أَسْتَغْفِرُ اللَّهَ (ثَلَاثًا) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    transliteration:
      "Astaghfirullah (3×). Allahumma Antas-Salamu wa minkas-salam, tabarakta ya Dhal-Jalali wal-Ikram.",
    translation:
      "I seek the forgiveness of Allah. O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of Majesty and Honor.",
    source: "Sahih Muslim 591",
    targetCount: 3,
  },
  {
    id: "ap-subhanallah",
    category: "after-prayer",
    title: "Tasbih — SubhanAllah",
    arabic: "سُبْحَانَ اللَّهِ",
    transliteration: "SubhanAllah.",
    translation: "Glory be to Allah.",
    source: "Sahih Muslim 597",
    targetCount: 33,
  },
  {
    id: "ap-alhamdulillah",
    category: "after-prayer",
    title: "Tahmid — Alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Alhamdulillah.",
    translation: "All praise belongs to Allah.",
    source: "Sahih Muslim 597",
    targetCount: 33,
  },
  {
    id: "ap-allahu-akbar",
    category: "after-prayer",
    title: "Takbir — Allahu Akbar",
    arabic: "اللَّهُ أَكْبَرُ",
    transliteration: "Allahu Akbar.",
    translation: "Allah is the Greatest.",
    source: "Sahih Muslim 597",
    targetCount: 33,
  },
  {
    id: "ap-tawhid-completion",
    category: "after-prayer",
    title: "Completing the Hundred",
    arabic:
      "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration:
      "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir.",
    translation:
      "There is no deity worthy of worship except Allah alone, without partner. To Him belongs sovereignty and praise, and He has power over all things.",
    source: "Sahih Muslim 597",
    targetCount: 1,
  },

  // Daily & Sleep Adhkar
  {
    id: "d-leaving-home",
    category: "daily",
    title: "Leaving the Home",
    arabic:
      "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    transliteration:
      "Bismillahi, tawakkaltu 'alAllahi, wa la hawla wa la quwwata illa billah.",
    translation:
      "In the name of Allah, I place my trust in Allah, and there is no power nor strength except through Allah.",
    source: "Abu Dawud 5095 · At-Tirmidhi 3426",
    targetCount: 1,
  },
  {
    id: "d-entering-mosque",
    category: "daily",
    title: "Entering the Masjid",
    arabic:
      "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
    transliteration: "Allahummaf-tah li abwaba rahmatik.",
    translation: "O Allah, open for me the gates of Your mercy.",
    source: "Sahih Muslim 713",
    targetCount: 1,
  },
  {
    id: "d-before-sleep",
    category: "daily",
    title: "Before Sleeping",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    transliteration: "BismikAllahumma amutu wa ahya.",
    translation: "In Your name, O Allah, I die and I live.",
    source: "Sahih al-Bukhari 6324",
    targetCount: 1,
  },
  {
    id: "d-salawat",
    category: "daily",
    title: "Sending Blessings Upon the Prophet",
    arabic:
      "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    transliteration: "Allahumma salli wa sallim 'ala nabiyyina Muhammad.",
    translation:
      "O Allah, send peace and blessings upon our Prophet Muhammad.",
    source: "At-Tabarani · Sahih al-Jami' 6357",
    targetCount: 10,
  },
];
