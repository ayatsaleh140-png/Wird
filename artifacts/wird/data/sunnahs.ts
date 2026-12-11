export type ProgressStage =
  | 'want_to_practice'
  | 'practiced'
  | 'mastered'
  | 'reviving';

export type HadithSource =
  | 'Sahih al-Bukhari'
  | 'Sahih Muslim'
  | 'Bukhari & Muslim';

export type SunnahCategory =
  | 'Morning & Waking'
  | 'Dhikr & Prayer'
  | 'Food & Drink'
  | 'Character & Speech'
  | 'Evening & Sleep';

export interface SunnahItem {
  id: string;
  title: string;
  category: SunnahCategory;
  source: HadithSource;
  reference: string;
  narrator: string;
  arabic?: string;
  transliteration?: string;
  translation: string;
  howToPractice: string;
  hadithExcerpt: string;
  targetCount: number;
  stage?: ProgressStage;
  todayCount: number;
  totalPractices: number;
  lastPracticedDate?: string;
  note?: string;
  isCustom?: boolean;
}

export const QURAN_3_31 = {
  arabic:
    'قُلْ إِن كُنتُمْ تُحِبُّونَ اللَّهَ فَاتَّبِعُونِي يُحْبِبْكُمُ اللَّهُ وَيَغْفِرْ لَكُمْ ذُنُوبَكُمْ ۗ وَاللَّهُ غَفُورٌ رَّحِيمٌ',
  english:
    'Say, [O Muhammad], “If you should love Allah, then follow me, [so] Allah will love you and forgive you your sins. And Allah is Forgiving and Merciful.”',
  reference: 'SURAH AL-IMRAN 3:31',
  surah: 'SURAH AL-IMRAN 3:31',
};

export interface StageMeta {
  key: ProgressStage;
  label: string;
  shortLabel: string;
  tagline: string;
  emptyTitle: string;
  emptySubtitle: string;
  icon: 'bookmark' | 'repeat' | 'award' | 'refresh-cw';
  sfSymbol: string;
  sfSymbolSelected: string;
}

export const STAGE_META: Record<ProgressStage, StageMeta> = {
  want_to_practice: {
    key: 'want_to_practice',
    label: 'Tried at Least Once',
    shortLabel: 'Tried Once',
    tagline: 'Sunnahs you have tried at least once on your journey',
    emptyTitle: 'Nothing marked tried yet',
    emptySubtitle:
      'Tap any Sunnah and select Tried at Least Once when you begin practicing it.',
    icon: 'bookmark',
    sfSymbol: 'bookmark',
    sfSymbolSelected: 'bookmark.fill',
  },
  practiced: {
    key: 'practiced',
    label: 'Move to Daily Wird',
    shortLabel: 'Daily Wird',
    tagline: 'Sunnahs moved into your active Daily Wird tracker',
    emptyTitle: 'No Sunnahs in Daily Wird yet',
    emptySubtitle:
      'Open any Sunnah and select Move to Daily Wird to track it every day.',
    icon: 'repeat',
    sfSymbol: 'leaf',
    sfSymbolSelected: 'leaf.fill',
  },
  mastered: {
    key: 'mastered',
    label: 'Mastered',
    shortLabel: 'Mastered',
    tagline: 'Sunnahs that have become second nature in your daily life',
    emptyTitle: 'No mastered Sunnahs yet',
    emptySubtitle:
      'With gentle consistency, the habits you practice daily will settle here.',
    icon: 'award',
    sfSymbol: 'checkmark.seal',
    sfSymbolSelected: 'checkmark.seal.fill',
  },
  reviving: {
    key: 'reviving',
    label: 'Reviving',
    shortLabel: 'Reviving',
    tagline: 'Beloved Sunnahs you are gently bringing back to life',
    emptyTitle: 'Nothing waiting to be revived',
    emptySubtitle:
      'If a habit ever slips away, place it here to return to it with gentleness and renewal.',
    icon: 'refresh-cw',
    sfSymbol: 'arrow.trianglehead.2.clockwise',
    sfSymbolSelected: 'arrow.trianglehead.2.clockwise',
  },
};

export const STAGE_ORDER: ProgressStage[] = [
  'want_to_practice',
  'practiced',
  'mastered',
  'reviving',
];

export const CATEGORIES: SunnahCategory[] = [
  'Morning & Waking',
  'Dhikr & Prayer',
  'Food & Drink',
  'Character & Speech',
  'Evening & Sleep',
];

