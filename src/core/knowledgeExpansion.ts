/**
 * Lazy-loaded Ask Shri Krishna Knowledge Expansion (Audit-Proven Gaps Only).
 * Loaded dynamically via `import()` so the main frontend bundle and `knowledge-core`
 * chunk stay compact.
 *
 * Strict invariants:
 *  - Every playbook leads with a verified standard-700 Shri Krishna-spoken verse.
 *  - Zero crisis-blocked verse IDs (`BG-2.13, 2.20, 2.22, 2.27, 8.5, 8.6, 11.32, 18.66`).
 *  - Zero invented quotes or translations.
 *  - Strict BN / EN / HI script isolation.
 */

import type { UpadeshPlaybook } from './upadeshPlaybooks';

export const EXTRA_PLAYBOOKS: readonly UpadeshPlaybook[] = [
  {
    id: 'parenting_calm_guidance',
    emotionTag: 'anxiety_fear',
    triggers: [
      'parenting', 'strict parent', 'সন্তানের parenting', 'সন্তান লালন', 'বাচ্চার সাথে',
      'ছেলেমেয়ের', 'बच्चों की परवरिश', 'पैरेंटिंग', 'bachchon ki parvarish',
    ],
    verseIds: ['BG-17.15', 'BG-12.13', 'BG-6.17'],
    title: {
      bn: 'শান্ত ও সচেতন সন্তান লালন-পালন',
      en: 'Calm & Balanced Parenting',
      hi: 'शांत और संतुलित परवरिश',
    },
    opening: {
      bn: 'সন্তানকে বড় করার দায়িত্ব কখনোই সহজ নয়। ভয় বা অতিরিক্ত কঠোরতা নয়—শান্ত দৃঢ়তা, স্নেহময় সংযত ভাষা এবং নিজের স্থির আচরণই সবচেয়ে গভীর শিক্ষা দেয়।',
      en: 'Raising children stretches patience and care. Rather than harshness or anxious control, steady gentleness, truthful calm speech, and consistent boundaries teach far more deeply.',
      hi: 'बच्चों की परवरिश धैर्य और संवेदनशीलता मांगती है। क्रोध या भय से नहीं, बल्कि शांत दृढ़ता, मधुर सत्य वाणी और संतुलित दिनचर्या से गहरा संस्कार बनता है।',
    },
    analogy: {
      bn: 'একটি চারাগাছকে জোরে টেনে বড় করা যায় না; রোদ, জল ও সঠিক আশ্রয় দিলে সে নিজের গতিতে মজবুত হয়।',
      en: 'Pulling a sapling upward does not help it grow; steady light, water, and safe shelter let its roots deepen naturally.',
      hi: 'पौधे को ऊपर खींचने से वह बड़ा नहीं होता; नियमित प्रकाश, जल और सुरक्षित छाया से ही उसकी जड़ें गहरी होती हैं।',
    },
    notMean: {
      bn: 'শান্ত থাকার অর্থ নিয়ম বা সীমা তুলে দেওয়া নয়—সন্তানের নিরাপত্তা ও নৈতিক শিক্ষার জন্য স্নেহপূর্ণ স্পষ্ট সীমা জরুরি।',
      en: 'Staying calm does not mean dropping boundaries; clear, caring structure keeps children safe and grounded.',
      hi: 'शांत रहने का अर्थ अनुशासन छोड़ना नहीं है; प्रेमपूर्ण और स्पष्ट सीमाएँ बच्चों के हित में आवश्यक हैं।',
    },
    steps: {
      bn: [
        'সংশোধনের আগে নিজের কণ্ঠস্বর ও শ্বাস ৩০ সেকেন্ড শান্ত করুন।',
        'আচরণটি স্পষ্টভাবে বলুন, কিন্তু সন্তানের চরিত্রকে আঘাত করে কথা বলবেন না।',
        'প্রতিদিন অন্তত ১৫ মিনিট ফোন ছাড়াই সন্তানের কথা মনোযোগ দিয়ে শুনুন।',
      ],
      en: [
        'Pause for thirty seconds to soften your tone before correcting a mistake.',
        'Address the specific behavior clearly without shaming your child’s character.',
        'Protect fifteen phone-free minutes daily simply to listen without rushing.',
      ],
      hi: [
        'सुधार करने से पहले तीस सेकंड रुककर अपनी वाणी और श्वास शांत करें।',
        'केवल व्यवहार को स्पष्टता से सुधारें, बच्चे के स्वाभिमान को आहत न करें।',
        'प्रतिदिन कम से कम पंद्रह मिनट बिना फोन के उनकी बात ध्यान से सुनें।',
      ],
    },
    questions: {
      bn: [
        'এই মুহূর্তে আমার প্রতিক্রিয়া কি সন্তানের কল্যাণ থেকে আসছে, নাকি আমার নিজের ক্লান্তি বা ভয় থেকে?',
        'কোন শান্ত উদাহরণটি আমি নিজে মেনে চলে সন্তানকে দেখাতে পারি?',
      ],
      en: [
        'Is my reaction right now guided by care for my child, or by my own fatigue and fear?',
        'Which calm habit can I model consistently instead of repeating a lecture?',
      ],
      hi: [
        'क्या मेरी प्रतिक्रिया बच्चे के हित से आ रही है या मेरी अपनी थकान व चिंता से?',
        'कौन-सा शांत आचरण मैं स्वयं अपनाकर उदाहरण बन सकता हूँ?',
      ],
    },
  },
  {
    id: 'ai_career_uncertainty',
    emotionTag: 'anxiety_fear',
    triggers: [
      'job security', 'ai job', 'ai এর যুগে', 'ai se dar', 'automation', 'losing job to ai',
      'নৌকরি চলে যাবে', 'চাকরি চলে যাবে', 'naukri chali jayegi', 'भविष्य की नौकरी', 'ai नौकरी',
    ],
    verseIds: ['BG-2.47', 'BG-2.14', 'BG-9.22'],
    title: {
      bn: 'প্রযুক্তিগত পরিবর্তন ও কর্মজীবনের অনিশ্চয়তা',
      en: 'Facing Technology Shifts & Job Uncertainty',
      hi: 'प्रौद्योगिकी बदलाव और करियर की अनिश्चितता',
    },
    opening: {
      bn: 'বাইরের প্রযুক্তি ও বাজার দ্রুত বদলালে ভয় লাগা স্বাভাবিক। কিন্তু চূড়ান্ত ফলের শঙ্কায় থমকে না গিয়ে, নিজেকে দক্ষ করা ও সৎ বর্তমান কর্মে মন দেওয়াতেই স্থিরতা থাকে।',
      en: 'Rapid shifts in technology naturally stir uncertainty. Stillness comes not from freezing over future predictions, but from steady upskilling and grounded daily action.',
      hi: 'तेज़ी से बदलती तकनीक और बाजार को देखकर चिंता स्वाभाविक है। अनिश्चित भविष्य में उलझने के बजाय नियमित सीखने और वर्तमान कर्म में स्थिर रहना ही सच्चा सहारा है।',
    },
    analogy: {
      bn: 'নদীর স্রোত বদলালে মাঝি জলের ওপর রাগ করে না—সে দাঁড় ধরে নতুন গতিতে নৌকা চালানো শেখে।',
      en: 'When the river current shifts, a steady boatman does not fight the water—he adjusts the oar and keeps steering carefully.',
      hi: 'नदी की धारा बदलने पर कुशल नाविक घबराता नहीं—वह पतवार को सँभालकर नई दिशा के साथ आगे बढ़ता है।',
    },
    notMean: {
      bn: 'মন শান্ত রাখার অর্থ বাস্তব প্রস্তুতি বন্ধ করা নয়—সঞ্চয়, নতুন দক্ষতা শেখা ও বিকল্প পরিকল্পনা করাও দায়িত্বশীল কর্ম।',
      en: 'Equanimity does not replace practical preparation; savings, learning new tools, and building a fallback plan remain wise duties.',
      hi: 'शांत रहने का अर्थ व्यावहारिक तैयारी छोड़ना नहीं है; नया कौशल सीखना और आर्थिक सुरक्षा की योजना बनाना आवश्यक है।',
    },
    steps: {
      bn: [
        'আগামী ৩০ দিনে আপনার কাজের কোন ১টি নতুন দক্ষতা শেখা সম্ভব তা বেছে নিন।',
        'প্রতিদিন ৪৫ মিনিট আতঙ্কের খবর বাদ দিয়ে বাস্তব অনুশীলন করুন।',
        'বাজেট ও বিকল্প কাজের একটি শান্ত লিখিত পরিকল্পনা তৈরি রাখুন।',
      ],
      en: [
        'Choose one practical, adaptable skill connected to your field to practice over the next thirty days.',
        'Replace forty-five minutes of anxious scrolling with focused hands-on learning.',
        'Draft a calm financial buffer and backup-path note so fear stays concrete rather than vague.',
      ],
      hi: [
        'अगले तीस दिनों में अपने क्षेत्र से जुड़ा एक नया और उपयोगी कौशल सीखने का लक्ष्य चुनें।',
        'चिंता बढ़ाने वाली खबरों के बजाय प्रतिदिन पैंतालीस मिनट वास्तविक अभ्यास में लगाएँ।',
        'आर्थिक सुरक्षा और वैकल्पिक रास्ते की एक शांत लिखित योजना बनाएँ।',
      ],
    },
    questions: {
      bn: [
        'আমার কোন মানবিক গুণ ও দক্ষতা দ্রুত বদলে যাওয়া পৃথিবীতেও মূল্যবান থাকবে?',
        'অদূর ভবিষ্যতের আশঙ্কা কমিয়ে আজকের ৪৫ মিনিটে আমি কী শিখতে পারি?',
      ],
      en: [
        'Which human judgment and craft skills remain valuable even as tools change?',
        'What concrete forty-five-minute step today moves me from worry toward readiness?',
      ],
      hi: [
        'मेरे कौन-से मानवीय गुण और कौशल बदलाव के बीच भी उपयोगी बने रहेंगे?',
        'आज के पैंतालीस मिनट में मैं डर के बजाय तैयारी के लिए क्या कर सकता हूँ?',
      ],
    },
  },
  {
    id: 'abroad_parents_guilt',
    emotionTag: 'guilt_regret',
    triggers: [
      'bidesh', 'living abroad', 'parents far', 'abroad parents', 'বিদেশে থাকি',
      'বাবা মায়ের কাছে', 'মা বাবার কাছে যেতে পারছি না', 'spend enough time with my aging parents',
      'माता पिता से दूर', 'विदेश में माता पिता',
    ],
    verseIds: ['BG-17.14', 'BG-9.30', 'BG-6.5'],
    title: {
      bn: 'দূরে থেকেও পিতামাতার প্রতি দায়িত্ব ও অপরাধবোধ থেকে মুক্তি',
      en: 'Caring for Aging Parents from Afar Without Crushing Guilt',
      hi: 'दूर रहकर माता-पिता की देखभाल और अपराधबोध से मुक्ति',
    },
    opening: {
      bn: 'দূরত্ব আর কাজের চাপের কারণে নিজেকে দোষী মনে হওয়া আপনার ভালোবাসারই প্রমাণ। কিন্তু অপরাধবোধে ভেঙে না পড়ে, নিয়মিত শ্রদ্ধা, সচেতন যোগাযোগ ও বাস্তব যত্নের ছন্দ গড়াই আসল সেবা।',
      en: 'Feeling guilty when distance keeps you from aging parents comes from real love. Instead of sinking into self-condemnation, steady reverence, regular presence, and honest practical care honor them best.',
      hi: 'दूरी और कार्यभार के कारण अपराधबोध होना आपके प्रेम को दर्शाता है। स्वयं को कोसने के बजाय नियमित सम्मान, संवाद और व्यावहारिक देखभाल की स्पष्ट व्यवस्था बनाना ही सच्ची सेवा है।',
    },
    analogy: {
      bn: 'দূর থেকে একটি নিয়মিত প্রদীপ জ্বালিয়ে রাখা, মাঝে মাঝে বড় বন্যার মতো কান্নার চেয়ে অনেক বেশি আলো দেয়।',
      en: 'Lighting a small steady lamp every evening brings far more warmth than carrying silent remorse from afar.',
      hi: 'दूर रहकर भी नियमित स्नेह और संवाद का दीप जलाए रखना, चुपचाप पछताने से कहीं अधिक सहारा देता है।',
    },
    notMean: {
      bn: 'নিজেকে ক্ষমা করার অর্থ পিতামাতাকে ভুলে যাওয়া নয়—বরং স্থির মন নিয়ে বাস্তব সহায়তা নিশ্চিত করা।',
      en: 'Releasing crushing guilt does not mean neglecting parents; it restores the clarity needed to support them reliably.',
      hi: 'अपराधबोध कम करने का अर्थ जिम्मेदारी छोड़ना नहीं है; शांत मन से ही अधिक विश्वसनीय सहायता संभव है।',
    },
    steps: {
      bn: [
        'সপ্তাহে অন্তত ২–৩টি নির্দিষ্ট সময়ে কোনো তাড়াহুড়ো ছাড়া বাবা-মায়ের সাথে কথা বলুন।',
        'স্থানীয় বিশ্বস্ত আত্মীয় বা স্বাস্থ্যসেবা সহায়তার একটি বাস্তব ব্যবস্থা নিশ্চিত করুন।',
        'সপ্তাহান্তে বিশ্রাম ও কাজের সীমা বেঁধে রাখুন যাতে নিজেকে নিঃশেষ না করেন।',
      ],
      en: [
        'Set two or three unhurried weekly call times so presence is predictable and calm.',
        'Coordinate reliable local support—family, neighbors, or healthcare check-ins—where they live.',
        'Protect one real rest block at work/home so burnout does not turn care into exhaustion.',
      ],
      hi: [
        'सप्ताह में दो-तीन तय समय निकालकर बिना जल्दबाज़ी के माता-पिता से संवाद करें।',
        'उनके निवास स्थान पर विश्वसनीय स्थानीय सहायता या स्वास्थ्य जांच की व्यवस्था सुनिश्चित करें।',
        'अपने कार्य और विश्राम की स्पष्ट सीमा तय करें ताकि थकान आपकी सेवा को बोझ न बनाए।',
      ],
    },
    questions: {
      bn: [
        'আজ অপরাধবোধের বদলে কোন ছোট, বাস্তব কাজটি বাবা-মায়ের মুখে শান্তি আনবে?',
        'আমার কর্মজীবন ও পারিবারিক দায়িত্বের মাঝে কোন ভারসাম্যটি দীর্ঘমেয়াদে টেকসই?',
      ],
      en: [
        'What one concrete act this week would genuinely ease my parents’ day?',
        'What sustainable rhythm honors both my family duty and my own wellbeing?',
      ],
      hi: [
        'इस सप्ताह कौन-सा एक छोटा व्यावहारिक कदम माता-पिता के मन को सुकून देगा?',
        'कार्य और पारिवारिक कर्तव्य के बीच कौन-सा संतुलन लंबे समय तक निभेगा?',
      ],
    },
  },
  {
    id: 'marriage_inlaws_conflict',
    emotionTag: 'burnout_fatigue',
    triggers: [
      'sasural', 'in laws', 'in-laws', 'pati aur sasural', 'shaadi ka pressure',
      'marriage pressure', 'শ্বশুরবাড়ি', 'বিয়ের চাপ', 'সাসুরাল', 'ससुराल', 'शादी का दबाव',
      'pati aur', 'roz bahas',
    ],
    verseIds: ['BG-17.15', 'BG-12.13', 'BG-6.17'],
    title: {
      bn: 'দাম্পত্য ও শ্বশুরবাড়ির মতবিরোধে শান্ত ভারসাম্য',
      en: 'Calm Boundaries in Marriage & In-Laws Tension',
      hi: 'दाम्पत्य और ससुराल के मतभेदों में शांत संतुलन',
    },
    opening: {
      bn: 'প্রতিদিনের তর্ক ও পারিবারিক চাপ মন ও শরীরকে নিঃশেষ করে দেয়। নিজের মর্যাদা ও শান্তি বজায় রেখে সত্য, নম্র ও সংযত ভাষায় কথা বলা এবং বিশ্রামের ভারসাম্য রাখা জরুরি।',
      en: 'Daily arguments and family expectations drain both heart and body. Calm, truthful, non-agitating speech paired with fair boundaries and steady rest protects your dignity without adding bitterness.',
      hi: 'रोज़ाना की बहस और पारिवारिक दबाव मन और शरीर दोनों को थका देते हैं। शांत, सत्य और अहिंसक वाणी के साथ स्पष्ट सीमाएँ और पर्याप्त विश्राम रखना आपके आत्मसम्मान और संतुलन की रक्षा करता है।',
    },
    analogy: {
      bn: 'দুটি পাত্র একে অপরের সাথে ঠুকলে শব্দ বাড়ে; একটি স্থির থাকলে সংঘর্ষের তীব্রতা কমে যায়।',
      en: 'It takes two colliding currents to create loud turbulence; steadying your own tone lowers the heat without erasing your voice.',
      hi: 'टकराव से शोर बढ़ता है; अपने स्वर को शांत और स्पष्ट रखने से बिना झुके तनाव कम होता है।',
    },
    notMean: {
      bn: 'ধৈর্য ও নম্রতার অর্থ অসম্মান বা নির্যাতন মেনে নেওয়া নয়; কখনো অনিরাপদ লাগলে বিশ্বস্ত সাহায্য ও নিরাপদ সীমা অবশ্যই নিন।',
      en: 'Gentle speech does not mean accepting humiliation or harm; protect your safety and seek trusted support whenever boundaries are repeatedly violated.',
      hi: 'धैर्य का अर्थ अपमान या शोषण सहना नहीं है; बार-बार सीमा टूटने पर विश्वसनीय सहयोग और सुरक्षा प्राथमिकता है।',
    },
    steps: {
      bn: [
        'তর্কের উত্তপ্ত মুহূর্তে পাল্টা উত্তর না দিয়ে ১০ মিনিট বিরতি নিন ও পানি পান করুন।',
        'অভিযোগ নয়, “আমার কেমন লাগছে ও কী প্রয়োজন” তা শান্ত এক বাক্যে জানান।',
        'প্রতিদিন নিজের জন্য অন্তত ২০ মিনিট নীরব বিশ্রাম বা হাঁটার সময় নিশ্চিত করুন।',
      ],
      en: [
        'When a debate heats up, pause for ten quiet minutes before replying.',
        'State your need calmly in one “I feel / I need” sentence rather than listing past grievances.',
        'Protect twenty minutes daily for rest, walking, or quiet breathing to rebuild energy.',
      ],
      hi: [
        'बहस गर्म होने पर तुरंत जवाब देने के बजाय दस मिनट का शांत विराम लें।',
        'पुराने आरोप गिनने के बजाय एक शांत वाक्य में अपनी आवश्यकता और सीमा स्पष्ट करें।',
        'ऊर्जा वापस पाने के लिए रोज़ाना बीस मिनट शांत विश्राम या टहलने के लिए सुरक्षित रखें।',
      ],
    },
    questions: {
      bn: [
        'কোন বিষয়টি আমি সত্যিই বদলাতে পারি এবং কোনটি বারবার তর্ক করেও কেবল আমার ক্লান্তি বাড়াচ্ছে?',
        'সম্মান রেখে আমার সীমাটি সবচেয়ে সহজ কোন বাক্যে প্রকাশ করা যায়?',
      ],
      en: [
        'Which issue deserves one calm boundary conversation, and which argument only drains my energy?',
        'How can I speak firmly with kindness instead of sarcasm or silence?',
      ],
      hi: [
        'किस मुद्दे पर शांत सीमा तय करना आवश्यक है और किस बहस से केवल थकान बढ़ रही है?',
        'बिना कड़वाहट के मैं अपनी बात स्पष्ट रूप से कैसे रख सकता हूँ?',
      ],
    },
  },
  {
    id: 'friend_money_conflict',
    emotionTag: 'anger_hurt',
    triggers: [
      'paise udhaar', 'udhaar', 'lent money', 'borrow money', 'money argument', 'argue every week about money',
      'ধার দেওয়া টাকা', 'টাকা ধার', 'বন্ধু টাকা', 'পয়সা নিয়ে ঝগড়া', 'पैसे उधार', 'उधार पैसे',
    ],
    verseIds: ['BG-17.15', 'BG-12.13', 'BG-2.56'],
    title: {
      bn: 'বন্ধু বা আত্মীয়ের সাথে অর্থ নিয়ে মতবিরোধ',
      en: 'Money Disputes with Friends or Family',
      hi: 'मित्र या परिवार के साथ पैसे को लेकर मतभेद',
    },
    opening: {
      bn: 'সম্পর্কের ভেতরে টাকার হিসাব জড়িয়ে গেলে রাগ ও আঘাত দুটোই আসে। বিদ্বেষ জমিয়ে না রেখে শান্ত, স্পষ্ট ও লিখিত সীমার মাধ্যমে নিজের ন্যায্য পাওনা ও মানসিক স্থিরতা দুটোই রক্ষা করা যায়।',
      en: 'When unpaid money tangles with close ties, resentment quickly grows. Calm clarity, non-hostile truth, and concrete repayment boundaries protect both fairness and your inner peace.',
      hi: 'जब अपनों या मित्रों के साथ पैसे का विवाद जुड़ जाता है, तो क्रोध और संकोच दोनों बढ़ते हैं। बिना कटुता के स्पष्ट, सत्य और व्यावहारिक सीमा तय करके आप निष्पक्षता और शांति दोनों बचा सकते हैं।',
    },
    analogy: {
      bn: 'স্পষ্ট হিসাব একটি সেতুর রেলিংয়ের মতো—এটি সম্পর্কের ওপর অবিশ্বাস নয়, বরং পড়ে যাওয়া থেকে সুরক্ষা দেয়।',
      en: 'Clear financial agreements act like bridge railings—they do not destroy trust; they keep both sides safe from falling.',
      hi: 'स्पष्ट हिसाब-किताब पुल की रेलिंग जैसा है—यह अविश्वास नहीं, बल्कि रिश्ते को टूटने से बचाने का आधार है।',
    },
    notMean: {
      bn: 'রাগ সংযম করার অর্থ নিজের ন্যায্য টাকা ছেড়ে দেওয়া নয়; নম্রভাবে কিন্তু দৃঢ়তার সাথে সময়সীমা চাওয়া সম্পূর্ণ ন্যায়সঙ্গত।',
      en: 'Staying calm does not mean surrendering what you are fairly owed; polite, written timelines are completely ethical.',
      hi: 'शांत रहने का अर्थ अपना उचित अधिकार छोड़ना नहीं है; शालीनता से लिखित समयसीमा तय करना पूर्णतः उचित है।',
    },
    steps: {
      bn: [
        'রাগের মাথায় কথা না বলে ঠান্ডা মাথায় নির্দিষ্ট কিস্তি বা ফেরতের তারিখ প্রস্তাব করুন।',
        'সম্পর্কের ভবিষ্যৎ বাঁচাতে মৌখিক প্রতিশ্রুতির বদলে সংক্ষিপ্ত লিখিত নোট রাখুন।',
        'ভবিষ্যতে ততটুকুই ধার দিন, যতটুকু দেরি হলেও আপনার নিজের নিরাপত্তা ভাঙবে না।',
      ],
      en: [
        'Propose a calm, realistic repayment date or installment plan once anger has cooled.',
        'Confirm the agreed terms briefly in writing so memory never fuels weekly fights.',
        'Going forward, lend only amounts whose delay will not jeopardize your own stability.',
      ],
      hi: [
        'क्रोध शांत होने पर स्पष्ट और व्यावहारिक किस्त या वापसी की तारीख का प्रस्ताव रखें।',
        'बार-बार की बहस से बचने के लिए सहमति को संक्षेप में लिखकर पुष्टि करें।',
        'भविष्य में उतनी ही राशि उधार दें जिसके देर से लौटने पर आपकी सुरक्षा न बिगड़े।',
      ],
    },
    questions: {
      bn: [
        'আবেগ সরিয়ে এই বিষয়ে সবচেয়ে ন্যায্য ও বাস্তবসম্মত সমাধান কী হতে পারে?',
        'কীভাবে স্পষ্ট সীমানা রাখলে সম্পর্কের সম্মানও থাকে, আবার নিজের ক্ষতিও হয় না?',
      ],
      en: [
        'Setting anger aside, what fair and specific repayment plan works in reality?',
        'What clear boundary protects both my financial stability and my peace of mind?',
      ],
      hi: [
        'क्रोध को अलग रखकर इस मामले का सबसे निष्पक्ष और व्यावहारिक हल क्या है?',
        'कौन-सी स्पष्ट सीमा मेरी आर्थिक सुरक्षा और मानसिक शांति दोनों बचाए रखेगी?',
      ],
    },
  },
  {
    id: 'interview_rejection_confidence',
    emotionTag: 'self_doubt_failure',
    triggers: [
      'interview reject', 'job rejection', 'rejected from', 'three job interviews',
      'ইন্টারভিউতে রিজেক্ট', 'ইন্টারভিউ রিজেকশন', 'interview তে reject', 'इंटरव्यू में रिजेक्ट',
    ],
    verseIds: ['BG-2.38', 'BG-2.40', 'BG-6.5'],
    title: {
      bn: 'বারবার ইন্টারভিউ প্রত্যাখ্যান ও আত্মবিশ্বাস পুনরুদ্ধার',
      en: 'Bouncing Back from Repeated Interview Rejections',
      hi: 'इंटरव्यू में बार-बार असफलता और आत्मविश्वास की वापसी',
    },
    opening: {
      bn: 'বারবার প্রত্যাখ্যান এলে মন নিজেকেই ছোট ভাবতে শুরু করে। মনে রাখো, একটি ইন্টারভিউয়ের না মানেই তোমার যোগ্যতার চূড়ান্ত বিচার নয়—তোমার কোনো সৎ প্রস্তুতি কখনো বৃথা যায় না।',
      en: 'Repeated rejections quietly wear down self-trust. Remember: a single “no” is never the final verdict on your worth, and no sincere preparation effort is ever lost.',
      hi: 'लगातार अस्वीकृति से मन स्वयं पर संदेह करने लगता है। याद रखो, किसी एक इंटरव्यू का “नहीं” तुम्हारे मूल्य का अंतिम फैसला नहीं है—सच्चा प्रयास कभी व्यर्थ नहीं जाता।',
    },
    analogy: {
      bn: 'একজন কারিগর প্রতিবার খসড়া মাপ নেওয়ার পর নকশা আরও সূক্ষ্ম করে; প্রতিটি সংশোধন তাকে ভালো কাজের কাছে নিয়ে যায়।',
      en: 'Every rejected draft sharpens the craftsperson’s eye—iteration builds readiness rather than erasing talent.',
      hi: 'हर अभ्यास और संशोधन एक शिल्पकार के कौशल को और निखारता है; अस्वीकृति अंत नहीं, सुधार की सीढ़ी है।',
    },
    notMean: {
      bn: 'নিজেকে উৎসাহ দেওয়ার অর্থ প্রস্তুতির ঘাটতি এড়িয়ে যাওয়া নয়; সহমর্মিতার সাথে নির্দিষ্ট দুর্বলতাগুলো ঠিক করুন।',
      en: 'Self-encouragement should not ignore feedback gaps; pair kindness toward yourself with targeted mock practice.',
      hi: 'स्वयं को संभालने का अर्थ तैयारी की कमियों से मुँह मोड़ना नहीं है; करुणा के साथ अभ्यास में ठोस सुधार करें।',
    },
    steps: {
      bn: [
        'শেষ দুটি ইন্টারভিউয়ের কোন ১টি প্রশ্ন কঠিন লেগেছিল তা লিখে নিয়ে উত্তর অনুশীলন করুন।',
        'একটি প্রত্যাখ্যানের পর অন্তত ২৪ ঘণ্টা নিজেকে দোষারোপ করা থেকে বিরত রাখুন।',
        'একসাথে বিশটি আবেদনের চেয়ে প্রতিদিন ৩টি মানসম্মত আবেদন ও ১টি মক অনুশীলন করুন।',
      ],
      en: [
        'Note the one question or skill gap from recent interviews and rehearse it calmly.',
        'Give yourself a twenty-four-hour moratorium on harsh self-talk after any rejection.',
        'Prioritize three tailored applications and one brief mock answer daily over frantic blasting.',
      ],
      hi: [
        'पिछले इंटरव्यू के किसी एक कठिन प्रश्न को लिखकर उसका शांत अभ्यास करें।',
        'अस्वीकृति के बाद कम से कम चौबीस घंटे स्वयं को कोसने से रुकें।',
        'भीड़ भरे आवेदनों के बजाय प्रतिदिन तीन लक्षित आवेदन और एक अभ्यास उत्तर तैयार करें।',
      ],
    },
    questions: {
      bn: [
        'এই প্রত্যাখ্যান থেকে কোন একটি ছোট দক্ষতা বাড়ানোর স্পষ্ট সংকেত পাওয়া যাচ্ছে?',
        'একটি ফলাফল থেকে নিজের ব্যক্তিগত মূল্যকে আমি কীভাবে আলাদা রাখব?',
      ],
      en: [
        'What specific skill signal did the last interview quietly reveal?',
        'How can I separate my worth as a person from one hiring outcome?',
      ],
      hi: [
        'पिछले अनुभव से किस एक कौशल को सुधारने का स्पष्ट संकेत मिला?',
        'एक परिणाम से अपनी व्यक्तिगत योग्यता को मैं कैसे अलग रख सकता हूँ?',
      ],
    },
  },
  {
    id: 'post_breakup_closure',
    emotionTag: 'grief_loss',
    triggers: [
      'ex ki yaad', 'ex ke block', 'missing my ex', 'block korechi', 'cant forget ex',
      'প্রাক্তনকে ভুলতে', 'এক্সের কথা মনে', 'एक्स की याद', 'bhul nahi pa raha', 'yaad aa rahi',
    ],
    verseIds: ['BG-2.14', 'BG-2.11', 'BG-6.5'],
    title: {
      bn: 'বিচ্ছেদের পর স্মৃতি ও মনের স্থিরতা',
      en: 'Finding Closure & Calm After a Breakup',
      hi: 'ब्रेकअप के बाद यादों को सँभालना और मन की शांति',
    },
    opening: {
      bn: 'সম্পর্ক শেষ হলেও স্মৃতি হঠাৎ করে মুছে যায় না—মনের ভার ও কষ্ট অনুভব করা খুবই স্বাভাবিক। নিজেকে জোর না করে ধৈর্য, দিনচর্যার স্থিরতা ও আন্তরিক সহমর্মিতার মাধ্যমে ধীরে ধীরে নিজেকে গুছিয়ে নাও।',
      en: 'Even when a relationship ends, memories linger and weigh heavily. You do not need to force instant numbness—patience, steady routine, and gentle self-care help the mind settle season by season.',
      hi: 'रिश्ता समाप्त होने पर भी यादें तुरंत नहीं मिटतीं—मन का भारी लगना स्वाभाविक है। स्वयं पर कठोर हुए बिना धैर्य, नियमित दिनचर्या और आत्म-करुणा से मन धीरे-धीरे स्थिर होता है।',
    },
    analogy: {
      bn: 'ঝড় থামার পরও জলের ঢেউ কিছুক্ষণ থাকে; পাথর না ছুড়ে শান্তভাবে অপেক্ষা করলে জল নিজেই স্বচ্ছ হয়ে ওঠে।',
      en: 'Even after a storm stops, waves take time to quiet; stopping the urge to stir the water lets clarity return naturally.',
      hi: 'तूफान थमने के बाद भी पानी कुछ समय हिलता रहता है; उसे बार-बार न छेड़ने पर वह स्वतः निर्मल हो जाता है।',
    },
    notMean: {
      bn: 'এগিয়ে যাওয়ার অর্থ ভালোবাসাটি মিথ্যা ছিল তা নয়—বরং নিজেকে সম্মান করে বর্তমান জীবনে ফিরে আসা।',
      en: 'Moving forward does not erase what mattered; it honors your present health and dignity.',
      hi: 'आगे बढ़ने का अर्थ बीते समय का अपमान नहीं है; यह अपने वर्तमान संतुलन और आत्मसम्मान की रक्षा है।',
    },
    steps: {
      bn: [
        'পুরনো চ্যাট বা প্রোফাইল বারবার দেখা আজকের জন্য অন্তত ২৪ ঘণ্টা বন্ধ রাখুন।',
        'মন ভারী হলে ১০ মিনিট হাঁটুন বা একজন বিশ্বস্ত বন্ধুর সাথে কথা বলুন।',
        'ঘুম, খাবার ও সকালের কাজের একটি সাধারণ ছন্দ বজায় রাখুন।',
      ],
      en: [
        'Give yourself a calm twenty-four-hour pause from checking old messages or profiles.',
        'When waves of longing hit, walk for ten minutes or reach out to one trusted friend.',
        'Protect a simple anchor routine of sleep, meals, and one small daily task.',
      ],
      hi: [
        'पुराने संदेश या प्रोफ़ाइल देखने से आज कम से कम चौबीस घंटे का शांत विराम लें।',
        'मन भारी होने पर दस मिनट टहलें या किसी भरोसेमंद मित्र से बात करें।',
        'नींद, भोजन और एक छोटे दैनिक कार्य की सरल लय बनाए रखें।',
      ],
    },
    questions: {
      bn: [
        'কোন অভ্যাসটি এখন আমার ক্ষতটাকে শান্ত হওয়ার বদলে বারবার তাজা করছে?',
        'আজ নিজেকে একটু স্বস্তি দিতে কোন ছোট যত্নটি নিতে পারি?',
      ],
      en: [
        'Which habit keeps reopening the wound instead of letting it settle?',
        'What one gentle act today honors my own healing?',
      ],
      hi: [
        'कौन-सी आदत मन के घाव को शांत होने से रोक रही है?',
        'आज अपनी देखभाल के लिए मैं कौन-सा एक छोटा कदम उठा सकता हूँ?',
      ],
    },
  },
  {
    id: 'parent_anger_regret',
    emotionTag: 'guilt_regret',
    triggers: [
      'माता-पिता से कड़वे', 'पछतावा और शर्म', 'कड़वे शब्द कह दिए', 'মা বাবাকে খারাপ কথা',
      'বাবার সাথে খারাপ ব্যবহার', 'মায়ের সাথে খারাপ কথা', 'harsh words to parents', 'yelled at my parents',
    ],
    verseIds: ['BG-17.15', 'BG-9.30', 'BG-6.5'],
    title: {
      bn: 'রাগের মাথায় পিতামাতাকে কটু কথা বলার পর অনুশোচনা ও সংশোধন',
      en: 'Repairing Hurt After Harsh Words to Parents',
      hi: 'क्रोध में माता-पिता से कड़वे शब्द कहने के बाद सुधार',
    },
    opening: {
      bn: 'পিতামাতাকে কটু কথা বলে অনুতপ্ত হওয়া প্রমাণ করে আপনার ভেতরে বিবেক ও ভালোবাসা বেঁচে আছে। লজ্জায় চুপচাপ ভেঙে না পড়ে আন্তরিক ক্ষমা প্রার্থনা ও সংযত আচরণের মাধ্যমে সম্পর্ক নতুন করে গড়া সম্ভব।',
      en: 'Feeling genuine remorse after speaking harshly to parents shows your conscience and love are alive. Rather than hiding in shame, honest apology and gentler future speech rebuild trust.',
      hi: 'क्रोध में माता-पिता से कड़वे शब्द कहने पर पछतावा होना आपके भीतर की संवेदनशीलता और प्रेम का प्रमाण है। शर्म में टूटने के बजाय सच्ची क्षमा और शांत आचरण से रिश्ता फिर सँवर सकता है।',
    },
    analogy: {
      bn: 'ঘরের একটি দেয়ালে আঁচড় লাগলে ভেঙে ফেলার দরকার হয় না—যত্ন করে মেরামত করলেই ঘরটি আবার সুন্দর হয়।',
      en: 'A scratch on a home wall calls for careful repair, not tearing the whole house down.',
      hi: 'घर की दीवार पर खरोंच लगने पर उसे तोड़ा नहीं जाता—स्नेह और ध्यान से उसकी मरम्मत की जाती है।',
    },
    notMean: {
      bn: 'ক্ষমা চাওয়ার অর্থ নিজেকে অযোগ্য প্রমাণ করা নয়; দায়িত্বশীল মানুষ ভুল স্বীকার করে নিজের ভাষা আরও শান্ত করে।',
      en: 'Apologizing sincerely does not lower your dignity; owning a mistake calmly is real strength.',
      hi: 'क्षमा माँगना कमजोरी नहीं है; गलती स्वीकार कर अपनी वाणी सुधारना ही सच्चा साहस है।',
    },
    steps: {
      bn: [
        'কোনো অজুহাত ছাড়াই সহজভাবে বলুন—“রাগের মাথায় আমার এভাবে বলা উচিত হয়নি, আমি দুঃখিত।”',
        'মন গরম হলে কথা থামিয়ে ঘর থেকে একটু দূরে গিয়ে ৫টি গভীর শ্বাস নিন।',
        'আগামীকাল তাঁদের জন্য একটি ছোট যত্নশীল কাজ করুন (এক কাপ চা, বা মনোযোগ দিয়ে শোনা)।',
      ],
      en: [
        'Offer a plain, excuse-free apology: “I am sorry for speaking harshly; you did not deserve that tone.”',
        'Next time tension rises, pause and step aside for five slow breaths before replying.',
        'Follow words with one quiet act of care tomorrow—tea, help, or unhurried listening.',
      ],
      hi: [
        'बिना किसी बहाने के सरल शब्दों में क्षमा माँगें—“गुस्से में ऐसे बोलना मेरी गलती थी, मुझे खेद है।”',
        'अगली बार तनाव बढ़ते ही रुकें और पाँच गहरी श्वास लेकर ही उत्तर दें।',
        'कल उनके लिए स्नेह का कोई छोटा कार्य करें और शांत मन से उनकी बात सुनें।',
      ],
    },
    questions: {
      bn: [
        'কোন অস্থিরতা বা ক্লান্তির কারণে আমার কণ্ঠস্বর সেদিন কঠোর হয়ে গিয়েছিল?',
        'আজ একটি সৎ ও নম্র বাক্যের মাধ্যমে আমি কীভাবে দূরত্ব কমাতে পারি?',
      ],
      en: [
        'What hidden stress or exhaustion pushed my voice to turn sharp?',
        'What honest, brief sentence today begins repairing the bond?',
      ],
      hi: [
        'किस भीतर के तनाव या थकान के कारण मेरी वाणी उस दिन कठोर हो गई?',
        'आज किस सच्चे और सरल वाक्य से मैं संवाद को फिर मधुर बना सकता हूँ?',
      ],
    },
  },
];

