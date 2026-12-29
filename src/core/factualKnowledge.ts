/**
 * GitaClarity AI — Verified Factual Q&A Module (Zero External APIs)
 * Every entry carries explicit provenance so canonical Bhagavad Gita facts
 * are NEVER confused with Mahabharata / Puranic tradition.
 */

import type { LangText } from './gitaEncyclopedia';
import { normalizePhoneticVariants } from './textNormalize';

export type FactualProvenance = 'gita_canonical' | 'puranic_tradition';

export const PROVENANCE_LABELS: Record<FactualProvenance, LangText> = {
  gita_canonical: {
    bn: 'তথ্যসূত্র: মূল ভগবদ্গীতা (৭০০ শ্লোক)',
    en: 'Source: Canonical Bhagavad Gita (700 verses)',
    hi: 'स्रोत: मूल भगवद्गीता (700 श्लोक)',
  },
  puranic_tradition: {
    bn: 'তথ্যসূত্র: পুরাণ ও মহাভারতীয় ঐতিহ্য (গীতার শ্লোকে সংখ্যাটি সরাসরি নেই)',
    en: 'Source: Puranic & Mahabharata tradition (not numerically stated inside the Gita)',
    hi: 'स्रोत: पुराण एवं महाभारत परंपरा (गीता के श्लोकों में यह संख्या सीधे नहीं है)',
  },
};

export interface FactualQAEntry {
  id: string;
  provenance: FactualProvenance;
  triggers: string[]; // matched against normalizePhoneticVariants(query)
  title: LangText;
  answer: LangText;
  note: LangText;
  verseIds: string[];
}

