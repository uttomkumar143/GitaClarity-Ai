/**
 * GitaClarity AI — Bhagavan Shri Krishna Gita-Grounded Atlas (Standard-700, 2026.12.v9)
 * Every epithet verseId is verified verbatim against the Devanagari corpus.
 * Narrative context is respectfully labeled as Gita scripture context (no overclaiming).
 */

import type { LangText } from './gitaEncyclopedia';

export interface KrishnaEpithet {
  id: string;
  sanskrit: string;
  iast: string;
  literalMeaning: LangText;
  contextualReason: LangText;
  teachingInsight: LangText;
  verseIds: string[]; // Every ID literally contains this epithet in Devanagari
}

export interface TeachingStage {
  step: number;
  title: LangText;
  description: LangText;
  verseIds: string[];
}

export interface SeekerTypeEntry {
  id: string;
  sanskrit: string;
  title: LangText;
  description: LangText;
  verseIds: string[];
}

export interface ArjunaQuestionEntry {
  id: string;
  questionVerseIds: string[];
  answerVerseIds: string[];
  questionSummary: LangText;
  resolutionSummary: LangText;
  chapter: number;
}

export const PARTHASARATHI_CONTEXT: {
  title: LangText;
  roleSummary: LangText;
  disclaimer: LangText;
  roles: Array<{ id: string; title: LangText; detail: LangText; verseIds: string[] }>;
} = {
  title: {
    bn: 'পার্থসারথি শ্রীকৃষ্ণ (গীতার প্রেক্ষাপট)',
    en: 'Shri Krishna as Parthasarathi (Gita Narrative Context)',
    hi: 'पार्थसारथि श्रीकृष्ण (गीता संदर्भ)',
  },
  roleSummary: {
    bn: 'কুরুক্ষেত্রের রথে শ্রীকৃষ্ণ শুধু একজন রাজা বা যোদ্ধা নন—তিনি অর্জুনের সখা, শান্ত শ্রোতা, নৈতিক পথপ্রদর্শক এবং সারথি। যখন অর্জুনের বিচারবুদ্ধি শোকে ভেঙে পড়ে, তখন তিনি ধৈর্য ধরে তাঁর পাশে বসে স্পষ্টতা ফিরিয়ে আনেন।',
    en: 'In the Bhagavad Gita narrative, Shri Krishna sits as Arjuna’s charioteer, friend, calm listener, and ethical guide. When Arjuna collapses under moral grief, Krishna steadies him step by step without mocking his pain.',
    hi: 'भगवद्गीता के प्रसंग में श्रीकृष्ण अर्जुन के सारथि, सखा, शांत श्रोता और नैतिक मार्गदर्शक हैं। जब अर्जुन विषाद में टूट जाते हैं, तब श्रीकृष्ण उपहास किए बिना उन्हें चरणबद्ध स्पष्टता देते हैं।',
  },
  disclaimer: {
    bn: 'গীতার আখ্যান ও দার্শনিক শিক্ষার আলোকে উপস্থাপিত—কোনো ঐতিহাসিক বা অলৌকিক অতিশয়োক্তি নয়।',
    en: 'Presented faithfully as Bhagavad Gita narrative and philosophical literature—without factual or sectarian overclaiming.',
    hi: 'यह भगवद्गीता के कथात्मक और दार्शनिक संदर्भ के रूप में प्रस्तुत है—बिना किसी अतिशयोक्ति के।',
  },
  roles: [
    {
      id: 'listener',
      title: { bn: 'ধৈর্যশীল শ্রোতা', en: 'Patient Listener', hi: 'धैर्यशील श्रोता' },
      detail: {
        bn: 'প্রথম অধ্যায়ে অর্জুন যখন ৪৬ শ্লোক জুড়ে ভয় ও ব্যথা বলেন, শ্রীকৃষ্ণ একবারও বাধা না দিয়ে নীরবে শোনেন।',
        en: 'Throughout Arjuna’s emotional outpouring in Chapter 1, Krishna listens silently without interrupting or dismissing him.',
        hi: 'प्रथम अध्याय में अर्जुन की पूरी पीड़ा के दौरान श्रीकृष्ण बिना टोके शांतिपूर्वक सुनते हैं।',
      },
      verseIds: ['BG-1.24', 'BG-1.28'],
    },
    {
      id: 'charioteer',
      title: { bn: 'বিবেকের সারথি', en: 'Charioteer of Discernment', hi: 'विवेक के सारथि' },
      detail: {
        bn: 'মনকে ঘোড়া আর বুদ্ধিকে সারথি ভাবলে শ্রীকৃষ্ণ দেখান কীভাবে আবেগের ঝড়ে লাগাম স্থির রাখতে হয়।',
        en: 'Guiding the chariot between two armies symbolizes steadying judgment right in the middle of conflict.',
        hi: 'दो सेनाओं के बीच रथ स्थिर करना द्वंद्व के बीच संतुलित विवेक का प्रतीक है।',
      },
      verseIds: ['BG-1.21', 'BG-1.24'],
    },
    {
      id: 'friend',
      title: { bn: 'সহমর্মী সখা', en: 'Empathetic Friend', hi: 'संवेदनशील सखा' },
      detail: {
        bn: 'অর্জুনের বিস্ময়, ক্ষমা প্রার্থনা ও সংশয়কে তিনি কখনো শাস্তি দেননি—বন্ধুত্বের উষ্ণতায় গ্রহণ করেছেন।',
        en: 'He welcomes Arjuna’s honest doubts and apologies with gentle warmth, never harshness.',
        hi: 'अर्जुन की हर जिज्ञासा, संदेह और क्षमा-प्रार्थना को वे मित्रभाव से स्वीकारते हैं।',
      },
      verseIds: ['BG-11.41', 'BG-11.47'],
    },
    {
      id: 'teacher',
      title: { bn: 'স্বাধীনতা-সম্মানকারী গুরু', en: 'Teacher Who Honors Freedom', hi: 'स्वतंत्रता का सम्मान करने वाले गुरु' },
      detail: {
        bn: '৭০০ শ্লোকের উপদেশের শেষেও তিনি আদেশ দেন না—বলেন, “সব বিচার করে তোমার যা ঠিক মনে হয় তা-ই করো।”',
        en: 'At the climax of his teaching, Krishna refuses to coerce: he asks Arjuna to reflect fully and choose freely.',
        hi: 'संपूर्ण उपदेश के अंत में वे आदेश नहीं देते—“समग्र विचार कर जैसा उचित लगे वैसा करो।”',
      },
      verseIds: ['BG-18.63', 'BG-18.73'],
    },
  ],
};

/**
 * Verified canonical epithets found verbatim in Devanagari across the standard-700 corpus.
 */
