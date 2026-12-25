/**
 * GitaClarity AI — Shri Krishna's 108 Sacred Names (Ashtottara Shatanama)
 * Strictly provenance-labeled:
 *   - 'gita_canonical': literally appears in the verified standard-700 Bhagavad Gita (linked to exact BG-X.Y IDs).
 *   - 'puranic_tradition': traditional Ashtottara Shatanama / Bhagavata / Mahabharata lineage (never falsely claimed as a Gita verse).
 */

import type { LangText } from './gitaEncyclopedia';
import type { FactualProvenance } from './factualKnowledge';
import { normalizeBnNukta, normalizePhoneticVariants, normalizeQueryText } from './textNormalize';

export interface KrishnaSacredName {
  serial: number; // 1..108
  id: string;
  sanskrit: string;
  bengali: string;
  iast: string;
  meaning: LangText;
  provenance: FactualProvenance;
  verseIds: string[]; // Non-empty for gita_canonical, empty for puranic_tradition
  aliases: string[];
}

type RawName = [
  id: string,
  sanskrit: string,
  bengali: string,
  iast: string,
  meaningBn: string,
  meaningEn: string,
  meaningHi: string,
  provenance: FactualProvenance,
  verseIds: string[],
  aliases?: string[],
];

const RAW_108_NAMES: RawName[] = [
  // ── 1–48: Verified gita_canonical names & epithets in the standard-700 Bhagavad Gita ──
  ['krishna', 'कृष्ण', 'কৃষ্ণ', 'Kṛṣṇa', 'যিনি সকলকে আকর্ষণ করেন; অস্তিত্ব ও আনন্দের পরম রূপ', 'The All-Attractive One; embodiment of joy and existence', 'सबको आकर्षित करने वाले; अस्तित्व और आनंद के परम रूप', 'gita_canonical', ['BG-1.28', 'BG-5.1', 'BG-11.41', 'BG-18.78'], ['krisna', 'krishno', 'krsna']],
  ['keshava', 'केशव', 'কেশব', 'Keśava', 'সুন্দর কেশবিশিষ্ট, কেশী-বিনাশক ও আলোর উৎস', 'One with graceful hair; slayer of Keshi; radiant source', 'सुंदर केशवाले, केशी-नाशक और तेजस्वी', 'gita_canonical', ['BG-1.31', 'BG-2.54', 'BG-3.1', 'BG-10.14'], ['kesava', 'kesav', 'keshab', 'keshob']],
  ['hrishikesha', 'हृषीकेश', 'হৃষীকেশ', 'Hṛṣīkeśa', 'সকল ইন্দ্রিয় ও মনের অধিপতি', 'Master of the senses and mind', 'सभी इंद्रियों और मन के स्वामी', 'gita_canonical', ['BG-1.15', 'BG-1.20', 'BG-1.24', 'BG-2.10'], ['hrishikesh', 'hrisikesa', 'hreeshikesh']],
  ['madhusudana', 'मधुसूदन', 'মধুসূদন', 'Madhusūdana', 'মধু অসুরের বিনাশক; মোহ ও অহংকার দূরকারী', 'Slayer of Madhu; remover of stubborn delusion', 'मधु दैत्य के नाशक; मोह हरने वाले', 'gita_canonical', ['BG-1.35', 'BG-2.1', 'BG-2.4', 'BG-6.33'], ['madhusudan', 'modhusudon']],
  ['govinda', 'गोविन्द', 'গোবিন্দ', 'Govinda', 'ইন্দ্রিয়, ধরিত্রী ও প্রজ্ঞার রক্ষক ও আনন্দদাতা', 'Protector and joy-giver of earth, senses, and wisdom', 'इंद्रियों, पृथ्वी और ज्ञान के रक्षक', 'gita_canonical', ['BG-1.32', 'BG-2.9'], ['gobinda', 'gobindo', 'govind']],
  ['janardana', 'जनार्दन', 'জনার্দন', 'Janārdana', 'সকলের দুঃখ-দুর্দশা দূরকারী ও রক্ষক', 'Helper and protector whom all people turn to in distress', 'सभी के संकट दूर करने वाले रक्षक', 'gita_canonical', ['BG-1.36', 'BG-1.39', 'BG-3.1', 'BG-11.51'], ['janardan', 'jonardon']],
  ['achyuta', 'अच्युत', 'অচ্যুত', 'Acyuta', 'অবিচল ও চ্যুতিহীন; যিনি কখনো স্থিরতা থেকে সরে যান না', 'Unfailing and unshaken; never falling from steadiness', 'अविचल और अचूक; कभी स्थिरता से न गिरने वाले', 'gita_canonical', ['BG-1.21', 'BG-11.42', 'BG-18.73'], ['acyuta', 'achut', 'ochyut', 'ochut']],
  ['vasudeva', 'वासुदेव', 'বাসুদেব', 'Vāsudeva', 'সর্বত্র বিরাজমান পরম তত্ত্ব ও বসুদেব-নন্দন', 'Indwelling presence permeating all; son of Vasudeva', 'सर्वव्यापी परमतत्व एवं वसुदेव-नंदन', 'gita_canonical', ['BG-7.19', 'BG-10.37', 'BG-11.50', 'BG-18.74'], ['basudev', 'basudeb', 'vasudev']],
  ['yogeshwara', 'योगेश्वर', 'যোগেশ্বর', 'Yogeśvara', 'সকল যোগ, ভারসাম্য ও প্রজ্ঞার অধীশ্বর', 'Lord of Yoga, harmony, and steady wisdom', 'समस्त योग, संतुलन और विवेक के स्वामी', 'gita_canonical', ['BG-11.4', 'BG-11.9', 'BG-18.75', 'BG-18.78'], ['yogeshwar', 'jogeshwar', 'yogesvara']],
  ['purushottama', 'पुरुषोत्तम', 'পুরুষোত্তম', 'Puruṣottama', 'ক্ষর ও অক্ষরের অতীত শ্রেষ্ঠ পূর্ণতা', 'Supreme Person beyond changing and unchanging realms', 'क्षर और अक्षर से परे परम पूर्ण पुरुष', 'gita_canonical', ['BG-8.1', 'BG-10.15', 'BG-11.3', 'BG-15.18'], ['purushottam', 'purusottama']],
  ['jagannivasa', 'जगन्निवास', 'জগন্নিবাস', 'Jagannivāsa', 'সমগ্র জগতের আশ্রয়স্থল', 'Refuge and home of the entire universe', 'संपूर्ण जगत के परम आश्रय', 'gita_canonical', ['BG-11.25', 'BG-11.37', 'BG-11.45'], ['jogonnibas', 'jagannivas']],
  ['madhava', 'माधव', 'মাধব', 'Mādhava', 'বিদ্যা ও মঙ্গলের (লক্ষ্মীর) অধিপতি', 'Lord of grace, wisdom, and true fortune', 'विद्या, सौभाग्य और कल्याण के स्वामी', 'gita_canonical', ['BG-1.14', 'BG-1.37'], ['madhob', 'madhav']],
  ['varshneya', 'वार्ष्णेय', 'বার্ষ্ণেয়', 'Vārṣṇeya', 'বৃষ্ণি বংশের উজ্জ্বল প্রতিনিধি', 'Noble descendant of the Vrishni lineage', 'वृष्णि वंश के उज्ज्वल प्रतिनिधि', 'gita_canonical', ['BG-1.41', 'BG-3.36'], ['barsneya', 'varshney']],
  ['kamalapatraksha', 'कमलपत्राक्ष', 'কমলপত্রাক্ষ', 'Kamalapatrākṣa', 'পদ্মপাপড়ির মতো প্রশান্ত ও করুণাময় চোখবিশিষ্ট', 'One with serene eyes like lotus petals', 'कमल-दल जैसे शांत और करुणामय नेत्रों वाले', 'gita_canonical', ['BG-11.2'], ['kamalapatraksa']],
  ['parameshvara', 'परमेश्वर', 'পরমেশ্বর', 'Parameśvara', 'সমস্ত শক্তির সর্বোচ্চ অধিপতি', 'Supreme guiding order across all beings', 'समस्त शक्तियों के परम स्वामी', 'gita_canonical', ['BG-11.3', 'BG-13.27'], ['parameshwar', 'paromeshor']],
  ['mahayogeshvara', 'महायोगेश्वर', 'মহাযোগেশ্বর', 'Mahāyogeśvara', 'মহাযোগের পরম অধীশ্বর', 'Great Master of Supreme Yoga', 'महायोग के परम स्वामी', 'gita_canonical', ['BG-11.9'], ['mahayogeshwar']],
  ['hari', 'हरि', 'হরি', 'Hari', 'যিনি অজ্ঞান, ভয় ও তাপ হরণ করেন', 'One who gently lifts away sorrow and ignorance', 'अज्ञान, भय और ताप हरने वाले', 'gita_canonical', ['BG-11.9'], ['hori']],
  ['vishnu', 'विष्णु', 'বিষ্ণু', 'Viṣṇu', 'সর্বব্যাপী, যিনি সমগ্র সৃষ্টিতে পরিব্যাপ্ত', 'The all-pervading sustainer of the cosmos', 'सर्वव्यापी और सृष्टि के पालक', 'gita_canonical', ['BG-10.21'], ['bishnu', 'visnu']],
  ['ananta', 'अनन्त', 'অনন্ত', 'Ananta', 'সীমাহীন, যাঁর কোনো আদি বা অন্ত নেই', 'Limitless and infinite without end', 'सीमाहीन, जिनका कोई अंत नहीं', 'gita_canonical', ['BG-11.37', 'BG-11.40'], ['ononto', 'anant']],
  ['anantarupa', 'अनन्तरूप', 'অনন্তরূপ', 'Anantarūpa', 'অসংখ্য ও অসীম রূপধারী', 'One who manifests in boundless forms', 'असंख्य और असीम रूपों वाले', 'gita_canonical', ['BG-11.16', 'BG-11.38'], ['onontorup']],
  ['devesha', 'देवेश', 'দেবেশ', 'Deveśa', 'সমস্ত দেবতা ও শক্তির ঈশ্বর', 'Lord of all luminous powers', 'समस्त देवताओं और शक्तियों के स्वामी', 'gita_canonical', ['BG-11.25', 'BG-11.37', 'BG-11.45'], ['devesh', 'debesh']],
  ['jagatpati', 'जगत्पति', 'জগৎপতি', 'Jagatpati', 'সমগ্র বিশ্বব্রহ্মাণ্ডের পালক ও অধিপতি', 'Guardian and sovereign of the whole world', 'संपूर्ण जगत के स्वामी और पालक', 'gita_canonical', ['BG-10.15'], ['jogotpoti']],
  ['bhutesha', 'भूतेश', 'ভূতেশ', 'Bhūteśa', 'সকল প্রাণীর অন্তরস্থ অধিপতি', 'Lord of all living beings', 'समस्त प्राणियों के स्वामी', 'gita_canonical', ['BG-10.15'], ['bhutesh']],
  ['bhutabhavana', 'भूतभावन', 'ভূতভাবন', 'Bhūtabhāvana', 'সকল জীব ও সৃষ্টির উৎস ও সৃষ্টিকর্তা', 'Source and origin of all beings', 'सभी प्राणियों के उद्गम और पोषक', 'gita_canonical', ['BG-10.15'], []],
  ['devadeva', 'देवदेव', 'দেবদেব', 'Devadeva', 'সকল দেবতার আরাধ্য পরম দেবতা', 'Supreme Lord revered by all divine beings', 'देवताओं के भी परम आराध्य', 'gita_canonical', ['BG-10.15'], ['debdeb']],
  ['vishveshvara', 'विश्वेश्वर', 'বিশ্বেশ্বর', 'Viśveśvara', 'সমগ্র বিশ্বের অধীশ্বর', 'Lord of the entire universe', 'संपूर्ण विश्व के स्वामी', 'gita_canonical', ['BG-11.16'], ['bishweshor', 'vishveshwar']],
  ['vishvarupa', 'विश्वरूप', 'বিশ্বরূপ', 'Viśvarūpa', 'যাঁর মধ্যে সমগ্র বিশ্ব বিরাজমান', 'One whose form encompasses the entire cosmos', 'जिनमें समस्त ब्रह्मांड समाहित है', 'gita_canonical', ['BG-11.16'], ['bishworup', 'vishwarupa']],
  ['vishvamurti', 'विश्वमूर्ति', 'বিশ্বমূর্তি', 'Viśvamūrti', 'সমগ্র বিশ্বই যাঁর প্রকাশ', 'One whose manifestation is the universe itself', 'संपूर्ण विश्व जिनका स्वरूप है', 'gita_canonical', ['BG-11.46'], ['bishwomurti']],
  ['sahasrabahu', 'सहस्रबाहो', 'সহস্রবাহু', 'Sahasrabāhu', 'অগণিত বাহুবিশিষ্ট — সর্বব্যাপী কর্মশক্তি', 'Thousand-armed — limitless capacity to uphold', 'सहस्र भुजाओं वाले — अनंत कर्मशक्ति', 'gita_canonical', ['BG-11.46'], ['sohosrobahu']],
  ['yadava', 'यादव', 'যাদব', 'Yādava', 'যদুবংশের গৌরব ও আলোকবর্তিকা', 'Jewel of the Yadu lineage', 'यदुवंश के गौरव', 'gita_canonical', ['BG-11.41'], ['jadob', 'yadav']],
  ['sakha', 'सखा', 'সখা', 'Sakha', 'সকল হৃদয়ের চিরন্তন ও নিঃস্বার্থ বন্ধু', 'Eternal, compassionate friend of the seeker', 'हृदय के चिरंतन और निःस्वार्थ मित्र', 'gita_canonical', ['BG-11.41', 'BG-11.44'], ['sokha']],
  ['suhrit', 'सुहृत्', 'সুহৃৎ', 'Suhṛt', 'কোনো প্রতিদান ছাড়াই সকলের প্রকৃত হিতৈষী', 'Well-wisher of every being without expectation', 'बिना स्वार्थ सबका हित चाहने वाले', 'gita_canonical', ['BG-5.29', 'BG-9.18'], ['suhrita', 'suhrid']],
  ['maheshvara', 'महेश्वर', 'মহেশ্বর', 'Maheśvara', 'সকল লোকের মহান অধিপতি', 'Great Lord of all realms', 'समस्त लोकों के महान स्वामी', 'gita_canonical', ['BG-5.29', 'BG-9.11', 'BG-13.22'], ['maheshwar', 'moheshwor']],
  ['paramatma', 'परमात्मा', 'পরমাত্মা', 'Paramātmā', 'সকল হৃদয়ে অধিষ্ঠিত পরম চৈতন্য', 'Supreme Self abiding within every heart', 'हर हृदय में स्थित परम चेतना', 'gita_canonical', ['BG-13.22', 'BG-15.17'], ['poromatma']],
  ['adideva', 'आदिदेव', 'আদিদেব', 'Ādideva', 'সকল সৃষ্টির আদিমতম উৎস', 'Primal Lord before all beginnings', 'सृष्टि से पूर्व विद्यमान आदिदेव', 'gita_canonical', ['BG-10.12', 'BG-11.38'], ['adideb']],
  ['aja', 'अज', 'অজ', 'Aja', 'অজন্মা — জন্ম ও মৃত্যুর অতীত', 'The Unborn, beyond birth and decay', 'अजन्मा — जन्म और मृत्यु से परे', 'gita_canonical', ['BG-10.12'], ['ojo']],
  ['vibhu', 'विभु', 'বিভু', 'Vibhu', 'সর্বব্যাপী ও পরিপূর্ণ শক্তিমান', 'All-pervading and sovereign', 'सर्वव्यापी और समर्थ', 'gita_canonical', ['BG-5.15', 'BG-10.12'], ['bibhu']],
  ['shashvata', 'शाश्वत', 'শাশ্বত', 'Śāśvata', 'চিরন্তন ও অপরিবর্তনীয় সত্য', 'Eternal and unchanging', 'चिरंतन और अविनाशी सत्य', 'gita_canonical', ['BG-10.12', 'BG-11.18'], ['shashwata', 'shashoto']],
  ['sanatana', 'सनातन', 'সনাতন', 'Sanātana', 'অনাদি ও চিরস্থায়ী ধর্মসত্তা', 'Timeless and everlasting', 'अनादि और सदा रहने वाले', 'gita_canonical', ['BG-11.18'], ['sonaton']],
  ['akshara', 'अक्षर', 'অক্ষর', 'Akṣara', 'অবিনশ্বর — যাঁর কখনো ক্ষয় নেই', 'Imperishable and undecaying', 'अविनाशी — जिनका कभी क्षय नहीं होता', 'gita_canonical', ['BG-11.18', 'BG-11.37'], ['okshor', 'akshar']],
  ['avyaya', 'अव्यय', 'অব্যয়', 'Avyaya', 'অপরিবর্তনীয় ও অক্ষয়', 'Immutable and inexhaustible', 'अपरिवर्तनीय और अक्षय', 'gita_canonical', ['BG-11.18', 'BG-15.17'], ['obboy']],
  ['sakshi', 'साक्षी', 'সাক্ষী', 'Sākṣī', 'সকল কর্ম ও ভাবনার নীরব দ্রষ্টা', 'Silent witness of all actions and thoughts', 'सभी कर्मों और विचारों के शांत द्रष्टा', 'gita_canonical', ['BG-9.18'], ['shakkhi', 'sakhi']],
  ['bharta', 'भर्ता', 'ভর্তা', 'Bhartā', 'সমগ্র সৃষ্টির ধারক ও প্রতিপালক', 'Sustainer and upholder of all existence', 'संपूर्ण सृष्टि के धारक और पोषक', 'gita_canonical', ['BG-9.18', 'BG-13.22'], ['bhorta']],
  ['prabhu', 'प्रभु', 'প্রভু', 'Prabhu', 'পরম অধিপতি ও চালকশক্তি', 'Sovereign Lord and guiding presence', 'परम स्वामी और मार्गदर्शक', 'gita_canonical', ['BG-5.14', 'BG-9.18', 'BG-9.24'], ['probhu']],
  ['sharanam', 'शरणम्', 'শরণম্', 'Śaraṇam', 'ভয় ও শোকের মুহূর্তে নিরাপদ আশ্রয়', 'Safe refuge and shelter in times of fear', 'भय और शोक में सुरक्षित आश्रय', 'gita_canonical', ['BG-9.18', 'BG-18.66'], ['sharan', 'shoron']],
  ['prabhava', 'प्रभव', 'প্রভব', 'Prabhava', 'সমগ্র জগতের উৎপত্তিস্থল', 'Origin from whom all creation arises', 'समस्त सृष्टि के उद्गम', 'gita_canonical', ['BG-9.18'], ['probhob']],
  ['aprameya', 'अप्रमेय', 'অপ্রমেয়', 'Aprameya', 'যাঁকে কোনো সীমিত মাপকাঠিতে মাপা যায় না', 'Immeasurable beyond finite thought', 'असीमित, जिन्हें मापा नहीं जा सकता', 'gita_canonical', ['BG-11.42'], ['opromeyo']],
  ['dhata', 'धाता', 'ধাতা', 'Dhātā', 'সকল কর্মফল ও শৃঙ্খলার বিধাতা', 'Dispenser of order and balance across creation', 'सृष्टि व्यवस्था और कर्मफल के विधाता', 'gita_canonical', ['BG-8.9', 'BG-9.17'], ['dhatri']],

  // ── 49–108: Traditional Ashtottara Shatanama / Puranic & Mahabharata lineage ──
  ['gopala', 'गोपाल', 'গোপাল', 'Gopāla', 'গো-পালক ও সকল ইন্দ্রিয়ের রক্ষক', 'Protector of cows, nature, and the senses', 'गौओं, प्रकृति और इंद्रियों के रक्षक', 'puranic_tradition', [], ['gopal']],
  ['nandakumara', 'नन्दकुमार', 'নন্দকুমার', 'Nandakumāra', 'নন্দ মহারাজের প্রিয় পুত্র', 'Beloved son of Nanda Maharaj', 'नंद महाराज के प्रिय पुत्र', 'puranic_tradition', [], ['nandakumar']],
  ['devakinandana', 'देवकीनन्दन', 'দেবকীনন্দন', 'Devakīnandana', 'মাতা দেবকীর আনন্দদায়ক পুত্র', 'Beloved son who brings joy to Devaki', 'माता देवकी के आनंददाता पुत्र', 'puranic_tradition', [], ['debokinondon']],
  ['yashodanandana', 'यशोदानन्दन', 'যশোদানন্দন', 'Yaśodānandana', 'মাতা যশোদার স্নেহের ধন', 'Darling child of Mother Yashoda', 'माता यशोदा के स्नेहिल पुत्र', 'puranic_tradition', [], ['jashodanandan']],
  ['damodara', 'दामोदर', 'দামোদর', 'Dāmodara', 'যাঁর উদর ভালোবাসার রজ্জুতে বাঁধা', 'Bound gently by pure maternal love', 'जो प्रेम की डोरी से बँधे हैं', 'puranic_tradition', [], ['damodar']],
  ['mukunda', 'मुकुन्द', 'মুকুন্দ', 'Mukunda', 'যিনি অজ্ঞান থেকে মুক্তি ও আনন্দ দান করেন', 'Bestower of inner freedom and grace', 'मुक्ति और आनंद देने वाले', 'puranic_tradition', [], ['mukund', 'mukundo']],
  ['murari', 'मुरारि', 'মুরারি', 'Murāri', 'মুর অসুরের বিনাশক; অভ্যন্তরীণ অশুভ দূরকারী', 'Slayer of Mura; dispeller of inner negativity', 'मुर दैत्य के नाशक; अशुभ हरने वाले', 'puranic_tradition', [], ['morari']],
  ['muralidhara', 'मुरलीधर', 'মুরলীধর', 'Muralīdhara', 'বাঁশিধারী — সুর ও প্রশান্তির প্রতীক', 'Flute-bearer symbolizing harmony and joy', 'बाँसुरी धारण करने वाले — मधुर संगीत के प्रतीक', 'puranic_tradition', [], ['muralidhar', 'morolidhor']],
  ['vanshidhara', 'वंशीधर', 'বংশীধর', 'Vaṃśīdhara', 'যাঁর বংশীধ্বনি মনকে শান্ত ও একমুখী করে', 'Holder of the flute calling hearts to peace', 'जिनकी वंशी मन को शांत करती है', 'puranic_tradition', [], ['bansidhar', 'bonshidhor']],
  ['shyamasundara', 'श्यामसुन्दर', 'শ্যামসুন্দর', 'Śyāmasundara', 'নবঘনের মতো শ্যামবর্ণ ও অতুলনীয় সুন্দর', 'Dark-hued like a raincloud and radiantly graceful', 'नवीन मेघ जैसे श्यामवर्ण और परम सुंदर', 'puranic_tradition', [], ['shyamsundar', 'shamsundor']],
  ['ghanashyama', 'घनश्याम', 'ঘনশ্যাম', 'Ghanaśyāma', 'বর্ষার মেঘের মতো শীতল ও শ্যামল', 'Cool and soothing like monsoon clouds', 'वर्षा के मेघ समान शीतल और श्यामल', 'puranic_tradition', [], ['ghonoshaym', 'ghanshyam']],
  ['nandalala', 'नन्दलाल', 'নন্দলাল', 'Nandalāla', 'ব্রজের আদরের নন্দনন্দন', 'Cherished child of Nanda’s household', 'ब्रज के दुलारे नंदलाल', 'puranic_tradition', [], ['nandolal']],
  ['gopinatha', 'गोपीनाथ', 'গোপীনাথ', 'Gopīnātha', 'ভক্ত গোপীদের হৃদয়ের অধীশ্বর', 'Lord of the devoted Gopis’ hearts', 'भक्त गोपियों के हृदयनाथ', 'puranic_tradition', [], ['gopinath']],
  ['gopijanavallabha', 'गोपीजनवल्लभ', 'গোপীজনবল্লভ', 'Gopījanavallabha', 'সরল ও নিঃস্বার্থ ভক্তদের পরম প্রিয়', 'Dear to all simple, selfless devotees', 'सरल और निश्छल भक्तों के परम प्रिय', 'puranic_tradition', [], []],
  ['giridhara', 'गिरिधर', 'গিরিধর', 'Giridhara', 'যিনি গোবর্ধন পর্বত ধারণ করে সকলকে রক্ষা করেন', 'Lifter of Govardhana hill in shelter of all', 'गोवर्धन पर्वत उठाकर रक्षा करने वाले', 'puranic_tradition', [], ['giridhar', 'giridhor']],
  ['govardhanadhara', 'गोवर्धनधर', 'গোবর্ধনধর', 'Govardhanadhara', 'প্রাকৃতিক দুর্যোগে আশ্রয়দাতা গোবর্ধনধারী', 'Upholder of Mount Govardhana', 'गोवर्धन को धारण करने वाले रक्षक', 'puranic_tradition', [], ['gobordhondhor']],
  ['radhavallabha', 'राधावल्लभ', 'রাধাবল্লভ', 'Rādhāvallabha', 'রাধার পরম প্রিয় ও নিঃস্বার্থ প্রেমের প্রতীক', 'Beloved of Radha; emblem of pure devotion', 'राधाजी के परम प्रिय और निश्छल प्रेम के प्रतीक', 'puranic_tradition', [], ['radhaballav']],
  ['radhakanta', 'राधाकान्त', 'রাধাকান্ত', 'Rādhākānta', 'শ্রীরাধার প্রাণেশ্বর', 'Lord of Radha’s pure devotion', 'श्रीराधा के प्राणनाथ', 'puranic_tradition', [], ['radhakant']],
  ['radharamana', 'राधारमण', 'রাধারমণ', 'Rādhāramaṇa', 'যিনি ভক্তহৃদয়ের আনন্দবিধান করেন', 'One who delights pure loving hearts', 'भक्तों के हृदय को आनंदित करने वाले', 'puranic_tradition', [], ['radharomon']],
  ['bankebihari', 'बांकेबिहारी', 'বাঁকেবিহারী', 'Bāṅkebihārī', 'ত্রিভঙ্গ ভঙ্গিমায় আনন্দময় বিহারকারী', 'Graceful Lord standing in three-fold poise', 'त्रिभंग मुद्रा में आनंदमयी विहार करने वाले', 'puranic_tradition', [], ['bankebihari']],
  ['dvarakadhisha', 'द्वारकाधीश', 'দ্বারকাধীশ', 'Dvārakādhīśa', 'দ্বারকা নগরীর ধর্মপরায়ণ অধিপতি', 'Righteous sovereign of Dwaraka', 'द्वारका नगरी के धर्मनिष्ठ स्वामी', 'puranic_tradition', [], ['dwarkadish', 'dwarkadhish']],
  ['dvarakanatha', 'द्वारकानाथ', 'দ্বারকানাথ', 'Dvārakānātha', 'দ্বারকার রক্ষক ও নাথ', 'Protector and Lord of Dwaraka', 'द्वारका के रक्षक और नाथ', 'puranic_tradition', [], ['dwarkanath']],
  ['parthasarathi', 'पार्थसारथि', 'পার্থসারথি', 'Pārthasārathi', 'অর্জুনের (পার্থের) রথ ও বিবেকের সারথি', 'Charioteer of Arjuna and of discernment', 'अर्जुन (पार्थ) के रथ और विवेक के सारथि', 'puranic_tradition', [], ['parthosarothi', 'parthasarathy']],
  ['jagannatha', 'जगन्नाथ', 'জগন্নাথ', 'Jagannātha', 'সমগ্র বিশ্বের করুণাময় নাথ', 'Lord of the entire universe', 'संपूर्ण जगत के करुणामय नाथ', 'puranic_tradition', [], ['jagannath', 'jogonnath']],
  ['narayana', 'नारायण', 'নারায়ণ', 'Nārāyaṇa', 'সমগ্র জীবের চিরন্তন আশ্রয়স্থল', 'Eternal resting place of all beings', 'सभी प्राणियों के अंतिम आश्रय', 'puranic_tradition', [], ['narayan', 'narayon']],
  ['sridhara', 'श्रीधर', 'শ্রীধর', 'Śrīdhara', 'যিনি শ্রী বা মঙ্গল-সম্পদকে হৃদয়ে ধারণ করেন', 'Bearer of auspiciousness and grace', 'श्री और मंगल को धारण करने वाले', 'puranic_tradition', [], ['shridhar', 'sridhor']],
  ['padmanabha', 'पद्मनाभ', 'পদ্মনাভ', 'Padmanābha', 'যাঁর নাভি থেকে সৃষ্টির পদ্ম বিকশিত', 'One from whose navel blooms the cosmic lotus', 'जिनकी नाभि से सृष्टि का कमल प्रकट हुआ', 'puranic_tradition', [], ['podmonabh']],
  ['trivikrama', 'त्रिविक्रम', 'ত্রিবিক্রম', 'Trivikrama', 'তিন পদক্ষেপে ত্রিভুবন অতিক্রমকারী', 'One who spans all three realms in three strides', 'तीन पगों में तीनों लोक नापने वाले', 'puranic_tradition', [], ['tribikrom']],
  ['pundarikaksha', 'पुण्डरीकाक्ष', 'পুণ্ডরীকাক্ষ', 'Puṇḍarīkākṣa', 'শ্বেতপদ্মের মতো পবিত্র নেত্রবিশিষ্ট', 'One with eyes pure as white lotuses', 'श्वेत कमल जैसे पवित्र नेत्रों वाले', 'puranic_tradition', [], ['pundorikaksho']],
  ['chakradhara', 'चक्रधर', 'চক্রধর', 'Cakradhara', 'সুদর্শন চক্রধারী — ধর্ম ও সময়ের রক্ষক', 'Holder of the Sudarshana discus upholding order', 'सुदर्शन चक्र धारण करने वाले धर्मरक्षक', 'puranic_tradition', [], ['chokrodhor', 'chakradhar']],
  ['shankhapani', 'शङ्खपाणि', 'শঙ্খপাণি', 'Śaṅkhapāṇi', 'পবিত্র শঙ্খধারী — জাগরণের প্রতীক', 'Conch-bearer symbolizing spiritual awakening', 'पवित्र शंख धारण करने वाले', 'puranic_tradition', [], ['shonkhopani']],
  ['gadadhara', 'गदाधर', 'গদাধর', 'Gadādhara', 'কৌমোদকী গদাধারী — শক্তির সংরক্ষক', 'Mace-bearer upholding moral strength', 'गदा धारण करने वाले बल और न्याय के प्रतीक', 'puranic_tradition', [], ['godadhor']],
  ['pitambara', 'पीताम्बर', 'পীতাম্বর', 'Pītāmbara', 'উজ্জ্বল পীতবস্ত্রধারী — পবিত্রতা ও আলোর প্রতীক', 'Clad in radiant golden-yellow silk', 'तेजस्वी पीले वस्त्र धारण करने वाले', 'puranic_tradition', [], ['pitambor', 'pitambar']],
  ['vanamali', 'वनमाली', 'বনমালী', 'Vanamālī', 'বনফুলের মালা পরিহিত প্রকৃতিপ্রেমী', 'Garlanded in fragrant forest wildflowers', 'वनपुष्पों की माला धारण करने वाले', 'puranic_tradition', [], ['bonomali', 'banamali']],
  ['garudadhvaja', 'गरुडध्वज', 'গরুড়ধ্বজ', 'Garuḍadhvaja', 'যাঁর রথধ্বজায় গরুড়ের চিহ্ন বিরাজমান', 'One whose banner bears Garuda', 'जिनके ध्वज पर गरुड़ का चिह्न है', 'puranic_tradition', [], ['gorurdhwoj']],
  ['chaturbhuja', 'चतुर्भुज', 'চতুর্ভুজ', 'Caturbhuja', 'চার বাহুধারী দিব্য বিষ্ণুরূপ', 'Four-armed divine form of fullness', 'चार भुजाओं वाले दिव्य स्वरूप', 'puranic_tradition', [], ['choturbhuj']],
  ['sripati', 'श्रीपति', 'শ্রীপতি', 'Śrīpati', 'মঙ্গল ও সমৃদ্ধির অধিপতি', 'Lord of auspiciousness and abundance', 'मंगल और समृद्धि के स्वामी', 'puranic_tradition', [], ['shripati']],
  ['lakshmipati', 'लक्ष्मीपति', 'লক্ষ্মীপতি', 'Lakṣmīpati', 'সৌভাগ্য ও শুদ্ধতার (লক্ষ্মীর) অধিপতি', 'Consort of Lakshmi, goddess of wellbeing', 'लक्ष्मी और शुभता के स्वामी', 'puranic_tradition', [], ['lokkhipoti']],
  ['ramapati', 'रमापति', 'রমাপতি', 'Ramāpati', 'রমার (লক্ষ্মীর) নাথ ও কল্যাণদাতা', 'Lord of Ramaa (Lakshmi) and harmony', 'रमा (लक्ष्मी) के नाथ और कल्याणदाता', 'puranic_tradition', [], ['romapoti']],
  ['shauri', 'शौरि', 'শৌরি', 'Śauri', 'শূরসেন বংশজাত পরাক্রমী প্রতিনিধি', 'Valiant descendant of the Shurasena clan', 'शूरसेन कुल के पराक्रमी प्रतिनिधि', 'puranic_tradition', [], ['shouri']],
  ['vrindavanabihari', 'वृन्दावनबिहारी', 'বৃন্দাবনবিহারী', 'Vṛndāvanabihārī', 'বৃন্দাবনের প্রশান্ত কুঞ্জে বিহারকারী', 'One who delights in the serenity of Vrindavan', 'वृंदावन की शांत कुंजों में विहार करने वाले', 'puranic_tradition', [], ['brindabonbihari']],
  ['vrajamohana', 'ब्रजमोहन', 'ব্রজমোহন', 'Vrajamohana', 'ব্রজভূমির হৃদয় হরণকারী', 'Enchanter of the hearts of Vraja', 'ब्रजभूमि के मन मोहने वाले', 'puranic_tradition', [], ['brojomohon']],
  ['manamohana', 'मनमोहन', 'মনমোহন', 'Manamohana', 'শান্ত সৌন্দর্য ও করুণায় মন আকর্ষণকারী', 'Gentle captivator of the restless mind', 'करुणा और सौंदर्य से मन मोहने वाले', 'puranic_tradition', [], ['monomohon', 'manmohan']],
  ['madanamohana', 'मदनमोहन', 'মদনমোহন', 'Madanamohana', 'যাঁর সৌন্দর্য ও শান্তি কামনারও অতীত', 'Beauty so pure it transcends craving itself', 'जिनका सौंदर्य कामना से भी परे है', 'puranic_tradition', [], ['modonmohon']],
  ['jagadguru', 'जगद्गुरु', 'জগদ্গুরু', 'Jagadguru', 'সমগ্র বিশ্বের পরম আধ্যাত্মিক শিক্ষক', 'Teacher of wisdom to the entire world', 'संपूर्ण जगत के परम गुरु', 'puranic_tradition', [], ['jogodguru']],
  ['karunasagara', 'करुणासागर', 'করুণাসাগর', 'Karuṇāsāgara', 'দয়া ও মমতার অসীম সাগর', 'Boundless ocean of compassion', 'दया और करुणा के असीम सागर', 'puranic_tradition', [], ['korunasagor']],
  ['dayanidhi', 'दयानिधि', 'দয়ানিধি', 'Dayānidhi', 'করুণা ও ক্ষমার অক্ষয় ভাণ্ডার', 'Treasury of mercy and gentleness', 'दया और क्षमा के अक्षय भंडार', 'puranic_tradition', [], ['doyanidhi']],
  ['bhaktavatsala', 'भक्तवत्सल', 'ভক্তবৎসল', 'Bhaktavatsala', 'সত্যনিষ্ঠ ভক্তদের প্রতি স্নেহশীল ও রক্ষাকর্তা', 'Affectionate and tender toward sincere devotees', 'सच्चे भक्तों पर स्नेह रखने वाले', 'puranic_tradition', [], ['bhoktobotsol']],
  ['dinabandhu', 'दीनबन्धु', 'দীনবন্ধু', 'Dīnabandhu', 'দুঃখী, অসহায় ও ভেঙে পড়া মানুষের বন্ধু', 'True friend to the humble and struggling', 'दुखी और असहाय लोगों के सच्चे बंधु', 'puranic_tradition', [], ['dinobondhu']],
  ['asharanasharana', 'अशरणशरण', 'অশরণশরণ', 'Aśaraṇaśaraṇa', 'যার কোনো আশ্রয় নেই, তাঁর পরম আশ্রয়', 'Refuge for those who feel shelterless', 'बेसहारा लोगों का परम आश्रय', 'puranic_tradition', [], []],
  ['satchidananda', 'सच्चिदानन्द', 'সচ্চিদানন্দ', 'Saccidānanda', 'সৎ, চিৎ ও আনন্দের অখণ্ড স্বরূপ', 'Pure existence, consciousness, and bliss', 'सत्, चित् और आनंद का अखंड रूप', 'puranic_tradition', [], ['sachidananda', 'socchidanondo']],
  ['jyotirmaya', 'ज्योतिर्मय', 'জ্যোতির্ময়', 'Jyotirmaya', 'অন্তরের অন্ধকার দূরকারী চিরন্তন আলো', 'Radiant light dispelling inner darkness', 'भीतर का अंधकार दूर करने वाला प्रकाश', 'puranic_tradition', [], ['jyotirmoy']],
  ['vishvambhara', 'विश्वम्भर', 'বিশ্বম্ভর', 'Viśvambhara', 'যিনি সমগ্র বিশ্বকে ধারণ ও পোষণ করেন', 'Nourisher who supports the entire universe', 'संपूर्ण विश्व का भरण-पोषण करने वाले', 'puranic_tradition', [], ['bishwombhor']],
  ['vishvanatha', 'विश्वनाथ', 'বিশ্বনাথ', 'Viśvanātha', 'সমগ্র বিশ্বের করুণাময় অভিভাবক', 'Guardian Lord of all existence', 'संपूर्ण विश्व के स्वामी और अभिभावक', 'puranic_tradition', [], ['bishwonath']],
  ['anandamurti', 'आनन्दमूर्ति', 'আনন্দমূর্তি', 'Ānandamūrti', 'অমলিন প্রশান্তি ও আনন্দের মূর্ত প্রতীক', 'Living embodiment of serene joy', 'शांत और निर्मल आनंद के स्वरूप', 'puranic_tradition', [], ['anandomurti']],
  ['navanitachora', 'नवनीतचोर', 'নবনীতচোর', 'Navanītacora', 'ভক্তের কোমল হৃদয়-নবনীত হরণকারী শিশু', 'Playful stealer of butter and pure hearts', 'माखन और भक्तों के कोमल मन को हरने वाले', 'puranic_tradition', [], ['nobonitchor']],
  ['kaliyadamana', 'कालियदमन', 'কালিয়দমন', 'Kāliya-damana', 'কালিয় নাগের বিষ দূরকারী — মনের বিষ প্রশমনকারী', 'Subduer of Kaliya; healer of toxic pride', 'कालिय नाग का मद दूर करने वाले', 'puranic_tradition', [], ['kaliyadomon']],
  ['putanajit', 'पूतनाजित्', 'পূতনাজিৎ', 'Pūtanājit', 'শৈশবেই ছদ্মবেশী অশুভ শক্তির বিজয়ী', 'Conqueror of disguised harm even in infancy', 'बाल्यावस्था में ही छल को पराजित करने वाले', 'puranic_tradition', [], []],
  ['kamsari', 'कंसारि', 'কংসারি', 'Kaṃsāri', 'অত্যাচারী কংসের বিনাশক; ন্যায়ের প্রতিষ্ঠাতা', 'Slayer of tyranny and restorer of fairness', 'अन्यायी कंस के नाशक और न्याय संस्थापक', 'puranic_tradition', [], ['kongsari', 'kansari']],
  ['ranachoda', 'रणछोड़', 'রণছোড়', 'Raṇachoḍa', 'অকারণ রক্তপাত এড়াতে প্রজ্ঞাময় কৌশল অবলম্বনকারী', 'One who wisely steps back to spare needless harm', 'अनावश्यक हिंसा टालने हेतु विवेकपूर्ण मार्ग चुनने वाले', 'puranic_tradition', [], ['ronochor', 'ranchhod']],
];