export const FACTUAL_QA_ENTRIES: readonly FactualQAEntry[] = [
  {
    id: 'krishna_avatar',
    provenance: 'puranic_tradition',
    triggers: [
      'কততম অবতার',
      'কত অবতার',
      'কোন অবতার',
      'শ্রীকৃষ্ণ অবতার',
      'কৃষ্ণ অবতার',
      'শ্রীকৃষ্ণ কোন অবতার',
      'কৃষ্ণ কোন অবতার',
      'অবতার সংখ্যা',
      'which avatar',
      'what avatar',
      'krishna avatar',
      '8th avatar',
      'eighth avatar',
      'which incarnation',
      'বিষ্ণুর কততম',
      'कौन से अवतार',
      'कितने अवतार',
      'श्रीकृष्ण अवतार',
    ],
    title: {
      bn: 'শ্রীকৃষ্ণ কততম অবতার?',
      en: 'Which avatar of Vishnu is Shri Krishna?',
      hi: 'श्रीकृष्ण विष्णु के कौन-से अवतार हैं?',
    },
    answer: {
      bn: 'প্রচলিত দশাবতার ও পুরাণ-ঐতিহ্য অনুসারে শ্রীকৃষ্ণ হলেন ভগবান বিষ্ণুর অষ্টম (৮ম) অবতার। তবে স্পষ্টভাবে জানা জরুরি যে মূল ভগবদ্গীতার ৭০০টি শ্লোকে কোনো সংখ্যাসূচক “অষ্টম অবতার” ক্রম উল্লেখ নেই—বরং অধ্যায় ৪.৭ ও ৪.৮-এ শ্রীকৃষ্ণ ব্যাখ্যা করেন কেন ধর্মের গ্লানি ও অধর্মের উত্থানে যুগে যুগে দিব্য প্রকাশ ঘটে।',
      en: 'In traditional Dashavatara and Puranic lineage, Shri Krishna is revered as the 8th avatar of Vishnu. Importantly, the Bhagavad Gita itself does not state a numeric avatar rank—instead, in BG 4.7–4.8, Shri Krishna explains why the Divine manifests across ages whenever righteousness declines.',
      hi: 'प्रचलित दशावतार और पुराण परंपरा के अनुसार श्रीकृष्ण भगवान विष्णु के आठवें (8वें) अवतार माने जाते हैं। परंतु यह स्पष्ट जानना ज़रूरी है कि मूल भगवद्गीता के 700 श्लोकों में किसी संख्यात्मक अवतार क्रम का उल्लेख नहीं है—बल्कि अध्याय 4.7 और 4.8 में धर्म की स्थापना हेतु युगे-युगे अवतरण का सिद्धांत बताया गया है।',
    },
    note: {
      bn: 'গীতার ৪.৭ ও ৪.৮ শ্লোক অবতার-তত্ত্বের মূল দার্শনিক ভিত্তি; “৮ম” ক্রমটি পুরাণ-মহাভারতের ঐতিহ্য থেকে সংগৃহীত।',
      en: 'BG 4.7–4.8 give the Gita’s philosophical principle of manifestation; the “8th” count comes from Puranic tradition.',
      hi: 'गीता 4.7–4.8 अवतार का दार्शनिक आधार देते हैं; “8वाँ” क्रम पुराण परंपरा से है।',
    },
    verseIds: ['BG-4.7', 'BG-4.8'],
  },
  {
    id: 'gita_chapter_verse_count',
    provenance: 'gita_canonical',
    triggers: [
      'কয়টি অধ্যায়',
      'কয়টি অধ্যায়',
      'কতগুলো অধ্যায়',
      'কতটি অধ্যায়',
      'কত শ্লোক',
      'কয়টি শ্লোক',
      'কয়টি শ্লোক',
      'গীতা কয়টি অধ্যায়',
      'গীতা কত শ্লোক',
      'how many chapters',
      'how many verses',
      'total chapters',
      'total verses',
      'कितने अध्याय',
      'कितने श्लोक',
      'श्लोक श्रीकृष्ण ने बोले',
      'how many verses did krishna speak',
    ],
    title: {
      bn: 'ভগবদ্গীতায় মোট কয়টি অধ্যায় ও শ্লোক আছে?',
      en: 'How many chapters and verses are in the Bhagavad Gita?',
      hi: 'भगवद्गीता में कुल कितने अध्याय और श्लोक हैं?',
    },
    answer: {
      bn: 'প্রামাণিক সংস্করণে ভগবদ্গীতায় মোট ১৮টি অধ্যায় ও ৭০০টি শ্লোক রয়েছে। বক্তার হিসেবে শ্রীকৃষ্ণের ৫৭৪টি, অর্জুনের ৮৫টি, সঞ্জয়ের ৪০টি এবং ধৃতরাষ্ট্রের ১টি শ্লোক আছে।',
      en: 'The canonical Bhagavad Gita contains 18 chapters and 700 verses. By speaker: Shri Krishna speaks 574 verses, Arjuna 85, Sanjaya 40, and Dhritarashtra 1.',
      hi: 'प्रमाणित संस्करण में भगवद्गीता में कुल 18 अध्याय और 700 श्लोक हैं। वक्ता क्रम से: श्रीकृष्ण के 574, अर्जुन के 85, संजय के 40 और धृतराष्ट्र का 1 श्लोक है।',
    },
    note: {
      bn: 'প্রতিটি অধ্যায় ও শ্লোক আমাদের যাচাইকৃত ৭০০-শ্লোক সংস্করণে গণনাকৃত।',
      en: 'Every chapter and verse count is verified directly against the standard 700-verse corpus.',
      hi: 'प्रत्येक अध्याय और श्लोक संख्या हमारे प्रमाणित 700-श्लोक संग्रह से सत्यापित है।',
    },
    verseIds: ['BG-1.1', 'BG-18.78'],
  },
  {
    id: 'gita_speaker',
    provenance: 'gita_canonical',
    triggers: [
      'গীতা কে বলেছিলেন',
      'গীতার বক্তা কে',
      'গীতা কে বলেছেন',
      'who spoke the gita',
      'who spoke the bhagavad gita',
      'who spoke gita',
      'who told the gita',
      'speaker of gita',
      'गीता किसने कही',
      'गीता के वक्ता',
    ],
    title: {
      bn: 'ভগবদ্গীতা কে বলেছিলেন এবং কাকে?',
      en: 'Who spoke the Bhagavad Gita and to whom?',
      hi: 'भगवद्गीता किसने और किसे सुनाई थी?',
    },
    answer: {
      bn: 'মূল উপদেশটি কুরুক্ষেত্রের রণক্ষেত্রে শ্রীকৃষ্ণ অর্জুনকে (৫৭৪ শ্লোক) প্রদান করেন। আর এই পুরো সংবাদটি দিব্যদৃষ্টিতে দেখে ধৃতরাষ্ট্রকে শুনিয়েছিলেন সঞ্জয় (৪০ শ্লোক)।',
      en: 'The core teaching is spoken by Shri Krishna to Arjuna (574 verses) on the battlefield of Kurukshetra, while Sanjaya narrates the entire dialogue to King Dhritarashtra (40 verses).',
      hi: 'मूल उपदेश कुरुक्षेत्र में श्रीकृष्ण ने अर्जुन को दिया (574 श्लोक), और इस पूरे संवाद को संजय ने दिव्य दृष्टि से देखकर धृतराष्ट्र को सुनाया (40 श्लोक)।',
    },
    note: {
      bn: 'অর্জুন ৮৫টি শ্লোকে প্রশ্ন ও সংশয় প্রকাশ করেন এবং ধৃতরাষ্ট্র ১টি শ্লোক (১.১) বলেন।',
      en: 'Arjuna voices questions and reflections in 85 verses, and Dhritarashtra speaks only BG 1.1.',
      hi: 'अर्जुन ने 85 श्लोकों में प्रश्न पूछे और धृतराष्ट्र ने केवल 1 श्लोक (1.1) बोला।',
    },
    verseIds: ['BG-1.1', 'BG-2.10', 'BG-18.75'],
  },
  {
    id: 'gita_battlefield',
    provenance: 'gita_canonical',
    triggers: [
      'কোথায় বলা হয়েছিল',
      'কোথায় বলা হয়েছিল',
      'কোন স্থানে গীতা',
      'কুরুক্ষেত্র কোথায়',
      'কুরুক্ষেত্র যুদ্ধ কোথায়',
      'কুরুক্ষেত্র যুদ্ধ',
      'where was gita spoken',
      'which battlefield',
      'kurukshetra',
      'गीता कहाँ सुनाई',
      'कुरुक्षेत्र कहाँ',
    ],
    title: {
      bn: 'ভগবদ্গীতা কোথায় উপদিষ্ট হয়েছিল?',
      en: 'Where was the Bhagavad Gita spoken?',
      hi: 'भगवद्गीता कहाँ सुनाई गई थी?',
    },
    answer: {
      bn: 'গীতার প্রথম শ্লোকেই (১.১) স্থানটির নাম উল্লেখ আছে—“ধর্মক্ষেত্রে কুরুক্ষেত্রে”। যুদ্ধ শুরুর ঠিক আগে দুই সেনাবাহিনীর মাঝখানে অর্জুনের রথে বসে এই সংবাদ হয়।',
      en: 'In its very opening verse (BG 1.1), the Gita names the place Dharmakshetra, Kurukshetra—spoken between the two armies right before the Mahabharata war.',
      hi: 'पहले ही श्लोक (1.1) में स्थान का नाम “धर्मक्षेत्रे कुरुक्षेत्रे” मिलता है—यह संवाद युद्ध आरंभ होने से ठीक पहले दोनों सेनाओं के बीच रथ पर हुआ।',
    },
    note: {
      bn: 'গীতার শ্লোক ১.১-এ সরাসরি কুরুক্ষেত্রের উল্লেখ রয়েছে।',
      en: 'Kurukshetra is named directly in BG 1.1.',
      hi: 'श्लोक 1.1 में कुरुक्षेत्र का सीधा उल्लेख है।',
    },
    verseIds: ['BG-1.1', 'BG-1.24'],
  },
  {
    id: 'gita_narrator_sanjaya',
    provenance: 'gita_canonical',
    triggers: [
      'সঞ্জয় কে',
      'সঞ্জয় কে',
      'who is sanjaya',
      'who narrated gita',
      'संजय कौन थे',
      'गीता किसने सुनाई धृतराष्ट्र',
    ],
    title: {
      bn: 'সঞ্জয় কে ছিলেন?',
      en: 'Who was Sanjaya in the Bhagavad Gita?',
      hi: 'भगवद्गीता में संजय कौन थे?',
    },
    answer: {
      bn: 'সঞ্জয় ছিলেন রাজা ধৃতরাষ্ট্রের সারথি ও বিশ্বস্ত মন্ত্রী। অধ্যায় ১৮.৭৫ অনুসারে মহর্ষি ব্যাসের কৃপায় তিনি দূর থেকে এই পবিত্র সংবাদ শ্রবণ ও দর্শন করে ধৃতরাষ্ট্রকে বর্ণনা করেন।',
      en: 'Sanjaya was King Dhritarashtra’s charioteer and counselor. In BG 18.75 he explains that through Vyasa’s grace he witnessed and narrated the entire sacred dialogue directly to the king.',
      hi: 'संजय राजा धृतराष्ट्र के सारथि और मंत्री थे। अध्याय 18.75 के अनुसार महर्षि व्यास की कृपा से उन्होंने इस संवाद को सुनकर और देखकर धृतराष्ट्र को सुनाया।',
    },
    note: {
      bn: 'গীতায় সঞ্জয়ের মোট ৪০টি শ্লোক রয়েছে।',
      en: 'Sanjaya speaks 40 verses in the standard 700-verse Gita.',
      hi: 'गीता में संजय के कुल 40 श्लोक हैं।',
    },
    verseIds: ['BG-18.75', 'BG-18.78'],
  },
  {
    id: 'krishna_parents',
    provenance: 'puranic_tradition',
    triggers: [
      'শ্রীকৃষ্ণের বাবা',
      'শ্রীকৃষ্ণের মা',
      'শ্রীকৃষ্ণের পিতা',
      'শ্রীকৃষ্ণের মাতা',
      'কৃষ্ণের মা বাবা',
      'পিতা মাতা',
      'parents of krishna',
      'krishna parents',
      'father of krishna',
      'mother of krishna',
      'श्रीकृष्ण के पिता',
      'श्रीकृष्ण की माता',
    ],
    title: {
      bn: 'শ্রীকৃষ্ণের পিতা ও মাতা কে?',
      en: 'Who were Shri Krishna’s parents?',
      hi: 'श्रीकृष्ण के माता-पिता कौन थे?',
    },
    answer: {
      bn: 'মহাভারত ও পুরাণ-ঐতিহ্য অনুসারে শ্রীকৃষ্ণের জন্মদাতা পিতা-মাতা হলেন বসুদেব ও দেবকী, এবং লালন-পালনকারী পিতা-মাতা হলেন নন্দ মহারাজ ও যশোদা। মূল ভগবদ্গীতার ৭০০টি শ্লোকে তাঁর শৈশব-পরিবারের বিস্তারিত জীবনী নেই (তবে ১০.৩৭-এ “বৃষ্ণীনাং বাসুদেবোঽস্মি” উল্লেখ আছে)।',
      en: 'According to Mahabharata and Puranic tradition, Shri Krishna’s birth parents were Vasudeva and Devaki, and His foster parents were Nanda and Yashoda. The Gita text itself focuses on philosophical counsel rather than childhood biography (referencing Vasudeva in BG 10.37).',
      hi: 'महाभारत और पुराण परंपरा के अनुसार श्रीकृष्ण के जन्मदाता माता-पिता देवकी और वसुदेव तथा पालन-पोषण करने वाले माता-पिता यशोदा और नंद थे। मूल गीता श्लोकों में जीवनी नहीं, दार्शनिक उपदेश है (10.37 में “वासुदेव” नाम आता है)।',
    },
    note: {
      bn: 'জন্ম-পারিবারিক তথ্য পুরাণ ও মহাভারতীয় ঐতিহ্য থেকে সংগৃহীত।',
      en: 'Biographical family details come from Puranic/Mahabharata tradition.',
      hi: 'पारिवारिक विवरण पुराण एवं महाभारत परंपरा से हैं।',
    },
    verseIds: ['BG-10.37'],
  },
  {
    id: 'krishna_birthplace',
    provenance: 'puranic_tradition',
    triggers: [
      'শ্রীকৃষ্ণের জন্ম',
      'কৃষ্ণ কোথায় জন্মেছিলেন',
      'কৃষ্ণ কোথায় জন্মেছিলেন',
      'জন্ম কোথায়',
      'কোথায় জন্ম',
      'জন্মস্থান',
      'birthplace of krishna',
      'where was krishna born',
      'mathura',
      'vrindavan',
      'जन्मस्थान',
      'श्रीकृष्ण का जन्म',
    ],
    title: {
      bn: 'শ্রীকৃষ্ণ কোথায় জন্মগ্রহণ করেছিলেন?',
      en: 'Where was Shri Krishna born?',
      hi: 'श्रीकृष्ण का जन्म कहाँ हुआ था?',
    },
    answer: {
      bn: 'পুরাণ ও মহাভারতীয় ঐতিহ্য অনুসারে শ্রীকৃষ্ণ মথুরায় জন্মগ্রহণ করেন এবং শৈশবে গোকুল ও বৃন্দাবনে বেড়ে ওঠেন। মূল ভগবদ্গীতা কেবল কুরুক্ষেত্রের সংবাদ-অংশ—এতে জন্মস্থানের সরাসরি উল্লেখ নেই।',
      en: 'According to Puranic and Mahabharata tradition, Shri Krishna was born in Mathura and raised in Gokul and Vrindavan. The Bhagavad Gita itself is set exclusively at Kurukshetra and does not narrate His birthplace.',
      hi: 'पुराण और महाभारत परंपरा के अनुसार श्रीकृष्ण का जन्म मथुरा में हुआ और बचपन गोकुल व वृंदावन में बीता। मूल भगवद्गीता केवल कुरुक्षेत्र के संवाद पर केंद्रित है।',
    },
    note: {
      bn: 'জন্মস্থান সংক্রান্ত তথ্য পুরাণ-ঐতিহ্যভিত্তিক।',
      en: 'Birthplace information is drawn from Puranic tradition.',
      hi: 'जन्मस्थान का विवरण पुराण परंपरा पर आधारित है।',
    },
    verseIds: ['BG-4.7', 'BG-4.8'],
  },
  {
    id: 'krishna_yuga',
    provenance: 'puranic_tradition',
    triggers: [
      'কোন যুগে',
      'কোন যুগ',
      'দ্বাপর যুগ',
      'শ্রীকৃষ্ণ কোন যুগ',
      'which yuga',
      'which era',
      'dvapara',
      'dwapara',
      'किस युग में',
      'द्वापर युग',
    ],
    title: {
      bn: 'শ্রীকৃষ্ণ কোন যুগে আবির্ভূত হয়েছিলেন?',
      en: 'In which Yuga did Shri Krishna appear?',
      hi: 'श्रीकृष्ण किस युग में अवतरित हुए थे?',
    },
    answer: {
      bn: 'পুরাণ ও মহাভারতীয় ঐতিহ্য অনুসারে শ্রীকৃষ্ণ দ্বাপর যুগে আবির্ভূত হয়েছিলেন; তাঁর প্রস্থানের পরই কলিযুগের সূচনা বলে বর্ণিত। গীতায় যুগের নাম উল্লেখ নেই, তবে ৪.৭–৪.৮ শ্লোকে “যুগে যুগে” আবির্ভাবের নীতি বর্ণিত হয়েছে।',
      en: 'In Puranic and Mahabharata tradition, Shri Krishna appeared at the close of Dvapara Yuga, preceding Kali Yuga. The Gita does not name a specific Yuga, but speaks broadly of manifestation “age after age” (yuge yuge, BG 4.8).',
      hi: 'पुराण और महाभारत परंपरा के अनुसार श्रीकृष्ण द्वापर युग के अंत में अवतरित हुए थे। गीता में युग का नाम नहीं है, पर 4.8 में “युगे युगे” अवतरण का सिद्धांत कहा गया है।',
    },
    note: {
      bn: 'দ্বাপর যুগের তথ্যটি পুরাণ-মহাভারতীয় ঐতিহ্য থেকে সংগৃহীত।',
      en: 'The Dvapara Yuga timeline belongs to Puranic/Mahabharata tradition.',
      hi: 'द्वापर युग का उल्लेख पुराण एवं महाभारत परंपरा से है।',
    },
    verseIds: ['BG-4.8'],
  },
  {
    id: 'dashavatara_list',
    provenance: 'puranic_tradition',
    triggers: [
      'দশাবতার',
      'দশ অবতার',
      '১০টি অবতার',
      'dashavatara',
      'ten avatars',
      '10 avatars',
      'दशावतार',
    ],
    title: {
      bn: 'প্রচলিত দশাবতারের তালিকা কী?',
      en: 'What is the traditional Dashavatara list?',
      hi: 'प्रचलित दशावतार की सूची क्या है?',
    },
    answer: {
      bn: 'পুরাণ-ঐতিহ্যের প্রচলিত দশাবতার তালিকা হলো: মৎস্য, কূর্ম, বরাহ, নৃসিংহ, বামন, পরশুরাম, রাম, কৃষ্ণ (অথবা কিছু ধারায় বলরাম), বুদ্ধ এবং কল্কি। এই তালিকাটি মূল ভগবদ্গীতার ৭০০ শ্লোকে নেই—এটি পুরাণ-ঐতিহ্যের অংশ।',
      en: 'Traditional Dashavatara listings include Matsya, Kurma, Varaha, Narasimha, Vamana, Parashurama, Rama, Krishna (or Balarama in some regional lists), Buddha, and Kalki. This list comes from Puranic tradition rather than the 700 verses of the Gita.',
      hi: 'पुराण परंपरा की प्रचलित दशावतार सूची में मत्स्य, कूर्म, वराह, नृसिंह, वामन, परशुराम, राम, कृष्ण (कुछ परंपराओं में बलराम), बुद्ध और कल्कि आते हैं। यह सूची पुराण परंपरा से है, गीता के 700 श्लोकों में नहीं।',
    },
    note: {
      bn: 'বিভিন্ন অঞ্চল ও পুরাণে অষ্টম ও নবম নামের ক্রমে সামান্য ভিন্নতা দেখা যায়।',
      en: 'Minor regional variations exist in the 8th/9th slots across Puranic texts.',
      hi: 'विभिन्न पुराणों में 8वें व 9वें क्रम में हल्का क्षेत्रीय अंतर मिलता है।',
    },
    verseIds: ['BG-4.7', 'BG-4.8'],
  },
  {
    id: 'pandavas_kauravas',
    provenance: 'gita_canonical',
    triggers: [
      'পান্ডব',
      'পাণ্ডব',
      'কৌরব',
      'pandavas',
      'kauravas',
      'पांडव',
      'कौरव',
    ],
    title: {
      bn: 'পাণ্ডব ও কৌরব কারা?',
      en: 'Who are the Pandavas and Kauravas in the Gita?',
      hi: 'गीता में पांडव और कौरव कौन हैं?',
    },
    answer: {
      bn: 'গীতার প্রথম অধ্যায়েই (১.১–১.১৮) কুরুক্ষেত্রের দুই পক্ষ হিসেবে পাণ্ডব (যুধিষ্ঠির, ভীম, অর্জুন, নকুল ও সহদেব) ও দুর্যোধনের নেতৃত্বাধীন কৌরব পক্ষের উল্লেখ আছে।',
      en: 'Opening Chapter 1 (BG 1.1–1.18) presents the two sides at Kurukshetra: the Pandavas (Yudhishthira, Bhima, Arjuna, Nakula, Sahadeva) and the Kauravas led by Duryodhana.',
      hi: 'अध्याय 1 (1.1–1.18) में कुरुक्षेत्र के दोनों पक्षों—पांडव (युधिष्ठिर, भीम, अर्जुन, नकुल, सहदेव) और दुर्योधन के नेतृत्व वाले कौरव पक्ष—का वर्णन है।',
    },
    note: {
      bn: 'অধ্যায় ১-এ দুই পক্ষের শঙ্খধ্বনি ও সেনাপতিদের বর্ণনা রয়েছে।',
      en: 'Chapter 1 recounts the conch calls and leaders of both armies.',
      hi: 'अध्याय 1 में दोनों सेनाओं के प्रमुख योद्धाओं और शंखनाद का वर्णन है।',
    },
    verseIds: ['BG-1.1', 'BG-1.15', 'BG-1.18'],
  },
  {
    id: 'why_gita_spoken',
    provenance: 'gita_canonical',
    triggers: [
      'গীতা কেন বলা হয়েছিল',
      'গীতা কেন বলা হয়েছিল',
      'কেন গীতা',
      'why was gita spoken',
      'purpose of gita',
      'गीता क्यों सुनाई',
    ],
    title: {
      bn: 'ভগবদ্গীতা কেন বলা হয়েছিল?',
      en: 'Why was the Bhagavad Gita spoken?',
      hi: 'भगवद्गीता क्यों सुनाई गई थी?',
    },
    answer: {
      bn: 'রণক্ষেত্রে আপনজনদের দেখে অর্জুন গভীর শোক, ভয় ও নৈতিক দ্বিধায় ভেঙে পড়েন (১.২৮–২.৭)। তাঁকে অন্ধ আদেশ না দিয়ে শান্ত প্রজ্ঞা, কর্তব্যবোধ, সমত্ব ও স্বাধীন বিচারবুদ্ধি (১৮.৬৩) ফিরিয়ে দিতেই শ্রীকৃষ্ণ গীতা উপদেশ দেন।',
      en: 'Facing family across the battlefield, Arjuna collapsed under grief and moral paralysis (BG 1.28–2.7). Shri Krishna spoke the Gita not to force blind obedience, but to restore clarity, balance, ethics, and independent choice (BG 18.63).',
      hi: 'युद्धभूमि में अपनों को देखकर अर्जुन शोक और दुविधा में टूट गए थे (1.28–2.7)। श्रीकृष्ण ने अंधा आदेश देने के बजाय उन्हें विवेक, समता, कर्तव्य और स्वतंत्र निर्णय की स्पष्टता (18.63) देने के लिए गीता सुनाई।',
    },
    note: {
      bn: 'শেষে অর্জুন নিজে বলেন—“নষ্টো মোহঃ স্মৃতির্লব্ধা” (১৮.৭৩)।',
      en: 'At the end Arjuna freely affirms: “My confusion is gone; clarity has returned” (BG 18.73).',
      hi: 'अंत में अर्जुन स्वयं कहते हैं—“मेरा मोह नष्ट हो गया” (18.73)।',
    },
    verseIds: ['BG-2.7', 'BG-18.63', 'BG-18.73'],
  },
  {
    id: 'mahabharata_vs_gita',
    provenance: 'puranic_tradition',
    triggers: [
      'মহাভারত ও গীতার পার্থক্য',
      'মহাভারত আর গীতা পার্থক্য',
      'মহাভারত গীতা পার্থক্য',
      'মহাভারত ও গীতা',
      'গীতা ও মহাভারত',
      'গীতা আর মহাভারত',
      'difference between mahabharata',
      'difference between gita and mahabharata',
      'mahabharata vs gita',
      'gita vs mahabharata',
      'gita and mahabharata',
      'महाभारत और गीता',
      'गीता और महाभारत',
    ],
    title: {
      bn: 'মহাভারত ও ভগবদ্গীতার সম্পর্ক ও পার্থক্য কী?',
      en: 'What is the difference between the Mahabharata and the Bhagavad Gita?',
      hi: 'महाभारत और भगवद्गीता में क्या संबंध और अंतर है?',
    },
    answer: {
      bn: 'মহাভারত হলো বিশাল মহাকাব্য, যার ভীষ্মপর্বের অন্তর্গত ৭০০ শ্লোকের দার্শনিক সংবাদ-অংশ হলো শ্রীমদ্ভগবদ্গীতা। অর্থাৎ গীতা নিজে একটি স্বতন্ত্র গ্রন্থ হলেও এটি মহাভারতেরই একটি কেন্দ্রীয় অধ্যায়-সমষ্টি।',
      en: 'The Mahabharata is the vast epic narrative, and the Bhagavad Gita is the 700-verse philosophical dialogue embedded within its Bhishma Parva.',
      hi: 'महाभारत एक विशाल महाकाव्य है, और श्रीमद्भगवद्गीता उसके भीष्म पर्व के भीतर स्थित 700 श्लोकों का दार्शनिक संवाद है।',
    },
    note: {
      bn: 'পর্ব-অবস্থানের তথ্যটি মহাভারতীয় ঐতিহ্য থেকে সংগৃহীত।',
      en: 'The Bhishma Parva placement reflects the Mahabharata epic structure.',
      hi: 'भीष्म पर्व में स्थान महाभारत के ग्रंथ-स्वरूप से ज्ञात है।',
    },
    verseIds: ['BG-1.1', 'BG-18.78'],
  },
  {
    id: 'krishna_108_names',
    provenance: 'puranic_tradition',
    triggers: [
      '108 নাম',
      '১০৮ নাম',
      '১০৮টি নাম',
      '১০৮টা নাম',
      'শ্রীকৃষ্ণের ১০৮',
      'কৃষ্ণের ১০৮',
      'অষ্টোত্তর শতনাম',
      '108 names of krishna',
      'krishna 108 names',
      'krishner 108',
      '108 नाम',
      'श्रीकृष्ण के 108',
      'कृष्ण के 108',
    ],
    title: {
      bn: 'শ্রীকৃষ্ণের ১০৮টি পবিত্র নাম (অষ্টোত্তর শতনাম)',
      en: '108 Sacred Names of Shri Krishna (Ashtottara Shatanama)',
      hi: 'श्रीकृष्ण के 108 पावन नाम (अष्टोत्तर शतनाम)',
    },
    answer: {
      bn: 'আমাদের যাচাইকৃত অষ্টোত্তর শতনামে মোট ১০৮টি অনন্য পবিত্র নাম রয়েছে—যার মধ্যে ৪৮টি নাম মূল ভগবদ্গীতার ৭০০ শ্লোকে সরাসরি উল্লেখিত (যেমন: কৃষ্ণ, কেশব, হৃষীকেশ, মধুসূদন, গোবিন্দ, জনার্দন, অচ্যুত, বাসুদেব, যোগেশ্বর, পুরুষোত্তম, জগন্নিবাস, মাধব, হরি, বিষ্ণু, পরমেশ্বর) এবং ৬০টি নাম প্রচলিত পুরাণ ও মহাভারতীয় ঐতিহ্য থেকে সংগৃহীত (যেমন: গোপাল, দামোদর, মুকুন্দ, মুরলীধর, গিরিধর, পার্থসারথি, জগন্নাথ, করুণাসাগর, দীনবন্ধু, সচ্চিদানন্দ)। সম্পূর্ণ ১০৮টি নাম অর্থ ও তথ্যসূত্রসহ “গীতা জ্ঞান-অ্যাটলাস → ১০৮ নাম” অংশে খুঁজতে ও পড়তে পারবেন।',
      en: 'Our verified Ashtottara Shatanama includes 108 distinct sacred names—48 appear verbatim inside the canonical 700-verse Bhagavad Gita (e.g., Krishna, Keshava, Hrishikesha, Madhusudana, Govinda, Janardana, Achyuta, Vasudeva, Yogeshwara, Purushottama, Hari, Vishnu), and 60 come from traditional Puranic and Mahabharata lineage (e.g., Gopala, Damodara, Mukunda, Muralidhara, Giridhara, Parthasarathi, Jagannatha, Karunasagara, Dinabandhu). Open “Complete Gita & Krishna Atlas → 108 Names” to search and filter all 108 with exact provenance.',
      hi: 'हमारे प्रमाणित अष्टोत्तर शतनाम में कुल 108 विशिष्ट पावन नाम हैं—जिनमें 48 नाम मूल भगवद्गीता के 700 श्लोकों में सीधे आते हैं (जैसे: कृष्ण, केशव, हृषीकेश, मधुसूदन, गोविन्द, जनार्दन, अच्युत, वासुदेव, योगेश्वर, पुरुषोत्तम, हरि, विष्णु) और 60 नाम पुराण एवं महाभारत परंपरा से हैं (जैसे: गोपाल, दामोदर, मुकुन्द, मुरलीधर, गिरिधर, पार्थसारथि, जगन्नाथ, करुणासागर, दीनबन्धु)। संपूर्ण 108 नाम अर्थ और स्रोत सहित “गीता ज्ञान-एटलस → 108 नाम” में देख सकते हैं।',
    },
    note: {
      bn: 'প্রতিটি নামে স্পষ্টভাবে “মূল ভগবদ্গীতা” অথবা “পুরাণীয় ঐতিহ্য” উৎস-চিহ্ন দেওয়া আছে—কোনো পুরাণীয় নামকে গীতার শ্লোক বলে দাবি করা হয়নি।',
      en: 'Every name carries an explicit provenance label (“Canonical Gita” vs. “Puranic Tradition”) so no traditional name is ever misattributed to a Gita verse.',
      hi: 'प्रत्येक नाम पर स्पष्ट स्रोत (“मूल भगवद्गीता” या “पुराण परंपरा”) अंकित है।',
    },
    verseIds: ['BG-10.15', 'BG-11.37', 'BG-11.41'],
  },
  {
    id: 'ashwatthama_in_gita',
    provenance: 'gita_canonical',
    triggers: [
      'ashwatthama',
      'ashwathama',
      'asvatthama',
      'aśvatthāmā',
      'অশ্বত্থামা',
      'অশ্বত্থাম',
      'अश्वत्थामा',
    ],
    title: {
      bn: 'ভগবদ্গীতায় অশ্বত্থামার উল্লেখ কোথায় আছে?',
      en: 'Where is Ashwatthama mentioned in the Bhagavad Gita?',
      hi: 'भगवद्गीता में अश्वत्थामा का उल्लेख कहाँ है?',
    },
    answer: {
      bn: 'মূল ৭০০ শ্লোকের ভগবদ্গীতায় যোদ্ধা অশ্বত্থামার নাম কেবল একবারই উল্লেখিত আছে—শ্লোক ১.৮-এ (সঞ্জয় দুর্যোধনের কৌরব যোদ্ধাদের তালিকা বর্ণনা করতে গিয়ে দ্রোণপুত্র অশ্বত্থামার নাম বলেন)। মনে রাখা জরুরি যে ১০.২৬, ১৫.১ ও ১৫.৩ শ্লোকে ব্যবহৃত “অশ্বত্থ” শব্দটি পবিত্র অশ্বত্থ (পিপল) বৃক্ষকে বোঝায়, যোদ্ধা অশ্বত্থামাকে নয়।',
      en: 'The warrior Ashwatthama is mentioned strictly once inside the 700-verse canonical Bhagavad Gita: in BG 1.8, where Sanjaya recounts Duryodhana’s roster of Kaurava commanders. Note that “aśvattha” in BG 10.26, 15.1, and 15.3 refers to the sacred peepul/fig tree—not the warrior Ashwatthama.',
      hi: 'मूल 700 श्लोकों वाली भगवद्गीता में योद्धा अश्वत्थामा का नाम केवल एक बार आया है—श्लोक 1.8 में, जहाँ संजय दुर्योधन द्वारा गिनाए गए कौरव योद्धाओं की सूची सुनाते हैं। ध्यान रहे कि 10.26, 15.1 और 15.3 में आया “अश्वत्थ” शब्द पवित्र पीपल वृक्ष का वाचक है, योद्धा अश्वत्थामा का नहीं।',
    },
    note: {
      bn: 'শ্লোক ১.৮-এর বক্তা হলেন সঞ্জয় (দুর্যোধনের উক্তি উদ্ধৃত করে), শ্রীকৃষ্ণ নন।',
      en: 'BG 1.8 is spoken by Sanjaya (quoting Duryodhana’s speech), not by Shri Krishna.',
      hi: 'श्लोक 1.8 के वक्ता संजय हैं (दुर्योधन के कथन को उद्धृत करते हुए), श्रीकृष्ण नहीं।',
    },
    verseIds: ['BG-1.8'],
  },
];