export const KRISHNA_EPITHETS: readonly KrishnaEpithet[] = [
  {
    id: 'keshava',
    sanskrit: 'केशव',
    iast: 'Keśava',
    literalMeaning: { bn: 'সুন্দর কেশবিশিষ্ট / কেশি-বিনাশক / আলো ও শক্তির উৎস', en: 'One with graceful hair; slayer of Keshi; radiant source', hi: 'सुंदर केशवाले / केशी-नाशक / तेजस्वी' },
    contextualReason: { bn: 'অর্জুন যখন প্রবল সংশয় ও স্থিতপ্রজ্ঞের লক্ষণ জানতে চান, তখন নম্র আস্থায় এই নামে ডাকেন।', en: 'Arjuna uses Keshava at moments of acute moral confusion and when asking how steady wisdom lives.', hi: 'अर्जुन गंभीर दुविधा में और स्थितप्रज्ञ के लक्षण पूछते समय इसी नाम से संबोधित करते हैं।' },
    teachingInsight: { bn: 'অশান্তির মুহূর্তে সৌম্যতা ও আলোর উৎসকে স্মরণ করলে মন স্থির হয়।', en: 'Turning toward poise and clarity cools overwhelming confusion.', hi: 'अशांति के क्षण में सौम्यता और प्रकाश का स्मरण मन स्थिर करता है।' },
    verseIds: ['BG-1.31', 'BG-2.54', 'BG-3.1', 'BG-10.14', 'BG-11.35', 'BG-18.76'],
  },
  {
    id: 'hrishikesha',
    sanskrit: 'हृषीकेश',
    iast: 'Hṛṣīkeśa',
    literalMeaning: { bn: 'সকল ইন্দ্রিয় ও মনের অধিপতি', en: 'Master of the senses and mind', hi: 'इंद्रियों और मन के स्वामी' },
    contextualReason: { bn: 'রথ মাঝখানে দাঁড় করানোর সময় ও অর্জুনের বিষাদ দেখে মৃদু হাসির সঙ্গে কথা শুরু করতে এই নাম ব্যবহৃত।', en: 'Sanjaya uses Hrishikesha right as Krishna reads Arjuna’s inner turbulence and begins speaking calmly.', hi: 'संजय ठीक तब यह नाम लेते हैं जब श्रीकृष्ण अर्जुन के मन को समझकर शांत संवाद शुरू करते हैं।' },
    teachingInsight: { bn: 'ইন্দ্রিয়কে শত্রু নয়, সচেতন বুদ্ধির অনুগত বন্ধু বানালেই শান্তি মেলে।', en: 'Mastery over the senses begins with steady awareness, not harsh repression.', hi: 'इंद्रियों का संयम दमन से नहीं, शांत जागरूकता से आता है।' },
    verseIds: ['BG-1.15', 'BG-1.20', 'BG-1.24', 'BG-2.9', 'BG-2.10', 'BG-11.36'],
  },
  {
    id: 'madhusudana',
    sanskrit: 'मधुसूदन',
    iast: 'Madhusūdana',
    literalMeaning: { bn: 'মধু অসুরের বিনাশক — অহংকার ও মোহ দূরকারী', en: 'Slayer of Madhu — remover of delusion and ego', hi: 'मधु दैत्य के नाशक — मोह और अहंकार हरने वाले' },
    contextualReason: { bn: 'মন যখন অতিরিক্ত চঞ্চল হয়ে ওঠে বা কষ্টের ঘোর কাটে না, তখন অর্জুন এই নামে ডাকেন।', en: 'Arjuna invokes Madhusudana when confronting grief and when admitting how unruly the mind feels.', hi: 'अर्जुन विषाद और मन की चंचलता के समय इस नाम से पुकारते हैं।' },
    teachingInsight: { bn: 'ভেতরের বিভ্রান্তি ও বদভ্যাস দূর করতে সাহসী সচেতনতা প্রয়োজন।', en: 'Clarity clears inner stubborn confusion step by step.', hi: 'भीतर के भ्रम और जड़ता को हटाने के लिए शांत साहस चाहिए।' },
    verseIds: ['BG-1.35', 'BG-2.1', 'BG-2.4', 'BG-6.33', 'BG-8.2'],
  },
  {
    id: 'govinda',
    sanskrit: 'गोविन्द',
    iast: 'Govinda',
    literalMeaning: { bn: 'ইন্দ্রিয়, পৃথিবী ও প্রজ্ঞার রক্ষক ও আনন্দদাতা', en: 'Protector and joy-giver of beings, earth, and wisdom', hi: 'इंद्रियों, पृथ्वी और ज्ञान के रक्षक' },
    contextualReason: { bn: 'অর্জুন যখন রাজ্য ও সুখের চেয়েও জীবনের গভীর অর্থ নিয়ে প্রশ্ন তোলেন, তখন এই নাম আসে।', en: 'Used by Arjuna while questioning hollow triumph and seeking genuine peace.', hi: 'अर्जुन जब बाहरी विजय की व्यर्थता पर चिंतन करते हैं तब गोविन्द नाम आता है।' },
    teachingInsight: { bn: 'বাইরের জয় নয়—যে প্রশান্তি হৃদয়কে রক্ষা করে তা-ই প্রকৃত সম্পদ।', en: 'True fulfillment protects the heart rather than merely expanding possessions.', hi: 'बाहरी जीत से बड़ा वह संतोष है जो हृदय की रक्षा करता है।' },
    verseIds: ['BG-1.32', 'BG-2.9'],
  },
  {
    id: 'janardana',
    sanskrit: 'जनार्दन',
    iast: 'Janārdana',
    literalMeaning: { bn: 'সকলের দুঃখ-দুর্দশা দূরকারী ও রক্ষক', en: 'Helper and guardian whom all people turn to in distress', hi: 'सभी के संकट हरने वाले रक्षक' },
    contextualReason: { bn: 'পারিবারিক ও সামাজিক কল্যাণের চিন্তা থেকে অর্জুন এই নামে নিজের প্রশ্নগুলো রাখেন।', en: 'Arjuna calls Krishna Janardana when expressing concern for families, society, and clear duty.', hi: 'पारिवारिक और सामाजिक हित की चिंता में अर्जुन यह नाम लेते हैं।' },
    teachingInsight: { bn: 'সত্যিকারের নেতৃত্ব সর্বদা সাধারণ মানুষের মঙ্গলের কথা ভাবে।', en: 'Mature judgment always weighs the wellbeing of the wider community.', hi: 'सच्चा विवेक सदा सबके कल्याण का ध्यान रखता है।' },
    verseIds: ['BG-1.36', 'BG-1.39', 'BG-1.44', 'BG-3.1', 'BG-10.18', 'BG-11.51'],
  },
  {
    id: 'achyuta',
    sanskrit: 'अच्युत',
    iast: 'Acyuta',
    literalMeaning: { bn: 'অবিচল ও চ্যুতিহীন — যিনি কখনো কর্তব্য বা করুণা থেকে সরে যান না', en: 'Unfailing and unshaken — never falling from steadiness', hi: 'अविचल और अचूक — जो कभी स्थिरता से नहीं गिरते' },
    contextualReason: { bn: 'শুরুতে রথ স্থাপনের সময় এবং একেবারে শেষে “নষ্টো মোহঃ স্মৃতির্লব্ধা” বলার সময় অর্জুন এই নামে ডাকেন।', en: 'Arjuna frames the entire Gita with Acyuta—in BG-1.21 before crisis and in BG-18.73 once clarity returns.', hi: 'पूरी गीता की शुरुआत (1.21) और समापन (18.73) दोनों में अर्जुन इसी नाम से पुकारते हैं।' },
    teachingInsight: { bn: 'পরিবর্তনের ঝড়ের মাঝেও আমাদের ভেতরের নৈতিক নোঙর অবিচল রাখা সম্ভব।', en: 'A steady ethical anchor holds firm from the first doubt to the final resolution.', hi: 'अस्थिरता के बीच भी विवेक का आधार अटल रह सकता है।' },
    verseIds: ['BG-1.21', 'BG-11.42', 'BG-18.73'],
  },
  {
    id: 'vasudeva',
    sanskrit: 'वासुदेव',
    iast: 'Vāsudeva',
    literalMeaning: { bn: 'সর্বত্র বিরাজমান পরম তত্ত্ব ও বসুদেব-নন্দন', en: 'The indwelling presence permeating all; son of Vasudeva', hi: 'सर्वव्यापी परमतत्व एवं वसुदेव-नंदन' },
    contextualReason: { bn: 'সপ্তম অধ্যায়ে বলা হয়েছে—গভীর প্রজ্ঞায় “সবকিছুই এক অখণ্ড সত্যে গাঁথা” দেখা বিরল উপলব্ধি।', en: 'Appears at peak philosophical synthesis—realizing the whole world rests within one presence.', hi: 'गहनतम ज्ञान की स्थिति में यह नाम सब कुछ एक ही सत्ता में देखने का भाव दर्शाता है।' },
    teachingInsight: { bn: 'বিচ্ছিন্নতা নয়—পারস্পরিক সংযোগ দেখাই গভীরতর পরিপক্বতা।', en: 'Deep maturity sees connectedness instead of endless division.', hi: 'अलगाव के बजाय सबमें एकता देखना ही परिपक्वता है।' },
    verseIds: ['BG-7.19', 'BG-10.37', 'BG-11.50', 'BG-18.74'],
  },
  {
    id: 'yogeshwara',
    sanskrit: 'योगेश्वर',
    iast: 'Yogeśvara',
    literalMeaning: { bn: 'সকল যোগ, ভারসাম্য ও প্রজ্ঞার অধীশ্বর', en: 'Master of Yoga, harmony, and steady wisdom', hi: 'समस्त योग, संतुलन और विवेक के स्वामी' },
    contextualReason: { bn: 'গীতার শেষ শ্লোকে সঞ্জয় বলেন—যেখানে প্রজ্ঞা ও সচেতন কর্ম একত্র হয়, সেখানেই মঙ্গল ও স্থিরতা।', en: 'Sanjaya crowns the Gita by uniting Yogeshwara (wisdom/harmony) with Partha (dedicated action).', hi: 'अंतिम श्लोक में संजय विवेक (योगेश्वर) और निष्ठावान कर्म (पार्थ) के मिलन को ही विजय का आधार बताते हैं।' },
    teachingInsight: { bn: 'স্পষ্ট প্রজ্ঞা এবং সাহসী কর্ম—এই দুটি একসাথে থাকলে সাফল্য ও মঙ্গল স্থায়ী হয়।', en: 'Where clear wisdom meets courageous effort, steadiness and grace follow.', hi: 'स्पष्ट विवेक और साहसी कर्म साथ हों तो स्थायी कल्याण निश्चित है।' },
    verseIds: ['BG-11.4', 'BG-11.9', 'BG-18.75', 'BG-18.78'],
  },
  {
    id: 'purushottama',
    sanskrit: 'पुरुषोत्तम',
    iast: 'Puruṣottama',
    literalMeaning: { bn: 'পরিবর্তন ও অপরিবর্তনের অতীত শ্রেষ্ঠ পূর্ণতা', en: 'Supreme completeness beyond changing and unchanging realms', hi: 'क्षर और अक्षर से परे परम पूर्णता' },
    contextualReason: { bn: 'অধ্যায় ১৫-এ এই তত্ত্ব পূর্ণ ব্যাখ্যা পায়—যিনি সমস্ত অস্থিরতার ওপরেও হৃদয়ের নীরব চালক।', en: 'Highlights the ultimate balance uniting daily active life and timeless inner calm.', hi: 'यह नाम जीवन की सक्रियता और शांत चेतना के सर्वोच्च समन्वय को दर्शाता है।' },
    teachingInsight: { bn: 'পূর্ণতা মানে নিখুঁত বাহ্যিক জীবন নয়—ভেতরের অখণ্ড শান্তি।', en: 'Completeness lives inside serene balance, not flawless appearances.', hi: 'पूर्णता बाहरी परिपूर्णता में नहीं, भीतरी संतुलन में होती है।' },
    verseIds: ['BG-8.1', 'BG-10.15', 'BG-11.3', 'BG-15.18', 'BG-15.19'],
  },
  {
    id: 'jagannivasa',
    sanskrit: 'जगन्निवास',
    iast: 'Jagannivāsa',
    literalMeaning: { bn: 'সমগ্র জগতের আশ্রয়স্থল', en: 'Refuge and home of the entire universe', hi: 'संपूर्ण जगत के आश्रय' },
    contextualReason: { bn: 'অধ্যায় ১১-এ বিশ্বরূপ দেখে বিস্মিত ও বিহ্বল অর্জুন আশ্রয় চেয়ে এই নামে সম্বোধন করেন।', en: 'Arjuna cries out this name in awe while witnessing the vast interdependence of existence.', hi: 'विश्वरूप के दर्शन में विस्मित और विनम्र होकर अर्जुन इसी नाम से शरण मांगते हैं।' },
    teachingInsight: { bn: 'অনিশ্চিত সময়ে আমরা সম্পূর্ণ একা নই—বৃহত্তর শৃঙ্খলা সবকিছু ধরে রাখে।', en: 'Perspective reminds us we rest inside a much larger ordered whole.', hi: 'अनिश्चितता में यह बोध कि हम एक विशाल व्यवस्था का हिस्सा हैं, शांति देता है।' },
    verseIds: ['BG-11.25', 'BG-11.37', 'BG-11.45'],
  },
  {
    id: 'madhava',
    sanskrit: 'माधव',
    iast: 'Mādhava',
    literalMeaning: { bn: 'বিদ্যা ও মঙ্গলের (লক্ষ্মীর) অধিপতি / মধুকুল-জাত', en: 'Lord of fortune and true wisdom; descendant of Madhu', hi: 'विद्या, सौभाग्य और कल्याण के स्वामी' },
    contextualReason: { bn: 'শঙ্খধ্বনির সূচনায় ও পরিবার-রক্ষার প্রশ্নে এই মধুর নামটি ব্যবহৃত হয়েছে।', en: 'Used at the majestic opening of the dialogue and in Arjuna’s earnest plea for harmony.', hi: 'संवाद के आरंभ और पारिवारिक कल्याण की चर्चा में यह मधुर नाम आया है।' },
    teachingInsight: { bn: 'প্রকৃত সমৃদ্ধি ও শান্তি আসে স্বচ্ছ জ্ঞান ও নৈতিকতা থেকে।', en: 'Lasting wellbeing grows from ethical harmony rather than greed.', hi: 'सच्ची समृद्धि सदाचार और विवेक से ही टिकती है।' },
    verseIds: ['BG-1.14', 'BG-1.37'],
  },
  {
    id: 'varshneya',
    sanskrit: 'वार्ष्णेय',
    iast: 'Vārṣṇeya',
    literalMeaning: { bn: 'বৃষ্ণি বংশের উজ্জ্বল প্রতিনিধি', en: 'Noble descendant of the Vrishni lineage', hi: 'वृष्णि वंश के उज्ज्वल प्रतिनिधि' },
    contextualReason: { bn: 'মানুষ কেন জেনেও ভুল পথে টেনে নিয়ে যায়—অর্জুনের সেই বিখ্যাত প্রশ্নে (৩.৩৬) এই নাম ব্যবহৃত।', en: 'Arjuna addresses Krishna personally when asking what invisible force pushes people into regret.', hi: 'मनुष्य अनचाहे ही गलत राह क्यों चुनता है—इस प्रसिद्ध प्रश्न (3.36) में यह नाम आया है।' },
    teachingInsight: { bn: 'নিজের দুর্বলতাকে সৎভাবে প্রশ্ন করাই আত্মউন্নতির প্রথম ধাপ।', en: 'Asking candidly why we lose control opens the door to mastery.', hi: 'अपनी कमजोरी के विषय में ईमानदार प्रश्न पूछना सुधार की शुरुआत है।' },
    verseIds: ['BG-1.41', 'BG-3.36'],
  },
  {
    id: 'kamalapatraksha',
    sanskrit: 'कमलपत्राक्ष',
    iast: 'Kamalapatrākṣa',
    literalMeaning: { bn: 'পদ্মপাপড়ির মতো প্রশান্ত ও উদার চোখবিশিষ্ট', en: 'One with calm, compassionate eyes like lotus petals', hi: 'कमल-दल जैसे शांत और करुणामय नेत्रों वाले' },
    contextualReason: { bn: 'অধ্যায় ১১-এ অর্জুন পরম শ্রদ্ধা ও প্রশান্তিতে এই সৌম্য নামে ডাকেন।', en: 'Evokes calm, unhurried tenderness right before the awe of the cosmic vision.', hi: 'विश्वरूप से ठीक पहले यह नाम असीम सौम्यता और करुणा जगाता है।' },
    teachingInsight: { bn: 'শান্ত দৃষ্টিতে সমস্যাকে দেখলে তার ভয়াবহতা অনেকটাই কমে যায়।', en: 'Soft, clear attention takes the panic out of overwhelming moments.', hi: 'शांत दृष्टि से देखने पर बड़ी समस्या भी सरल दिखती है।' },
    verseIds: ['BG-11.2'],
  },
  {
    id: 'parameshvara',
    sanskrit: 'परमेश्वर',
    iast: 'Parameśvara',
    literalMeaning: { bn: 'সমস্ত শক্তির সর্বোচ্চ অধিপতি', en: 'Supreme guiding order across all beings', hi: 'समस्त शक्तियों के परम स्वामी' },
    contextualReason: { bn: 'অধ্যায় ১৩-এ বলা হয়—যিনি সকল পরিবর্তনশীল প্রাণীর ভেতর অবিনশ্বর রূপে সমানভাবে বিরাজমান তাঁকে দেখাই সত্য দর্শন।', en: 'Points to seeing the same enduring presence equally within every living being.', hi: 'सभी परिवर्तनशील प्राणियों में एक समान स्थिर तत्व देखना ही समदृष्टि है।' },
    teachingInsight: { bn: 'সব মানুষকে সমান মর্যাদায় দেখা হৃদয়ের সবচেয়ে বড় মুক্তি।', en: 'Treating everyone with equal basic dignity frees the mind from pride.', hi: 'सबको समान सम्मान देना मन को अहंकार से मुक्त करता है।' },
    verseIds: ['BG-11.3', 'BG-13.27'],
  },
  {
    id: 'mahayogeshvara',
    sanskrit: 'महायोगेश्वर',
    iast: 'Mahāyogeśvara',
    literalMeaning: { bn: 'মহাযোগের পরম অধীশ্বর', en: 'Great Master of Supreme Yoga', hi: 'महायोग के परम स्वामी' },
    contextualReason: { bn: 'বিশ্বরূপ প্রদর্শনের ঠিক মুহূর্তে সঞ্জয় গভীর বিস্ময়ে এই নাম উচ্চারণ করেন।', en: 'Sanjaya’s exclamation of awe at the unfolding cosmic vision in Chapter 11.', hi: 'विश्वरूप प्रकट होने पर संजय गहरे विस्मय में यह नाम लेते हैं।' },
    teachingInsight: { bn: 'বিস্ময়বোধ মানুষকে ক্ষুদ্র স্বার্থের গণ্ডি পেরোতে সাহায্য করে।', en: 'Awe widens the mind beyond cramped personal worries.', hi: 'विस्मय का बोध मन को संकीर्ण चिंताओं से ऊपर उठाता है।' },
    verseIds: ['BG-11.9'],
  },
  {
    id: 'hari',
    sanskrit: 'हरि',
    iast: 'Hari',
    literalMeaning: { bn: 'যিনি মনের কষ্ট, পাপ ও অহংকার হরণ করেন', en: 'One who gently removes sorrow, heaviness, and illusion', hi: 'जो मन के दुख, दोष और भ्रम को हर लेते हैं' },
    contextualReason: { bn: 'অধ্যায় ১১-এ বিশ্বরূপ প্রকাশের প্রারম্ভে সঞ্জয় ভক্তিভরে হরি নামে উল্লেখ করেন।', en: 'Marks the unveiling of awe-inspiring vastness that sweeps away narrow fear.', hi: 'विराट दर्शन के आरंभ में संजय श्रद्धा से हरि नाम लेते हैं।' },
    teachingInsight: { bn: 'মন থেকে অহেতুক ভার নামিয়ে রাখলেই শান্তি ফেরে।', en: 'Release what weighs down the heart instead of carrying it endlessly.', hi: 'मन का अनावश्यक बोझ उतारने से ही शांति लौटती है।' },
    verseIds: ['BG-11.9', 'BG-18.77'],
  },
];