export const INITIAL_SUNNAHS: SunnahItem[] = [
  // --- WANT TO PRACTICE (8) ---
  {
    id: 'sunnah-sayyid-istighfar',
    title: 'Sayyid al-Istighfar (Master Supplication for Forgiveness)',
    category: 'Morning & Waking',
    source: 'Sahih al-Bukhari',
    reference: 'Sahih al-Bukhari 6306',
    narrator: 'Shaddad ibn Aws (may Allah be pleased with him)',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ',
    transliteration:
      "Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastata'tu...",
    translation:
      'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can.',
    howToPractice:
      'Recite with presence of heart once in the morning after Fajr and once in the evening after Asr.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Whoever recites it with conviction in the morning and dies before evening will be among the people of Paradise, and whoever recites it in the evening with conviction and dies before morning will be among the people of Paradise.',
    targetCount: 2,
    stage: 'want_to_practice',
    todayCount: 0,
    totalPractices: 0,
  },
  {
    id: 'sunnah-siwak',
    title: 'Using the Siwak (Miswak) Before Prayer & Waking',
    category: 'Morning & Waking',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 887 · Sahih Muslim 252',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    translation:
      'Purifying the mouth with the siwak upon waking, before wudu, and before every prayer.',
    howToPractice:
      'Keep a siwak near your prayer mat or bedside and use it gently upon waking and before each prayer.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Were it not that I might overburden my community, I would have commanded them to use the siwak before every prayer.',
    targetCount: 5,
    stage: 'want_to_practice',
    todayCount: 0,
    totalPractices: 0,
  },
  {
    id: 'sunnah-fajr-two-rakahs',
    title: 'Two Sunnah Rak\'ahs Before Fajr',
    category: 'Morning & Waking',
    source: 'Sahih Muslim',
    reference: 'Sahih Muslim 725',
    narrator: 'Aishah (may Allah be pleased with her)',
    translation:
      'The two light rak\'ahs prayed before the obligatory Fajr prayer.',
    howToPractice:
      'Pray two brief, focused rak\'ahs between the Fajr adhan and iqamah, reciting Surah al-Kafirun and Surah al-Ikhlas.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: The two rak\'ahs of Fajr are better than this world and all that is in it.',
    targetCount: 1,
    stage: 'want_to_practice',
    todayCount: 0,
    totalPractices: 0,
  },
  {
    id: 'sunnah-duha-prayer',
    title: 'Duha (Forenoon) Prayer',
    category: 'Dhikr & Prayer',
    source: 'Sahih Muslim',
    reference: 'Sahih Muslim 720',
    narrator: 'Abu Dharr (may Allah be pleased with him)',
    translation:
      'Praying two rak\'ahs in the mid-morning as gratitude for every joint in the body.',
    howToPractice:
      'Pause for five quiet minutes after sunrise has risen well above the horizon and before Dhuhr to pray two rak\'ahs of Duha.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: In the morning, charity is due upon every joint of a person... and two rak\'ahs prayed in the forenoon (Duha) suffice for all of that.',
    targetCount: 1,
    stage: 'want_to_practice',
    todayCount: 0,
    totalPractices: 0,
  },
  {
    id: 'sunnah-istighfar-daily',
    title: 'Seeking Forgiveness 70 to 100 Times Daily',
    category: 'Dhikr & Prayer',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 6307 · Sahih Muslim 2702',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha wa atubu ilayh',
    translation: 'I seek the forgiveness of Allah and repent to Him.',
    howToPractice:
      'Keep your tongue moist with istighfar during commutes, walks, or quiet transitions throughout the day.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: By Allah, I seek forgiveness from Allah and turn to Him in repentance more than seventy times each day.',
    targetCount: 100,
    stage: 'want_to_practice',
    todayCount: 0,
    totalPractices: 0,
  },
  {
    id: 'sunnah-drinking-three-breaths',
    title: 'Drinking Water in Three Breaths',
    category: 'Food & Drink',
    source: 'Bukhari & Muslim',
    reference: 'Sahih Muslim 2028 · Sahih al-Bukhari 5631',
    narrator: 'Anas ibn Malik (may Allah be pleased with him)',
    arabic: 'بِسْمِ اللَّهِ ... الْحَمْدُ لِلَّهِ',
    transliteration: 'Bismillah ... Alhamdulillah',
    translation:
      'Pausing to breathe outside the cup three times while drinking, beginning with Bismillah and ending with Alhamdulillah.',
    howToPractice:
      'Sit when drinking if able, say Bismillah, take three calm sips pausing away from the vessel between each, and praise Allah afterward.',
    hadithExcerpt:
      'Anas reported that the Messenger of Allah (peace be upon him) used to breathe three times (outside the vessel) while drinking, saying: It is more thirst-quenching, healthier, and more wholesome.',
    targetCount: 3,
    stage: 'want_to_practice',
    todayCount: 0,
    totalPractices: 0,
  },
  {
    id: 'sunnah-removing-harm',
    title: 'Removing Harm from the Path',
    category: 'Character & Speech',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 652 · Sahih Muslim 35',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    translation:
      'Clearing litter, obstacles, or anything harmful from a walkway as a quiet act of faith.',
    howToPractice:
      'Whenever you notice an obstacle, glass, or debris on a path, move it aside sincerely for Allah\'s sake.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Faith has over seventy branches, the highest is saying La ilaha illallah, and the lowest is removing something harmful from the road.',
    targetCount: 1,
    stage: 'want_to_practice',
    todayCount: 0,
    totalPractices: 0,
  },
  {
    id: 'sunnah-visiting-sick',
    title: 'Checking on & Visiting the Sick',
    category: 'Character & Speech',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 1240 · Sahih Muslim 2162',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    arabic: 'لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ',
    transliteration: "La ba'sa tahurun in sha'Allah",
    translation: 'No harm; it is a purification, if Allah wills.',
    howToPractice:
      'Visit or reach out to someone who is unwell, offer brief gentle words of comfort, and make du\'a for their healing.',
    hadithExcerpt:
      'The Prophet (peace be upon him) enumerated the rights of a Muslim upon another Muslim, among them: returning the greeting of peace and visiting the sick.',
    targetCount: 1,
    stage: 'want_to_practice',
    todayCount: 0,
    totalPractices: 0,
  },

  // --- PRACTICED (6) ---
  {
    id: 'sunnah-subhanallah-100',
    title: 'SubhanAllahi wa Bihamdihi (100 Times)',
    category: 'Dhikr & Prayer',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 6405 · Sahih Muslim 2691',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'SubhanAllahi wa bihamdihi',
    translation: 'Glory be to Allah and praise be to Him.',
    howToPractice:
      'Recite 100 times in the morning and/or evening using the built-in counter below.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Whoever says "SubhanAllahi wa bihamdihi" one hundred times a day will have his sins forgiven even if they are like the foam of the sea.',
    targetCount: 100,
    stage: 'practiced',
    todayCount: 33,
    totalPractices: 14,
  },
  {
    id: 'sunnah-tasbih-after-prayer',
    title: 'Tasbih, Tahmid & Takbir After Obligatory Prayer',
    category: 'Dhikr & Prayer',
    source: 'Sahih Muslim',
    reference: 'Sahih Muslim 597',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    arabic: 'سُبْحَانَ اللَّهِ (٣٣) · الْحَمْدُ لِلَّهِ (٣٣) · اللَّهُ أَكْبَرُ (٣٣)',
    transliteration:
      'SubhanAllah (33x), Alhamdulillah (33x), Allahu Akbar (33x), then La ilaha illallahu wahdahu la sharika lah...',
    translation:
      'Glorifying Allah 33 times, praising Him 33 times, magnifying Him 33 times, and completing the hundred with Tahlil.',
    howToPractice:
      'Remain seated briefly after each obligatory prayer and count on your right hand or with the counter.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Whoever glorifies Allah thirty-three times, praises Him thirty-three times, magnifies Him thirty-three times, and completes the hundred with La ilaha illallah after every prayer will have his sins forgiven.',
    targetCount: 33,
    stage: 'practiced',
    todayCount: 0,
    totalPractices: 22,
  },
  {
    id: 'sunnah-two-beloved-words',
    title: 'Two Words Beloved to the Most Merciful',
    category: 'Dhikr & Prayer',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 6406 · Sahih Muslim 2694',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    transliteration: "SubhanAllahi wa bihamdihi, SubhanAllahil-'Azim",
    translation:
      'Glory be to Allah and praise be to Him; Glory be to Allah the Supreme.',
    howToPractice:
      'Repeat softly between tasks whenever you need to anchor your heart in remembrance.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Two words are light on the tongue, heavy on the Scale, and beloved to the Most Merciful: SubhanAllahi wa bihamdihi, SubhanAllahil-Azim.',
    targetCount: 10,
    stage: 'practiced',
    todayCount: 4,
    totalPractices: 19,
  },
  {
    id: 'sunnah-salawat',
    title: 'Sending Salawat Upon the Prophet (peace be upon him)',
    category: 'Dhikr & Prayer',
    source: 'Sahih Muslim',
    reference: 'Sahih Muslim 408',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
    transliteration: "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad",
    translation:
      'O Allah, send prayers and blessings upon Muhammad and upon the family of Muhammad.',
    howToPractice:
      'Send abundant blessings upon the Prophet (peace be upon him), especially after the adhan and on Fridays.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Whoever sends one blessing upon me, Allah sends ten blessings upon him.',
    targetCount: 10,
    stage: 'practiced',
    todayCount: 10,
    totalPractices: 27,
  },
  {
    id: 'sunnah-ayat-al-kursi-sleep',
    title: 'Reciting Ayat al-Kursi Before Sleep',
    category: 'Evening & Sleep',
    source: 'Sahih al-Bukhari',
    reference: 'Sahih al-Bukhari 2311',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ',
    transliteration:
      'Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta\'khudhuhu sinatun wa la nawm...',
    translation:
      'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep.',
    howToPractice:
      'Recite Surah al-Baqarah 2:255 calmly after lying down for the night.',
    hadithExcerpt:
      'The Prophet (peace be upon him) affirmed regarding reciting Ayat al-Kursi before sleep: A guardian from Allah will remain over you, and no devil will come near you until morning.',
    targetCount: 1,
    stage: 'practiced',
    todayCount: 0,
    totalPractices: 18,
  },
  {
    id: 'sunnah-speak-good',
    title: 'Speaking Good or Remaining Silent',
    category: 'Character & Speech',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 6018 · Sahih Muslim 47',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    translation:
      'Pausing before speaking so every word is either beneficial, gentle, or left unsaid.',
    howToPractice:
      'Before replying in conversation or messages, pause for one breath and choose kindness or dignified silence.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Whoever believes in Allah and the Last Day should speak what is good or remain silent.',
    targetCount: 1,
    stage: 'practiced',
    todayCount: 1,
    totalPractices: 15,
  },

  // --- MASTERED (4) ---
  {
    id: 'sunnah-bismillah-eating',
    title: 'Saying Bismillah & Eating with the Right Hand',
    category: 'Food & Drink',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 5376 · Sahih Muslim 2022',
    narrator: 'Umar ibn Abi Salamah (may Allah be pleased with him)',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah',
    translation: 'In the name of Allah.',
    howToPractice:
      'Mention Allah\'s name before every meal, eat with the right hand, and eat from what is nearest to you.',
    hadithExcerpt:
      'The Prophet (peace be upon him) taught young Umar ibn Abi Salamah: O boy, mention the Name of Allah, eat with your right hand, and eat from what is directly in front of you.',
    targetCount: 3,
    stage: 'mastered',
    todayCount: 3,
    totalPractices: 64,
  },
  {
    id: 'sunnah-spreading-salam',
    title: 'Spreading the Greeting of Peace (Salam)',
    category: 'Character & Speech',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 12 · Sahih Muslim 39',
    narrator: 'Abdullah ibn Amr (may Allah be pleased with them)',
    arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
    transliteration: 'As-salamu alaykum wa rahmatullahi wa barakatuh',
    translation: 'Peace be upon you, and the mercy of Allah and His blessings.',
    howToPractice:
      'Initiate the greeting of peace warmly when entering your home, meeting family, or greeting fellow Muslims.',
    hadithExcerpt:
      'A man asked the Messenger of Allah (peace be upon him): Which aspect of Islam is best? He replied: Feeding others and offering the greeting of peace to those you know and those you do not know.',
    targetCount: 3,
    stage: 'mastered',
    todayCount: 2,
    totalPractices: 52,
  },
  {
    id: 'sunnah-waking-dua',
    title: 'Remembrance Upon Waking Up',
    category: 'Morning & Waking',
    source: 'Sahih al-Bukhari',
    reference: 'Sahih al-Bukhari 6312',
    narrator: 'Hudhayfah ibn al-Yaman (may Allah be pleased with him)',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration:
      "Alhamdulillahilladhi ahyana ba'da ma amatana wa ilayhin-nushur",
    translation:
      'All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.',
    howToPractice:
      'Let these words of gratitude be the very first thing you say upon opening your eyes each morning.',
    hadithExcerpt:
      'Hudhayfah reported that whenever the Prophet (peace be upon him) awoke from sleep, he would say: Alhamdulillahilladhi ahyana ba\'da ma amatana wa ilayhin-nushur.',
    targetCount: 1,
    stage: 'mastered',
    todayCount: 1,
    totalPractices: 48,
  },
  {
    id: 'sunnah-praising-after-food',
    title: 'Praising Allah After Eating & Drinking',
    category: 'Food & Drink',
    source: 'Sahih Muslim',
    reference: 'Sahih Muslim 2734',
    narrator: 'Anas ibn Malik (may Allah be pleased with him)',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    translation: 'All praise and gratitude belong to Allah.',
    howToPractice:
      'Pause with sincere gratitude at the end of every meal and drink and praise Allah.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Verily, Allah is pleased with a servant who eats a morsel and praises Him for it, or drinks a sip and praises Him for it.',
    targetCount: 3,
    stage: 'mastered',
    todayCount: 2,
    totalPractices: 58,
  },

  // --- REVIVING (4) ---
  {
    id: 'sunnah-tasbih-fatimah',
    title: 'Tasbih Fatimah Before Sleep (33 · 33 · 34)',
    category: 'Evening & Sleep',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 3705 · Sahih Muslim 2727',
    narrator: 'Ali ibn Abi Talib (may Allah be pleased with him)',
    arabic: 'سُبْحَانَ اللَّهِ (٣٣) · الْحَمْدُ لِلَّهِ (٣٣) · اللَّهُ أَكْبَرُ (٣٤)',
    transliteration:
      'SubhanAllah (33x), Alhamdulillah (33x), Allahu Akbar (34x)',
    translation:
      'Glorifying Allah 33 times, praising Him 33 times, and magnifying Him 34 times upon going to bed.',
    howToPractice:
      'Once settled in bed, recite 33 SubhanAllah, 33 Alhamdulillah, and 34 Allahu Akbar before sleeping.',
    hadithExcerpt:
      'The Prophet (peace be upon him) taught Fatimah and Ali to say SubhanAllah 33 times, Alhamdulillah 33 times, and Allahu Akbar 34 times before sleep, saying: That is better for you than a servant.',
    targetCount: 33,
    stage: 'reviving',
    todayCount: 0,
    totalPractices: 12,
  },
  {
    id: 'sunnah-three-quls-sleep',
    title: 'Reciting the Three Quls into the Palms Before Sleep',
    category: 'Evening & Sleep',
    source: 'Sahih al-Bukhari',
    reference: 'Sahih al-Bukhari 5017',
    narrator: 'Aishah (may Allah be pleased with her)',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ · قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ · قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
    transliteration: 'Surah al-Ikhlas, Surah al-Falaq, and Surah an-Nas (3x)',
    translation:
      'Cupping the palms, reciting the last three Surahs of the Qur\'an, blowing gently into the hands, and wiping over the body.',
    howToPractice:
      'Cup both hands together in bed, recite al-Ikhlas, al-Falaq, and an-Nas, blow lightly, and wipe from head and face over the body three times.',
    hadithExcerpt:
      'Aishah reported that every night when the Prophet (peace be upon him) went to bed, he cupped his hands, blew into them, recited the three Surahs, and wiped over as much of his body as he could, doing so three times.',
    targetCount: 3,
    stage: 'reviving',
    todayCount: 0,
    totalPractices: 9,
  },
  {
    id: 'sunnah-dusting-bed-right-side',
    title: 'Dusting the Bed & Sleeping on the Right Side',
    category: 'Evening & Sleep',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 6320 · Sahih Muslim 2714',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya',
    translation: 'In Your name, O Allah, I die and I live.',
    howToPractice:
      'Brush the bed three times, lie down on your right side, and recite the sleeping supplication.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: When one of you goes to bed, let him dust off his bed with the edge of his garment, for he does not know what has come onto it after him, then mention the Name of Allah.',
    targetCount: 1,
    stage: 'reviving',
    todayCount: 0,
    totalPractices: 11,
  },
  {
    id: 'sunnah-good-word-charity',
    title: 'Offering a Kind Word as Charity',
    category: 'Character & Speech',
    source: 'Bukhari & Muslim',
    reference: 'Sahih al-Bukhari 2989 · Sahih Muslim 1009',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    translation:
      'Intentionally offering a warm, encouraging, or grateful word to someone each day.',
    howToPractice:
      'Look for one sincere opportunity today to uplift a family member, neighbor, or colleague with gentle words.',
    hadithExcerpt:
      'The Prophet (peace be upon him) said: Every joint of a person must perform a charity each day the sun rises... and a good word is charity.',
    targetCount: 1,
    stage: 'reviving',
    todayCount: 0,
    totalPractices: 7,
  },
];