export const KRISHNA_108_NAMES: readonly KrishnaSacredName[] = RAW_108_NAMES.map(
  ([id, sanskrit, bengali, iast, bn, en, hi, provenance, verseIds, aliases], idx) => ({
    serial: idx + 1,
    id,
    sanskrit,
    bengali,
    iast,
    meaning: { bn, en, hi },
    provenance,
    verseIds,
    aliases: aliases ?? [],
  })
);

export const KRISHNA_108_STATS = {
  total: KRISHNA_108_NAMES.length,
  gitaCanonical: KRISHNA_108_NAMES.filter((n) => n.provenance === 'gita_canonical').length,
  puranicTradition: KRISHNA_108_NAMES.filter((n) => n.provenance === 'puranic_tradition').length,
};

/** Detects queries asking for the full 108 Sacred Names list (Ashtottara Shatanama). */
export function is108NamesListQuery(raw: string): boolean {
  const clean = normalizeBnNukta(raw).toLowerCase();
  const phon = normalizePhoneticVariants(raw);
  if (/(অষ্টোত্তর|শতনাম|ashtottara|shatanama|अष्टोत्तर|शतनाम)/.test(clean)) return true;
  const has108 = /(108|১০৮|१०८|একশো আট|একশ আট|eksho at|ekso aat|one hundred eight)/.test(clean) || /\b108\b/.test(phon);
  const hasNameWord = /(নাম|nam|name|names|नाम|नामे|नामावली)/.test(clean) || /(নাম|nam|names)/.test(phon);
  return has108 && hasNameWord;
}