export const KRISHNA_TEACHING_PSYCHOLOGY: readonly TeachingStage[] = [
  {
    step: 1,
    title: { bn: 'নীরব ও সহমর্মী শ্রবণ', en: 'Silent, Empathetic Listening', hi: 'मौन व सहानुभूतिपूर्ण श्रवण' },
    description: {
      bn: 'অর্জুনের কান্না ও দ্বিধার সময় শ্রীকৃষ্ণ প্রথম অধ্যায়ে একটিও উপদেশ দেন না—মানুষকে বুঝতে হলে আগে মন দিয়ে শুনতে হয়।',
      en: 'Krishna lets Arjuna pour out every fear first without rushing to fix or lecture him.',
      hi: 'श्रीकृष्ण पहले अर्जुन की पूरी व्यथा सुनते हैं—जल्दबाजी में उपदेश नहीं थोपते।',
    },
    verseIds: ['BG-1.28', 'BG-2.1'],
  },
  {
    step: 2,
    title: { bn: 'ভয় ও বিষাদের স্বীকৃতি, কিন্তু অসহায়ত্বে প্রশ্রয় নয়', en: 'Validating Pain Without Feeding Helplessness', hi: 'पीड़ा का सम्मान, पर लाचारी से उबारना' },
    description: {
      bn: 'তিনি ব্যথাকে তুচ্ছ করেন না, আবার শোকের কাছে আত্মসমর্পণ করতেও দেন না—ধীরে ধীরে আত্মসম্মান ফিরিয়ে আনেন।',
      en: 'With warm firmness, he gently separates real sorrow from paralyzing despair.',
      hi: 'सौम्य दृढ़ता के साथ वे वास्तविक दुख को लाचारी और पलायन से अलग करते हैं।',
    },
    verseIds: ['BG-2.2', 'BG-2.3', 'BG-2.11'],
  },
  {
    step: 3,
    title: { bn: 'স্তরে স্তরে যুক্তির সিঁড়ি', en: 'Layer-by-Layer Logical Architecture', hi: 'चरणबद्ध तार्किक निर्माण' },
    description: {
      bn: 'সাংখ্য (দৃষ্টি) → কর্ম (দায়িত্ব) → জ্ঞান (বিবেক) → ধ্যান (মনঃসংযম) → ভক্তি (হৃদয়ের আস্থা) → মোক্ষ (মুক্তি)।',
      en: 'Clarity → Responsible Action → Wisdom → Meditation → Compassionate Trust → Free Choice.',
      hi: 'विवेक → निष्काम कर्म → ज्ञान → ध्यान → करुणामय भक्ति → स्वतंत्र निर्णय।',
    },
    verseIds: ['BG-2.47', 'BG-3.19', 'BG-6.35', 'BG-12.13'],
  },
  {
    step: 4,
    title: { bn: 'বিনম্র প্রশ্নকে উৎসাহ দেওয়া', en: 'Welcoming Tough Questions & Doubts', hi: 'कठिन प्रश्नों और संदेह का स्वागत' },
    description: {
      bn: 'অর্জুন ১৬ বারের বেশি বাধা দিয়ে প্রশ্ন করেন—শ্রীকৃষ্ণ কখনো বিরক্ত হননি, বরং প্রতিটি প্রশ্নের আরও সুন্দর উত্তর দিয়েছেন।',
      en: 'Arjuna interrupts repeatedly with skeptical questions, and every question unlocks deeper clarity.',
      hi: 'अर्जुन बार-बार कठिन प्रश्न पूछते हैं—श्रीकृष्ण कभी झुंझलाते नहीं, और स्पष्ट उत्तर देते हैं।',
    },
    verseIds: ['BG-3.1', 'BG-4.4', 'BG-6.33', 'BG-18.1'],
  },
  {
    step: 5,
    title: { bn: 'শ্রোতার ধারণক্ষমতা অনুযায়ী নমনীয়তা', en: 'Adapting Warmly When Overwhelmed', hi: 'क्षमता के अनुसार सौम्य अनुकूलन' },
    description: {
      bn: 'বিশ্বরূপ দেখে অর্জুন ভয় পেলে শ্রীকৃষ্ণ সঙ্গে সঙ্গে সৌম্য, বন্ধুত্বপূর্ণ রূপে ফিরে এসে তাঁকে আশ্বস্ত করেন।',
      en: 'When the cosmic vision becomes too intense, Krishna immediately returns to calm, reassuring warmth.',
      hi: 'विश्वरूप देखकर अर्जुन घबराते हैं, तो श्रीकृष्ण तुरंत सौम्य व शांत रूप में लौट आते हैं।',
    },
    verseIds: ['BG-11.45', 'BG-11.47', 'BG-11.50'],
  },
  {
    step: 6,
    title: { bn: 'পূর্ণ স্বাধীনতার মর্যাদা', en: 'Honoring Complete Intellectual Freedom', hi: 'पूर्ण स्वतंत्र विवेक का सम्मान' },
    description: {
      bn: 'সর্বশেষে তিনি বলেন—সবকিছু গভীরভাবে ভেবে দেখো, তারপর নিজেই সিদ্ধান্ত নাও। চাপ নয়, বিবেকের জাগরণই প্রকৃত শিক্ষা।',
      en: 'True mentorship ends by handing full agency back: reflect deeply, then choose what you see as right.',
      hi: 'अंत में वे पूर्ण अधिकार वापस सौंपते हैं—“सब विचार कर जैसा उचित समझो वैसा करो।”',
    },
    verseIds: ['BG-18.63', 'BG-18.73'],
  },
];