export const EXTRA_TRANSLITERATION_LEXICON: Readonly<
  Record<string, { concepts: string[]; expand?: string[] }>
> = {
  // Hinglish / Banglish / mixed-language audit-proven gaps
  pati: { concepts: ['family_harmony', 'relationship_love'] },
  sasural: { concepts: ['family_harmony', 'conflict_resolution'] },
  shaadi: { concepts: ['family_harmony', 'relationship_love', 'decision_dilemma'] },
  bahas: { concepts: ['conflict_resolution', 'speech_communication'] },
  thak: { concepts: ['burnout_fatigue', 'moderation_balance'] },
  'thak gayi': { concepts: ['burnout_fatigue', 'moderation_balance'] },
  udhaar: { concepts: ['money_stewardship', 'conflict_resolution'] },
  paise: { concepts: ['money_stewardship', 'work_career'] },
  dosti: { concepts: ['relationship_love', 'compassion_forgiveness'] },
  dost: { concepts: ['relationship_love'] },
  tarrakki: { concepts: ['envy_comparison', 'work_career'] },
  pachhtawa: { concepts: ['guilt_regret', 'compassion_forgiveness'] },
  sharm: { concepts: ['guilt_regret', 'self_doubt_failure'] },
  kadwe: { concepts: ['speech_communication', 'anger_control'] },
  apmaan: { concepts: ['betrayal_hurt', 'equanimity_peace'] },
  bidesh: { concepts: ['loneliness_isolation', 'family_harmony'] },
  opoman: { concepts: ['betrayal_hurt', 'equanimity_peace'] },
  yaad: { concepts: ['grief_loss', 'attachment_letting_go'] },
  bhari: { concepts: ['grief_loss', 'burnout_fatigue'] },
  uljhan: { concepts: ['decision_dilemma', 'clarity_wisdom'] },
  irshya: { concepts: ['envy_comparison', 'gratitude_contentment'] },
  mehnat: { concepts: ['duty_action', 'discipline_habit'] },
  halat: { concepts: ['impermanence_change', 'equanimity_peace'] },
  faisla: { concepts: ['decision_dilemma', 'clarity_wisdom'] },
  kadam: { concepts: ['duty_action', 'discipline_habit'] },
  safalta: { concepts: ['outcome_detachment', 'purpose_svadharma'] },
  karm: { concepts: ['karma_yoga', 'duty_action'] },
  bhagya: { concepts: ['time_cosmic_order', 'free_will_choice'] },
  parenting: { concepts: ['family_harmony', 'compassion_forgiveness', 'speech_communication'] },
  startup: { concepts: ['work_career', 'self_doubt_failure', 'outcome_detachment'] },
  investor: { concepts: ['work_career', 'anxiety_fear'] },
  embarrassment: { concepts: ['self_doubt_failure', 'humility_simplicity'] },
  inferiority: { concepts: ['envy_comparison', 'self_doubt_failure'] },
  divert: { concepts: ['mind_restlessness', 'focus_meditation'] },
  scroll: { concepts: ['desire_craving', 'discipline_habit', 'focus_meditation'] },
  judge: { concepts: ['peer_pressure_social', 'equanimity_peace'] },
  communication: { concepts: ['speech_communication', 'relationship_love'] },
  'mental health': { concepts: ['equanimity_peace', 'mind_restlessness', 'moderation_balance'] },
  'emotional stability': { concepts: ['equanimity_peace', 'mind_restlessness'] },
  'self-respect': { concepts: ['inner_strength', 'equanimity_peace'] },
  'work-life balance': { concepts: ['moderation_balance', 'burnout_fatigue'] },
  compromise: { concepts: ['conflict_resolution', 'compassion_forgiveness'] },
  discouraged: { concepts: ['self_doubt_failure', 'hope_renewal'] },
  injustice: { concepts: ['truth_ethics', 'conflict_resolution'] },
  'পছতাওয়া': { concepts: ['guilt_regret', 'compassion_forgiveness'] },
  'পছতাওয়া': { concepts: ['guilt_regret', 'compassion_forgiveness'] },
  'অপরাধবোধ': { concepts: ['guilt_regret', 'compassion_forgiveness'] },
  'লজ্জা': { concepts: ['guilt_regret', 'self_doubt_failure'] },
  'অবিচার': { concepts: ['truth_ethics', 'conflict_resolution'] },
  'অযোগ্য': { concepts: ['self_doubt_failure', 'inner_strength'] },
  'पछतावा': { concepts: ['guilt_regret', 'compassion_forgiveness'] },
  'शर्म': { concepts: ['guilt_regret', 'self_doubt_failure'] },
  'कड़वे': { concepts: ['speech_communication', 'anger_control'] },
  'ईर्ष्या': { concepts: ['envy_comparison', 'gratitude_contentment'] },
  'कर्ज': { concepts: ['money_stewardship', 'anxiety_fear'] },
  'घाटा': { concepts: ['self_doubt_failure', 'money_stewardship'] },
  'बिजनेस': { concepts: ['work_career', 'outcome_detachment'] },
  'तरक्की': { concepts: ['envy_comparison', 'work_career'] },
  'गलत': { concepts: ['decision_dilemma', 'truth_ethics'] },
  'हालत': { concepts: ['impermanence_change', 'equanimity_peace'] },
  'फैसला': { concepts: ['decision_dilemma', 'clarity_wisdom'] },
  'कदम': { concepts: ['duty_action', 'discipline_habit'] },
  'सफलता': { concepts: ['outcome_detachment', 'purpose_svadharma'] },
  'ब्रेकअप': { concepts: ['grief_loss', 'attachment_letting_go', 'inner_strength'] },
  'अकेलापन': { concepts: ['loneliness_isolation', 'inner_strength'] },
  'तनाव': { concepts: ['anxiety_fear', 'mind_restlessness'] },
  'शक': { concepts: ['self_doubt_failure', 'clarity_wisdom'] },
  'आलस': { concepts: ['tamas_inertia', 'discipline_habit'] },
  'बीमारी': { concepts: ['body_health', 'anxiety_fear'] },
  'অসুখ': { concepts: ['body_health', 'anxiety_fear'] },
  'স্বাস্থ্য': { concepts: ['body_health', 'moderation_balance'] },
  'ব্যবসা': { concepts: ['work_career', 'decision_dilemma'] },
  'টাকা': { concepts: ['money_stewardship', 'anxiety_fear'] },
  'সন্তান': { concepts: ['family_harmony', 'compassion_forgiveness'] },
  'রাজনীতি': { concepts: ['conflict_resolution', 'equanimity_peace'] },
  'অভ্যাস': { concepts: ['discipline_habit', 'focus_meditation'] },
  'কন্ট্রোল': { concepts: ['anger_control', 'equanimity_peace'] },
  'burnt out': { concepts: ['burnout_fatigue', 'moderation_balance'] },
  detachment: { concepts: ['outcome_detachment', 'attachment_letting_go'] },
  lov: { concepts: ['relationship_love', 'compassion_forgiveness'] },
  krshna: { concepts: ['devotion_surrender', 'clarity_wisdom'] },
};

export const KNOWLEDGE_EXPANSION_STATS = {
  extraPlaybooks: EXTRA_PLAYBOOKS.length,
  extraLexiconKeys: Object.keys(EXTRA_TRANSLITERATION_LEXICON).length,
};