function matchesTriggerBoundary(haystack: string, needle: string): boolean {
  if (!needle) return false;
  let idx = haystack.indexOf(needle);
  while (idx !== -1) {
    const before = idx === 0 ? ' ' : haystack[idx - 1];
    const afterPos = idx + needle.length;
    const after = afterPos >= haystack.length ? ' ' : haystack[afterPos];
    const isBoundary = (ch: string) => /[\s.,?!।:;()'"“”‘’\-—/]/.test(ch);
    if (isBoundary(before) && isBoundary(after)) {
      return true;
    }
    idx = haystack.indexOf(needle, idx + 1);
  }
  return false;
}

export function matchFactualQA(rawQuery: string): FactualQAEntry | null {
  const phon = normalizePhoneticVariants(rawQuery);
  if (!phon) return null;
  let best: FactualQAEntry | null = null;
  let bestScore = 0;
  for (const entry of FACTUAL_QA_ENTRIES) {
    let sc = 0;
    for (const trig of entry.triggers) {
      const nt = normalizePhoneticVariants(trig);
      if (!nt) continue;
      // Use strict boundary matching for short single tokens or phrases ending in short Bengali/Hindi words (like 'মা')
      const lastWord = nt.split(' ').pop() ?? '';
      const matched =
        lastWord.length <= 2 || !nt.includes(' ')
          ? matchesTriggerBoundary(phon, nt)
          : phon.includes(nt);
      if (matched) {
        sc += nt.includes(' ') ? 3.5 : nt.length >= 6 ? 2.5 : 1.8;
      }
    }
    if (sc > bestScore) {
      bestScore = sc;
      best = entry;
    }
  }
  return bestScore >= 1.8 ? best : null;
}