export const VIBHUTI_VISHWARUPA_GUIDE = {
  vibhuti: {
    title: { bn: 'বিভূতিযোগ (অধ্যায় ১০) — সর্বত্র সৌন্দর্য ও শক্তির উপলব্ধি', en: 'Vibhuti Yoga (Ch 10) — Excellence in Everyday Life', hi: 'विभूतियोग (अध्याय 10) — हर श्रेष्ठता में एकत्व' },
    summary: {
      bn: 'শ্রীকৃষ্ণ জানান—যেখানেই সৌন্দর্য, বুদ্ধি, ক্ষমা, সাহস, ধৈর্য বা সত্যের উজ্জ্বল প্রকাশ দেখা যায়, তা যেন এক বিশাল উৎসেরই ক্ষুদ্র স্ফুলিঙ্গ। এর মূল শিক্ষা হলো অহংকার কমিয়ে প্রকৃতি ও মানুষের শ্রেষ্ঠ গুণকে শ্রদ্ধা করা।',
      en: 'Wherever beauty, clarity, courage, patience, or truth shines in nature or human life, see it as a spark of one deeper harmony—cultivating awe and humility.',
      hi: 'जहाँ भी सौंदर्य, बुद्धि, धैर्य, क्षमा या सत्य की उज्ज्वल झलक दिखे, उसे एक ही विराट स्रोत की अभिव्यक्ति समझकर विनम्रता सीखना।',
    },
    verseIds: ['BG-10.8', 'BG-10.20', 'BG-10.41'],
  },
  vishwarupa: {
    title: { bn: 'বিশ্বরূপ দর্শন (অধ্যায় ১১) — বিস্ময়, নম্রতা ও দায়িত্ব', en: 'Vishwarupa (Ch 11) — Awe, Humility & Responsibility', hi: 'विश्वरूप (अध्याय 11) — विस्मय, विनम्रता और दायित्व' },
    summary: {
      bn: 'বিশ্বরূপ আমাদের শেখায় যে জগতের বিশাল শৃঙ্খলা আমাদের ব্যক্তিগত অহংকারের চেয়ে বহু বড়। এটি ভয় দেখানোর জন্য নয়—বরং অহেতুক অহং দূর করে শান্ত দায়িত্ব ও বিনয় জাগানোর জন্য।',
      en: 'The Cosmic Form teaches perspective: life is vastly larger than individual ego. Rather than inspiring terror, true awe restores humility, kindness, and calm duty.',
      hi: 'विश्वरूप का बोध यह सिखाता है कि सृष्टि हमारे छोटे अहंकार से बहुत बड़ी है—यह डर नहीं, विनम्रता और जिम्मेदारी जगाता है।',
    },
    verseIds: ['BG-11.5', 'BG-11.45', 'BG-11.51', 'BG-11.55'],
  },
};