/** Matches a single sacred name lookup (e.g., "কেশব নামের অর্থ কী?", "অচ্যুত মানে কী?"). */
export function matchSingleKrishnaName(raw: string): KrishnaSacredName | null {
  const clean = normalizeBnNukta(raw).toLowerCase();
  const norm = normalizeQueryText(clean);
  const asksMeaning =
    /(অর্থ|মানে|কেন|বলা হয়|বলা হয়|meaning|mean|why is|why called|called|what is|अर्थ|मतलब|क्यों कहा|क्यों कहते)/.test(clean);
  if (!asksMeaning) return null;

  // Prefer longer exact matches first (e.g. "মহাযোগेश्वर" before "যোগেশ্বর")
  const ordered = [...KRISHNA_108_NAMES].sort((a, b) => b.bengali.length - a.bengali.length);
  for (const entry of ordered) {
    if (entry.id === 'krishna' || entry.id === 'hari' || entry.id === 'aja' || entry.id === 'sakha') {
      // Avoid accidental generic collision unless explicitly asking "নামের অর্থ"
      const explicitNameAsk = /(নামের অর্থ|নামটির অর্থ|name meaning|meaning of the name|नाम का अर्थ)/.test(clean);
      if (!explicitNameAsk) continue;
    }
    const candidates = [
      entry.bengali.toLowerCase(),
      entry.sanskrit.toLowerCase(),
      entry.iast.toLowerCase().replace(/[^a-z]/g, ''),
      entry.id.toLowerCase(),
      ...entry.aliases.map((a) => a.toLowerCase()),
    ];
    for (const c of candidates) {
      if (c.length < 3) continue;
      if (c.match(/^[a-z]+$/)) {
        const re = new RegExp(`\\b${c}\\b`);
        if (re.test(norm)) return entry;
      } else if (clean.includes(c)) {
        return entry;
      }
    }
  }
  return null;
}
