import { EXTRA_STRINGS, TERMS } from './i18nExtra.js';

export const LANGUAGES = [
  { code: 'en', name: 'English', menuName: 'English' },
  { code: 'am', name: 'አማርኛ', menuName: 'አማርኛ' },
  { code: 'om', name: 'Afaan Oromoo', menuName: 'Afaan Oromoo (draft)' },
  { code: 'ti', name: 'ትግርኛ', menuName: 'ትግርኛ (draft)' },
];

export const STRINGS = {
  app_title: {
    en: 'Know Your Rights',
    am: 'መብቶችዎን ይወቁ',
    om: 'Mirga Keessan Beekaa',
    ti: 'መሰላትካ ፍለጥ',
  },
  home_nav: { en: 'Home', am: 'መነሻ', om: 'Mana', ti: 'መበገሲ' },
  young_women_tag: {
    en: 'For Young Women 18–34',
    am: 'ለወጣት ሴቶች (18–34)',
    om: 'Dubartoota Dargaggoo 18–34f',
    ti: 'ንመንእሰያት ደቂ ኣንስትዮ 18–34',
  },
  hero_badge: {
    en: 'Built for Young Women 18–34 • Offline-Ready',
    am: 'ለወጣት ሴቶች 18–34 የተዘጋጀ • ያለ ኢንተርኔት ይሰራል',
    om: 'Dubartoota 18–34f Qophaa’e • Intarneetii Malee Hojjeta',
    ti: 'ንደቂ ኣንስትዮ 18–34 ዝተዳለወ • ብዘይ ኢንተርነት ይሰርሕ',
  },
  hero_title_1: {
    en: 'Your Space for Safety, Health &',
    am: 'የደህንነት፣ የጤና እና የነፃነት',
    om: 'Bakka Nageenyaa, Fayyaa fi',
    ti: 'ቦታ ድሕንነት፣ ጥዕናን',
  },
  hero_title_2: {
    en: 'Independence (18–34).',
    am: 'ቦታዎ (18–34)።',
    om: 'Of Danda’uu Keessanii (18–34).',
    ti: 'ናጽነትን (18–34)።',
  },
  hero_desc: {
    en: "Navigate campus, career, dating, and family life with confidence. Access private safety planning, women's health trackers, relationship check-ins, and an offline AI tutor.",
    am: 'የዩኒቨርሲቲ፣ የሥራ፣ የግንኙነትና የቤተሰብ ሕይወትዎን በልበ ሙሉነት ይምሩ። የግል የደህንነት እቅድ፣ የሴቶች ጤና መከታተያዎች፣ ራስን መፈተሻ እና የAI አስተማሪን ያግኙ።',
    om: 'Jireenya yuunivarsiitii, hojii fi maatii ofitti amanamummaan gaggeessaa. Karoora nageenyaa, hordoffii fayyaa fi barsiisaa AI argadhaa.',
    ti: 'ናይ ካምፓስ፣ ስራሕን ቤተሰብን ህይወትኪ ብርእሰ ተኣማንነት ምርሒ። መደብ ድሕንነት፣ መከታተሊ ጥዕናን AI መምህርን ርኸቢ።',
  },
  welcome: {
    en: 'Welcome to Goh',
    am: 'እንኳን ወደ ጎህ በደህና መጡ',
    om: 'Baga gara Goh dhuftan',
    ti: 'ናብ ጎህ ብደሓን መጻእኩም',
  },
  home_subtitle: {
    en: 'Learn. Stay safe. Support each other.',
    am: 'ይማሩ። ደህንነትዎን ይጠብቁ። እርስ በርስ ይደጋገፉ።',
    om: 'Baradhu. Of eegi. Wal deeggaraa.',
    ti: 'ተማሃር። ድሕንነትካ ሓሉ። ንሓድሕድካ ደግፍ።',
  },
  learn: { en: 'Learn', am: 'ተማር', om: 'Baradhu', ti: 'ተማሃር' },
  goh2_nav: { en: 'Story Game', am: 'የታሪክ ጨዋታ', om: 'Tapha Seenaa', ti: 'ጸወታ ታሪኽ' },
  desc_goh2: {
    en: 'Play "The Line We Must Not Cross" (marriage & consent) and "The Whisper" clue mystery from Goh 2.',
    am: '“የማናልፈው መስመር” (ጋብቻና ፈቃድ) እና “ሹክሹክታው” የታሪክ ጨዋታዎችን ይጫወቱ።',
  },
  game_title: { en: 'Ally Games', am: 'የአጋርነት ጨዋታዎች', om: 'Tapha Deeggartootaa', ti: 'ጸወታታት ምትሕግጋዝ' },
  checkin: { en: 'Check-in', am: 'ራስን መፈተሽ', om: 'Of ilaaluu', ti: 'ነብስኻ ምፍታሽ' },
  support: { en: 'Find support', am: 'ድጋፍ ያግኙ', om: 'Deeggarsa argadhu', ti: 'ደገፍ ርኸብ' },
  voice_support: { en: 'Voice hotline (Gemini Live)', am: 'የድምፅ እርዳታ (Gemini Live በአማርኛ)', om: 'Toora sagalee (Gemini Live)', ti: 'ናይ ድምጺ ሓገዝ (Gemini Live)' },
  plan: { en: 'Safety plan', am: 'የደህንነት እቅድ', om: 'Karoora nageenyaa', ti: 'መደብ ድሕንነት' },
  prepare: { en: 'Prepare to talk', am: 'ለመነጋገር ይዘጋጁ', om: 'Haasa’uuf qophaa’i', ti: 'ንምዝርራብ ተዳሎ' },
  friend_guide: { en: 'Friend guide', am: 'የጓደኛ መመሪያ', om: 'Qajeelfama hiriyaa', ti: 'መምርሒ ዓርኪ' },
  myths: { en: 'Myths & facts', am: 'አፈ ታሪክና እውነታ', om: 'Afoola fi dhugaa', ti: 'ጽውጽዋይን ሓቅን' },
  ussd: { en: 'USSD *123#', am: 'USSD *123#', om: 'USSD *123#', ti: 'USSD *123#' },
  health: { en: "Women's health", am: 'የሴቶች ጤና', om: 'Fayyaa dubartootaa', ti: 'ጥዕና ደቂ ኣንስትዮ' },
  health_title: { en: "Women's Health Hub", am: 'የሴቶች ጤና ማዕከል', om: 'Fayyaa dubartootaa', ti: 'ማእከል ጥዕና ደቂ ኣንስትዮ' },
  period: { en: 'Period Tracker', am: 'የወር አበባ መከታተያ', om: 'Hordoffii laguu', ti: 'መከታተሊ ጽግያት' },
  nav_period: { en: 'Period', am: 'የወር አበባ', om: 'Laguu', ti: 'ጽግያት' },
  pregnancy: { en: 'Pregnancy', am: 'እርግዝና', om: 'Ulfa', ti: 'ጥንሲ' },
  postpartum: { en: 'Postpartum', am: 'ድህረ ወሊድ', om: 'Da’umsa booda', ti: 'ድሕሪ ሕርሲ' },
  post_button: { en: 'Post', am: 'ልጥፍ', om: 'Maxxansi', ti: 'ለጥፍ' },
  help: { en: 'Helplines', am: 'የእርዳታ መስመሮች', om: 'Sarara gargaarsaa', ti: 'መስመር ሓገዝ' },
  help_short: { en: 'Help', am: 'እርዳታ', om: 'Gargaarsa', ti: 'ሓገዝ' },
  ask: { en: 'Ask Tutor', am: 'AI ጠይቅ', om: 'AI Gaafadhu', ti: 'AI ሕተት' },
  b2b_nav: { en: 'B2B & Impact', am: 'ተቋማዊ ፈቃድ', om: 'Walta’iinsa B2B', ti: 'ትካላዊ ፍቓድ' },
  language: { en: 'Language', am: 'ቋንቋ', om: 'Afaan', ti: 'ቋንቋ' },
  exit: { en: 'Quick Exit', am: 'በፍጥነት ውጣ', om: 'Dafii bahi', ti: 'ብቕልጡፍ ውጻእ' },
  back_home: { en: 'Back to Home', am: 'ወደ መነሻ ተመለስ', om: 'Gara Manaatti Deebi’i', ti: 'ናብ መበገሲ ተመለስ' },
  explore_tools: { en: 'Explore Tools & Resources', am: 'መሣሪያዎችንና መረጃዎችን ያስሱ', om: 'Meeshaalee fi Qabeenya Ilaali', ti: 'መሳርሒታትን ሓበሬታን ርአ' },
  community_title: { en: 'Goh Community', am: 'የጎህ ማኅበረሰብ', om: 'Hawaasa Goh', ti: 'ማሕበረሰብ ጎህ' },
  new_post: { en: 'New Post', am: 'አዲስ ልጥፍ', om: 'Maxxansa Haaraa', ti: 'ሓድሽ ልጥፍ' },
  privacy_title: { en: 'Privacy & Safety', am: 'ግላዊነትና ደህንነት', om: 'Iccitii fi nageenya', ti: 'ብሕትውናን ድሕንነትን' },
  privacy_stored_title: { en: 'What stays on your device', am: 'በመሣሪያዎ ላይ የሚቀመጠው', om: 'Waan bilbila irratti hafu', ti: 'ኣብ መሳርሒኻ ዝቕመጥ' },
  privacy_stored_body: {
    en: 'Only your unlock code (hashed) and whether you have seen this intro. Your posts, check-in answers, safety plan, health logs, and tutor chats stay in temporary session memory only and are wiped instantly on Quick Exit or tab close.',
    am: 'የመክፈቻ ኮድዎ (የተመሰጠረ) እና ይህን መግቢያ ማየትዎ ብቻ ይቀመጣሉ። ልጥፎችዎ፣ መልሶችዎ፣ የደህንነት እቅድዎ፣ የጤና መረጃዎችዎ እና ውይይቶችዎ በጊዜያዊ ማህደረ ትውስታ ውስጥ ብቻ ይቆያሉ፤ በፍጥነት ሲወጡ ወዲያውኑ ይጠፋሉ።',
    om: 'Koodii banumsaa qofatu bilbila irratti hafa. Odeeffannoon nageenyaa fi fayyaa yeroo bahitan ni haqama.',
    ti: 'ኮድ መኽፈቲ ጥራይ ኣብ መሳርሒኻ ይቕመጥ። ኩሉ ናይ ድሕንነትን ጥዕናን ሓበሬታ ምስ ወጻእካ ብቕጽበት ይጠፍእ።',
  },
  privacy_sent_title: { en: 'What leaves your device', am: 'ከመሣሪያዎ የሚወጣው', om: 'Waan bilbila keessaa bahu', ti: 'ካብ መሳርሒኻ ዝወጽእ' },
  privacy_sent_body: {
    en: 'Nothing leaves your device for lessons, check-in, safety plan, story game, myths, or health trackers—they work 100% offline. Only the Ask Tutor feature asks your consent first and scrubs personal contact details before querying.',
    am: 'ለትምህርቶች፣ ለራስ ፍተሻ፣ ለደህንነት እቅድ፣ ለታሪክ ጨዋታ እና ለጤና መከታተያዎች ምንም መረጃ ከመሣሪያዎ አይወጣም። የAI አስተማሪ ብቻ መጀመሪያ ፈቃድዎን ይጠይቃል።',
    om: 'Barnoota, karoora nageenyaa fi hordoffii fayyaaf odeeffannoon kamiyyuu hin ergamu.',
    ti: 'ንትምህርቲ፣ መደብ ድሕንነትን ጥዕናን ዝኾነ ሓበሬታ ካብ መሳርሒኻ ኣይወጽእን።',
  },
  privacy_exit_title: { en: 'Quick Exit & Calculator Disguise', am: 'በፍጥነት መውጫና የካልኩሌተር ሽፋን', om: 'Dafii bahuu fi dhoksaan', ti: 'ብቕልጡፍ መውጽእን ካልኩሌተርን' },
  privacy_exit_body: {
    en: 'Press the + or red Quick Exit button (or press Escape twice) anytime to wipe session memory and switch to a working calculator. Type your unlock code followed by "=" (default: 1357=) to return.',
    am: 'በማንኛውም ጊዜ + ወይም ቀዩን የመውጫ ቁልፍ (ወይም Escape ሁለት ጊዜ) ይጫኑ፤ ወዲያውኑ ወደ ካልኩሌተር ይቀየራል። ለመመለስ ኮድዎን እና "=" (ነባሪ: 1357=) ይተይቡ።',
    om: 'Yeroo barbaaddan + ykn Quick Exit tuqaa; gara kaalkuleetariitti jijjiirama. Deebi’uuf 1357= barreessaa.',
    ti: 'ዝኾነ ግዜ + ወይ Quick Exit ጠውቕ፤ ብቕጽበት ናብ ካልኩሌተር ይቕየር። ንምምላስ 1357= ጸሓፍ።',
  },
  privacy_code_title: { en: 'Unlock code', am: 'የመክፈቻ ኮድ', om: 'Koodii banumsaa', ti: 'ኮድ መኽፈቲ' },
  privacy_code_default: { en: 'Currently using default code: 1357=', am: 'አሁን ነባሪው ኮድ (1357=) ጥቅም ላይ ውሏል' },
  privacy_code_custom: { en: 'You have set a custom unlock code.', am: 'የራስዎን የመክፈቻ ኮድ አዘጋጅተዋል።' },
  privacy_code_howto: { en: 'Enter your digits followed by "=" on the calculator.', am: 'ቁጥሮቹን አስገብተው "=" ይጫኑ።' },
  privacy_code_change: { en: 'Change unlock code', am: 'የመክፈቻ ኮድ ቀይር' },
  privacy_code_saved: { en: 'Unlock code updated.', am: 'የመክፈቻ ኮድ ተቀይሯል።' },
  voice_help_title: { en: 'Voice Help & Gemini Live Audio Guide', am: 'የድምፅ እርዳታ (Gemini Live በአማርኛ)', om: 'Gargaarsa sagalee', ti: 'ናይ ድምጺ ሓገዝ' },
  voice_help_intro: {
    en: 'Our voice hotline is powered by Gemini Live in Amharic for real-time, confidential voice support and crisis guidance.',
    am: 'የድምፅ እርዳታ መስመራችን በአማርኛ በGemini Live የሚሰራ ሲሆን ቀጥተኛና ሚስጥራዊ የድምፅ ድጋፍ ይሰጣል።',
    om: 'Toorri sagalee keenya Afaan Amaaraatiin Gemini Live fayyadama.',
    ti: 'መስመር ድምጽና ብኣምሓርኛ ብGemini Live ይሰርሕ።',
  },
  feed_empty: {
    en: 'No personal posts yet in this session. Share anonymously or browse awareness tips below.',
    am: 'በዚህ ክፍለ ጊዜ ገና የግል ልጥፍ የለም። በስም-አልባነት ያጋሩ ወይም ከታች ያሉትን ምክሮች ያንብቡ።',
  },
  post_tip_author: { en: 'Awareness Tip', am: 'የግንዛቤ ምክር' },
  post_tip_label: { en: 'Verified tip', am: 'የተረጋገጠ ምክር' },
  myth_label: { en: 'Myth', am: 'አፈ ታሪክ' },
  fact_label: { en: 'Fact', am: 'እውነታ' },
  just_now: { en: 'Just now', am: 'አሁን' },
  min_ago: { en: 'min ago', am: 'ደቂቃ በፊት' },
  h_ago: { en: 'h ago', am: 'ሰዓት በፊት' },
  d_ago: { en: 'd ago', am: 'ቀን በፊት' },
  support_search: { en: 'Search services...', am: 'አገልግሎቶችን ይፈልጉ...' },
  support_all: { en: 'All', am: 'ሁሉም' },
  type_hotline: { en: 'Hotline', am: 'የእርዳታ መስመር' },
  type_police: { en: 'Police', am: 'ፖሊስ' },
  type_legal: { en: 'Legal', am: 'ሕግ' },
  type_health: { en: 'Health', am: 'ጤና' },
  type_counselling: { en: 'Counselling', am: 'ምክር' },
  type_shelter: { en: 'Shelter', am: 'መጠለያ' },
  voice_confirm_title: { en: 'Is it safe to talk?', am: 'ለማውራት ደህና ነው?' },
  voice_confirm_body: {
    en: 'Make sure nobody is listening and you are in a private place before calling.',
    am: 'ከመደወልዎ በፊት ማንም እንደማይሰማዎት እና በግል ቦታ መሆንዎን ያረጋግጡ።',
  },
  voice_not_now: { en: 'Not now', am: 'አሁን አይደለም' },
  call: { en: 'Call', am: 'ደውል' },
  next: { en: 'Next', am: 'ቀጣይ' },
  back: { en: 'Back', am: 'ተመለስ' },
  close: { en: 'Close', am: 'ዝጋ' },
  correct: { en: 'Correct', am: 'ትክክል' },
  incorrect: { en: 'Not quite', am: 'ትክክል አይደለም' },
  ussd_invalid: { en: 'Invalid choice. Try again.', am: 'ልክ ያልሆነ ምርጫ። እንደገና ይሞክሩ።' },
  offline_badge: { en: 'Offline-ready • Local session only', am: 'ያለ ኢንተርኔት ይሰራል • ጊዜያዊ ክፍለ ጊዜ' },
  online_badge: { en: 'Online • Local session only', am: 'መስመር ላይ • ጊዜያዊ ክፍለ ጊዜ' },
  demo_ribbon: { en: 'Fictional awareness content & demo services only', am: 'ለማሳያነት የቀረበ ልብ ወለድ መረጃ ብቻ' },
  edhs_physical: { en: 'Physical Violence (EDHS 2024–2025)', am: 'አካላዊ ጥቃት (EDHS 2024–2025)' },
  edhs_sexual: { en: 'Sexual Violence (EDHS 2024–2025)', am: 'ጾታዊ ጥቃት (EDHS 2024–2025)' },
  edhs_silent: { en: 'Suffered in Silence', am: 'በዝምታ የተሰቃዩ (ያልተናገሩ)' },
  b2b_title: {
    en: '100% Free for Young Women. Sustainable Through B2B Ally Licensing.',
    am: 'ለወጣት ሴቶች 100% ነፃ። ዘላቂነት በተቋማዊ B2B ፈቃድ እና በአጋርነት።',
  },
  explore_learn_btn: {
    en: 'Explore Learn',
    am: 'ትምህርቶችን ያስሱ',
    om: 'Barnoota Ilaali',
    ti: 'ትምህርቲ ርአ',
  },
  play_3d_game_btn: {
    en: 'Play 3D Story Game',
    am: 'የ3D ታሪክ ጨዋታ ይጫወቱ',
    om: 'Tapha Seenaa 3D Taphadhu',
    ti: 'ጸወታ ታሪኽ 3D ተጻወት',
  },
  play_games_btn: {
    en: 'Play Ally Games',
    am: 'የአጋርነት ጨዋታዎችን ይጫወቱ',
    om: 'Tapha Deeggartootaa Taphadhu',
    ti: 'ጸወታታት ምትሕግጋዝ ተጻወት',
  },
  tutor_subtitle: {
    en: 'Grounded in verified offline passages • PII scrubbed automatically',
    am: 'በተረጋገጡ መረጃዎች ላይ የተመሠረተ • የግል መረጃ በራሱ ይጸዳል',
    om: 'Barreeffama mirkanaa’e irratti hundaa’a',
    ti: 'ኣብ ዝተረጋገጸ ሓበሬታ ዝተመስረተ',
  },
  talk_to_human: {
    en: 'Talk to a human',
    am: 'ከሰው ጋር ያውሩ',
    om: 'Nama waliin haasa’i',
    ti: 'ምስ ሰብ ተዛረብ',
  },
  before_you_ask: {
    en: 'Before you ask',
    am: 'ከመጠየቅዎ በፊት',
    om: 'Osoo hin gaafatin dura',
    ti: 'ቅድሚ ምሕታትካ',
  },
  tutor_rule_1: {
    en: "Answers come strictly from the app's verified awareness passages.",
    am: 'መልሶች የሚመጡት በመተግበሪያው ውስጥ ካሉ የተረጋገጡ የግንዛቤ መረጃዎች ብቻ ነው።',
  },
  tutor_rule_2: {
    en: 'Please do not type real names, phone numbers, or addresses (personal details are automatically scrubbed).',
    am: 'እባክዎ እውነተኛ ስም፣ ስልክ ቁጥር ወይም አድራሻ አይጻፉ (የግል መረጃዎች በራሳቸው ይጠፋሉ)።',
  },
  tutor_rule_3: {
    en: 'Your chat stays in session memory only and clears on Quick Exit.',
    am: 'ውይይትዎ በጊዜያዊ ማህደረ ትውስታ ውስጥ ብቻ ይቆያል፤ በፍጥነት ሲወጡ ይጠፋል።',
  },
  start_tutor_btn: {
    en: 'I understand, start Tutor',
    am: 'ተረድቻለሁ፣ አስተማሪውን ጀምር',
  },
  tutor_placeholder: {
    en: 'Ask a question (no personal names or numbers)...',
    am: 'ጥያቄ ይጠይቁ (ስም ወይም ስልክ ቁጥር አያስገቡ)...',
  },
  footer_brand: {
    en: 'Goh — Young Women 18–34',
    am: 'ጎህ — ለወጣት ሴቶች (18–34)',
  },
  footer_desc: {
    en: 'Empowering young women (18–34) with safety tools, health tracking, and confidential support.',
    am: 'ወጣት ሴቶችን (18–34) በደህንነት መሣሪያዎች፣ በጤና መከታተያ እና በሚስጥራዊ ድጋፍ ማብቃት።',
  },
  footer_unlock: {
    en: 'Calculator Disguise Unlock:',
    am: 'የካልኩሌተር መክፈቻ ኮድ:',
  },
  footer_col_1: { en: 'Learn & AI Tutor', am: 'ትምህርትና AI አስተማሪ' },
  footer_col_2: { en: 'Safety & Support', am: 'ደህንነትና ድጋፍ' },
  footer_col_3: { en: 'Health & Sustainability', am: 'ጤና እና ዘላቂነት' },
  bingo_ludo_label: { en: 'Respect Bingo & Ally Ludo', am: 'የአክብሮት ቢንጎ እና ሉዶ' },
  privacy_settings_link: { en: 'Privacy & Safety Settings', am: 'የግላዊነትና ደህንነት ቅንብሮች' },
  esc_hint: {
    en: 'Press Esc twice anytime for Calculator Disguise',
    am: 'ወደ ካልኩሌተር ለመቀየር Esc ሁለት ጊዜ ይጫኑ',
  },
  hero_card_calc_title: { en: 'Calculator Disguise', am: 'የካልኩሌተር ሽፋን' },
  hero_card_calc_desc: {
    en: 'Instant Quick Exit wipes session & hides as a real calculator.',
    am: 'በፍጥነት መውጫ ክፍለ ጊዜውን ያጠፋል፤ እንደ እውነተኛ ካልኩሌተር ይደብቃል።',
  },
  hero_card_lang_title: { en: '4 Languages', am: '4 ቋንቋዎች' },
  hero_card_lang_desc: {
    en: 'English, አማርኛ, Afaan Oromoo & ትግርኛ support.',
    am: 'እንግሊዝኛ፣ አማርኛ፣ ኦሮምኛ እና ትግርኛ ድጋፍ።',
  },
  hero_card_health_title: { en: 'Health Hub', am: 'የጤና ማዕከል' },
  hero_card_health_desc: {
    en: 'Period, Pregnancy & Postpartum logs in session memory.',
    am: 'የወር አበባ፣ እርግዝና እና ድህረ ወሊድ መከታተያ በጊዜያዊ ማህደር።',
  },
  hero_card_ussd_title: { en: 'USSD *123#', am: 'USSD *123#' },
  hero_card_ussd_desc: {
    en: 'Built-in feature-phone menu simulator.',
    am: 'ለመደበኛ ስልኮች የተዘጋጀ የUSSD ሜኑ።',
  },
  edhs_physical_desc: {
    en: 'Of women aged 15–49 in Ethiopia have experienced physical violence.',
    am: 'በኢትዮጵያ ከ15–49 ዓመት ዕድሜ ያላቸው ሴቶች አካላዊ ጥቃት ደርሶባቸዋል።',
  },
  edhs_sexual_desc: {
    en: 'Facing severe stigma and acute barriers to care.',
    am: 'ከፍተኛ መገለልና የሕክምና እንቅፋቶች ያጋጥሟቸዋል።',
  },
  edhs_silent_desc: {
    en: 'Neither sought help nor disclosed to anyone—why Goh exists.',
    am: 'እርዳታ አልጠየቁም ወይም ለማንም አልተናገሩም—ጎህ የተፈጠረበት ምክንያት።',
  },
  explore_tools_sub: {
    en: 'Every tool works offline and leaves zero trace when you Quick Exit.',
    am: 'ሁሉም መሣሪያዎች ያለ ኢንተርኔት ይሰራሉ፤ ሲወጡም ምንም አሻራ አይተዉም።',
  },
  open_btn: { en: 'Open', am: 'ክፈት' },
  desc_learn: {
    en: 'Interactive lessons & quizzes on emotional abuse, financial control, digital stalking, and bystander action.',
    am: 'ስለ ስሜታዊ በደል፣ የገንዘብ ቁጥጥር፣ የዲጂታል ክትትል እና የታዛቢ እርምጃ ትምህርቶችና ፈተናዎች።',
  },
  desc_checkin: {
    en: 'A private 10-question reflection tool to recognize warning signs at your own pace.',
    am: 'የማስጠንቀቂያ ምልክቶችን በራስዎ ፍጥነት ለመለየት የሚረዳ የ10 ጥያቄዎች የግል ፍተሻ።',
  },
  desc_plan: {
    en: 'Build a personal safety checklist covering safe places, trusted contacts, documents & phone safety.',
    am: 'አስተማማኝ ቦታዎችን፣ የታመኑ ሰዎችን፣ ሰነዶችንና የስልክ ደህንነትን የሚያካትት የግል የደህንነት እቅድ።',
  },
  desc_helplines: {
    en: 'Searchable offline directory of hotline, police, legal aid, health & counselling services.',
    am: 'የእርዳታ መስመሮችን (7711)፣ ፖሊስ (991)፣ የሕግ ድጋፍን፣ ጤናንና ምክርን መፈለጊያ።',
  },
  desc_prepare: {
    en: 'Organize your thoughts before talking with a trusted friend, counsellor, or support worker.',
    am: 'ከሚያምኑት ጓደኛ፣ አማካሪ ወይም የድጋፍ ሠራተኛ ጋር ከመነጋገርዎ በፊት ሐሳብዎን ያደራጁ።',
  },
  desc_friend: {
    en: 'Practical steps for friends and allies on listening, believing, and supporting safely.',
    am: 'ጓደኞችና አጋሮች በደህንነት እንዴት ማዳመጥ፣ ማመንና መደገፍ እንደሚችሉ የሚያሳይ መመሪያ።',
  },
  desc_myths: {
    en: 'Unbranded myth-vs-fact cards you can listen to or share safely without naming the app.',
    am: 'የመተግበሪያውን ስም ሳይጠቅሱ በደህንነት ማዳመጥና ማጋራት የሚችሏቸው የአፈ ታሪክና እውነታ ካርዶች።',
  },
  desc_voice: {
    en: 'Gemini Live Amharic voice hotline guide with audio walkthrough and safety-before-calling check.',
    am: 'በአማርኛ በGemini Live የሚሰራ የድምፅ እርዳታ መመሪያና ከመደወል በፊት የደህንነት ፍተሻ።',
  },
  desc_ussd: {
    en: 'Interactive *123# feature-phone USSD menu simulator powered by the same offline content.',
    am: 'በተመሳሳይ ያለ ኢንተርኔት መረጃ የሚሰራ *123# የመደበኛ ስልክ USSD ሜኑ።',
  },
  desc_health: {
    en: "Women's Health Hub with Period, Pregnancy (kick counter & weeks), and Postpartum trackers.",
    am: 'የወር አበባ፣ የእርግዝና እና የድህረ ወሊድ መከታተያዎችን የያዘ የሴቶች ጤና ማዕከል።',
  },
  community_sub: {
    en: 'Stories, anonymous reflections & visual myth-vs-fact posts',
    am: 'ታሪኮች፣ ስም-አልባ ሐሳቦች እና የአፈ ታሪክና እውነታ ልጥፎች',
  },
  your_story: { en: 'Your Story', am: 'የእርስዎ ታሪክ' },
  story_boundaries: { en: 'Boundaries', am: 'ድንበሮች' },
  story_digital: { en: 'Digital Safety', am: 'ዲጂታል ደህንነት' },
  story_finance: { en: 'Finance', am: 'ገንዘብ' },
  story_safety: { en: 'Safety Plan', am: 'የደህንነት እቅድ' },
  story_health: { en: 'Cycle Care', am: 'የጤና እንክብካቤ' },
  ig_likes_0: { en: '0 likes', am: '0 መውደድ' },
  ig_likes_1: { en: '1 like', am: '1 መውደድ' },
  ig_hashtags: { en: '#YoungWomen18to34 #SafeSpace', am: '#ወጣትሴቶች18_34 #አስተማማኝቦታ' },
  ig_add_comment: { en: 'Add a comment...', am: 'አስተያየት ያክሉ...' },
  ig_post_btn: { en: 'Post', am: 'ለጥፍ' },
  idea_badge: {
    en: 'NEXT-PHASE INNOVATION • PREVENTION AT THE SOURCE',
    am: 'ቀጣይ የፈጠራ ሐሳብ • ጥቃትን ከምንጩ መከላከል',
  },
  idea_title: {
    en: 'Upcoming Concept: Respect Bingo & Ally Ludo for Men',
    am: 'ቀጣይ ዕቅድ፦ ወንዶችን የሚያስተምር የአክብሮት ቢንጎ እና ሉዶ',
  },
  idea_desc: {
    en: 'Most GBV prevention only speaks to women—yet real change means educating men too. Our next-phase module uses familiar games like Bingo & Ludo (100% educational, zero wagering) where players must master consent, digital boundaries, and bystander respect to advance.',
    am: 'አብዛኛው የግንዛቤ ሥራ ሴቶችን ብቻ ያተኩራል፤ ነገር ግን ዘላቂ ለውጥ ወንዶችንም ማስተማርን ይጠይቃል። በቀጣይ ምዕራፍ እንደ ቢንጎ እና ሉዶ ባሉ ታዋቂ ጨዋታዎች (ለትምህርት ብቻ) ተጫዋቾች ወደ ቀጣይ ደረጃ ለማለፍ ስለ ፈቃድ፣ የዲጂታል ድንበርና አክብሮት እንዲማሩ ይደረጋል።',
  },
  idea_pill_1: { en: 'Consent & Boundaries', am: 'ፈቃድና ድንበሮች' },
  idea_pill_2: { en: 'Digital Respect', am: 'ዲጂታል አክብሮት' },
  idea_pill_3: { en: 'Bystander Action', am: 'የታዛቢ እርምጃ' },
  learn_intro: {
    en: 'Short, offline-ready lessons with real-life stories and quick knowledge checks.',
    am: 'እውነተኛ ታሪኮችንና ፈጣን ፈተናዎችን የያዙ አጫጭር እና ያለ ኢንተርኔት የሚሰሩ ትምህርቶች።',
  },
  min_label: { en: 'min', am: 'ደቂቃ' },
  scenes_label: { en: 'story scenes', am: 'የታሪክ ክፍሎች' },
  quizzes_label: { en: 'quiz questions', am: 'የፈተና ጥያቄዎች' },
  start_lesson: { en: 'Start Lesson', am: 'ትምህርቱን ጀምር' },
  all_lessons: { en: 'All Lessons', am: 'ሁሉም ትምህርቶች' },
  listen_btn: { en: 'Listen', am: 'አዳምጥ' },
  stop_btn: { en: 'Stop', am: 'አቁም' },
  scene_word: { en: 'Scene', am: 'ክፍል' },
  of_word: { en: 'of', am: 'ከ' },
  start_quiz: { en: 'Start Quiz', am: 'ፈተናውን ጀምር' },
  question_word: { en: 'QUESTION', am: 'ጥያቄ' },
  lesson_complete: { en: 'Lesson Complete!', am: 'ትምህርቱ ተጠናቋል!' },
  you_scored: { en: 'You scored', am: 'ያገኙት ውጤት' },
  out_of: { en: 'out of', am: 'ከ' },
  replay_btn: { en: 'Replay', am: 'እንደገና' },
  back_lessons: { en: 'Back to Lessons', am: 'ወደ ትምህርቶች ተመለስ' },
};

Object.assign(STRINGS, EXTRA_STRINGS);

export function trKey(key, lang = 'en', vars) {
  const entry = STRINGS[key];
  if (!entry) return key;
  let out = entry[lang] || entry.en || key;
  if (vars) {
    out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  }
  return out;
}

export function resolveLText(ltext, lang = 'en') {
  if (!ltext) return '';
  if (typeof ltext === 'string') return ltext;
  return ltext[lang] || ltext.en || Object.values(ltext)[0] || '';
}

// Translate a stored English term (symptom, mood, checklist item...) for display only.
export function trTerm(en, lang = 'en') {
  return (lang !== 'en' && TERMS[en]?.[lang]) || en;
}