export const FOUR_SEEKERS: readonly SeekerTypeEntry[] = [
  {
    id: 'arta',
    sanskrit: 'आर्त',
    title: { bn: 'আর্ত (কষ্টে থাকা মানুষ)', en: 'Arta (In Distress)', hi: 'आर्त (दुखी)' },
    description: { bn: 'জীবনের ভারী ঝড়ে বা অসুবিধায় যখন মন আন্তরিকভাবে সান্ত্বনা ও শক্তি খুঁজে বেড়ায়।', en: 'Turning honestly toward stillness and support during painful life storms.', hi: 'कठिन संकट और पीड़ा के समय सच्चे मन से शांति व सहारा खोजना।' },
    verseIds: ['BG-7.16'],
  },
  {
    id: 'jijnasu',
    sanskrit: 'जिज्ञासु',
    title: { bn: 'জিজ্ঞাসু (সত্য-সন্ধানী)', en: 'Jijnasu (Curious Seeker)', hi: 'जिज्ञासु (सत्य-खोजी)' },
    description: { bn: 'জীবনের অর্থ, মনস্তত্ত্ব, নৈতিকতা ও চেতনাকে গভীরভাবে বোঝার আন্তরিক কৌতূহল।', en: 'Seeking clarity on meaning, ethics, consciousness, and human psychology.', hi: 'जीवन के अर्थ, मन और नैतिकता को समझने की सच्ची जिज्ञासा।' },
    verseIds: ['BG-7.16'],
  },
  {
    id: 'artharthi',
    sanskrit: 'अर्थार्थी',
    title: { bn: 'অর্থার্থী (প্রয়োজন-প্রার্থী)', en: 'Artharthi (Goal-Seeker)', hi: 'अर्थार्थी (लक्ष्य-साधक)' },
    description: { bn: 'সৎ জীবন, কর্মসংস্থান, পরিবার ও সুস্থ সমৃদ্ধির জন্য প্রচেষ্টা ও আস্থা রাখা।', en: 'Pursuing fair livelihood, family security, and constructive success honestly.', hi: 'ईमानदार आजीविका, परिवार की सुरक्षा और स्वस्थ समृद्धि की कामना।' },
    verseIds: ['BG-7.16'],
  },
  {
    id: 'jnani',
    sanskrit: 'ज्ञानी',
    title: { bn: 'জ্ঞানী (সমদর্শী সাধক)', en: 'Jnani (Wise Seeker)', hi: 'ज्ञानी (विवेकी साधक)' },
    description: { bn: 'কোনো বিনিময় নয়—বরং একত্ব, করুণা ও শান্ত প্রজ্ঞার মধ্যেই স্থির আনন্দ পাওয়া।', en: 'Grounded in clarity, compassion, and quiet oneness without anxious demands.', hi: 'बिना किसी सौदेबाजी के एकता, करुणा और शांत विवेक में स्थित।' },
    verseIds: ['BG-7.16', 'BG-7.17', 'BG-7.18'],
  },
];

export const DEAR_DEVOTEE_QUALITIES: LangText = {
  bn: 'কাউকে ঘৃণা না করা, সবার প্রতি মৈত্রী ও করুণা, “আমি-আমার” অহংকারমুক্ততা, সুখ-দুঃখে সমত্ব, ক্ষমাশীলতা, সন্তোষ, সংযত মন, নিষ্ঠা, কাউকে আতঙ্কিত না করা ও নিজেও আতঙ্কিত না হওয়া, প্রশংসা-নিন্দায় স্থিরতা—এই গুণাবলিই অধ্যায় ১২-এর প্রিয় ভক্তের পরিচয়।',
  en: 'Harboring no malice, warm friendliness and compassion, freedom from arrogance, steadiness in joy and grief, forgiveness, contentment, self-restraint, disturbing no one and staying unagitated, and poise in praise or blame—these define the dear seeker of Chapter 12.',
  hi: 'किसी से द्वेष न करना, मैत्री व करुणा, अहंकार से मुक्ति, सुख-दुख में समता, क्षमाशीलता, संतोष, संयम, किसी को व्यथित न करना और स्वयं भी व्यथित न होना, प्रशंसा-निंदा में स्थिरता—यही अध्याय 12 के प्रिय भक्त की पहचान है।',
};

/**
 * 22 Chronological Arjuna Questions & Milestones → Shri Krishna's Exact Canonical Resolutions.
 */
export const ARJUNA_QA_MAP: readonly ArjunaQuestionEntry[] = [
  { id: 'q1', chapter: 1, questionVerseIds: ['BG-1.28', 'BG-1.31'], answerVerseIds: ['BG-2.11', 'BG-2.14'],
    questionSummary: { bn: 'আপনজনদের বিপক্ষে দাঁড়িয়ে আমার মন ও শরীর কাঁপছে—আমি কী করব?', en: 'My heart trembles facing my own family—why fight at all?', hi: 'अपनों के विरुद्ध खड़े होकर मेरा मन काँप रहा है—मैं क्या करूँ?' },
    resolutionSummary: { bn: 'প্রথমে নীরব শ্রবণ; তারপর অস্থায়ী আবেগ ও চিরস্থায়ী কর্তব্যের পার্থক্য বুঝিয়ে শান্ত প্রজ্ঞায় স্থিত হওয়ার পথ।', en: 'Silent listening first, then anchoring grief inside impermanence and steady ethical duty.', hi: 'पहले मौन श्रवण; फिर अस्थायी भाव और स्थायी कर्तव्य का भेद।' } },
  { id: 'q2', chapter: 2, questionVerseIds: ['BG-2.7'], answerVerseIds: ['BG-2.47', 'BG-2.48'],
    questionSummary: { bn: 'আমার বিচারবুদ্ধি দ্বিধায় আচ্ছন্ন—শিষ্য হিসেবে স্পষ্ট শ্রেয় পথ জানতে চাই।', en: 'My judgment is clouded—please guide me clearly as a teacher.', hi: 'मेरी बुद्धि भ्रमित है—शिष्य के रूप में स्पष्ट मार्ग बताइए।' },
    resolutionSummary: { bn: 'কর্মে তোমার অধিকার, ফলাফলের আতঙ্কে নয়; সমত্বে স্থির থেকে কাজ করো।', en: 'Own your disciplined effort without clinging anxiously to results.', hi: 'कर्म में तुम्हारा अधिकार है, फल की व्याकुलता में नहीं—समत्व से कार्य करो।' } },
  { id: 'q3', chapter: 2, questionVerseIds: ['BG-2.54'], answerVerseIds: ['BG-2.55', 'BG-2.56', 'BG-2.70'],
    questionSummary: { bn: 'স্থিতপ্রজ্ঞ মানুষের পরিচয় কী? তিনি কীভাবে কথা বলেন ও চলেন?', en: 'How do we recognize a person of steady wisdom in daily life?', hi: 'स्थितप्रज्ञ व्यक्ति की पहचान क्या है? वे कैसे बोलते और चलते हैं?' },
    resolutionSummary: { bn: 'দুঃখে অবিচল, সুখে অনাসক্ত, ভয়-ক্রোধমুক্ত—সমুদ্রের মতো প্রশান্ত ও গভীর।', en: 'Unshaken in sorrow, humble in joy, calm like an ocean receiving rivers.', hi: 'दुख में अविचल, सुख में संयमित—समुद्र की तरह शांत और गंभीर।' } },
  { id: 'q4', chapter: 3, questionVerseIds: ['BG-3.1', 'BG-3.2'], answerVerseIds: ['BG-3.3', 'BG-3.19'],
    questionSummary: { bn: 'জ্ঞান যদি কর্মের চেয়ে শ্রেষ্ঠ হয়, তবে আমাকে কর্মে যুক্ত করছেন কেন?', en: 'If wisdom surpasses action, why urge me into difficult action?', hi: 'यदि ज्ञान कर्म से श्रेष्ठ है तो मुझे कठिन कर्म में क्यों लगा रहे हैं?' },
    resolutionSummary: { bn: 'দুটি পথ পরস্পর পরিপূরক; আসক্তিহীন কর্মই মনকে শুদ্ধ ও মুক্ত করে।', en: 'Both paths complement each other; selfless duty purifies the mind.', hi: 'दोनों मार्ग पूरक हैं; अनासक्त कर्म ही मन को शुद्ध और मुक्त करता है।' } },
  { id: 'q5', chapter: 3, questionVerseIds: ['BG-3.36'], answerVerseIds: ['BG-3.37', 'BG-3.43'],
    questionSummary: { bn: 'মানুষ অনিচ্ছা সত্ত্বেও কোন শক্তির চাপে ভুল কাজ করে ফেলে?', en: 'What inner force pushes people into actions they later regret?', hi: 'मनुष्य न चाहते हुए भी किस शक्ति से गलत कर्म कर बैठता है?' },
    resolutionSummary: { bn: 'অসংযত কামনা ও ক্রোধই আসল কারণ; বুদ্ধির উচ্চতর আলো দিয়ে তাকে জয় করা যায়।', en: 'Unchecked craving and anger—mastered by steadying higher discernment.', hi: 'अनियंत्रित कामना और क्रोध—विवेकपूर्ण बुद्धि से इन्हें जीता जा सकता है।' } },
  { id: 'q6', chapter: 4, questionVerseIds: ['BG-4.4'], answerVerseIds: ['BG-4.5', 'BG-4.7', 'BG-4.8'],
    questionSummary: { bn: 'আপনার জন্ম তো সাম্প্রতিক—প্রাচীন যুগে এই যোগ কীভাবে শেখালেন?', en: 'How could you teach this ancient wisdom generations ago?', hi: 'आपने यह प्राचीन योग पूर्वकाल में कैसे सिखाया?' },
    resolutionSummary: { bn: 'চিরন্তন সত্য ও নৈতিক ভারসাম্য যুগে যুগে মানুষের মঙ্গলের জন্য পুনর্জাগরিত হয়।', en: 'Timeless truth and ethical balance renew themselves whenever harmony declines.', hi: 'शाश्वत धर्म और संतुलन हर युग में नवजागरण पाते हैं।' } },
  { id: 'q7', chapter: 5, questionVerseIds: ['BG-5.1'], answerVerseIds: ['BG-5.2', 'BG-5.10'],
    questionSummary: { bn: 'কর্মত্যাগ আর নিষ্কাম কর্মযোগ—এই দুটির মধ্যে কোনটি নিশ্চিতভাবে শ্রেয়?', en: 'Between renouncing work and selfless Karma Yoga, which is better?', hi: 'कर्मत्याग और निष्काम कर्मयोग में कौन-सा निश्चित रूप से श्रेष्ठ है?' },
    resolutionSummary: { bn: 'উভয়ের ফল এক; তবে পদ্মপাতার মতো আসক্তিহীন কর্মযোগই অধিকাংশ মানুষের জন্য সহজ ও নিরাপদ।', en: 'Both yield peace, yet acting like a lotus leaf untouched by water is steadier.', hi: 'दोनों का फल एक है; पर कमलपत्र की तरह निर्लिप्त कर्मयोग अधिक सरल है।' } },
  { id: 'q8', chapter: 6, questionVerseIds: ['BG-6.33', 'BG-6.34'], answerVerseIds: ['BG-6.35', 'BG-6.36'],
    questionSummary: { bn: 'মন অত্যন্ত চঞ্চল, বাতাসের মতো অদম্য—কীভাবে একে স্থির করব?', en: 'The mind is restless like the wind—how can anyone steady it?', hi: 'मन वायु की तरह चंचल है—इसे स्थिर कैसे किया जाए?' },
    resolutionSummary: { bn: 'নিরন্তর অভ্যাস আর অনাসক্তির (বৈরাগ্য) জোড়া ডানায় মন নিশ্চিতভাবে শান্ত হয়।', en: 'With consistent gentle practice and letting go, the restless mind softens.', hi: 'निरंतर अभ्यास और वैराग्य से चंचल मन अवश्य शांत होता है।' } },
  { id: 'q9', chapter: 6, questionVerseIds: ['BG-6.37', 'BG-6.38'], answerVerseIds: ['BG-6.40', 'BG-6.41'],
    questionSummary: { bn: 'যে সাধক চেষ্টা করেও পূর্ণতা না পেয়ে পথেই থেমে যান, তাঁর কী হবে?', en: 'What happens to a sincere seeker who tries hard yet falls short?', hi: 'जो साधक प्रयास करके भी लक्ष्य से पहले रुक जाए, उसका क्या होगा?' },
    resolutionSummary: { bn: 'কোনো সৎ ও কল্যাণময় চেষ্টা কখনো নষ্ট হয় না—আগের অর্জন থেকেই নতুন যাত্রা শুরু হয়।', en: 'No sincere effort toward good is ever lost—you always resume from earned ground.', hi: 'कोई भी शुभ प्रयास कभी व्यर्थ नहीं जाता।' } },
  { id: 'q10', chapter: 8, questionVerseIds: ['BG-8.1', 'BG-8.2'], answerVerseIds: ['BG-8.3', 'BG-8.6', 'BG-8.7'],
    questionSummary: { bn: 'ব্রহ্ম, অধ্যাত্ম ও কর্ম কী—এবং অন্তিম সময়ে কীভাবে স্থির থাকব?', en: 'What are Brahman, self-nature, karma, and final steadiness?', hi: 'ब्रह्म, अध्यात्म और कर्म क्या हैं—अंत समय में स्थिरता कैसे रहे?' },
    resolutionSummary: { bn: 'প্রতিদিনের স্মরণ ও সৎ অভ্যাসই গভীর পরিবর্তনের মুহূর্তে আমাদের চেতনাকে স্থির রাখে।', en: 'What you practice daily shapes your inner steadiness during major transitions.', hi: 'दैनिक अभ्यास ही जीवन के बड़े बदलावों में मन को स्थिर रखता है।' } },
  { id: 'q11', chapter: 10, questionVerseIds: ['BG-10.14', 'BG-10.16'], answerVerseIds: ['BG-10.19', 'BG-10.20', 'BG-10.41'],
    questionSummary: { bn: 'জগতের কোন কোন রূপে ও গুণে সেই মহত্তম শক্তির প্রকাশ উপলব্ধি করব?', en: 'In which expressions of life can I recognize the supreme presence?', hi: 'संसार के किन-किन श्रेष्ठ रूपों में उस विराट तत्व को अनुभव करूं?' },
    resolutionSummary: { bn: 'সকল প্রাণের হৃদয়ে এবং যেখানেই সত্য, সৌন্দর্য, ধৈর্য ও মহত্ত্ব—তা-ই এক উৎসের ঝলক।', en: 'Look wherever beauty, truth, courage, patience, and brilliance shine.', hi: 'जहाँ भी सत्य, सौंदर्य, धैर्य और तेज दिखे, वही एक स्रोत की झलक है।' } },
  { id: 'q12', chapter: 11, questionVerseIds: ['BG-11.1', 'BG-11.4'], answerVerseIds: ['BG-11.5', 'BG-11.8'],
    questionSummary: { bn: 'যদি আমার সামর্থ্য থাকে, তবে সমগ্র বিশ্বরূপটি প্রত্যক্ষ করতে চাই।', en: 'If I am ready, may I witness your vast cosmic form?', hi: 'यदि मैं समर्थ हूँ तो आपका विराट विश्वरूप देखना चाहता हूँ।' },
    resolutionSummary: { bn: 'বিস্তৃত দৃষ্টি দিয়ে জগতের বিশালতা দেখানো হয়—অহংকার ভাঙার ও বিনয় জাগানোর জন্য।', en: 'Clear sight reveals the vast interconnected whole beyond narrow ego.', hi: 'विस्तृत दृष्टि से अहंकार मिटाकर विनम्रता जगाई जाती है।' } },
  { id: 'q13', chapter: 11, questionVerseIds: ['BG-11.45', 'BG-11.46'], answerVerseIds: ['BG-11.47', 'BG-11.51'],
    questionSummary: { bn: 'এই বিশাল রূপ দেখে আমি বিহ্বল—আবার সেই শান্ত বন্ধুত্বপূর্ণ রূপে ফিরে আসুন।', en: 'This vast sight overwhelms me—please return to your gentle form.', hi: 'इस विराट रूप से मन व्याकुल है—कृपया अपने सौम्य रूप में लौट आइए।' },
    resolutionSummary: { bn: 'শ্রীকৃষ্ণ অবিলম্বে সৌম্য ও আশ্বস্তকারী রূপে ফিরে আসেন—বিস্ময়কে করুণায় প্রশমিত করেন।', en: 'Krishna warmly returns to calm human poise, proving love meets awe with kindness.', hi: 'श्रीकृष्ण तुरंत सौम्य रूप में लौटकर भय को करुणा से शांत करते हैं।' } },
  { id: 'q14', chapter: 12, questionVerseIds: ['BG-12.1'], answerVerseIds: ['BG-12.2', 'BG-12.13', 'BG-12.15'],
    questionSummary: { bn: 'সাকার প্রেমময় ভক্তি নাকি নিরাকার অদ্বৈত ধ্যান—কোনটি শ্রেয়?', en: 'Is personal devotion or contemplation of the formless higher?', hi: 'सगुण प्रेममय भक्ति श्रेष्ठ है या निर्गुण निराकार की साधना?' },
    resolutionSummary: { bn: 'উভয়ই এক লক্ষ্যে পৌঁছায়; তবে অদ্বেষ, মৈত্রী, ক্ষমা ও সমত্বযুক্ত জীবনই সকলের জন্য সুগম।', en: 'Both reach the same truth; compassionate, malice-free poise anchors everyday life.', hi: 'दोनों एक ही लक्ष्य देते हैं; द्वेषरहित करुणा और समत्व सबके लिए सरल है।' } },
  { id: 'q15', chapter: 14, questionVerseIds: ['BG-14.21'], answerVerseIds: ['BG-14.22', 'BG-14.25'],
    questionSummary: { bn: 'যিনি তিনটি গুণের ঊর্ধ্বে উঠেছেন (গুণাতীত), তাঁর আচরণ কেমন?', en: 'What marks someone who has risen beyond the three gunas?', hi: 'जो तीनों गुणों से ऊपर उठ चुका हो, उसकी पहचान क्या है?' },
    resolutionSummary: { bn: 'স্বচ্ছতা, ব্যস্ততা ও জড়তা এলে তিনি অশান্ত হন না; নিন্দা-প্রশংসা ও সুখ-দুঃখে সমান থাকেন।', en: 'Calmly witnessing changing states while staying poised in praise and blame.', hi: 'गुणों के उतार-चढ़ाव को शांत साक्षी भाव से देखकर संतुलित रहते हैं।' } },
  { id: 'q16', chapter: 17, questionVerseIds: ['BG-17.1'], answerVerseIds: ['BG-17.2', 'BG-17.3', 'BG-17.15'],
    questionSummary: { bn: 'যাঁরা নিয়ম জানেন না কিন্তু আন্তরিক শ্রদ্ধায় কাজ করেন, তাঁদের অবস্থান কী?', en: 'Where do sincere seekers stand who act with faith outside strict ritual?', hi: 'जो नियम नहीं जानते पर सच्ची श्रद्धा से कार्य करते हैं, उनकी स्थिति क्या है?' },
    resolutionSummary: { bn: 'শ্রদ্ধা তিন ধরনের—সাত্ত্বিক, রাজসিক ও তামসিক; সত্য-প্রিয় বাক্য ও নিঃস্বার্থ দানই চরিত্রকে উজ্জ্বল করে।', en: 'Faith mirrors character (Sattvic/Rajasic/Tamasic); truthful kind speech lifts daily life.', hi: 'श्रद्धा चरित्र के अनुसार तीन प्रकार की होती है—मधुर-सत्य वाणी इसे उज्ज्वल करती है।' } },
  { id: 'q17', chapter: 18, questionVerseIds: ['BG-18.1'], answerVerseIds: ['BG-18.2', 'BG-18.5', 'BG-18.9'],
    questionSummary: { bn: 'সংন্যাস ও ত্যাগের প্রকৃত পার্থক্য কী?', en: 'What is the real difference between renunciation (Sannyasa) and Tyaga?', hi: 'संन्यास और त्याग का वास्तविक अंतर क्या है?' },
    resolutionSummary: { bn: 'কাজ ছেড়ে পালানো নয়—ফলাফলের আঁকড়ে ধরা ছেড়ে কর্তব্য করে যাওয়াই সাত্ত্বিক ত্যাগ।', en: 'True renunciation releases clinging to results, never responsible effort.', hi: 'कर्म छोड़ना नहीं, फल की आसक्ति छोड़कर कर्तव्य निभाना सच्चा त्याग है।' } },
  { id: 'q18', chapter: 18, questionVerseIds: ['BG-18.73'], answerVerseIds: ['BG-18.63', 'BG-18.78'],
    questionSummary: { bn: 'অর্জুনের চূড়ান্ত উপলব্ধি: “আমার মোহ কেটে গেছে, স্পষ্ট স্মৃতি ফিরেছে।”', en: 'Arjuna’s closing realization: “My delusion is gone; my clarity is restored.”', hi: 'अर्जुन की अंतिम अनुभूति: “मेरा मोह नष्ट हो गया, मुझे स्मृति लौट आई।”' },
    resolutionSummary: { bn: 'সম্পূর্ণ স্বাধীন বিচারবুদ্ধি জাগিয়ে তবেই শান্ত, সচেতন সিদ্ধান্ত নেওয়া—এই হলো গীতার সমাপ্তি।', en: 'Awakened discernment leads calmly to clear, unforced action.', hi: 'जागृत स्वतंत्र विवेक से शांत और स्पष्ट निर्णय—यही गीता का उपसंहार है।' } },
  { id: 'q19', chapter: 1, questionVerseIds: ['BG-1.39', 'BG-1.40'], answerVerseIds: ['BG-3.20', 'BG-3.21'],
    questionSummary: { bn: 'সংঘাতে পরিবার ও সমাজের মূল্যবোধ ভেঙে পড়বে না তো?', en: 'Won’t conflict fracture families and shared values?', hi: 'क्या संघर्ष से परिवार और समाज के मूल्य टूट नहीं जाएंगे?' },
    resolutionSummary: { bn: 'নৈতিক দায়িত্ব ও সমাজকল্যাণ (লোকসংগ্রহ) কখনো ব্যক্তিগত রাগ নয়—বরং স্থির শৃঙ্খলার জন্য।', en: 'Ethical action aims to protect social harmony and integrity, never personal anger.', hi: 'नैतिक कर्तव्य लोकसंग्रह और व्यवस्था की रक्षा के लिए है, द्वेष के लिए नहीं।' } },
  { id: 'q20', chapter: 2, questionVerseIds: ['BG-2.4', 'BG-2.5'], answerVerseIds: ['BG-2.11', 'BG-2.38'],
    questionSummary: { bn: 'শ্রদ্ধেয় গুরুজন ও প্রিয়জনদের বিপক্ষে কীভাবে দাঁড়াব?', en: 'How can I stand firmly against people I deeply respect?', hi: 'मैं अपने पूज्य गुरुजनों के विरुद्ध कैसे खड़ा हो सकता हूँ?' },
    resolutionSummary: { bn: 'হৃদয়ে শ্রদ্ধা বজায় রেখেও ন্যায়সঙ্গত দায়িত্ব পালন ও সমত্ব রক্ষা করাই প্রকৃত পরিপক্বতা।', en: 'Honor persons in your heart while staying steadfast to fairness and principle.', hi: 'हृदय में सम्मान रखते हुए भी न्याय और कर्तव्य पर अडिग रहना परिपक्वता है।' } },
  { id: 'q21', chapter: 10, questionVerseIds: ['BG-10.12', 'BG-10.13'], answerVerseIds: ['BG-10.20', 'BG-10.41'],
    questionSummary: { bn: 'আপনিই যে সকল সৃষ্টির পরম উৎস—এটি আমি গভীর শ্রদ্ধায় উপলব্ধি করছি।', en: 'I recognize with reverence the deeper supreme source behind all life.', hi: 'मैं श्रद्धापूर्वक अनुभव कर रहा हूँ कि आप ही समस्त सृष्टि के मूल स्रोत हैं।' },
    resolutionSummary: { bn: 'সকল প্রাণের অন্তরে থাকা ঐক্য ও মহৎ গুণগুলোর মধ্য দিয়েই সেই উপস্থিতি দৃশ্যমান।', en: 'That presence shines openly in the heart of all beings and every noble quality.', hi: 'वही सत्ता सब प्राणियों के हृदय और प्रत्येक श्रेष्ठ गुण में चमकती है।' } },
  { id: 'q22', chapter: 11, questionVerseIds: ['BG-11.15', 'BG-11.16'], answerVerseIds: ['BG-11.32', 'BG-11.34'],
    questionSummary: { bn: 'বিশ্বরূপে সর্বত্র অনন্ত প্রাণ ও শক্তির সংযোগ দেখে আমি বিস্মিত!', en: 'Witnessing countless beings interwoven inside one vast whole fills me with awe!', hi: 'विश्वरूप में अनंत प्राणियों की एकता देखकर मैं विस्मित हूँ!' },
    resolutionSummary: { bn: 'ক্ষুদ্র অহংকার ছেড়ে সমগ্র সৃষ্টির বিশালতার সামনে বিনম্র হয়ে নিজের সৎ দায়িত্ব পালন করো।', en: 'Set aside ego beside this vastness and carry out your right action with humility.', hi: 'क्षुद्र अहंकार छोड़कर विनम्रता से अपना न्यायपूर्ण कर्तव्य निभाओ।' } },
];

export const KRISHNA_ATLAS_STATS = {
  epithets: KRISHNA_EPITHETS.length,
  teachingStages: KRISHNA_TEACHING_PSYCHOLOGY.length,
  seekers: FOUR_SEEKERS.length,
  arjunaQAs: ARJUNA_QA_MAP.length,
};
