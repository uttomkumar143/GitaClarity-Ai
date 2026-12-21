import type { VerseRecord } from '../types/gita';

// Deterministic lightweight checksum for corpus integrity verification (RT-01)
export function computeVerseChecksum(id: string, sanskrit: string, editionId: string): string {
  const input = `${editionId}|${id}|${sanskrit}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function makeVerse(v: Omit<VerseRecord, 'checksum' | 'editionId' | 'status' | 'sourceAttribution'>): VerseRecord {
  return {
    ...v,
    editionId: 'standard-700',
    status: 'PUBLISHED',
    sourceAttribution: 'Bhagavad Gita (Standard 700-Verse Edition) · Verified',
    checksum: computeVerseChecksum(v.id, v.sanskrit, 'standard-700'),
  };
}

export const VERIFIED_VERSES: VerseRecord[] = [
  makeVerse({
    id: 'BG-1.28',
    chapter: 1,
    verse: 28,
    sanskrit: 'कृपया परयाविष्टो विषीदन्निदमब्रवीत् । अर्जुन उवाच । दृष्ट्वेमं स्वजनं कृष्ण युयुत्सुं समुपस्थितम् ॥',
    transliteration: 'kṛpayā parayāviṣṭo viṣīdann idam abravīt | arjuna uvāca | dṛṣṭvemaṁ svajanaṁ kṛṣṇa yuyutsuṁ samupasthitam ||',
    translation: {
      en: 'Overcome with deep compassion and sorrow, Arjuna spoke: O Krishna, seeing my own kinsmen gathered here eager to fight.',
      bn: 'গভীর করুণা ও বিষাদে আচ্ছন্ন হয়ে অর্জুন বললেন—হে কৃষ্ণ, যুদ্ধের ইচ্ছায় সমবেত এই স্বজনদের দেখে আমার মন ভারাক্রান্ত হয়ে উঠছে।',
      hi: 'गहरी करुणा और विषाद से भरकर अर्जुन ने कहा — हे कृष्ण! युद्ध की इच्छा से यहाँ उपस्थित अपने इन स्वजनों को देखकर मेरा मन व्याकुल हो रहा है।',
    },
    context: {
      en: 'After Krishna drives the chariot between both armies, Arjuna recognizes elders, teachers, and family on both sides, marking the emotional turning point that opens the Gita.',
      bn: 'শ্রীকৃষ্ণ দুই সেনার মাঝে রথ থামানোর পর অর্জুন উভয় পক্ষে গুরু, প্রবীণ ও আত্মীয়দের দেখে গভীর দ্বিধায় পড়েন—এখান থেকেই গীতার সংবাদের সূচনা।',
      hi: 'श्रीकृष्ण द्वारा दोनों सेनाओं के मध्य रथ ले जाने पर अर्जुन दोनों ओर गुरुजनों और परिजनों को देखते हैं; यहीं से गीता के संवाद की भूमिका बनती है।',
    },
    whyThisVerse: {
      en: 'It honors the moment when empathy and shock pause a person mid-action, showing that honest feeling precedes real clarity.',
      bn: 'এটি সেই মানবিক মুহূর্তকে সম্মান জানায় যখন সহমর্মিতা ও ধাক্কা আমাদের থামিয়ে দেয়; সৎ অনুভূতিই প্রকৃত স্বচ্ছতার প্রথম ধাপ।',
      hi: 'यह उस क्षण का सम्मान करता है जब संवेदना और विषाद मनुष्य को ठहरने पर विवश करते हैं; ईमानदार स्वीकार ही स्पष्टता की शुरुआत है।',
    },
    whatItDoesNotMean: {
      en: 'It does not equate compassion with weakness or collapse; it invites thoughtful guidance rather than impulsive action.',
      bn: 'এর অর্থ সহমর্মিতা মানেই দুর্বলতা নয়; বরং তাড়াহুড়ো করে কাজ না করে সচেতন পথনির্দেশ চাওয়ার আহ্বান।',
      hi: 'इसका अर्थ करुणा को कमज़ोरी मानना नहीं है; यह आवेगी कदम की बजाय विवेकपूर्ण मार्गदर्शन लेने का संकेत है।',
    },
    interpretations: {
      modern: {
        en: 'Pausing when emotions spike is wise leadership. Name what is weighing on you before committing to irreversible action.',
        bn: 'আবেগ তীব্র হলে থামা বুদ্ধিমানের কাজ। বড় পদক্ষেপের আগে মনের ভারটি স্পষ্টভাবে চিনুন।',
        hi: 'भावनाओं के तेज़ होने पर ठहरना समझदारी है। बड़े निर्णय से पहले भीतर की पीड़ा को स्पष्ट पहचानें।',
      },
      advaita: {
        en: 'Grief begins where identification with separate roles tightens; witnessing the sorrow gently opens space for inquiry.',
        bn: 'পৃথক ভূমিকার প্রতি আসক্তি বাড়লেই শোক জাগে; সেই শোককে শান্তভাবে দেখলেই আত্মজিজ্ঞাসার পথ খোলে।',
        hi: 'अलग-अलग भूमिकाओं से गहरी पहचान होने पर शोक उभरता है; उसे शांत होकर देखने से जिज्ञासा का द्वार खुलता है।',
      },
      bhakti: {
        en: 'Arjuna speaks openly to Krishna without hiding his distress—honesty is the doorway to trusting guidance.',
        bn: 'অর্জুন নিজের কষ্ট না লুকিয়ে খোলা মনে শ্রীকৃষ্ণের কাছে বলেন—সততাই ভরসা ও পথনির্দেশের প্রবেশদ্বার।',
        hi: 'अर्जुन अपना दुख छिपाए बिना श्रीकृष्ण से साझा करते हैं; यही निष्कपटता मार्गदर्शन का द्वार खोलती है।',
      },
    },
    topics: ['grief', 'relationships', 'anxiety'],
    keywords: ['compassion', 'sorrow', 'kinsmen', 'hesitation', 'overwhelmed', 'pause', 'family'],
  }),
  makeVerse({
    id: 'BG-1.46',
    chapter: 1,
    verse: 46,
    sanskrit: 'यदि मामप्रतीकारमशस्त्रं शस्त्रपाणयः । धार्तराष्ट्रा रणे हन्युस्तन्मे क्षेमतरं भवेत् ॥',
    transliteration: 'Yadi mām apratīkāram aśastraṁ śastra-pāṇayaḥ | Dhārtarāṣṭrā raṇe hanyus tan me kṣemataraṁ bhavet ||',
    translation: {
      en: 'Even if the armed sons of Dhritarashtra were to strike me down while I stand unarmed and unresisting, that would feel safer to me than acting out of harm.',
      bn: 'আমি নিরস্ত্র ও প্রতিরোধহীন অবস্থায় থাকলে সশস্ত্র ধৃতরাষ্ট্রপুত্রেরা যদি আমাকে আঘাত করে, তবুও তা আমার কাছে এই সংঘাতের চেয়ে শ্রেয় মনে হচ্ছে।',
      hi: 'यदि शस्त्रधारी धृतराष्ट्रपुत्र मुझ निहत्थे और बिना विरोध करने वाले को रण में मार दें, तो भी वह मेरे लिए अधिक कल्याणकारी होगा।',
    },
    context: {
      en: 'Right before the battle begins, Arjuna asks to see both sides. Seeing family, teachers, and friends arrayed opposite him, grief overwhelms him and he considers stepping back entirely rather than causing harm.',
      bn: 'যুদ্ধ শুরুর ঠিক আগে অর্জুন দুই পক্ষকে দেখতে চান। সামনে আত্মীয়, গুরু ও বন্ধুদের দেখে গভীর শোক ও দ্বিধা তাঁকে আচ্ছন্ন করে, এবং তিনি অস্ত্র ত্যাগের কথা ভাবেন।',
      hi: 'युद्ध आरंभ होने से ठीक पहले अर्जुन दोनों सेनाओं को देखते हैं। सामने परिजनों, गुरुओं और मित्रों को देखकर शोक और दुविधा उन्हें घेर लेती है।',
    },
    whyThisVerse: {
      en: 'It validates that feeling overwhelmed, reluctant, or deeply conflicted at a hard crossroads is a human starting point—not a personal failure.',
      bn: 'কঠিন সিদ্ধান্তের সামনে অস্থির বা দ্বিধান্বিত হওয়া মানুষের স্বাভাবিক প্রতিক্রিয়া—এটি কোনো ব্যর্থতা নয়।',
      hi: 'यह श्लोक दर्शाता है कि कठिन मोड़ पर दुविधा और भारीपन महसूस करना मानवीय है, कमज़ोरी नहीं।',
    },
    whatItDoesNotMean: {
      en: 'It does not encourage staying passive in unsafe situations or accepting physical harm. Seek safety and support whenever danger is real.',
      bn: 'এর অর্থ বিপজ্জনক বা ক্ষতিকর পরিস্থিতিতে নীরবে থাকা নয়। বাস্তব ঝুঁকি থাকলে নিরাপত্তা ও সহায়তা নেওয়া জরুরি।',
      hi: 'इसका अर्थ असुरक्षित या हानिकारक स्थिति में चुपचाप सहना नहीं है। वास्तविक संकट में सुरक्षा और सहायता लें।',
    },
    interpretations: {
      modern: {
        en: 'Before big decisions, emotional flooding narrows our view. Acknowledge grief or exhaustion honestly before trying to solve everything.',
        bn: 'বড় সিদ্ধান্তের আগে আবেগের চাপ দৃষ্টিভঙ্গি সংকুচিত করে। সমাধান খোঁজার আগে নিজের ক্লান্তি ও বেদনাকে শান্তভাবে স্বীকার করুন।',
        hi: 'बड़े निर्णय से पहले भावनाओं का दबाव दृष्टि को संकुचित करता है। समाधान से पहले अपनी थकान और पीड़ा को स्वीकारें।',
      },
      advaita: {
        en: 'Arjuna confuses shifting roles and relationships with ultimate reality, creating deep inner paralysis.',
        bn: 'পরিবর্তনশীল সম্পর্ক ও ভূমিকাকে চূড়ান্ত মনে করলে মনে গভীর অস্থিরতা ও জড়তা তৈরি হয়।',
        hi: 'अस्थायी भूमिकाओं और संबंधों को ही अंतिम सत्य मान लेने से भीतर गहरा संकोच और दुख उत्पन्न होता है।',
      },
      bhakti: {
        en: 'Honest vulnerability opens the dialogue—only when Arjuna admits he cannot carry the burden alone does deeper guidance begin.',
        bn: 'অকপট স্বীকারোক্তি থেকেই গভীর সংবাদের সূচনা হয়—অর্জুন যখন অসহায়ত্ব স্বীকার করেন, তখনই প্রকৃত দিকনির্দেশনা আসে।',
        hi: 'निष्कपट विनम्रता से ही संवाद शुरू होता है—जब अर्जुन अपनी उलझन स्वीकारते हैं, तभी मार्गदर्शन आरंभ होता है।',
      },
    },
    topics: ['grief', 'relationships', 'anxiety'],
    keywords: ['grief', 'overwhelmed', 'conflict', 'family', 'pause', 'hesitation', 'shock', 'sad', 'tear'],
  }),
  makeVerse({
    id: 'BG-2.7',
    chapter: 2,
    verse: 7,
    sanskrit: 'कार्पण्यदोषोपहतस्वभावः पृच्छामि त्वां धर्मसम्मूढचेताः । यच्छ्रेयः स्यान्निश्चितं ब्रूहि तन्मे शिष्यस्तेऽहं शाधि मां त्वां प्रपन्नम् ॥',
    transliteration: 'kārpaṇya-doṣopahata-svabhāvaḥ pṛcchāmi tvāṁ dharma-sammūḍha-cetāḥ | yac chreyaḥ syān niścitaṁ brūhi tan me śiṣyas te ’haṁ śādhi māṁ tvāṁ prapannam ||',
    translation: {
      en: 'With my nature weighed down by helpless pity and my mind confused about duty, I ask You: tell me for certain what is truly good. I am Your student; instruct me who seeks refuge in You.',
      bn: 'দুর্বলতার দোষে আমার স্বভাব আচ্ছন্ন এবং কর্তব্য সম্পর্কে আমার মন বিভ্রান্ত; তাই আমি আপনাকে জিজ্ঞাসা করছি—যা নিশ্চিত মঙ্গলজনক, তাই আমাকে বলুন। আমি আপনার শিষ্য, আপনার শরণাগত—আমাকে উপদেশ দিন।',
      hi: 'कायरता के दोष से प्रभावित स्वभाव और धर्म के विषय में भ्रमित मन वाला मैं आपसे पूछता हूँ कि मेरे लिए जो निश्चित रूप से श्रेयस्कर हो, वह कहिए। मैं आपका शिष्य हूँ; शरण में आए मुझे उपदेश दीजिए।',
    },
    context: {
      en: 'After debating back and forth with himself, Arjuna admits he cannot solve his moral deadlock alone and sincerely asks Krishna to teach him.',
      bn: 'নিজের সাথে দীর্ঘ দ্বন্দ্বের পর অর্জুন স্বীকার করেন যে তিনি একা এই নৈতিক জট খুলতে পারছেন না, এবং আন্তরিকভাবে শ্রীকৃষ্ণের কাছে শিক্ষা চান।',
      hi: 'स्वयं से लंबे द्वंद्व के बाद अर्जुन स्वीकार करते हैं कि वे अकेले निर्णय नहीं ले पा रहे हैं और विनम्रतापूर्वक श्रीकृष्ण से शिक्षा माँगते हैं।',
    },
    whyThisVerse: {
      en: 'It models the exact turning point from stuck rumination to teachable clarity: admitting confusion and asking clearly for help.',
      bn: 'এটি আটকে থাকা দুশ্চিন্তা থেকে স্পষ্টতার দিকে ফেরার পথ দেখায়: বিভ্রান্তি স্বীকার করে আন্তরিকভাবে সাহায্য চাওয়া।',
      hi: 'यह उलझन से स्पष्टता की ओर बढ़ने का आदर्श क्षण दिखाता है: भ्रम को स्वीकार कर ईमानदारी से मार्गदर्शन माँगना।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean surrendering your intelligence forever; it marks humility at the start of serious reflection.',
      bn: 'এর অর্থ নিজের বিচারবুদ্ধি চিরতরে ত্যাগ করা নয়; এটি গভীর চিন্তার শুরুতে বিনয়ী মানসিকতার পরিচয়।',
      hi: 'इसका अर्थ अपना विवेक छोड़ देना नहीं है; यह गंभीर आत्मचिंतन की शुरुआत में विनम्रता का भाव है।',
    },
    interpretations: {
      modern: {
        en: 'Growth accelerates the moment you drop the act of knowing everything and ask a direct, honest question.',
        bn: 'সব জানার ভান ছেড়ে সরাসরি ও সৎ প্রশ্ন করলে শেখা ও সিদ্ধান্ত নেওয়া অনেক সহজ হয়।',
        hi: 'सब कुछ जानने का दिखावा छोड़कर सीधा और सच्चा प्रश्न पूछते ही स्पष्टता तेज़ी से आती है।',
      },
      advaita: {
        en: 'Recognizing the limits of conditioned judgment prepares the mind to hear timeless wisdom clearly.',
        bn: 'সীমিত বিচারের সীমাবদ্ধতা মেনে নিলে মন চিরন্তন সত্য শোনার জন্য প্রস্তুত হয়।',
        hi: 'सीमित बुद्धि की सीमा स्वीकार करने पर ही मन स्थायी विवेक को सुनने योग्य बनता है।',
      },
      bhakti: {
        en: 'A humble heart that asks for help opens the door to grace and steady direction.',
        bn: 'বিনয়ী হৃদয়ে সাহায্য চাওয়াই কৃপা ও স্থির পথনির্দেশের দরজা খুলে দেয়।',
        hi: 'विनम्र हृदय से मार्गदर्शन माँगने पर जीवन में स्थिर दिशा और संबल प्रकट होता है।',
      },
    },
    topics: ['duty', 'purpose', 'anxiety'],
    keywords: ['confused', 'help', 'guidance', 'student', 'humility', 'duty', 'indecision', 'refuge'],
  }),
  makeVerse({
    id: 'BG-2.11',
    chapter: 2,
    verse: 11,
    sanskrit: 'श्रीभगवानुवाच । अशोच्यानन्वशोचस्त्वं प्रज्ञावादांश्च भाषसे । गतासूनगतासूंश्च नानुशोचन्ति पण्डिताः ॥',
    transliteration: 'śrī-bhagavān uvāca | aśocyān anvaśocas tvaṁ prajñā-vādāṁś ca bhāṣase | gatāsūn agatāsūṁś ca nānuśocanti paṇḍitāḥ ||',
    translation: {
      en: 'The Blessed Lord said: You grieve for those who should not be grieved for, yet you speak words of wisdom. The truly wise grieve neither for the departed nor for the living.',
      bn: 'শ্রীভগবান বললেন—যাঁদের জন্য শোক করা উচিত নয়, তাঁদের জন্য তুমি শোক করছ, আবার পণ্ডিতের মতো কথাও বলছ। প্রকৃত জ্ঞানীগণ মৃত বা জীবিত—কারও জন্যই অহেতুক শোক করেন না।',
      hi: 'श्रीभगवान ने कहा — जिनके लिए शोक करना उचित नहीं है, उनके लिए तुम शोक कर रहे हो और ज्ञानियों जैसी बातें कहते हो; परन्तु सच्चे ज्ञानी पुरुष मृत और जीवित दोनों के लिए शोक नहीं करते।',
    },
    context: {
      en: 'Krishna begins his core teaching in the Gita directly after Arjuna’s surrender, gently distinguishing surface arguments from calm, deeper wisdom.',
      bn: 'অর্জুনের শরণাগতির ঠিক পরেই শ্রীকৃষ্ণ গীতার মূল উপদেশ শুরু করেন এবং বাইরের যুক্তির সাথে গভীর জ্ঞানের পার্থক্য তুলে ধরেন।',
      hi: 'अर्जुन के निवेदन के तुरंत बाद श्रीकृष्ण गीता का मुख्य उपदेश आरंभ करते हुए ऊपरी तर्कों और गहरे विवेक का अंतर समझाते हैं।',
    },
    whyThisVerse: {
      en: 'It invites noticing when smart-sounding reasoning is actually covering fear or grief rather than clarifying reality.',
      bn: 'এটি লক্ষ্য করতে শেখায় কখন চতুর যুক্তির আড়ালে আসলে ভয় বা শোক কাজ করছে।',
      hi: 'यह पहचानने की दृष्टि देता है कि कब बुद्धिमान प्रतीत होने वाले तर्क वास्तव में भय या शोक को ढँक रहे होते हैं।',
    },
    whatItDoesNotMean: {
      en: 'It does not forbid mourning loved ones; it urges seeing life and change with wider wisdom instead of despair.',
      bn: 'এর অর্থ প্রিয়জনের বিয়োগে শোক নিষেধ নয়; বরং হতাশায় ভেঙে না পড়ে জীবন ও পরিবর্তনকে বৃহত্তর দৃষ্টিতে দেখা।',
      hi: 'इसका अर्थ संवेदना या शोक को दबाना नहीं है; बल्कि निराशा में डूबने की बजाय व्यापक समझ से जीवन को देखना है।',
    },
    interpretations: {
      modern: {
        en: 'Check whether your explanations are solving the problem or rationalizing avoidance driven by fear.',
        bn: 'নিজেকে জিজ্ঞাসা করুন—আমার যুক্তিগুলো কি সমাধান দিচ্ছে, নাকি ভয়ের কারণে এড়িয়ে যাওয়ার অজুহাত তৈরি করছে?',
        hi: 'जाँचें कि आपके तर्क वास्तविक समाधान खोज रहे हैं या भय से बचने का औचित्य बना रहे हैं।',
      },
      advaita: {
        en: 'Wisdom looks past shifting appearances to what cannot be destroyed, loosening existential dread.',
        bn: 'জ্ঞান পরিবর্তনশীল রূপের ওপারে অবিনাশী সত্যকে দেখে, ফলে গভীর ভয় হালকা হয়।',
        hi: 'विवेक बदलते रूपों के पार अविनाशी सत्य को देखता है, जिससे गहरा भय शांत होता है।',
      },
      bhakti: {
        en: 'Remembering that every soul belongs to a larger eternal care eases helpless sorrow.',
        bn: 'প্রতিটি প্রাণ এক বৃহৎ চিরন্তন আশ্রয়ের অন্তর্গত—এই বোধ অসহায় শোককে হালকা করে।',
        hi: 'यह विश्वास कि हर जीव एक शाश्वत संरक्षण में है, असहाय शोक को हल्का कर देता है।',
      },
    },
    topics: ['grief', 'purpose', 'anxiety'],
    keywords: ['grief', 'wisdom', 'rationalizing', 'perspective', 'loss', 'sorrow', 'clarity'],
  }),
  makeVerse({
    id: 'BG-2.12',
    chapter: 2,
    verse: 12,
    sanskrit: 'न त्वेवाहं जातु नासं न त्वं नेमे जनाधिपाः । न चैव न भविष्यामः सर्वे वयमतः परम् ॥',
    transliteration: 'na tv evāhaṁ jātu nāsaṁ na tvaṁ neme janādhipāḥ | na caiva na bhaviṣyāmaḥ sarve vayam ataḥ param ||',
    translation: {
      en: 'Never was there a time when I did not exist, nor you, nor all these rulers; nor in the future shall any of us cease to be.',
      bn: 'এমন কোনো সময় ছিল না যখন আমি ছিলাম না, বা তুমি ছিলে না, কিংবা এই রাজন্যবর্গ ছিলেন না; এবং ভবিষ্যতেও আমরা কেউই অস্তিত্বহীন হবো না।',
      hi: 'वास्तव में ऐसा कभी नहीं था कि मैं किसी काल में नहीं था, अथवा तुम नहीं थे, या ये राजालोग नहीं थे; और न ही ऐसा होगा कि आगे चलकर हम सब नहीं रहेंगे।',
    },
    context: {
      en: 'Krishna immediately anchors his first lesson in continuity—reminding Arjuna that existence stretches far beyond one anxious moment.',
      bn: 'শ্রীকৃষ্ণ তাঁর প্রথম শিক্ষাতেই ধারাবাহিকতার ভিত্তি স্থাপন করেন—অস্তিত্ব একটি অস্থির মুহূর্তের চেয়ে অনেক গভীর ও বিস্তৃত।',
      hi: 'श्रीकृष्ण अपने पहले उपदेश में ही निरंतरता का बोध कराते हैं—अस्तित्व किसी एक व्याकुल क्षण से कहीं व्यापक है।',
    },
    whyThisVerse: {
      en: 'It widens a panicked short-term view into calm continuity and perspective.',
      bn: 'এটি আতঙ্কিত স্বল্পমেয়াদি দৃষ্টিভঙ্গিকে শান্ত ও দীর্ঘমেয়াদি পরিপ্রেক্ষিতে প্রসারিত করে।',
      hi: 'यह घबराई हुई तात्कालिक दृष्टि को शांत और दीर्घकालिक दृष्टिकोण में विस्तार देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not dismiss the real value of present choices or human relationships; it simply dissolves panic about impermanence.',
      bn: 'এর অর্থ বর্তমান সম্পর্ক বা সিদ্ধান্তের গুরুত্ব কমানো নয়; বরং ক্ষণস্থায়িত্বের আতঙ্ক দূর করা।',
      hi: 'इसका अर्थ वर्तमान संबंधों या निर्णयों का महत्व कम करना नहीं है; यह केवल अनित्यता के आतंक को शांत करता है।',
    },
    interpretations: {
      modern: {
        en: 'Zoom out. When a crisis feels like the end of everything, remembering the long arc restores calm decision-making.',
        bn: 'একটু দূর থেকে দেখুন। যখন কোনো সংকট সব শেষ বলে মনে হয়, তখন দীর্ঘ সময়ের কথা ভাবলে শান্তি ফিরে আসে।',
        hi: 'थोड़ा पीछे हटकर देखें। जब कोई संकट सब कुछ समाप्त होता लगे, तो बड़ा समय-चक्र याद करना संतुलन लौटाता है।',
      },
      advaita: {
        en: 'Consciousness is continuous and unbroken across changing eras and forms.',
        bn: 'যুগ ও রূপ বদলালেও চৈতন্যের ধারাবাহিকতা অখণ্ড ও অবিচ্ছিন্ন।',
        hi: 'काल और रूप बदलते रहते हैं, पर चैतन्य की निरंतरता अखंड बनी रहती है।',
      },
      bhakti: {
        en: 'Your relationship with the eternal source has no expiration date; take heart.',
        bn: 'শাশ্বত উৎসের সাথে আপনার সম্পর্ক কখনো ফুরিয়ে যায় না—মনে ভরসা রাখুন।',
        hi: 'शाश्वत स्रोत के साथ आपका संबंध कभी समाप्त नहीं होता; हृदय में धैर्य रखें।',
      },
    },
    topics: ['grief', 'anxiety', 'purpose'],
    keywords: ['continuity', 'eternal', 'perspective', 'zoom out', 'loss', 'calm', 'existence'],
  }),
  makeVerse({
    id: 'BG-2.13',
    chapter: 2,
    verse: 13,
    sanskrit: 'देहिनोऽस्मिन्यथा देहे कौमारं यौवनं जरा । तथा देहान्तरप्राप्तिर्धीरस्तत्र न मुह्यति ॥',
    transliteration: 'dehino ’smin yathā dehe kaumāraṁ yauvanaṁ jarā | tathā dehāntara-prāptir dhīras tatra na muhyati ||',
    translation: {
      en: 'Just as the embodied soul passes through childhood, youth, and old age in this body, so does it pass into another body; the steady person is not bewildered by this.',
      bn: 'যেমন এই দেহে দেহী আত্মার কৈশোর, যৌবন ও জরা আসে, তেমনি দেহান্তরও ঘটে; ধীর ও স্থির মানুষ এতে মোহাচ্ছন্ন হন না।',
      hi: 'जैसे इस देह में देही जीवात्मा की कुमार, युवा और वृद्धावस्था होती है, वैसे ही उसे अन्य शरीर की प्राप्ति होती है; धीर पुरुष इसमें मोहित नहीं होता।',
    },
    context: {
      en: 'Using the familiar arc of growing from childhood to old age, Krishna explains change as a natural rhythm rather than a sudden betrayal.',
      bn: 'শৈশব থেকে বার্ধক্যের পরিচিত উদাহরণ দিয়ে শ্রীকৃষ্ণ বোঝান যে পরিবর্তন হঠাৎ বিপর্যয় নয়, জীবনের স্বাভাবিক ছন্দ।',
      hi: 'बचपन से बुढ़ापे तक की परिचित यात्रा के उदाहरण से श्रीकृष्ण समझाते हैं कि परिवर्तन जीवन की स्वाभाविक गति है।',
    },
    whyThisVerse: {
      en: 'It helps you move through major life transitions—career shifts, aging, endings—without losing your center.',
      bn: 'জীবনের বড় পরিবর্তন—কাজের পালাবদল, বয়স বা কোনো অধ্যায়ের সমাপ্তি—নিজের স্থিরতা না হারিয়ে পেরোতে এটি সাহায্য করে।',
      hi: 'यह जीवन के बड़े बदलावों—करियर, अवस्था या किसी अध्याय के अंत—के बीच स्थिर रहने में सहायता करता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean ignoring bodily health or caring less about loved ones; it asks for resilience alongside care.',
      bn: 'এর অর্থ শরীরের যত্ন বা ভালোবাসার গুরুত্ব কমানো নয়; বরং যত্নের পাশাপাশি মানসিক দৃঢ়তা রাখা।',
      hi: 'इसका अर्थ शरीर या रिश्तों की परवाह छोड़ना नहीं है; बल्कि देखभाल के साथ मानसिक धैर्य बनाए रखना है।',
    },
    interpretations: {
      modern: {
        en: 'You have already survived earlier seasons of change. Treat this transition as the next chapter, not the collapse of who you are.',
        bn: 'আপনি আগেই পরিবর্তনের বহু ঋতু পেরিয়ে এসেছেন। বর্তমান বদলটিকে ভেঙে পড়া নয়, নতুন অধ্যায় হিসেবে দেখুন।',
        hi: 'आप पहले भी बदलाव के कई दौर पार कर चुके हैं। इस परिवर्तन को अंत नहीं, अगला अध्याय मानकर चलें।',
      },
      advaita: {
        en: 'The witness remains constant while every stage of body and mind passes through.',
        bn: 'দেহ ও মনের প্রতিটি পর্যায় বদলে যায়, কিন্তু সাক্ষী চৈতন্য স্থির থাকে।',
        hi: 'शरीर और मन की हर अवस्था बदलती है, पर उन्हें जानने वाला साक्षी एकसा रहता है।',
      },
      bhakti: {
        en: 'Trust the same steady hand that carried you from childhood through every season so far.',
        bn: 'যে নির্ভরযোগ্য আশ্রয় শৈশব থেকে প্রতিটি সময়ে সাথে ছিল, আজও তার ওপর ভরসা রাখুন।',
        hi: 'जिस स्थिर संबल ने बचपन से अब तक हर चरण में सँभाला, उसी पर भरोसा बनाए रखें।',
      },
    },
    topics: ['grief', 'anxiety', 'purpose'],
    keywords: ['change', 'transition', 'aging', 'stages', 'steady', 'resilience', 'growth'],
  }),
  makeVerse({
    id: 'BG-2.14',
    chapter: 2,
    verse: 14,
    sanskrit: 'मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः । आगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत ॥',
    transliteration: 'Mātrā-sparśās tu kaunteya śītoṣṇa-sukha-duḥkha-dāḥ | Āgamāpāyino ’nityās tāṁs titikṣasva bhārata ||',
    translation: {
      en: 'The contact of the senses with the world brings heat and cold, pleasure and pain. They come and go and are impermanent; endure them with steadiness.',
      bn: 'হে কৌন্তেয়, ইন্দ্রিয়ের সাথে বাইরের বিষয়ের সংযোগে শীত-উষ্ণতা এবং সুখ-দুঃখ আসে। এগুলো ক্ষণস্থায়ী—আসে এবং চলে যায়; ধৈর্যের সাথে এগুলো সহ্য করো।',
      hi: 'हे कौन्तेय, इंद्रियों का विषयों से संयोग सर्दी-गर्मी तथा सुख-दुख देता है। ये आने-जाने वाले और अस्थायी हैं; इन्हें धैर्यपूर्वक सहन करो।',
    },
    context: {
      en: 'Seeing Arjuna overwhelmed by sorrow and fear of loss, Krishna shifts his view away from immediate emotional shock toward the natural rhythm of passing experiences.',
      bn: 'অর্জুনকে শোকে ভেঙে পড়তে দেখে শ্রীকৃষ্ণ তাঁর দৃষ্টি তাৎক্ষণিক আবেগ থেকে সরিয়ে অভিজ্ঞতার ক্ষণস্থায়ী প্রকৃতির দিকে ফেরান।',
      hi: 'अर्जुन को शोक में डूबा देखकर श्रीकृष्ण उनका ध्यान तात्कालिक उद्वेग से हटाकर अनुभवों की अस्थायी प्रकृति की ओर ले जाते हैं।',
    },
    whyThisVerse: {
      en: 'When distress feels permanent, remembering that intense emotions rise and pass creates breathing room before you decide.',
      bn: 'যখন কষ্ট চিরস্থায়ী মনে হয়, তখন অনুভূতিগুলো যে আসে ও যায়—এই বোধ সিদ্ধান্ত নেওয়ার আগে কিছুটা মানসিক পরিসর দেয়।',
      hi: 'जब पीड़ा स्थायी लगने लगे, तब यह स्मरण कि तीव्र भाव आते और जाते हैं, निर्णय से पहले मानसिक ठहराव देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean suppressing genuine grief or ignoring real hardship. Patience is steady awareness, not emotional numbness.',
      bn: 'এর অর্থ সত্যিকারের শোক চেপে রাখা বা বাস্তব কষ্ট অস্বীকার করা নয়। ধৈর্য মানে সচেতন স্থিরতা, অসংবেদনশীলতা নয়।',
      hi: 'इसका अर्थ सच्चे शोक को दबाना या वास्तविक संकट की अनदेखी करना नहीं है। धैर्य का अर्थ सचेत संतुलन है।',
    },
    interpretations: {
      modern: {
        en: 'Like weather shifting across a sky, acute stress peaks and settles. Delay irreversible decisions until the storm passes.',
        bn: 'আকাশের আবহাওয়ার মতো তীব্র মানসিক চাপও বাড়ে ও কমে। ঝড় থামার আগে বড় কোনো অপরিবর্তনীয় সিদ্ধান্ত নেবেন না।',
        hi: 'मौसम की तरह तीव्र तनाव भी बढ़ता और घटता है। मन का तूफान शांत होने से पहले स्थायी निर्णय न लें।',
      },
      advaita: {
        en: 'Pleasure and pain belong to changing sensory experience, while the witnessing awareness remains steady.',
        bn: 'সুখ ও দুঃখ পরিবর্তনশীল অভিজ্ঞতার অংশ, কিন্তু তা প্রত্যক্ষকারী চেতনা স্থির থাকে।',
        hi: 'सुख-दुख बदलते अनुभवों का हिस्सा हैं, जबकि उन्हें देखने वाली चेतना स्थिर रहती है।',
      },
      bhakti: {
        en: 'Trusting that seasons shift helps the heart stay soft and faithful even during dry or painful chapters.',
        bn: 'সময় বদলায়—এই আস্থা কঠিন অধ্যায়গুলোতেও হৃদয়কে কোমল ও শান্ত রাখে।',
        hi: 'समय बदलता है—यह विश्वास कठिन दौर में भी हृदय को शांत और स्थिर बनाए रखता है।',
      },
    },
    topics: ['grief', 'anxiety', 'self_control'],
    keywords: ['pain', 'grief', 'loss', 'impermanent', 'patience', 'endure', 'anxiety', 'weather', 'passing', 'sadness', 'heartbreak'],
  }),
  makeVerse({
    id: 'BG-2.20',
    chapter: 2,
    verse: 20,
    sanskrit: 'न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः । अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे ॥',
    transliteration: 'Na jāyate mriyate vā kadācin nāyaṁ bhūtvā bhavitā vā na bhūyaḥ | Ajo nityaḥ śāśvato ’yaṁ purāṇo na hanyate hanyamāne śarīre ||',
    translation: {
      en: 'It is never born, nor does it ever die; having once existed, it never ceases to be. Unborn, eternal, constant, and ancient, it is not destroyed when the body falls.',
      bn: 'এই আত্মা কখনো জন্ম নেয় না, কখনো মরে না; এটি অজ, নিত্য, শাশ্বত ও চিরন্তন। শরীরের ক্ষয় হলেও এর বিনাশ হয় না।',
      hi: 'यह न कभी जन्मता है और न कभी मरता है। यह अजन्मा, नित्य, शाश्वत और पुरातन है; शरीर के समाप्त होने पर भी यह नष्ट नहीं होता।',
    },
    context: {
      en: 'Arjuna fears death and catastrophic loss for everyone he loves. Krishna responds by widening the lens beyond the physical moment to what is enduring.',
      bn: 'প্রিয়জনদের মৃত্যু ও হারানোর ভয়ে অর্জুন কাতর। শ্রীকৃষ্ণ তাঁকে ক্ষণস্থায়ী দেহের সীমা ছাড়িয়ে চিরন্তন সত্তার বৃহত্তর পরিপ্রেক্ষিতে নিয়ে যান।',
      hi: 'प्रियजनों के खोने और मृत्यु के भय से व्याकुल अर्जुन को श्रीकृष्ण शरीर की सीमाओं से परे स्थायी अस्तित्व का बोध कराते हैं।',
    },
    whyThisVerse: {
      en: 'In philosophical reflection on fear of death or profound loss, it offers a wider horizon rather than panicking over endings alone.',
      bn: 'মৃত্যুভয় বা গভীর হারানোর চিন্তায় এটি কেবল সমাপ্তির আতঙ্ক না দেখে বৃহত্তর দৃষ্টিভঙ্গিতে ভাবার সুযোগ দেয়।',
      hi: 'मृत्यु के भय या गहरी क्षति पर विचार करते समय यह केवल अंत की घबराहट की बजाय व्यापक दृष्टि देता है।',
    },
    whatItDoesNotMean: {
      en: 'It is never justification for harming oneself or others, nor a way to dismiss grief for a lost loved one.',
      bn: 'এটি কখনোই নিজের বা অন্যের ক্ষতির অজুহাত নয়, এবং প্রিয়জন হারানোর স্বাভাবিক শোককে অস্বীকার করার কথাও বলে না।',
      hi: 'यह कभी भी स्वयं या दूसरों को नुकसान पहुँचाने का कारण नहीं है, और न ही शोक की अनदेखी करने को कहता है।',
    },
    interpretations: {
      modern: {
        en: 'Reflect on what values, love, and impact outlast temporary setbacks or endings in your life.',
        bn: 'আপনার জীবনের কোন মূল্যবোধ, ভালোবাসা ও অবদান সাময়িক সমাপ্তির পরেও টিকে থাকে—তা নিয়ে ভাবুন।',
        hi: 'यह विचार करें कि जीवन में कौन से मूल्य, प्रेम और योगदान अस्थायी बदलावों से भी अधिक स्थायी हैं।',
      },
      advaita: {
        en: 'Pure consciousness is untouched by birth, decay, or circumstance; fear arises when we identify solely with the perishable form.',
        bn: 'শুদ্ধ চেতনা জন্ম-মৃত্যু বা পরিস্থিতির অতীত; কেবল ক্ষয়শীল রূপের সাথে নিজেকে জুড়ে দিলেই ভয় জন্মে।',
        hi: 'शुद्ध चेतना जन्म और क्षय से परे है; केवल नश्वर रूप से पहचान जोड़ने पर ही भय उत्पन्न होता है।',
      },
      bhakti: {
        en: 'Knowing that the deepest essence endures brings quiet courage and tender remembrance when mourning.',
        bn: 'গভীরতম সত্তা চিরস্থায়ী—এই বিশ্বাস শোকের সময়েও শান্ত সাহস ও স্নিগ্ধ স্মৃতি ধরে রাখে।',
        hi: 'मूल अस्तित्व के स्थायी होने का विश्वास शोक के क्षणों में भी शांत साहस देता है।',
      },
    },
    topics: ['grief', 'anxiety'],
    keywords: ['death', 'mortality', 'eternal', 'loss', 'fear', 'grieving', 'mourning', 'soul'],
  }),
  makeVerse({
    id: 'BG-2.22',
    chapter: 2,
    verse: 22,
    sanskrit: 'वासांसि जीर्णानि यथा विहाय नवानि गृह्णाति नरोऽपराणि । तथा शरीराणि विहाय जीर्णान्यन्यानि संयाति नवानि देही ॥',
    transliteration: 'vāsāṁsi jīrṇāni yathā vihāya navāni gṛhṇāti naro ’parāṇi | tathā śarīrāṇi vihāya jīrṇāny anyāni saṁyāti navāni dehī ||',
    translation: {
      en: 'Just as a person casts off worn-out garments and puts on new ones, so the embodied soul leaves worn-out bodies and enters new ones.',
      bn: 'মানুষ যেমন জীর্ণ বস্ত্র ত্যাগ করে নতুন বস্ত্র ধারণ করে, তেমনই দেহী আত্মা পুরোনো ও জীর্ণ দেহ ত্যাগ করে নতুন দেহে প্রবেশ করে।',
      hi: 'जैसे मनुष्य जीर्ण वस्त्रों को त्यागकर दूसरे नए वस्त्र धारण करता है, वैसे ही देही जीवात्मा पुराने शरीरों को त्यागकर दूसरे नए शरीर प्राप्त करता है।',
    },
    context: {
      en: 'Following the description of the indestructible Self (2.20), Krishna offers the Gita’s most memorable everyday image of renewal and letting go.',
      bn: 'অবিনাশী আত্মার বর্ণনার (২.২০) পর শ্রীকৃষ্ণ নবায়ন ও ছেড়ে দেওয়ার সবচেয়ে সহজ উদাহরণটি দেন—পুরোনো কাপড় ছেড়ে নতুন কাপড় পরা।',
      hi: 'अविनाशी आत्मतत्त्व के वर्णन (२.२०) के बाद श्रीकृष्ण पुराने वस्त्र बदलकर नए धारण करने का सरल और प्रसिद्ध दृष्टांत देते हैं।',
    },
    whyThisVerse: {
      en: 'It reframes endings with gentle dignity, helping release outdated roles, habits, or sorrow without losing hope.',
      bn: 'এটি সমাপ্তিকে মর্যাদার সাথে দেখতে শেখায়—পুরোনো ভূমিকা, অভ্যাস বা শোক ছেড়ে নতুনভাবে শুরু করার সাহস দেয়।',
      hi: 'यह अंत को सहज गरिमा से देखने की दृष्टि देता है—पुरानी भूमिकाओं और दुख को छोड़कर नई शुरुआत करने का साहस।',
    },
    whatItDoesNotMean: {
      en: 'It does not trivialize grief or encourage recklessness; garments are cared for while worn, and loss is honored honestly.',
      bn: 'এটি শোককে হালকা করে না বা অসতর্কতাকে সমর্থন করে না; যা ধারণ করেছি তার যত্ন নেওয়া ও ক্ষতিকে সম্মান জানানো জরুরি।',
      hi: 'यह शोक को तुच्छ नहीं बताता और न लापरवाही सिखाता है; जीवन में मिली हर स्थिति का सम्मान और देखभाल आवश्यक है।',
    },
    interpretations: {
      modern: {
        en: 'Letting go of an outgrown role or habit does not erase your worth—you are the wearer, not the worn-out coat.',
        bn: 'পুরোনো হয়ে যাওয়া কোনো ভূমিকা বা অভ্যাস ছাড়লে আপনার মূল্য কমে না—আপনি পোশাকটি নন, পরিধানকারী।',
        hi: 'पुरानी भूमिका या आदत छोड़ने से आपका मूल्य नहीं घटता—आप वस्त्र नहीं, उसे धारण करने वाले हैं।',
      },
      advaita: {
        en: 'Forms wear out and renew; awareness itself never tears, ages, or fades.',
        bn: 'রূপ জীর্ণ হয় ও নবায়িত হয়; চৈতন্য কখনো ছেঁড়ে না, বুড়িয়ে যায় না বা ম্লান হয় না।',
        hi: 'रूप बदलते और पुराने पड़ते हैं; चेतना कभी जीर्ण या नष्ट नहीं होती।',
      },
      bhakti: {
        en: 'Even in goodbye, the soul is tenderly clothed anew under divine care.',
        bn: 'বিদায়ের মুহূর্তেও প্রাণ সযত্নে নতুন রূপে আশ্রিত হয়—এই বিশ্বাস হৃদয়ে প্রশান্তি আনে।',
        hi: 'विदाई के क्षण में भी जीवन करुणामय व्यवस्था में नया रूप पाता है—यही विश्वास शांति देता है।',
      },
    },
    topics: ['grief', 'purpose', 'anxiety'],
    keywords: ['renewal', 'letting go', 'clothes', 'ending', 'loss', 'fresh start', 'release'],
  }),
  makeVerse({
    id: 'BG-2.27',
    chapter: 2,
    verse: 27,
    sanskrit: 'जातस्य हि ध्रुवो मृत्युर्ध्रुवं जन्म मृतस्य च । तस्मादपरिहार्येऽर्थे न त्वं शोचितुमर्हसि ॥',
    transliteration: 'jātasya hi dhruvo mṛtyur dhruvaṁ janma mṛtasya ca | tasmād aparihārye ’rthe na tvaṁ śocitum arhasi ||',
    translation: {
      en: 'Certain is death for the born, and certain is birth for the dead; therefore, you should not grieve over what is unavoidable.',
      bn: 'যার জন্ম হয়েছে তার মৃত্যু নিশ্চিত, এবং যার মৃত্যু হয়েছে তার পুনর্জন্মও নিশ্চিত; তাই যা অনিবার্য, তা নিয়ে শোক করা তোমার উচিত নয়।',
      hi: 'जन्म लेने वाले की मृत्यु निश्चित है और मरने वाले का जन्म निश्चित है; इसलिए जो अटल और अपरिहार्य है, उसके विषय में तुम्हें शोक नहीं करना चाहिए।',
    },
    context: {
      en: 'After explaining the deeper spiritual view, Krishna adds a grounded, practical truth about acceptance of natural cycles.',
      bn: 'গভীর আধ্যাত্মিক সত্যের পর শ্রীকৃষ্ণ স্বাভাবিক চক্রকে মেনে নেওয়ার এক বাস্তব ও সহজ সত্য তুলে ধরেন।',
      hi: 'गहरे आध्यात्मिक पक्ष के बाद श्रीकृष्ण प्राकृतिक चक्र को स्वीकार करने का एक व्यावहारिक सत्य सामने रखते हैं।',
    },
    whyThisVerse: {
      en: 'It separates what can be changed through wise effort from what must be accepted with grace.',
      bn: 'সৎ চেষ্টায় যা বদলানো যায় এবং যা মেনে নিতে হয়—এই দুয়ের মাঝে স্পষ্ট রেখা টানতে সাহায্য করে।',
      hi: 'यह उन बातों में भेद सिखाता है जो प्रयास से बदल सकती हैं और जो शांत स्वीकार माँगती हैं।',
    },
    whatItDoesNotMean: {
      en: 'It does not dismiss real grief or tell people not to care; it warns against despair over realities no one can reverse.',
      bn: 'এর অর্থ ভালোবাসা বা শোকহীনতা নয়; বরং যা ফিরিয়ে আনা অসম্ভব, তা নিয়ে নিজেকে ধ্বংসকারী হতাশায় না ডোবা।',
      hi: 'इसका अर्थ संवेदनहीनता नहीं है; यह केवल उन अटल वास्तविकताओं पर टूटने से बचाता है जिन्हें कोई नहीं बदल सकता।',
    },
    interpretations: {
      modern: {
        en: 'Fighting unchangeable facts drains energy you need for today’s meaningful action. Accept what is fixed, act where you have agency.',
        bn: 'অপরিবর্তনীয় বাস্তবতার সাথে লড়াই শক্তি ক্ষয় করে। যা স্থির তা মেনে নিন, যেখানে সুযোগ আছে সেখানে কাজ করুন।',
        hi: 'अटल सत्य से संघर्ष ऊर्जा को व्यर्थ करता है। जो नहीं बदल सकता उसे स्वीकारें और जहाँ संभव हो वहाँ कार्य करें।',
      },
      advaita: {
        en: 'Cycles of arising and passing belong to nature; accepting the rhythm restores quiet steadiness.',
        bn: 'আবির্ভাব ও তিরোভাব প্রকৃতির নিয়ম; এই ছন্দকে মেনে নিলে অন্তরে স্থির শান্তি আসে।',
        hi: 'उत्पत्ति और समाप्ति प्रकृति का नियम है; इस प्रवाह को स्वीकारने से शांत स्थिरता आती है।',
      },
      bhakti: {
        en: 'Placing the inevitable gently into the hands of grace turns raw sorrow into quiet acceptance.',
        bn: 'অনিবার্য বাস্তবতাকে আস্থার সাথে সমর্পণ করলে তীব্র শোক ধীরে ধীরে শান্ত গ্রহণযোগ্যতায় বদলায়।',
        hi: 'अपरिहार्य को श्रद्धा के साथ सौंप देने पर तीखा दुख धीरे-धीरे शांत स्वीकार बन जाता है।',
      },
    },
    topics: ['grief', 'anxiety', 'self_control'],
    keywords: ['acceptance', 'inevitable', 'cycle', 'loss', 'mortality', 'serenity', 'letting go'],
  }),
  makeVerse({
    id: 'BG-2.38',
    chapter: 2,
    verse: 38,
    sanskrit: 'सुखदुःखे समे कृत्वा लाभालाभौ जयाजयौ । ततो युद्धाय युज्यस्व नैवं पापमवाप्स्यसि ॥',
    transliteration: 'Sukha-duḥkhe same kṛtvā lābhālābhau jayājayau | Tato yuddhāya yujyasva naivaṁ pāpam avāpsyasi ||',
    translation: {
      en: 'Holding pleasure and pain, gain and loss, victory and defeat as equal, prepare yourself for responsible action—acted upon with balance, it will not bind you in regret.',
      bn: 'সুখ-দুঃখ, লাভ-ক্ষতি ও জয়-পরাজয়কে সমানভাবে দেখে নিজের দায়িত্ব পালনে প্রস্তুত হও। এভাবে সমতার সাথে কাজ করলে তা অনুশোচনায় বাঁধবে না।',
      hi: 'सुख-दुख, लाभ-हानि और जय-पराजय को समान मानकर अपने कर्तव्य में जुट जाओ। ऐसा समभाव रखने पर तुम्हें पछतावा या दोष नहीं लगेगा।',
    },
    context: {
      en: 'After describing the value of fulfilling one’s honest duty, Krishna addresses Arjuna’s intense anxiety about whether he will win or lose.',
      bn: 'নিজের সৎ কর্তব্য পালনের গুরুত্ব বলার পর, শ্রীকৃষ্ণ জয়-পরাজয় নিয়ে অর্জুনের তীব্র উদ্বেগের সমাধান দেন।',
      hi: 'कर्तव्य के महत्व को समझाने के बाद श्रीकृष्ण हार-जीत को लेकर अर्जुन की तीव्र चिंता का उत्तर देते हैं।',
    },
    whyThisVerse: {
      en: 'It helps separate self-worth from short-term outcomes when you are paralyzed by fear of failing.',
      bn: 'ব্যর্থতার ভয়ে যখন আপনি থমকে যান, তখন এটি তাৎক্ষণিক ফলাফল থেকে আপনার আত্মমর্যাদাকে আলাদা করতে সাহায্য করে।',
      hi: 'असफलता के डर से रुकने पर यह श्लोक परिणाम से आपके आत्मसम्मान को अलग करने में मदद करता है।',
    },
    whatItDoesNotMean: {
      en: 'Equanimity does not mean apathy or carelessness. You still plan carefully and give full effort.',
      bn: 'সমতার অর্থ উদাসীনতা বা অমনোযোগ নয়। আপনি তবুও সতর্ক পরিকল্পনা করবেন ও সর্বোচ্চ চেষ্টা দেবেন।',
      hi: 'समभाव का अर्थ लापरवाही या उदासीनता नहीं है। योजना और प्रयास पूरे मन से ही करने हैं।',
    },
    interpretations: {
      modern: {
        en: 'Focus your emotional energy on decision quality rather than guaranteeing a win or fearing embarrassment.',
        bn: 'জেতার নিশ্চয়তা বা লজ্জার ভয়ের চেয়ে নিজের সিদ্ধান্তের মান ও প্রস্তুতির দিকে মনোযোগ দিন।',
        hi: 'परिणाम की गारंटी या शर्मिंदगी के डर के बजाय अपने निर्णय की गुणवत्ता और तैयारी पर ध्यान दें।',
      },
      advaita: {
        en: 'Dualities like gain and loss shift continually; inner freedom lies in remaining grounded in the midst of both.',
        bn: 'লাভ ও ক্ষতি ক্রমাগত বদলায়; উভয়ের মাঝেও স্থির থাকাই প্রকৃত মানসিক স্বাধীনতা।',
        hi: 'लाभ-हानि के द्वंद्व निरंतर बदलते हैं; दोनों के बीच शांत रहना ही सच्ची स्वतंत्रता है।',
      },
      bhakti: {
        en: 'Offering the result beyond your own ego softens anxiety and keeps action clean and humble.',
        bn: 'ফলাফলকে অহংকারের বাইরে রেখে কাজ করলে উদ্বেগ কমে এবং কাজটি নির্মল ও বিনম্র থাকে।',
        hi: 'परिणाम को अहंकार से मुक्त रखकर कार्य करने से चिंता कम होती है और कर्म विनम्र बनता है।',
      },
    },
    topics: ['duty', 'work', 'anxiety'],
    keywords: ['victory', 'defeat', 'loss', 'failure', 'balance', 'equanimity', 'fear', 'torn', 'duty', 'outcome'],
  }),
  makeVerse({
    id: 'BG-2.40',
    chapter: 2,
    verse: 40,
    sanskrit: 'नेहाभिक्रमनाशोऽस्ति प्रत्यवायो न विद्यते । स्वल्पमप्यस्य धर्मस्य त्रायते महतो भयात् ॥',
    transliteration: 'nehābhikrama-nāśo ’sti pratyavāyo na vidyate | svalpam apy asya dharmasya trāyate mahato bhayāt ||',
    translation: {
      en: 'On this path no effort is ever lost, nor is there any harm or reversal; even a small step in this practice protects from great fear.',
      bn: 'এই পথে কোনো চেষ্টাই কখনো ব্যর্থ হয় না, এবং এতে কোনো ক্ষতি বা বিপরীত ফল নেই; এই ধর্মের সামান্য অনুশীলনও মহাভয় থেকে রক্ষা করে।',
      hi: 'इस मार्ग में किए गए प्रयास का नाश नहीं होता और न ही कोई दोष या हानि होती है; इस धर्म का थोड़ा-सा अभ्यास भी महान् भय से रक्षा करता है।',
    },
    context: {
      en: 'Introducing Karma Yoga (selfless, steady action), Krishna reassures Arjuna that sincere effort never goes to waste even when progress feels small.',
      bn: 'কর্মযোগের সূচনা করে শ্রীকৃষ্ণ অর্জুনকে আশ্বস্ত করেন যে অগ্রগতি যত ছোটই মনে হোক, আন্তরিক চেষ্টা কখনো বৃথা যায় না।',
      hi: 'कर्मयोग का परिचय देते हुए श्रीकृष्ण आश्वस्त करते हैं कि प्रगति चाहे कितनी भी छोटी लगे, सच्चा प्रयास कभी व्यर्थ नहीं जाता।',
    },
    whyThisVerse: {
      en: 'It breaks all-or-nothing perfectionism—even one small, honest step today counts permanently.',
      bn: 'সব-না-হলে-কিছুই-নয়—এই নিখুঁততার চাপ ভেঙে দেয়; আজকের একটি ছোট সৎ পদক্ষেপও স্থায়ীভাবে মূল্যবান।',
      hi: 'यह पूर्णतावादी दबाव को तोड़ता है—आज का एक छोटा, सच्चा कदम भी स्थायी सुरक्षा और बल देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not promise zero setbacks or effortless shortcuts; it guarantees sincere inner growth is never erased.',
      bn: 'এর অর্থ বাধা আসবে না বা পরিশ্রম লাগবে না তা নয়; তবে আন্তরিক অভ্যন্তরীণ বিকাশ কখনো মুছে যায় না।',
      hi: 'इसका अर्थ यह नहीं कि रास्ते में कठिनाई नहीं आएगी; इसका आश्वासन है कि सच्ची साधना कभी मिटती नहीं।',
    },
    interpretations: {
      modern: {
        en: 'Stop waiting for perfect conditions. Small consistent steps compound quietly and cut through paralysis.',
        bn: 'নিখুঁত সময়ের অপেক্ষা ছেড়ে দিন। ছোট নিয়মিত পদক্ষেপ নীরবে শক্তি জোগায় ও জড়তা কাটায়।',
        hi: 'पूर्ण परिस्थिति की प्रतीक्षा छोड़ें। छोटे नियमित कदम चुपचाप संचित होकर भय और जड़ता को हटाते हैं।',
      },
      advaita: {
        en: 'Every moment of clear awareness leaves an enduring imprint that loosens illusion.',
        bn: 'স্পষ্ট সচেতনতার প্রতিটি মুহূর্ত অন্তরে স্থায়ী ছাপ রেখে মোহকে হালকা করে।',
        hi: 'स्पष्ट जागरूकता का हर क्षण भीतर एक स्थायी संस्कार छोड़कर भ्रम को कम करता है।',
      },
      bhakti: {
        en: 'No sincere step taken toward truth is ever forgotten; even a modest offering is treasured.',
        bn: 'সত্যের পথে নেওয়া কোনো আন্তরিক পদক্ষেপই কখনো হারিয়ে যায় না; সামান্য অর্পণও মূল্যবান।',
        hi: 'सत्य की दिशा में उठाया गया छोटा-सा भी सच्चा कदम व्यर्थ नहीं जाता; हर प्रयास सहेजा जाता है।',
      },
    },
    topics: ['work', 'anxiety', 'self_control'],
    keywords: ['small step', 'progress', 'perfectionism', 'effort', 'fear', 'consistency', 'practice'],
  }),
  makeVerse({
    id: 'BG-2.47',
    chapter: 2,
    verse: 47,
    sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
    transliteration: 'Karmaṇy evādhikāras te mā phaleṣu kadācana | Mā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi ||',
    translation: {
      en: 'You have a right to action alone, never to its fruits. Do not let the results of action be your sole motive, nor let yourself be attached to inaction.',
      bn: 'কর্মেই তোমার অধিকার, কর্মফলে কখনো নয়। কেবল ফলের আশাকেই কাজের একমাত্র উদ্দেশ্য কোরো না, আবার নিষ্ক্রিয়তায়ও আসক্ত হোয়ো না।',
      hi: 'तुम्हारा अधिकार केवल कर्म करने में है, उसके फलों में कभी नहीं। तुम कर्मफल का कारण मत बनो और न ही अकर्मण्यता में तुम्हारी आसक्ति हो।',
    },
    context: {
      en: 'Arjuna wants certainty before taking a difficult step. Here Krishna gives the Gita’s core principle for acting clearly under uncertainty.',
      bn: 'কঠিন পদক্ষেপ নেওয়ার আগে অর্জুন নিশ্চিত ফলাফল চাইছেন। এখানে শ্রীকৃষ্ণ অনিশ্চয়তার মধ্যেও স্বচ্ছভাবে কাজ করার মূল নীতিটি তুলে ধরেন।',
      hi: 'कठिन कदम उठाने से पहले अर्जुन परिणाम की निश्चितता चाहते हैं। यहाँ श्रीकृष्ण अनिश्चितता के बीच स्पष्ट कर्म का मूल सिद्धांत बताते हैं।',
    },
    whyThisVerse: {
      en: 'Directly addresses overthinking, perfectionism, and anxiety about outcomes you cannot control.',
      bn: 'অতিরিক্ত চিন্তা, নিখুঁত হওয়ার চাপ এবং নিয়ন্ত্রণের বাইরের ফলাফল নিয়ে উদ্বেগ কমাতে এটি সরাসরি প্রাসঙ্গিক।',
      hi: 'अत्यधिक सोचने, पूर्णता के दबाव और अनियंत्रित परिणामों की चिंता को कम करने के लिए यह सीधे उपयोगी है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean working blindly without goals, ignoring fair compensation, or accepting unfair treatment.',
      bn: 'এর অর্থ লক্ষ্যহীনভাবে কাজ করা, ন্যায্য প্রাপ্য ছাড়া বা অন্যায় মেনে নেওয়া নয়।',
      hi: 'इसका अर्थ बिना लक्ष्य के कार्य करना, उचित पारिश्रमिक छोड़ना या अन्याय सहना नहीं है।',
    },
    interpretations: {
      modern: {
        en: 'Separate process (what you can execute today) from outcome (what depends on timing, others, and chance).',
        bn: 'প্রক্রিয়া (আজ আপনি যা করতে পারেন) এবং ফলাফল (যা সময় ও অন্যের ওপর নির্ভরশীল) আলাদা করে দেখুন।',
        hi: 'प्रक्रिया (जो आज आपके हाथ में है) और परिणाम (जो समय और दूसरों पर निर्भर है) के बीच स्पष्ट सीमा बनाएँ।',
      },
      advaita: {
        en: 'When the sense of personal entitlement to results loosens, work stops feeding restlessness and becomes clear expression.',
        bn: 'ফলাফলের ওপর অধিকারবোধ শিথিল হলে কাজ আর অস্থিরতা বাড়ায় না, বরং স্বচ্ছ অভিব্যক্তি হয়ে ওঠে।',
        hi: 'फल के प्रति अहंकारी अधिकार कम होते ही कर्म बेचैनी की बजाय शांत स्पष्टता बन जाता है।',
      },
      bhakti: {
        en: 'Do your honest best as an offering; let the wider outcome unfold in its own time.',
        bn: 'নিজের সৎ চেষ্টাটিকে নিবেদন হিসেবে করুন; বৃহত্তর ফলাফল তার নিজস্ব সময়ে ঘটতে দিন।',
        hi: 'अपना श्रेष्ठ प्रयास समर्पण भाव से करें; अंतिम परिणाम को अपने समय पर घटित होने दें।',
      },
    },
    topics: ['work', 'duty', 'anxiety', 'purpose'],
    keywords: ['karma', 'work', 'action', 'results', 'outcome', 'control', 'meaningless', 'career', 'job', 'duty', 'fruit'],
  }),
  makeVerse({
    id: 'BG-2.48',
    chapter: 2,
    verse: 48,
    sanskrit: 'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय । सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते ॥',
    transliteration: 'Yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya | Siddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga ucyate ||',
    translation: {
      en: 'Established in steadiness, perform your actions letting go of anxious attachment; remaining even in success and failure—this equanimity is called yoga.',
      bn: 'হে ধনঞ্জয়, আসক্তি ত্যাগ করে সাফল্য ও ব্যর্থতায় সমান থেকে স্থির চিত্তে কাজ করো; এই সমতাই যোগ।',
      hi: 'हे धनंजय, आसक्ति त्यागकर सफलता और असफलता में समान रहते हुए योग में स्थित होकर कर्म करो; इसी समत्व को योग कहते हैं।',
    },
    context: {
      en: 'Immediately after explaining the right to effort rather than results, Krishna defines what "yoga" actually means in daily decision-making: emotional balance.',
      bn: 'ফলের বদলে কর্মে অধিকারের কথা বলার ঠিক পরেই শ্রীকৃষ্ণ দৈনন্দিন জীবনে “যোগ”-এর প্রকৃত অর্থ ব্যাখ্যা করেন—মানসিক সমতা।',
      hi: 'कर्म के सिद्धांत के तुरंत बाद श्रीकृष्ण दैनिक जीवन में "योग" का वास्तविक अर्थ समझाते हैं—सफलता-असफलता में मानसिक संतुलन।',
    },
    whyThisVerse: {
      en: 'Offers a grounded definition of calm: staying centered whether things go according to plan or not.',
      bn: 'পরিকল্পনামাফিক সব ঘটুক বা না ঘটুক—ভেতরে স্থির থাকার একটি বাস্তবসম্মত সংজ্ঞা দেয়।',
      hi: 'चाहे सब कुछ योजना के अनुसार हो या न हो—भीतर संतुलित रहने की व्यावहारिक परिभाषा देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean suppressing ambition or celebrating poorly; it means not letting extremes hijack your judgment.',
      bn: 'এর অর্থ উচ্চাকাঙ্ক্ষা দমন করা নয়; বরং অতিরিক্ত উত্তেজনা বা হতাশাকে সিদ্ধান্ত দখল করতে না দেওয়া।',
      hi: 'इसका अर्थ महत्वाकांक्षा छोड़ना नहीं है, बल्कि अति-उत्साह या निराशा को अपने विवेक पर हावी न होने देना है।',
    },
    interpretations: {
      modern: {
        en: 'Calmness is a practical advantage: balanced minds make fewer reactive mistakes under pressure.',
        bn: 'শান্ত মন একটি বাস্তব দক্ষতা: ভারসাম্যপূর্ণ মন চাপের মুখে কম তাড়াহুড়োমূলক ভুল করে।',
        hi: 'शांत मन एक व्यावहारिक शक्ति है: संतुलित मस्तिष्क दबाव में कम प्रतिक्रियात्मक गलतियाँ करता है।',
      },
      advaita: {
        en: 'Equanimity reveals that steadiness is your baseline, not a prize won only after external success.',
        bn: 'সমতা দেখায় যে স্থিরতা কোনো বাহ্যিক সাফল্যের পুরস্কার নয়, এটি আপনার স্বাভাবিক ভিত্তি।',
        hi: 'समत्व दिखाता है कि स्थिरता किसी बाहरी जीत का पुरस्कार नहीं, बल्कि आपका मूल स्वभाव है।',
      },
      bhakti: {
        en: 'Walking steadily with trust frees you from oscillating between pride in praise and despair in criticism.',
        bn: 'প্রশংসায় অহংকার ও সমালোচনায় হতাশার দোলাচল থেকে আস্থা আপনাকে মুক্ত রাখে।',
        hi: 'प्रशंसा में अभिमान और आलोचना में निराशा के झूले से विश्वास आपको शांत रखता है।',
      },
    },
    topics: ['self_control', 'work', 'anxiety'],
    keywords: ['calm', 'mind', 'balance', 'equanimity', 'stress', 'restless', 'yoga', 'success', 'failure'],
  }),
  makeVerse({
    id: 'BG-2.50',
    chapter: 2,
    verse: 50,
    sanskrit: 'बुद्धियुक्तो जहातीह उभे सुकृतदुष्कृते । तस्माद्योगाय युज्यस्व योगः कर्मसु कौशलम् ॥',
    transliteration: 'buddhi-yukto jahātīha ubhe sukṛta-duṣkṛte | tasmād yogāya yujyasva yogaḥ karmasu kauśalam ||',
    translation: {
      en: 'One endowed with steady wisdom rises above both good and bad outcomes in this very life; therefore devote yourself to yoga—yoga is skill in action.',
      bn: 'সমত্ববুদ্ধিসম্পন্ন মানুষ এই জীবনেই শুভ ও অশুভ উভয় ফলের বন্ধন ত্যাগ করেন; তাই তুমি যোগে যুক্ত হও—কর্মের নিপুণতাই যোগ।',
      hi: 'समत्वबुद्धि से युक्त पुरुष इस जीवन में ही पुण्य और पाप दोनों के बंधन को त्याग देता है; इसलिए तुम योग में लग जाओ। कर्मों में कुशलता ही योग है।',
    },
    context: {
      en: 'Shortly after BG-2.47–2.48, Krishna sums up practical yoga in one classic phrase: skillfulness in action grounded in inner steadiness.',
      bn: '২.৪৭–২.৪৮ শ্লোকের ঠিক পরেই শ্রীকৃষ্ণ ব্যবহারিক যোগের এক চিরন্তন সংজ্ঞা দেন—অন্তরের স্থিরতায় থেকে দক্ষতার সাথে কাজ করা।',
      hi: 'श्लोक २.४७–२.४८ के तुरंत बाद श्रीकृष्ण व्यावहारिक योग का सार एक प्रसिद्ध सूत्र में देते हैं—कर्मों में संतुलित कुशलता।',
    },
    whyThisVerse: {
      en: 'It shows spirituality is not escaping work, but doing your work well without anxious clinging.',
      bn: 'এটি দেখায় আধ্যাত্মিকতা মানে কাজ থেকে পালানো নয়, বরং অতিরিক্ত উদ্বেগ ছাড়াই নিপুণভাবে দায়িত্ব পালন।',
      hi: 'यह सिखाता है कि साधना कार्य से भागना नहीं है, बल्कि शांत मन और कुशलता के साथ कार्य करना है।',
    },
    whatItDoesNotMean: {
      en: 'Rising above good and bad deeds never excuses careless or unethical conduct—skill in action implies integrity and clarity.',
      bn: 'শুভ-অশুভের বন্ধন পেরোনোর অর্থ অন্যায় বা উদাসীন আচরণ নয়; কর্মে নিপুণতা মানেই সততা ও স্বচ্ছতা।',
      hi: 'पुण्य-पाप से ऊपर उठने का अर्थ अनैतिक या लापरवाह आचरण नहीं है; कुशलता में ईमानदारी और स्पष्टता निहित है।',
    },
    interpretations: {
      modern: {
        en: 'Excellence comes from calm focus rather than frantic pressure. High craft and low anxiety belong together.',
        bn: 'অতিরিক্ত চাপ নয়, শান্ত মনোযোগ থেকেই উৎকর্ষ আসে। দক্ষতা ও মানসিক প্রশান্তি একসাথে চলে।',
        hi: 'उत्कृष्टता घबराहटभरे दबाव से नहीं, शांत एकाग्रता से आती है। उच्च कौशल और शांति साथ चलते हैं।',
      },
      advaita: {
        en: 'When action flows without egoic clinging to credit or blame, even ordinary tasks become liberating.',
        bn: 'প্রশংসা বা নিন্দার অহংকার ছাড়া কাজ করলে সাধারণ কর্মও মুক্তির মাধ্যম হয়ে ওঠে।',
        hi: 'श्रेय या दोष के अहंकार बिना कर्म करने पर सामान्य कार्य भी शांति और मुक्ति का साधन बनता है।',
      },
      bhakti: {
        en: 'Offering your best skill with a humble heart turns daily work into quiet devotion.',
        bn: 'বিনয়ী হৃদয়ে নিজের সেরা দক্ষতা অর্পণ করলে প্রতিদিনের কাজই নীরব ভক্তি হয়ে ওঠে।',
        hi: 'विनम्र हृदय से अपनी सर्वोत्तम कुशलता अर्पित करना दैनिक कार्य को शांत समर्पण बना देता है।',
      },
    },
    topics: ['work', 'duty', 'self_control'],
    keywords: ['skill', 'excellence', 'focus', 'yoga', 'craft', 'action', 'balance', 'efficiency'],
  }),
  makeVerse({
    id: 'BG-2.56',
    chapter: 2,
    verse: 56,
    sanskrit: 'दुःखेष्वनुद्विग्नमनाः सुखेषु विगतस्पृहः । वीतरागभयक्रोधः स्थितधीर्मुनिरुच्यते ॥',
    transliteration: 'duḥkheṣv anudvigna-manāḥ sukheṣu vigata-spṛhaḥ | vīta-rāga-bhaya-krodhaḥ sthita-dhīr munir ucyate ||',
    translation: {
      en: 'One whose mind is undisturbed in sorrow, free from longing in pleasure, and free from attachment, fear and anger, is called a sage of steady wisdom.',
      bn: 'দুঃখে যার মন উদ্বিগ্ন হয় না, সুখে যার স্পৃহা থাকে না, যিনি রাগ, ভয় ও ক্রোধ থেকে মুক্ত—তাঁকেই স্থিতধী মুনি বলা হয়।',
      hi: 'दुख में जिसका मन उद्विग्न नहीं होता, सुख में जिसकी स्पृहा निवृत्त हो गई है, जिसके मन से राग, भय और क्रोध नष्ट हो गए हैं, वह मुनि स्थितप्रज्ञ कहलाता है।',
    },
    context: {
      en: 'Arjuna asks Krishna how a person of steady wisdom speaks, sits, and walks through everyday life. Krishna responds by describing inner balance in both hardship and ease.',
      bn: 'অর্জুন শ্রীকৃষ্ণকে জিজ্ঞাসা করেন স্থিতপ্রজ্ঞ মানুষ দৈনন্দিন জীবনে কীভাবে থাকেন, কথা বলেন ও চলেন। উত্তরে শ্রীকৃষ্ণ সুখ ও দুঃখ উভয় অবস্থাতেই অন্তরের ভারসাম্যের বর্ণনা দেন।',
      hi: 'अर्जुन श्रीकृष्ण से पूछते हैं कि स्थिर बुद्धि वाला मनुष्य दैनिक जीवन में कैसे रहता और आचरण करता है। उत्तर में श्रीकृष्ण सुख और दुख दोनों में आंतरिक संतुलन का वर्णन करते हैं।',
    },
    whyThisVerse: {
      en: 'It frames calm steadiness not as numbness, but as freedom from being swept away by spikes of fear, anger, or craving.',
      bn: 'এটি শান্ত স্থিরতাকে অনুভূতিহীনতা নয়, বরং ভয়, ক্রোধ ও প্রবল আসক্তির ঝড়ে ভেসে না যাওয়ার স্বাধীনতা হিসেবে দেখায়।',
      hi: 'यह श्लोक स्थिरता को संवेदनहीनता नहीं, बल्कि भय, क्रोध और लालसा के आवेगों से मुक्त रहने के रूप में समझाता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean suppressing genuine grief or pretending hardship does not hurt; it points to staying grounded while feeling.',
      bn: 'এর অর্থ সত্যিকারের শোক চেপে রাখা বা কষ্ট অস্বীকার করা নয়; বরং অনুভূতির মাঝেও নিজের ভিত স্থির রাখা।',
      hi: 'इसका अर्थ वास्तविक दुख को दबाना या पीड़ा से इनकार करना नहीं है; यह अनुभव के बीच संतुलित रहने का संकेत है।',
    },
    interpretations: {
      modern: {
        en: 'Emotional steadiness is a trainable skill: lower reactivity to pain, lower grasping at pleasure, lower anger.',
        bn: 'আবেগিক স্থিরতা অনুশীলনযোগ্য দক্ষতা: দুঃখে কম প্রতিক্রিয়া, সুখে কম আঁকড়ে ধরা, কম ক্রোধ।',
        hi: 'भावनात्मक स्थिरता एक अभ्यास-योग्य कौशल है: दुख में कम प्रतिक्रिया, सुख में कम पकड़ और कम क्रोध।',
      },
      advaita: {
        en: 'The steady one knows the Self is neither pained nor pleased. Experiences arise; the knower stays still.',
        bn: 'স্থিতধী জানেন আত্মা দুঃখ বা সুখ পায় না। অভিজ্ঞতা আসে; জ্ঞাতা স্থির থাকে।',
        hi: 'स्थिरबुद्धि साधक जानता है कि आत्मतत्त्व सुख-दुख से परे है; अनुभव आते-जाते हैं, साक्षी स्थिर रहता है।',
      },
      bhakti: {
        en: 'Steadiness grows when the heart rests in one unchanging refuge rather than in changing events.',
        bn: 'হৃদয় যখন পরিবর্তনশীল ঘটনায় নয়, অপরিবর্তনীয় আশ্রয়ে বিশ্রাম নেয়, তখনই স্থিরতা বাড়ে।',
        hi: 'जब हृदय बदलती परिस्थितियों की बजाय एक स्थिर आश्रय में विश्राम करता है, तब संतुलन स्वाभाविक रूप से बढ़ता है।',
      },
    },
    topics: ['anger', 'anxiety', 'self_control'],
    keywords: ['steady', 'sorrow', 'pleasure', 'fear', 'anger', 'attachment', 'balance', 'calm', 'sage'],
  }),
  makeVerse({
    id: 'BG-2.62',
    chapter: 2,
    verse: 62,
    sanskrit: 'ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते । सङ्गात्सञ्जायते कामः कामात्क्रोधोऽभिजायते ॥',
    transliteration: 'Dhyāyato viṣayān puṁsaḥ saṅgas teṣūpajāyate | Saṅgāt sañjāyate kāmaḥ kāmāt krodho ’bhijāyate ||',
    translation: {
      en: 'Dwelling repeatedly on objects of craving breeds attachment; from attachment springs intense desire, and when thwarted, from desire anger is born.',
      bn: 'কোনো বিষয় নিয়ে বারবার ভাবতে থাকলে তাতে আসক্তি জন্মে; আসক্তি থেকে তীব্র কামনা, এবং কামনা বাধাপ্রাপ্ত হলে তা থেকে ক্রোধ জন্মায়।',
      hi: 'विषयों का निरंतर चिंतन करने से उनमें आसक्ति उत्पन्न होती है; आसक्ति से कामना और कामना के रुकने पर क्रोध जन्म लेता है।',
    },
    context: {
      en: 'Arjuna asks what a steady person looks like in daily life. Krishna traces the exact psychological chain of how rumination turns into anger.',
      bn: 'স্থির বুদ্ধি মানুষ দৈনন্দিন জীবনে কেমন হন—অর্জুনের এই প্রশ্নের উত্তরে শ্রীকৃষ্ণ দেখান কীভাবে বারবার ভাবনা থেকে ক্রোধের জন্ম হয়।',
      hi: 'अर्जुन पूछते हैं कि स्थिर बुद्धि व्यक्ति कैसे जीता है। उत्तर में श्रीकृष्ण दिखाते हैं कि निरंतर सोचने से क्रोध की शृंखला कैसे बनती है।',
    },
    whyThisVerse: {
      en: 'Gives a clear map of rumination: interrupting anger early means catching the obsessive thought loop before it escalates.',
      bn: 'ক্রোধ সামলানোর সহজ মানচিত্র দেয়: পরিস্থিতি বিগড়ানোর আগেই অতিরিক্ত ভাবনার চক্রটি চিনে থামানো যায়।',
      hi: 'क्रोध को समझने का स्पष्ट क्रम देता है: स्थिति बिगड़ने से पहले ही उलझन भरे विचार-चक्र को रोका जा सकता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not forbid healthy goals or normal frustration. Notice the difference between planning and obsessive brooding.',
      bn: 'এটি সুস্থ লক্ষ্য বা স্বাভাবিক বিরক্তি নিষিদ্ধ করে না। পরিকল্পনা ও অবিরাম দুশ্চিন্তার পার্থক্য বুঝুন।',
      hi: 'यह स्वस्थ लक्ष्यों या सामान्य भावनाओं को मना नहीं करता। योजना बनाने और निरंतर कुढ़ने का अंतर समझें।',
    },
    interpretations: {
      modern: {
        en: 'Anger is rarely sudden—it usually follows unmet expectations we replayed in our heads. Pause and name the unmet expectation.',
        bn: 'রাগ সাধারণত হঠাৎ আসে না—এটি মাথায় বারবার ঘোরা অপূর্ণ প্রত্যাশার ফল। থামুন এবং আসল প্রত্যাশাটির নাম লিখুন।',
        hi: 'क्रोध अचानक नहीं आता—यह मन में बार-बार दोहराई गई अधूरी अपेक्षा से जन्मता है। रुककर अपनी मूल अपेक्षा पहचानें।',
      },
      advaita: {
        en: 'Observing thought loops objectively breaks their hypnotic grip before they hijack identity.',
        bn: 'চিন্তার চক্রকে নিরপেক্ষভাবে দেখলেই তার টান দুর্বল হয়ে পড়ে এবং মন শান্ত হয়।',
        hi: 'विचारों की शृंखला को साक्षी भाव से देखने भर से उसकी पकड़ ढीली पड़ जाती है।',
      },
      bhakti: {
        en: 'Redirecting repetitive mental energy toward gratitude, service, or stillness prevents bitterness from taking root.',
        bn: 'মনের পুনরাবৃত্ত শক্তিকে কৃতজ্ঞতা বা সেবার দিকে ঘুরিয়ে দিলে তিক্ততা শিকড় গাড়তে পারে না।',
        hi: 'मन की ऊर्जा को कृतज्ञता या सेवा की ओर मोड़ने से कड़वाहट भीतर जड़ नहीं जमा पाती।',
      },
    },
    topics: ['anger', 'self_control', 'relationships'],
    keywords: ['anger', 'angry', 'rumination', 'craving', 'attachment', 'resentment', 'frustrated', 'let go'],
  }),
  makeVerse({
    id: 'BG-2.63',
    chapter: 2,
    verse: 63,
    sanskrit: 'क्रोधाद्भवति सम्मोहः सम्मोहात्स्मृतिविभ्रमः । स्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति ॥',
    transliteration: 'krodhād bhavati sammohaḥ sammohāt smṛti-vibhramaḥ | smṛti-bhraṁśād buddhi-nāśo buddhi-nāśāt praṇaśyati ||',
    translation: {
      en: 'From anger comes delusion; from delusion, confusion of memory; from that, loss of reason; and from loss of reason, one perishes.',
      bn: 'ক্রোধ থেকে মোহ, মোহ থেকে স্মৃতিভ্রংশ, স্মৃতিভ্রংশ থেকে বুদ্ধিনাশ, আর বুদ্ধিনাশে মানুষ বিনষ্ট হয়।',
      hi: 'क्रोध से उत्पन्न होता है मोह और मोह से स्मृति-विभ्रम। स्मृति के भ्रमित होने पर बुद्धि का नाश होता है और बुद्धि के नाश होने से मनुष्य नष्ट हो जाता है।',
    },
    context: {
      en: 'Continuing directly from verse 2.62 on how dwelling on craving breeds anger, Krishna traces the final steps showing how unchecked anger clouds memory and judgment.',
      bn: '২.৬২ শ্লোকের ধারাবাহিকতায় শ্রীকৃষ্ণ দেখান কীভাবে অনিয়ন্ত্রিত ক্রোধ ধাপে ধাপে স্মৃতি, বিচারবুদ্ধি ও ভারসাম্যকে গ্রাস করে।',
      hi: 'श्लोक २.६२ के क्रम में श्रीकृष्ण आगे स्पष्ट करते हैं कि अनियंत्रित क्रोध किस प्रकार धीरे-धीरे स्मृति और विवेक को धूमिल कर देता है।',
    },
    whyThisVerse: {
      en: 'It gives a crystal-clear cause-and-effect map of why heated decisions backfire, inviting a quiet pause before reacting.',
      bn: 'রাগের মাথায় নেওয়া সিদ্ধান্ত কেন ক্ষতিকর হয়, তার স্পষ্ট ধারাবাহিক মানচিত্র দিয়ে এটি প্রতিক্রিয়ার আগে একটু থামার পরামর্শ দেয়।',
      hi: 'यह स्पष्ट करता है कि क्रोध में लिए गए निर्णय क्यों बिगड़ जाते हैं, और प्रतिक्रिया से पहले ठहरने की प्रेरणा देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not shame you for feeling angry; anger is a signal to pause and protect your clarity before speaking or acting.',
      bn: 'রাগ অনুভব করলেই নিজেকে দোষী ভাবতে বলা হয়নি; এটি কথা বা কাজের আগে থেমে স্বচ্ছতা রক্ষা করার সতর্কবার্তা।',
      hi: 'यह क्रोध आने पर अपराधबोध नहीं देता; बल्कि बोलने या करने से पहले रुककर विवेक की रक्षा करने का संकेत देता है।',
    },
    interpretations: {
      modern: {
        en: 'Anger is a five-second chemical wave before judgment degrades. Breathe, delay the reply, then decide.',
        bn: 'ক্রোধ বিচারশক্তি ক্ষয়ের আগে পাঁচ সেকেন্ডের রাসায়নিক তরঙ্গ। শ্বাস নাও, উত্তর দিতে দেরি করো, তারপর সিদ্ধান্ত নাও।',
        hi: 'क्रोध निर्णय बिगड़ने से पहले की एक तीव्र आवेग-लहर है। सांस लें, उत्तर को थोड़ा रोकें, फिर निर्णय करें।',
      },
      advaita: {
        en: 'Anger is a passing modification of mind, not your self. Watch it as a witness; it cannot rule what it cannot claim.',
        bn: 'ক্রোধ মনের ক্ষণস্থায়ী পরিবর্তন, তোমার আত্মা নয়। সাক্ষীর মতো দেখো; যা তোমাকে দাবি করতে পারে না, তা শাসনও করতে পারে না।',
        hi: 'क्रोध मन की एक क्षणिक वृत्ति है, आपका वास्तविक स्वरूप नहीं। इसे साक्षी बनकर देखने पर इसका प्रभाव शांत हो जाता है।',
      },
      bhakti: {
        en: 'Chant, bow, or simply remember: the Lord is patient with you. Let His patience become yours.',
        bn: 'জপ করো, প্রণাম করো, বা শুধু স্মরণ করো: প্রভু তোমার প্রতি ধৈর্যশীল। তাঁর ধৈর্যই তোমার ধৈর্য হোক।',
        hi: 'स्मरण करें और ठहरें: ईश्वर आपके प्रति धैर्यवान हैं; उसी धैर्य को अपने व्यवहार में उतरने दें।',
      },
    },
    topics: ['anger', 'relationships', 'self_control'],
    keywords: ['anger', 'delusion', 'memory', 'judgment', 'reason', 'pause', 'conflict', 'reactivity'],
  }),
  makeVerse({
    id: 'BG-2.64',
    chapter: 2,
    verse: 64,
    sanskrit: 'रागद्वेषविमुक्तैस्तु विषयानिन्द्रियैश्चरन् । आत्मवश्यैर्विधेयात्मा प्रसादमधिगच्छति ॥',
    transliteration: 'rāga-dveṣa-vimuktais tu viṣayān indriyaiś caran | ātma-vaśyair vidheyātmā prasādam adhigacchati ||',
    translation: {
      en: 'But one with a disciplined mind, engaging with the world through senses free from craving and aversion and under self-control, attains deep serenity.',
      bn: 'কিন্তু সংযতচিত্ত মানুষ রাগ ও দ্বেষ থেকে মুক্ত এবং নিজের বশে থাকা ইন্দ্রিয়গুলোর মাধ্যমে জগতে বিচরণ করে গভীর প্রশান্তি লাভ করেন।',
      hi: 'किन्तु आत्मसंयमी पुरुष राग और द्वेष से रहित, अपने वश में की हुई इन्द्रियों द्वारा विषयों का सेवन करता हुआ अन्तःकरण की निर्मल प्रसन्नता प्राप्त करता है।',
    },
    context: {
      en: 'Right after warning how craving and anger spiral (2.62–2.63), Krishna shows the healthy alternative: living fully in the world without being jerked around by extremes.',
      bn: 'কামনা ও রাগের পতনের পথ (২.৬২–২.৬৩) বলার পরই শ্রীকৃষ্ণ সুস্থ বিকল্পটি দেখান—অতিরিক্ত আসক্তি ও বিদ্বেষমুক্ত হয়ে শান্তভাবে জীবনযাপন।',
      hi: 'क्रोध और मोह के पतन-चक्र (२.६२–२.६३) के बाद श्रीकृष्ण स्वस्थ मार्ग बताते हैं—राग-द्वेष से मुक्त होकर संतुलित जीवन जीना।',
    },
    whyThisVerse: {
      en: 'It affirms that peace does not require fleeing normal life—it comes from relating to life with balance.',
      bn: 'এটি আশ্বাস দেয় যে শান্তির জন্য সাধারণ জীবন ছেড়ে পালাতে হয় না; ভারসাম্যপূর্ণ সম্পর্ক থেকেই প্রশান্তি আসে।',
      hi: 'यह बताता है कि शांति के लिए संसार छोड़ना ज़रूरी नहीं है; संतुलित दृष्टिकोण से जीना ही प्रसन्नता देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean dulling your senses or becoming cold; it means choosing freely rather than reacting compulsively.',
      bn: 'এর অর্থ অনুভূতি ভোঁতা করা বা নির্লিপ্ত হয়ে যাওয়া নয়; বরং বাধ্যবাধকতা নয়, স্বাধীন সচেতনতায় সাড়া দেওয়া।',
      hi: 'इसका अर्थ संवेदनाओं को सुन्न करना नहीं है; यह विवश प्रतिक्रिया की बजाय सचेत चुनाव का मार्ग है।',
    },
    interpretations: {
      modern: {
        en: 'True calm is not isolation. It is working, resting, and meeting people without being hijacked by likes and dislikes.',
        bn: 'আসল শান্তি বিচ্ছিন্নতা নয়। কাজ, মানুষ ও দৈনন্দিন পরিবেশের মাঝেও পছন্দ-অপছন্দের দাস না হয়ে থাকা।',
        hi: 'सच्ची शांति एकांत में भागना नहीं है; काम, रिश्तों और जीवन के बीच पसंद-नापसंद के आवेग से मुक्त रहना है।',
      },
      advaita: {
        en: 'When attraction and repulsion loosen, experience stays bright while awareness remains serene.',
        bn: 'আসক্তি ও বিকর্ষণ আলগা হলে অভিজ্ঞতা প্রাণবন্ত থাকে, আর চৈতন্য থাকে নির্মল শান্ত।',
        hi: 'राग और द्वेष के ढीले पड़ने पर अनुभव सहज रहता है और चैतन्य शांत तथा स्वच्छ बना रहता है।',
      },
      bhakti: {
        en: 'A steady heart sees ordinary life as a gracious gift rather than a battlefield of cravings.',
        bn: 'স্থির হৃদয় সাধারণ জীবনকে কামনার যুদ্ধক্ষেত্র নয়, এক সুন্দর উপহার হিসেবে গ্রহণ করে।',
        hi: 'संतुलित हृदय साधारण जीवन को तृष्णाओं के संघर्ष की बजाय कृपापूर्ण उपहार की तरह देखता है।',
      },
    },
    topics: ['self_control', 'anxiety', 'relationships'],
    keywords: ['serenity', 'discipline', 'craving', 'aversion', 'balance', 'freedom', 'calm'],
  }),
  makeVerse({
    id: 'BG-2.65',
    chapter: 2,
    verse: 65,
    sanskrit: 'प्रसादे सर्वदुःखानां हानिरस्योपजायते । प्रसन्नचेतसो ह्याशु बुद्धिः पर्यवतिष्ठते ॥',
    transliteration: 'prasāde sarva-duḥkhānāṁ hānir asyopajāyate | prasanna-cetaso hy āśu buddhiḥ paryavatiṣṭhate ||',
    translation: {
      en: 'In that serenity comes the ending of all sorrows; for the intellect of a calm, clear-hearted person quickly becomes firmly steady.',
      bn: 'সেই প্রশান্তি লাভ হলে তাঁর সমস্ত দুঃখের অবসান ঘটে; কারণ প্রসন্ন ও শান্ত চিত্তের মানুষের বুদ্ধি শীঘ্রই সুদৃঢ়ভাবে স্থির হয়।',
      hi: 'उस अन्तःकरण की प्रसन्नता के होने पर उसके सम्पूर्ण दुखों का नाश हो जाता है; क्योंकि प्रसन्नचित्त पुरुष की बुद्धि शीघ्र ही स्थिर हो जाती है।',
    },
    context: {
      en: 'Building immediately on 2.64, Krishna describes what naturally happens inside a mind released from constant push and pull.',
      bn: '২.৬৪ শ্লোকের ধারাবাহিকতায় শ্রীকৃষ্ণ দেখান—ক্রমাগত টানাপোড়েন মুক্ত শান্ত মনে স্বাভাবিকভাবেই কী ঘটে।',
      hi: 'श्लोक २.६४ के क्रम में श्रीकृष्ण बताते हैं कि निरंतर खिंचाव से मुक्त शांत मन में स्वाभाविक रूप से क्या फलित होता है।',
    },
    whyThisVerse: {
      en: 'It explains why calming your nervous system comes before forcing a brilliant decision.',
      bn: 'কেন জটিল সিদ্ধান্ত জোর করে নেওয়ার আগে মনকে শান্ত করা জরুরি, এই শ্লোক তা সুন্দরভাবে ব্যাখ্যা করে।',
      hi: 'यह स्पष्ट करता है कि सही निर्णय पर जोर देने से पहले मन को शांत और निर्मल करना क्यों आवश्यक है।',
    },
    whatItDoesNotMean: {
      en: 'It does not guarantee pain-free external events; it shows how inner clarity softens suffering and sharpens judgment.',
      bn: 'এর অর্থ জীবনে কখনো বাইরের কষ্ট আসবে না তা নয়; বরং অন্তরের স্বচ্ছতা কষ্ট কমিয়ে সিদ্ধান্তশক্তি শাণিত করে।',
      hi: 'इसका अर्थ बाहरी कठिनाइयों का अभाव नहीं है; यह बताता है कि आंतरिक स्पष्टता दुख को कम और विवेक को स्थिर करती है।',
    },
    interpretations: {
      modern: {
        en: 'Settle the state first, solve the problem second. A calm mind spots options an agitated mind cannot see.',
        bn: 'আগে মনকে স্থির করুন, পরে সমস্যার সমাধান করুন। শান্ত মন সেই পথগুলো দেখে যা অস্থির মন দেখতে পায় না।',
        hi: 'पहले मानसिक अवस्था शांत करें, फिर समस्या सुलझाएँ। शांत मन वे विकल्प देखता है जो व्याकुल मन से छूट जाते हैं।',
      },
      advaita: {
        en: 'Clear stillness reflects truth accurately, just as untroubled water reflects the sky.',
        bn: 'স্থির জল যেমন আকাশকে স্পষ্ট দেখায়, তেমনই প্রসন্ন চিত্ত সত্যকে নির্ভুলভাবে প্রতিফলিত করে।',
        hi: 'निर्मल स्थिर जल की तरह शांत चित्त सत्य को स्पष्ट और बिना विकृति के दर्शाता है।',
      },
      bhakti: {
        en: 'Inner cheerfulness (prasada) is a quiet blessing that steadies every step ahead.',
        bn: 'অন্তরের প্রসন্নতা এক নীরব আশীর্বাদ, যা সামনের প্রতিটি পদক্ষেপকে দৃঢ় ও স্থির করে।',
        hi: 'अंतःकरण की प्रसन्नता वह शांत अनुग्रह है जो आगे के हर कदम को स्थिरता प्रदान करती है।',
      },
    },
    topics: ['anxiety', 'self_control', 'grief'],
    keywords: ['serenity', 'peace', 'sorrow', 'intellect', 'clarity', 'calm mind', 'decision'],
  }),
  makeVerse({
    id: 'BG-2.66',
    chapter: 2,
    verse: 66,
    sanskrit: 'नास्ति बुद्धिरयुक्तस्य न चायुक्तस्य भावना । न चाभावयतः शान्तिरशान्तस्य कुतः सुखम् ॥',
    transliteration: 'nāsti buddhir ayuktasya na cāyuktasya bhāvanā | na cābhāvayataḥ śāntir aśāntasya kutaḥ sukham ||',
    translation: {
      en: 'There is no steady wisdom for the undisciplined, nor contemplation for the unsteady; without contemplation there is no peace, and how can there be happiness for one without peace?',
      bn: 'অসংযত মানুষের স্থির বুদ্ধি থাকে না, এবং তাঁর গভীর একাগ্রতাও জন্মায় না; একাগ্রতা ছাড়া শান্তি মেলে না, আর অশান্ত মানুষের সুখ কোথা থেকে আসবে?',
      hi: 'असंयमी (अयुक्त) पुरुष को स्थिर ज्ञान नहीं होता और न ही उसमें भावना और ध्यान की क्षमता होती है; भावना के बिना शान्ति नहीं मिलती और अशान्त पुरुष को सुख कहाँ से मिल सकता है?',
    },
    context: {
      en: 'After describing the fruits of serenity (2.65), Krishna closes the thought with a crisp chain linking focus, peace, and genuine happiness.',
      bn: 'প্রশান্তির সুফল (২.৬৫) বর্ণনার পর শ্রীকৃষ্ণ সংযম, মনোযোগ, শান্তি ও প্রকৃত সুখের নিবিড় সম্পর্কটি এক সুস্পষ্ট সূত্রে তুলে ধরেন।',
      hi: 'प्रसन्नता के फल (२.६५) के बाद श्रीकृष्ण संयम, एकाग्रता, शांति और सच्चे सुख की श्रृंखला को स्पष्ट रूप से जोड़ते हैं।',
    },
    whyThisVerse: {
      en: 'It reminds us that lasting happiness is built upstream through steadiness and peace—not just more stimulation.',
      bn: 'এটি মনে করায় যে প্রকৃত সুখ অতিরিক্ত উত্তেজনা থেকে নয়, বরং স্থিরতা ও শান্তির ভিত্তি থেকে আসে।',
      hi: 'यह याद दिलाता है कि सच्चा सुख अधिक उत्तेजना से नहीं, बल्कि स्थिरता और आंतरिक शांति की नींव पर टिकता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not scold people experiencing anxiety; it simply points gently to peace as the foundation of real contentment.',
      bn: 'এটি অস্থির মানুষকে তিরস্কার করে না; বরং প্রকৃত তৃপ্তির ভিত্তি হিসেবে শান্তির গুরুত্ব সহজভাবে মনে করায়।',
      hi: 'यह व्याकुल व्यक्ति को दोष नहीं देता; केवल सहज रूप से बताता है कि सच्चे सुख की जड़ शांति में है।',
    },
    interpretations: {
      modern: {
        en: 'Notice the sequence: distraction erodes clarity, which erodes peace, which erodes joy. Protecting quiet focus protects your wellbeing.',
        bn: 'ধারাটি লক্ষ্য করুন: বিক্ষিপ্ততা স্বচ্ছতা কমায়, যা শান্তি ও আনন্দকে ক্ষয় করে। তাই শান্ত মনোযোগ রক্ষা মানেই নিজের মঙ্গল রক্ষা।',
        hi: 'क्रम समझें: बिखराव स्पष्टता घटाता है, जिससे शांति और सुख कम होते हैं। शांत एकाग्रता की रक्षा ही कल्याण है।',
      },
      advaita: {
        en: 'Happiness is not an external object; it is the natural fragrance of an undivided, peaceful mind.',
        bn: 'সুখ কোনো বাইরের বস্তু নয়; তা অখণ্ড ও শান্ত মনের স্বাভাবিক সৌরভ।',
        hi: 'सुख कोई बाहरी वस्तु नहीं; यह शांत और अविभाजित मन का स्वाभाविक गुण है।',
      },
      bhakti: {
        en: 'Even brief daily stillness and remembrance gather the scattered heart back into peace.',
        bn: 'প্রতিদিনের সামান্য নীরবতা ও স্মরণও বিক্ষিপ্ত হৃদয়কে আবার শান্তিতে ফিরিয়ে আনে।',
        hi: 'प्रतिदिन का थोड़ा-सा मौन और स्मरण भी बिखरे हुए हृदय को फिर शांति में समेट लाता है।',
      },
    },
    topics: ['self_control', 'anxiety', 'purpose'],
    keywords: ['happiness', 'peace', 'focus', 'contemplation', 'unsteady', 'restlessness', 'joy'],
  }),
  makeVerse({
    id: 'BG-2.70',
    chapter: 2,
    verse: 70,
    sanskrit: 'आपूर्यमाणमचलप्रतिष्ठं समुद्रमापः प्रविशन्ति यद्वत् । तद्वत्कामा यं प्रविशन्ति सर्वे स शान्तिमाप्नोति न कामकामी ॥',
    transliteration: 'Āpūryamāṇam acala-pratiṣṭhaṁ samudram āpaḥ praviśanti yadvat | Tadvat kāmā yaṁ praviśanti sarve sa śāntim āpnoti na kāma-kāmī ||',
    translation: {
      en: 'Just as waters flow into the ocean, which remains ever full and unmoved, one into whom impulses enter without disturbing inner stillness attains peace—not the one chasing every craving.',
      bn: 'অবিরাম নদীর জল ঢুকলেও যেমন গভীর সমুদ্র অচল ও পরিপূর্ণ থাকে, তেমনি সমস্ত ভাবনা ও কামনা এলেও যার মন অস্থির হয় না, তিনিই প্রকৃত শান্তি লাভ করেন।',
      hi: 'जैसे निरंतर जल भरने पर भी समुद्र अचल और परिपूर्ण रहता है, वैसे ही सभी इच्छाएँ मन में आने पर भी जो विचलित नहीं होता, वही शांति पाता है।',
    },
    context: {
      en: 'Concluding Chapter 2’s portrait of a steady mind, Krishna uses the ocean metaphor to show that peace comes from depth, not from emptying life of challenges.',
      bn: 'দ্বিতীয় অধ্যায়ের স্থিতপ্রজ্ঞের বর্ণনা শেষ করতে গিয়ে শ্রীকৃষ্ণ সমুদ্রের উপমা দেন—শান্তি আসে গভীরতা থেকে, জীবন থেকে সব চাপ বাদ দিয়ে নয়।',
      hi: 'दूसरे अध्याय में स्थिर बुद्धि का चित्रण पूरा करते हुए श्रीकृष्ण समुद्र की उपमा देते हैं—शांति भीतर की गहराई से आती है।',
    },
    whyThisVerse: {
      en: 'Reminds us that calm is not the absence of incoming demands or feelings, but the capacity to absorb them without overflowing.',
      bn: 'মনে করিয়ে দেয় যে শান্তি মানে কোনো সমস্যা না থাকা নয়, বরং চাপ এলেও ভেতর থেকে ভেঙে না পড়ার সক্ষমতা।',
      hi: 'याद दिलाता है कि शांति चुनौतियों का अभाव नहीं, बल्कि उनके बीच अस्थिर न होने की गहराई है।',
    },
    whatItDoesNotMean: {
      en: 'It does not demand that you never have preferences or joy; it points toward stability amid stimulation.',
      bn: 'এর অর্থ আপনার কোনো পছন্দ বা আনন্দ থাকবে না এমন নয়; এটি উত্তেজনার মাঝেও স্থির থাকার ইঙ্গিত দেয়।',
      hi: 'इसका अर्थ यह नहीं कि आपकी कोई पसंद या प्रसन्नता न हो; यह हलचल के बीच स्थिरता की ओर संकेत करता है।',
    },
    interpretations: {
      modern: {
        en: 'Stop waiting for your inbox or life to become completely empty before resting. Cultivate calm depth right in the middle of busy days.',
        bn: 'সব কাজ শেষ হলে তবেই শান্ত হবেন—এই অপেক্ষা ছাড়ুন। ব্যস্ত দিনের মাঝেই গভীর শান্তি অনুশীলন করুন।',
        hi: 'जीवन के पूरी तरह शांत होने की प्रतीक्षा छोड़ें। व्यस्त दिनों के बीच ही धैर्य और ठहराव का अभ्यास करें।',
      },
      advaita: {
        en: 'Like the ocean unaffected by passing rivers, deep awareness remains unshaken by fleeting mental currents.',
        bn: 'নদীর প্রবাহে যেমন সমুদ্র বদলায় না, তেমনি ক্ষণস্থায়ী চিন্তার স্রোতে গভীর চেতনা অবিচল থাকে।',
        hi: 'नदियों के प्रवेश से जैसे समुद्र नहीं डगमगाता, वैसे ही विचारों के प्रवाह से स्थिर चेतना विचलित नहीं होती।',
      },
      bhakti: {
        en: 'A full heart needs less external validation and rests calmly even when circumstances shift.',
        bn: 'পরিপূর্ণ হৃদয়ের বাইরের স্বীকৃতির ওপর নির্ভরতা কমে, তাই পরিস্থিতি বদলালেও সে শান্ত থাকে।',
        hi: 'संतुष्ट हृदय को बाहरी मान्यता की कम आवश्यकता होती है और वह बदलते हालात में भी शांत रहता है।',
      },
    },
    topics: ['self_control', 'anxiety'],
    keywords: ['peace', 'calm', 'ocean', 'stillness', 'restless', 'overwhelmed', 'desire', 'noise'],
  }),
  makeVerse({
    id: 'BG-2.71',
    chapter: 2,
    verse: 71,
    sanskrit: 'विहाय कामान्यः सर्वान्पुमांश्चरति निःस्पृहः । निर्ममो निरहङ्कारः स शान्तिमधिगच्छति ॥',
    transliteration: 'vihāya kāmān yaḥ sarvān pumāṁś carati niḥspṛhaḥ | nirmamo nirahaṅkāraḥ sa śāntim adhigacchati ||',
    translation: {
      en: 'That person attains lasting peace who lets go of all craving desires, lives without clinging, without the sense of ‘mine’, and without ego.',
      bn: 'যে মানুষ সমস্ত আসক্তিপূর্ণ কামনা ত্যাগ করে নিঃস্পৃহ, মমতাহীন এবং নিরহংকার হয়ে জীবনযাপন করেন, তিনিই প্রকৃত শান্তি লাভ করেন।',
      hi: 'जो मनुष्य सब कामनाओं को त्यागकर स्पृहारहित, ममत्व-रहित और निरहंकार होकर विचरण करता है, वही शान्ति को प्राप्त करता है।',
    },
    context: {
      en: 'Near the conclusion of Chapter 2’s portrait of the steady person, Krishna condenses peace into four clear inner releases.',
      bn: 'দ্বিতীয় অধ্যায়ের স্থিতপ্রজ্ঞ মানুষের বর্ণনার সমাপ্তিতে শ্রীকৃষ্ণ প্রকৃত শান্তিকে চারটি সহজ অন্তর্মুখী মুক্তির সূত্রে বাঁধেন।',
      hi: 'दूसरे अध्याय के स्थिरबुद्धि प्रसंग के अंत में श्रीकृष्ण स्थायी शांति को चार सरल आंतरिक गुणों में समेटते हैं।',
    },
    whyThisVerse: {
      en: 'It gives a peaceful lens for loosening possessiveness and ego-driven stress in everyday life.',
      bn: 'দৈনন্দিন জীবনে অধিকারবোধ ও অহংজনিত চাপ আলগা করার এক শান্ত দৃষ্টিভঙ্গি এটি দেয়।',
      hi: 'यह दैनिक जीवन में स्वामित्व और अहंकार से पैदा होने वाले तनाव को ढीला करने की शांत दृष्टि देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean abandoning responsibility or warmth toward family; it means loving without tight, anxious gripping.',
      bn: 'এর অর্থ পরিবার বা দায়িত্ব ছেড়ে দেওয়া নয়; বরং উদ্বেগপূর্ণ আঁকড়ে ধরা ছাড়া উদারভাবে ভালোবাসা।',
      hi: 'इसका अर्थ परिवार या जिम्मेदारी छोड़ना नहीं है; बल्कि बेचैन पकड़ के बिना सहज प्रेम और कर्तव्य निभाना है।',
    },
    interpretations: {
      modern: {
        en: 'Ask yourself: how much of this stress is about the task, and how much is about protecting my ego or image?',
        bn: 'নিজেকে জিজ্ঞাসা করুন—এই চাপের কতটা আসল কাজের, আর কতটা শুধু আমার অহং বা ভাবমূর্তি বাঁচানোর?',
        hi: 'स्वयं से पूछें—इस तनाव का कितना भाग वास्तविक कार्य का है और कितना अपनी छवि या अहंकार बचाने का?',
      },
      advaita: {
        en: 'When ‘me’ and ‘mine’ soften, peace is not newly manufactured—it simply stands revealed.',
        bn: '‘আমি’ ও ‘আমার’ বোধ নরম হলে শান্তি নতুন করে গড়তে হয় না—তা আপনিই প্রকাশিত হয়।',
        hi: 'जब ‘मैं’ और ‘मेरा’ की गाँठ खुलती है, तो शांति बनानी नहीं पड़ती—वह स्वयं प्रकट होती है।',
      },
      bhakti: {
        en: 'Holding life as a trust rather than a personal possession brings deep freedom.',
        bn: 'জীবনকে নিজস্ব দখল নয়, এক পবিত্র আমানত ভাবলে গভীর মুক্তি ও শান্তি আসে।',
        hi: 'जीवन को निजी अधिकार की बजाय एक पवित्र धरोहर मानने पर गहरी स्वतंत्रता मिलती है।',
      },
    },
    topics: ['self_control', 'anxiety', 'relationships'],
    keywords: ['peace', 'ego', 'possessiveness', 'desire', 'release', 'humility', 'simplicity'],
  }),
  makeVerse({
    id: 'BG-3.19',
    chapter: 3,
    verse: 19,
    sanskrit: 'तस्मादसक्तः सततं कार्यं कर्म समाचर । असक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः ॥',
    transliteration: 'Tasmād asaktaḥ satataṁ kāryaṁ karma samācara | Asakto hy ācaran karma param āpnoti pūruṣaḥ ||',
    translation: {
      en: 'Therefore, without clinging anxiously, steadily perform the action that needs to be done. Acting without rigid attachment, a person attains clarity and growth.',
      bn: 'অতএব অহেতুক আসক্তি ছেড়ে নিয়মিত ও নিষ্ঠার সাথে নিজের করণীয় কাজ করে যাও; এভাবেই মানুষ উচ্চতর স্বচ্ছতা ও পূর্ণতা লাভ করে।',
      hi: 'इसलिए आसक्ति से मुक्त होकर निरंतर अपना कर्तव्य-कर्म करते रहो; आसक्तिरहित होकर कार्य करने से मनुष्य परम कल्याण को प्राप्त होता है।',
    },
    context: {
      en: 'Arjuna wonders if stepping away from activity altogether would be cleaner and simpler. Krishna answers that steady, responsible engagement is healthier than avoidance.',
      bn: 'অর্জুন ভাবছেন সব কাজ ছেড়ে দিলেই কি শান্তি মিলবে। শ্রীকৃষ্ণ জানান যে পালিয়ে যাওয়ার চেয়ে দায়িত্বশীল ও আসক্তিমুক্ত কাজই শ্রেয়।',
      hi: 'अर्जुन सोचते हैं कि क्या सब कार्य छोड़ देना अधिक सरल होगा। श्रीकृष्ण समझाते हैं कि पलायन की बजाय सचेत कर्तव्य अधिक श्रेष्ठ है।',
    },
    whyThisVerse: {
      en: 'Supports moving past burnout or procrastination by doing one clean, necessary task without clinging to perfection.',
      bn: 'অবসাদ বা গড়িমসি কাটিয়ে নিখুঁত হওয়ার চাপ ছাড়াই একটি পরিচ্ছন্ন ও প্রয়োজনীয় কাজ শুরু করতে সাহায্য করে।',
      hi: 'थकान या टालमटोल से निकलकर बिना पूर्णतावाद के एक आवश्यक कदम आगे बढ़ाने में सहायक है।',
    },
    whatItDoesNotMean: {
      en: 'It does not justify overworking without rest or staying in exploitative work.',
      bn: 'এর অর্থ বিশ্রামহীন অতিরিক্ত পরিশ্রম বা শোষণমূলক কাজে টিকে থাকা নয়।',
      hi: 'इसका अर्थ बिना विश्राम के अति-कार्य करना या अनुचित परिस्थितियों को सहना नहीं है।',
    },
    interpretations: {
      modern: {
        en: 'When work feels meaningless or heavy, pick one concrete contribution today and complete it cleanly.',
        bn: 'কাজ যখন অর্থহীন বা ভারী মনে হয়, তখন আজকের একটি স্পষ্ট ও উপকারী কাজ বেছে নিয়ে মনোযোগ দিয়ে শেষ করুন।',
        hi: 'जब काम अर्थहीन लगे, तो आज का एक ठोस और उपयोगी कार्य चुनकर उसे साफ-सुथरे ढंग से पूरा करें।',
      },
      advaita: {
        en: 'Service free from selfish calculation dissolves the sense of friction between who you are and what you do.',
        bn: 'স্বার্থমুক্ত কাজ আপনার পরিচয় ও কর্মের মাঝের মানসিক ঘর্ষণ দূর করে।',
        hi: 'निस्वार्थ कर्म आपके अस्तित्व और कार्य के बीच का भीतरी टकराव मिटाता है।',
      },
      bhakti: {
        en: 'Everyday responsibilities done attentively become quiet acts of care for the people around you.',
        bn: 'দৈনন্দিন দায়িত্ব মনোযোগ দিয়ে পালন করাই চারপাশের মানুষের প্রতি নীরব ভালোবাসার প্রকাশ।',
        hi: 'दैनिक जिम्मेदारियों को सच्चाई से निभाना दूसरों के प्रति स्नेह और सेवा का रूप है।',
      },
    },
    topics: ['work', 'duty', 'purpose'],
    keywords: ['work', 'meaningless', 'discipline', 'duty', 'action', 'purpose', 'procrastination', 'career'],
  }),
  makeVerse({
    id: 'BG-3.21',
    chapter: 3,
    verse: 21,
    sanskrit: 'यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः । स यत्प्रमाणं कुरुते लोकस्तदनुवर्तते ॥',
    transliteration: 'yad yad ācarati śreṣṭhas tat tad evetaro janaḥ | sa yat pramāṇaṁ kurute lokas tad anuvartate ||',
    translation: {
      en: 'Whatever a respected leader does, others follow; whatever standard that person sets by example, the world adopts.',
      bn: 'শ্রেষ্ঠ ও শ্রদ্ধেয় মানুষ যা আচরণ করেন, অন্যরাও তাই অনুসরণ করে; তিনি যে আদর্শ স্থাপন করেন, জগৎ সেই পথই মেনে চলে।',
      hi: 'श्रेष्ठ पुरुष जैसा आचरण करता है, अन्य लोग भी वैसा ही अनुकरण करते हैं; वह जो कुछ प्रमाण या मानदंड स्थापित करता है, लोक उसी का अनुसरण करता है।',
    },
    context: {
      en: 'Explaining why even enlightened people continue acting responsibly, Krishna emphasizes the quiet power of personal example in families and communities.',
      bn: 'জ্ঞানীরাও কেন দায়িত্বশীলভাবে কাজ করেন তা ব্যাখ্যা করতে গিয়ে শ্রীকৃষ্ণ পরিবার ও সমাজে নিজস্ব উদাহরণের নীরব শক্তির কথা বলেন।',
      hi: 'ज्ञानीजन भी क्यों जिम्मेदारी से कार्य करते रहते हैं, यह समझाते हुए श्रीकृष्ण व्यक्तिगत उदाहरण के गहरे प्रभाव को रेखांकित करते हैं।',
    },
    whyThisVerse: {
      en: 'It grounds leadership, parenting, and teamwork in integrity: people copy what you practice more than what you preach.',
      bn: 'নেতৃত্ব, অভিভাবকত্ব ও দলগত কাজে সততার ভিত গড়ে দেয়—মানুষ আপনার কথার চেয়ে আপনার আচরণই বেশি অনুসরণ করে।',
      hi: 'यह नेतृत्व, परिवार और टीमवर्क को ईमानदारी से जोड़ता है—लोग उपदेश से अधिक आपके आचरण का अनुसरण करते हैं।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean performing for applause or perfection; it invites quiet, honest consistency in small habits.',
      bn: 'এর অর্থ প্রশংসার জন্য অভিনয় করা নয়; বরং ছোট ছোট অভ্যাসে নীরব ও সৎ ধারাবাহিকতা বজায় রাখা।',
      hi: 'इसका अर्थ वाहवाही के लिए दिखावा करना नहीं है; यह छोटे व्यवहारों में शांत और सच्ची निरंतरता का आह्वान है।',
    },
    interpretations: {
      modern: {
        en: 'Culture is shaped by what you tolerate and model daily—be the calm standard you wish to see in your home or team.',
        bn: 'পরিবেশ তৈরি হয় আপনি প্রতিদিন কী আচরণ করেন তার ওপর—ঘরে বা কাজে আপনি যে মান দেখতে চান, নিজেই তা হোন।',
        hi: 'संस्कृति आपके दैनिक व्यवहार से बनती है—घर या कार्यस्थल में जो स्तर आप चाहते हैं, स्वयं उसी का उदाहरण बनें।',
      },
      advaita: {
        en: 'Seeing others as not separate from oneself makes responsible action natural and unforced.',
        bn: 'অন্যদের নিজেকে থেকে আলাদা না দেখলে দায়িত্বশীল আচরণ স্বাভাবিকভাবেই প্রকাশ পায়।',
        hi: 'दूसरों को स्वयं से भिन्न न देखने पर जिम्मेदारी भरा आचरण सहज और स्वाभाविक हो जाता है।',
      },
      bhakti: {
        en: 'Kindness, patience, and honesty lived sincerely quietly inspire everyone around you.',
        bn: 'আন্তরিক দয়া, ধৈর্য ও সততা নীরবে চারপাশের সবাইকে অনুপ্রাণিত করে।',
        hi: 'सच्ची दया, धैर्य और ईमानदारी चुपचाप आपके आसपास के सभी लोगों को प्रेरित करती है।',
      },
    },
    topics: ['duty', 'work', 'relationships'],
    keywords: ['leadership', 'example', 'standard', 'integrity', 'role model', 'parenting', 'team'],
  }),
  makeVerse({
    id: 'BG-3.27',
    chapter: 3,
    verse: 27,
    sanskrit: 'प्रकृतेः क्रियमाणानि गुणैः कर्माणि सर्वशः । अहङ्कारविमूढात्मा कर्ताहमिति मन्यते ॥',
    transliteration: 'prakṛteḥ kriyamāṇāni guṇaiḥ karmāṇi sarvaśaḥ | ahaṅkāra-vimūḍhātmā kartāham iti manyate ||',
    translation: {
      en: 'All actions are actually carried out by the qualities of nature, yet one deluded by ego imagines, ‘I alone am the doer.’',
      bn: 'সমস্ত কর্মই প্রকৃতির গুণসমূহের দ্বারা সম্পন্ন হয়; কিন্তু অহংকারে মোহাচ্ছন্ন মানুষ মনে করে, ‘আমিই একমাত্র কর্তা।’',
      hi: 'सम्पूर्ण कर्म सब प्रकार से प्रकृति के गुणों द्वारा ही किए जाते हैं; परन्तु अहंकार से मोहित मनुष्य मान बैठता है कि ‘मैं ही कर्ता हूँ।’',
    },
    context: {
      en: 'In Chapter 3, Krishna distinguishes anxious ego-driven effort from humble, clear-eyed action within nature’s larger web of causes.',
      bn: 'তৃতীয় অধ্যায়ে শ্রীকৃষ্ণ অহংকারতাড়িত উদ্বেগপূর্ণ চেষ্টার সাথে প্রকৃতির বৃহৎ কার্যকারণের মাঝে বিনয়ী ও স্পষ্ট কর্মের পার্থক্য দেখান।',
      hi: 'तीसरे अध्याय में श्रीकृष्ण अहंकार से उपजे तनावपूर्ण प्रयास और प्रकृति के व्यापक तंत्र में विनम्र कर्म का अंतर स्पष्ट करते हैं।',
    },
    whyThisVerse: {
      en: 'It deflates both crushing perfectionist guilt and inflated pride by recognizing how many forces shape every outcome.',
      bn: 'প্রতিটি ফলাফলের পেছনে বহু কারণ কাজ করে তা বুঝতে সাহায্য করে—ফলে অতিরিক্ত অপরাধবোধ ও অহংকার উভয়ই কমে।',
      hi: 'यह हर परिणाम में अनेक कारकों की भूमिका दिखाकर अत्यधिक अपराधबोध और अहंकार दोनों को शांत करता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not excuse irresponsibility or blaming fate; it frees you from claiming absolute authorship so you act more clearly.',
      bn: 'এর অর্থ দায়িত্ব এড়িয়ে যাওয়া বা ভাগ্যকে দোষ দেওয়া নয়; বরং অহংকারের ভার কমিয়ে আরও স্পষ্টভাবে কাজ করা।',
      hi: 'इसका अर्थ जिम्मेदारी से बचना नहीं है; यह केवल अकेले कर्ता बनने के भारी अहंकार को हल्का करके स्पष्ट कार्य सिखाता है।',
    },
    interpretations: {
      modern: {
        en: 'Every win and setback is shaped by context, timing, teamwork, and habits—not your ego alone. Stay humble and adaptable.',
        bn: 'প্রতিটি সাফল্য ও ব্যর্থতায় পরিস্থিতি, সময়, দল ও অভ্যাস কাজ করে—শুধু আপনার অহং নয়। বিনয়ী ও নমনীয় থাকুন।',
        hi: 'हर सफलता और असफलता में परिस्थितियाँ, समय, सहयोग और आदतें काम करती हैं—केवल अहंकार नहीं। विनम्र रहें।',
      },
      advaita: {
        en: 'Actions move through nature’s patterns while pure awareness simply watches untouched.',
        bn: 'কর্ম প্রকৃতির ধারায় চলে, আর শুদ্ধ চৈতন্য অস্পৃষ্ট সাক্ষী হয়ে দেখে।',
        hi: 'कर्म प्रकृति के गुणों में चलता है और शुद्ध चैतन्य साक्षी बनकर निस्पृह रहता है।',
      },
      bhakti: {
        en: 'Seeing yourself as a willing instrument rather than the sole owner brings deep relief.',
        bn: 'নিজেকে একক মালিক নয়, বরং এক বিনয়ী মাধ্যম ভাবলে মনে গভীর প্রশান্তি আসে।',
        hi: 'स्वयं को एकमात्र स्वामी की बजाय विनम्र माध्यम मानने से हृदय को गहरा हल्कापन मिलता है।',
      },
    },
    topics: ['work', 'self_control', 'duty'],
    keywords: ['ego', 'doer', 'humility', 'control', 'nature', 'guilt', 'pride'],
  }),
  makeVerse({
    id: 'BG-3.30',
    chapter: 3,
    verse: 30,
    sanskrit: 'मयि सर्वाणि कर्माणि संन्यस्याध्यात्मचेतसा । निराशीर्निर्ममो भूत्वा युध्यस्व विगतज्वरः ॥',
    transliteration: 'mayi sarvāṇi karmāṇi saṁnyasyādhyātma-cetasā | nirāśīr nirmamo bhūtvā yudhyasva vigata-jvaraḥ ||',
    translation: {
      en: 'Dedicating all your actions to Me with a centered mind, free from anxious expectation and possessiveness, do your duty without inner fever.',
      bn: 'সমাহিত চিত্তে সমস্ত কর্ম আমাকে সমর্পণ করে, অতিরিক্ত প্রত্যাশা ও মমত্ববোধমুক্ত হয়ে এবং মনের জ্বর বা অস্থিরতা ত্যাগ করে তোমার কর্তব্য পালন করো।',
      hi: 'सम्पूर्ण कर्मों को अध्यात्म-चेतना से मुझमें समर्पित करके, आशा और ममता से रहित होकर तथा मानसिक संताप छोड़कर अपना कर्तव्य निभाओ।',
    },
    context: {
      en: 'Following his analysis of ego (3.27–3.29), Krishna gives Arjuna an energizing yet calm formula for acting without burning out.',
      bn: 'অহংকারের বিশ্লেষণের (৩.২৭–৩.২৯) পর শ্রীকৃষ্ণ মানসিক ক্লান্তি ও অস্থিরতা ছাড়াই উদ্যমীভাবে কাজ করার এক শান্ত সূত্র দেন।',
      hi: 'अहंकार के विश्लेषण (३.२७–३.२९) के बाद श्रीकृष्ण बिना मानसिक ताप और थकान के सक्रिय रहने का संतुलित सूत्र देते हैं।',
    },
    whyThisVerse: {
      en: 'Its word ‘vigata-jvara’ (free from mental fever) directly addresses burnout, over-anxious effort, and tense urgency.',
      bn: 'এর ‘বিগতজ্বর’ (মনের অস্থির জ্বরমুক্ত) ভাবনাটি সরাসরি ক্লান্তি, অতিরিক্ত উদ্বেগ ও টানটান মানসিক চাপের শান্ত সমাধান দেয়।',
      hi: 'इसका शब्द ‘विगतज्वर’ (मानसिक ताप से मुक्त) सीधे तनाव, थकान और घबराहट भरे प्रयास का शांत समाधान देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not tell you to stop caring about quality or become passive; it invites full effort with a cool, unhurried heart.',
      bn: 'এর অর্থ কাজের মানের প্রতি উদাসীন হওয়া নয়; বরং শান্ত ও শীতল হৃদয়ে পূর্ণ উদ্যমে কাজ করা।',
      hi: 'इसका अर्थ गुणवत्ता की परवाह छोड़ना नहीं है; बल्कि शांत हृदय से पूरे समर्पण के साथ कार्य करना है।',
    },
    interpretations: {
      modern: {
        en: 'Work hard without mental fever. Drop obsessive outcome-checking, keep your focus clean, and protect your calm.',
        bn: 'মানসিক অস্থিরতা ছাড়াই পরিশ্রম করুন। বারবার ফলাফল নিয়ে দুশ্চিন্তা কমিয়ে কাজটি পরিষ্কারভাবে করুন।',
        hi: 'मानसिक ताप के बिना मेहनत करें। बार-बार परिणाम की चिंता छोड़कर ध्यान को स्वच्छ और संतुलित रखें।',
      },
      advaita: {
        en: 'When personal possessiveness is lifted off action, effort flows with remarkable lightness.',
        bn: 'কাজের ওপর ব্যক্তিগত মালিকানার ভার সরলে চেষ্টা অদ্ভুত হালকা হয়ে ওঠে।',
        hi: 'कर्म पर से व्यक्तिगत स्वामित्व का भार हटने पर प्रयास सहज और हल्का हो जाता है।',
      },
      bhakti: {
        en: 'Place today’s hard task at the feet of grace, and step forward with quiet courage.',
        bn: 'আজকের কঠিন কাজটি আস্থার সাথে অর্পণ করে শান্ত সাহসে এগিয়ে যান।',
        hi: 'आज के कठिन कार्य को श्रद्धापूर्वक सौंपकर शांत साहस के साथ आगे बढ़ें।',
      },
    },
    topics: ['work', 'anxiety', 'duty'],
    keywords: ['burnout', 'fever', 'stress', 'dedicate', 'duty', 'calm action', 'pressure'],
  }),
  makeVerse({
    id: 'BG-3.35',
    chapter: 3,
    verse: 35,
    sanskrit: 'श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात् । स्वधर्मे निधनं श्रेयः परधर्मो भयावहः ॥',
    transliteration: 'Śreyān sva-dharmo viguṇaḥ para-dharmāt sv-anuṣṭhitāt | Sva-dharme nidhanaṁ śreyaḥ para-dharmo bhayāvahaḥ ||',
    translation: {
      en: 'Better is one’s own authentic path, even performed imperfectly, than another’s path performed well. Walking in alignment with your own nature is steadier than imitating someone else’s.',
      bn: 'অন্যের কাজ খুব সুন্দরভাবে করার চেয়ে নিজের স্বাভাবিক ও সত্যিকারের কর্তব্য অপূর্ণভাবে হলেও করা শ্রেয়। অন্যের পথ অনুকরণ করা ভয়ের কারণ হয়।',
      hi: 'दूसरों के भली-भांति निभाए गए धर्म की अपेक्षा अपना कर्तव्य कम गुण वाला होने पर भी अधिक श्रेष्ठ है। दूसरे का मार्ग भय उत्पन्न करने वाला होता है।',
    },
    context: {
      en: 'When self-doubt hits, people often wish to escape into someone else’s role. Krishna anchors Arjuna in his own real responsibilities and strengths.',
      bn: 'আত্মসন্দেহ জাগলে মানুষ প্রায়ই অন্যের ভূমিকায় পালাতে চায়। শ্রীকৃষ্ণ অর্জুনকে নিজের প্রকৃত শক্তি ও দায়িত্বের ওপর স্থির রাখেন।',
      hi: 'आत्मसंदेह के समय व्यक्ति अक्सर दूसरों के जीवन से तुलना करने लगता है। श्रीकृष्ण अर्जुन को उनकी अपनी प्रकृति और कर्तव्य से जोड़ते हैं।',
    },
    whyThisVerse: {
      en: 'Directly counters comparison anxiety, imposter syndrome, and living solely to match others’ expectations.',
      bn: 'তুলনার উদ্বেগ, নিজেকে কম ভাবা এবং কেবল অন্যের প্রত্যাশা মেটানোর জন্য বাঁচার চাপ সরাসরি কমায়।',
      hi: 'दूसरों से तुलना की चिंता और केवल दूसरों की अपेक्षाओं के अनुसार जीने के दबाव को कम करता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not forbid changing careers or learning new skills—it asks that your choice come from honest self-knowledge rather than envy.',
      bn: 'এটি পেশা বদলানো বা নতুন দক্ষতা শেখা নিষিদ্ধ করে না—বরং ঈর্ষা নয়, সৎ আত্মবোধ থেকে সিদ্ধান্ত নিতে বলে।',
      hi: 'यह करियर बदलने या नई कला सीखने से नहीं रोकता—यह ईर्ष्या के बजाय आत्म-समझ से चयन करने की प्रेरणा देता है।',
    },
    interpretations: {
      modern: {
        en: 'Your imperfect authentic work builds more durable fulfillment than flawlessly imitating someone else’s highlight reel.',
        bn: 'অন্যের সফলতা অনুকরণের চেয়ে আপনার নিজস্ব সৎ ও অপূর্ণ প্রচেষ্টাই দীর্ঘস্থায়ী তৃপ্তি এনে দেয়।',
        hi: 'किसी और की नकल करने से अधिक संतोष अपने मौलिक, भले ही अपूर्ण, प्रयास में मिलता है।',
      },
      advaita: {
        en: 'Living honestly aligned with your current nature reduces internal noise and opens space for real growth.',
        bn: 'নিজের প্রকৃতির সাথে সৎ থেকে বাঁচলে মনের কোলাহল কমে এবং প্রকৃত বিকাশের পথ খোলে।',
        hi: 'अपने स्वभाव के अनुरूप जीने से भीतरी बेचैनी घटती है और सहज विकास होता है।',
      },
      bhakti: {
        en: 'Every honest gift has its place; you do not need to borrow someone else’s calling to be meaningful.',
        bn: 'প্রতিটি সৎ প্রতিভারই নিজস্ব স্থান আছে; অর্থবহ হতে অন্যের পথ ধার করার দরকার নেই।',
        hi: 'हर सच्ची क्षमता का अपना स्थान है; सार्थक जीवन के लिए किसी और की भूमिका उधार लेने की आवश्यकता नहीं।',
      },
    },
    topics: ['purpose', 'work', 'duty'],
    keywords: ['purpose', 'comparison', 'authentic', 'path', 'career', 'envy', 'identity', 'self-doubt', 'imposter'],
  }),
  makeVerse({
    id: 'BG-3.37',
    chapter: 3,
    verse: 37,
    sanskrit: 'श्रीभगवानुवाच । काम एष क्रोध एष रजोगुणसमुद्भवः । महाशनो महापाप्मा विद्ध्येनमिह वैरिणम् ॥',
    transliteration: 'śrī-bhagavān uvāca | kāma eṣa krodha eṣa rajo-guṇa-samudbhavaḥ | mahāśano mahā-pāpmā viddhy enam iha vairiṇam ||',
    translation: {
      en: 'The Blessed Lord said: It is craving desire and anger, born of restlessness (rajas)—insatiable and deeply destructive; know this to be the real adversary here.',
      bn: 'শ্রীভগবান বললেন—রজোগুণ থেকে উৎপন্ন এই কামনাই, এবং এ থেকেই জাত ক্রোধই, যা অতৃপ্ত ও অত্যন্ত ক্ষতিকর—একেই এখানে প্রকৃত শত্রু হিসেবে জানো।',
      hi: 'श्रीभगवान ने कहा — रजोगुण से उत्पन्न हुई यह ‘कामना’ और यही ‘क्रोध’ है; यह कभी तृप्त न होने वाला और अत्यंत हानिकारक है—इसे ही यहाँ अपना वास्तविक शत्रु जानो।',
    },
    context: {
      en: 'Arjuna asks what invisible force pushes a person into choices they later regret (3.36). Krishna answers directly: unchecked craving and the anger born when it is blocked.',
      bn: 'অর্জুন জানতে চান কোন শক্তি মানুষকে এমন কাজে ঠেলে দেয় যার জন্য পরে অনুশোচনা হয় (৩.৩৬)। শ্রীকৃষ্ণ স্পষ্ট উত্তর দেন—অসংযত কামনা ও বাধা পেলে জন্মানো ক্রোধ।',
      hi: 'अर्जुन पूछते हैं कि कौन-सी शक्ति मनुष्य को ऐसे कदमों की ओर धकेलती है जिन पर बाद में पछतावा होता है (३.३६)। श्रीकृष्ण बताते हैं—असीमित कामना और उससे उपजा क्रोध।',
    },
    whyThisVerse: {
      en: 'It locates the root of self-sabotage inside restless craving and blocked desire rather than blaming only outer circumstances.',
      bn: 'শুধু বাইরের পরিস্থিতিকে দোষ না দিয়ে আত্মক্ষয়ের মূল কারণটি অস্থির কামনা ও রাগের ভেতর স্পষ্টভাবে চিনিয়ে দেয়।',
      hi: 'यह केवल बाहरी हालात को दोष देने की बजाय आत्म-नुकसान की जड़ को अनियंत्रित इच्छा और क्रोध में दिखाता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not condemn wholesome aspirations or fair boundaries; it targets insatiable compulsion that steals peace.',
      bn: 'এটি সুস্থ লক্ষ্য বা ন্যায্য সীমারেখাকে নিন্দা করে না; বরং সেই অতৃপ্ত তাড়নাকে চিহ্নিত করে যা শান্তি কেড়ে নেয়।',
      hi: 'यह अच्छे लक्ष्यों या उचित सीमाओं का विरोध नहीं करता; केवल उस अंधी लत से सावधान करता है जो शांति छीन लेती है।',
    },
    interpretations: {
      modern: {
        en: 'Unchecked craving turns into anger the instant it is blocked. Notice urges early before they take the wheel.',
        bn: 'অসংযত কামনা বাধা পেলেই রাগে রূপ নেয়। তাড়নাটি শক্তিশালী হওয়ার আগেই তা লক্ষ্য করুন।',
        hi: 'अनियंत्रित इच्छा रुकते ही क्रोध बन जाती है। आवेग के हावी होने से पहले ही उसे पहचान लें।',
      },
      advaita: {
        en: 'Desire and anger appear as restless waves in the mind; seeing their insatiable nature loosens their grip.',
        bn: 'কামনা ও ক্রোধ মনের অস্থির ঢেউ; তাদের অতৃপ্ত স্বরূপ চিনলে তাদের প্রভাব আলগা হয়।',
        hi: 'इच्छा और क्रोध मन की अस्थिर लहरें हैं; उनकी अतृप्ति को समझते ही पकड़ ढीली पड़ती है।',
      },
      bhakti: {
        en: 'Instead of feeding an endless appetite, turn the heart toward steady fulfillment and grace.',
        bn: 'অন্তহীন তৃষ্ণাকে বাড়িয়ে না দিয়ে হৃদয়কে স্থির তৃপ্তি ও আস্থার দিকে ফেরান।',
        hi: 'अनंत तृष्णा को बढ़ाने की बजाय हृदय को स्थिर संतोष और श्रद्धा की ओर मोड़ें।',
      },
    },
    topics: ['anger', 'self_control', 'relationships'],
    keywords: ['craving', 'anger', 'enemy', 'rajas', 'addiction', 'compulsion', 'self-sabotage'],
  }),
  makeVerse({
    id: 'BG-4.7',
    chapter: 4,
    verse: 7,
    sanskrit: 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥',
    transliteration: 'yadā yadā hi dharmasya glānir bhavati bhārata | abhyutthānam adharmasya tadātmānaṁ sṛjāmy aham ||',
    translation: {
      en: 'Whenever virtue declines and unrighteousness rises, O Bharata, then I manifest Myself.',
      bn: 'হে ভারত, যখনই ধর্মের ক্ষয় ও অধর্মের উত্থান হয়, তখনই আমি নিজেকে প্রকাশ করি।',
      hi: 'हे भारत! जब-जब धर्म की हानि और अधर्म की वृद्धि होती है, तब-तब मैं स्वयं को प्रकट करता हूँ।',
    },
    context: {
      en: 'In Chapter 4, Krishna explains the enduring lineage of wisdom and reassures Arjuna that righteous order is never permanently abandoned when times grow dark.',
      bn: 'চতুর্থ অধ্যায়ে শ্রীকৃষ্ণ শাশ্বত জ্ঞানের পরম্পরা ব্যাখ্যা করেন এবং অর্জুনকে আশ্বস্ত করেন যে কঠিন সময়েও ন্যায় ও ধর্ম চিরতরে হারিয়ে যায় না।',
      hi: 'चौथे अध्याय में श्रीकृष्ण सनातन ज्ञान की परंपरा समझाते हुए अर्जुन को आश्वस्त करते हैं कि कठिन समय में भी धर्म और न्याय पूरी तरह समाप्त नहीं होते।',
    },
    whyThisVerse: {
      en: 'When fairness feels overwhelmed, this verse restores hope that renewal and integrity continually re-emerge.',
      bn: 'অন্যায় বা অস্থিরতা প্রবল মনে হলে এই শ্লোক মনে আশা জাগায় যে সত্য, ন্যায় ও পুনর্গঠন আবারও জেগে ওঠে।',
      hi: 'जब अव्यवस्था और अन्याय भारी लगें, तो यह श्लोक आशा देता है कि संतुलन और सद्भाव पुनः स्थापित होते हैं।',
    },
    whatItDoesNotMean: {
      en: 'It does not excuse passive neglect of harm or self-righteousness; standing for fairness begins with honest, grounded conduct.',
      bn: 'এর অর্থ অন্যায় দেখে নিষ্ক্রিয় থাকা বা নিজেকেই একমাত্র সঠিক ভাবা নয়; ন্যায়ের শুরু হয় নিজের সৎ ও সংযত আচরণ থেকে।',
      hi: 'इसका अर्थ निष्क्रिय बैठकर प्रतीक्षा करना या अहंकारपूर्ण पक्षपात नहीं है; धर्म का आरंभ अपने ईमानदार आचरण से होता है।',
    },
    interpretations: {
      modern: {
        en: 'Correction is built into the system. When things degrade, restoration is already on its way — align with the repair, not the decay.',
        bn: 'সংস্কার ব্যবস্থার মধ্যেই আছে। যখন কিছু ভাঙে, পুনর্গঠন ইতিমধ্যেই পথে—ক্ষয়ের বদলে মেরামতের সঙ্গে যুক্ত হও।',
        hi: 'सुधार की प्रक्रिया जीवन में ही निहित है। जब कुछ बिखरता है, तो पुनर्निर्माण का समय भी साथ चलता है—सुधार का पक्ष चुनें।',
      },
      advaita: {
        en: 'Dharma is order itself. Restoring it inwardly is the same movement as restoring it outwardly.',
        bn: 'ধর্ম নিজেই বিধান। ভেতরে তা পুনঃপ্রতিষ্ঠা করা বাইরের পুনঃস্থাপনেরই অংশ।',
        hi: 'धर्म स्वयं संतुलन और व्यवस्था है। इसे भीतर स्थापित करना बाहर की व्यवस्था से जुड़ा है।',
      },
      bhakti: {
        en: 'You are never alone in the fight for what is right. The Divine descends into the very struggle you face.',
        bn: 'ন্যায়ের লড়াইয়ে তুমি কখনো একা নও। তুমি যে সংগ্রামে আছো, ঈশ্বর সেই সংগ্রামেই অবতীর্ণ হন।',
        hi: 'न्याय और सत्य के पथ पर आप कभी अकेले नहीं हैं; ईश्वरीय संबल आपके संघर्ष के साथ है।',
      },
    },
    topics: ['duty', 'purpose', 'anxiety'],
    keywords: ['dharma', 'righteousness', 'renewal', 'hope', 'integrity', 'justice', 'crisis', 'restore'],
  }),
  makeVerse({
    id: 'BG-4.8',
    chapter: 4,
    verse: 8,
    sanskrit: 'परित्राणाय साधूनां विनाशाय च दुष्कृताम् । धर्मसंस्थापनार्थाय सम्भवामि युगे युगे ॥',
    transliteration: 'paritrāṇāya sādhūnāṁ vināśāya ca duṣkṛtām | dharma-saṁsthāpanārthāya sambhavāmi yuge yuge ||',
    translation: {
      en: 'To protect the virtuous, to end destructive wrongdoing, and to firmly establish righteousness, I manifest age after age.',
      bn: 'সৎ ও সাধু মানুষের পরিত্রাণ, অন্যায় ও দুষ্কর্মের বিনাশ এবং ধর্মকে সুপ্রতিষ্ঠিত করার জন্য আমি যুগে যুগে আবির্ভূত হই।',
      hi: 'साधु पुरुषों की रक्षा, दुष्कर्म करने वालों के विनाश तथा धर्म की पुनः स्थापना के लिए मैं प्रत्येक युग में प्रकट होता हूँ।',
    },
    context: {
      en: 'Continuing directly from BG-4.7, Krishna states the three-fold purpose of moral renewal in every era.',
      bn: '৪.৭ শ্লোকের ঠিক পরের এই শ্লোকে শ্রীকৃষ্ণ প্রতি যুগে ন্যায় ও পুনর্গঠনের ত্রিবিধ উদ্দেশ্য ব্যক্ত করেন।',
      hi: 'श्लोक ४.७ के क्रम में श्रीकृष्ण प्रत्येक युग में धर्म और सद्भाव की पुनर्स्थापना का त्रिविध उद्देश्य स्पष्ट करते हैं।',
    },
    whyThisVerse: {
      en: 'It affirms protecting goodness, curbing harm, and rebuilding fair order as timeless responsibilities.',
      bn: 'সততাকে রক্ষা, ক্ষতিকে প্রতিহত এবং ন্যায়পরায়ণ ব্যবস্থা গড়াকে চিরন্তন দায়িত্ব হিসেবে প্রতিষ্ঠিত করে।',
      hi: 'यह अच्छाई की रक्षा, हानि को रोकने और न्यायपूर्ण व्यवस्था गढ़ने को शाश्वत कर्तव्य के रूप में दिखाता है।',
    },
    whatItDoesNotMean: {
      en: 'It never licenses personal vengeance or hatred toward people; it opposes harmful conduct while upholding goodness.',
      bn: 'এটি ব্যক্তিগত প্রতিশোধ বা বিদ্বেষকে কখনোই অনুমতি দেয় না; এটি ক্ষতিকর আচরণের বিরোধিতা করে সততাকে রক্ষা করে।',
      hi: 'यह कभी व्यक्तिगत द्वेष या प्रतिशोध को सही नहीं ठहराता; यह केवल अहितकारी आचरण का निवारण और सद्भाव की रक्षा सिखाता है।',
    },
    interpretations: {
      modern: {
        en: 'Healthy teams and communities do three things reliably: protect good people, stop harmful patterns, and reinforce clear values.',
        bn: 'সুস্থ সমাজ ও দল তিনটি কাজ করে: ভালো মানুষকে রক্ষা করে, ক্ষতিকর অভ্যাস থামায় ও স্পষ্ট মূল্যবোধ বজায় রাখে।',
        hi: 'स्वस्थ समाज और टीमें तीन काम करती हैं: अच्छे लोगों का संरक्षण, हानिकारक प्रवृत्तियों पर रोक और स्पष्ट मूल्यों की स्थापना।',
      },
      advaita: {
        en: 'Clear wisdom protects constructive qualities within the mind and dissolves ignorant impulses.',
        bn: 'স্পষ্ট জ্ঞান মনের ভেতরের শুভ গুণকে রক্ষা করে এবং অজ্ঞান প্রবৃত্তিকে দূর করে।',
        hi: 'स्पष्ट विवेक भीतर के सकारात्मक गुणों की रक्षा करता है और अज्ञानजनित प्रवृत्तियों को शांत करता है।',
      },
      bhakti: {
        en: 'Goodness is never forgotten; compassionate protection endures across every dark chapter.',
        bn: 'সততা কখনো বিস্মৃত হয় না; কঠিন সময়েও করুণাময় সুরক্ষা অটুট থাকে।',
        hi: 'सच्चाई कभी भुलाई नहीं जाती; हर कठिन दौर में करुणामय संरक्षण बना रहता है।',
      },
    },
    topics: ['duty', 'purpose', 'anxiety'],
    keywords: ['protection', 'dharma', 'justice', 'goodness', 'renewal', 'values', 'courage'],
  }),
  makeVerse({
    id: 'BG-4.18',
    chapter: 4,
    verse: 18,
    sanskrit: 'कर्मण्यकर्म यः पश्येदकर्मणि च कर्म यः । स बुद्धिमान्मनुष्येषु स युक्तः कृत्स्नकर्मकृत् ॥',
    transliteration: 'karmaṇy akarma yaḥ paśyed akarmaṇi ca karma yaḥ | sa buddhimān manuṣyeṣu sa yuktaḥ kṛtsna-karma-kṛt ||',
    translation: {
      en: 'The one who sees stillness within action, and action within apparent stillness, is truly wise among people—harmonized and complete in all work.',
      bn: 'যিনি কর্মের মধ্যে অকর্ম (অহংকারমুক্ত স্থিরতা) এবং অকর্মের মধ্যে কর্ম দেখেন, তিনিই মানুষের মধ্যে বুদ্ধিমান, যোগযুক্ত ও সকল কর্ম সম্পাদনকারী।',
      hi: 'जो मनुष्य कर्म में अकर्म और अकर्म में कर्म देखता है, वह मनुष्यों में बुद्धिमान है और वह योगी सम्पूर्ण कर्मों को भली-भाँति करने वाला है।',
    },
    context: {
      en: 'Exploring the subtlety of right action, Krishna reveals that real freedom is an inner attitude rather than merely staying busy or doing nothing.',
      bn: 'সঠিক কর্মের সূক্ষ্ম তত্ত্ব বোঝাতে গিয়ে শ্রীকৃষ্ণ বলেন প্রকৃত মুক্তি শুধু ব্যস্ত থাকা বা নিষ্ক্রিয় থাকায় নয়, বরং অন্তরের মনোভাবে।',
      hi: 'सही कर्म की सूक्ष्मता समझाते हुए श्रीकृष्ण स्पष्ट करते हैं कि वास्तविक स्वतंत्रता केवल व्यस्तता या निष्क्रियता में नहीं, बल्कि आंतरिक दृष्टि में है।',
    },
    whyThisVerse: {
      en: 'It shows that quiet rest can be purposeful work, and busy action can carry inner stillness.',
      bn: 'এটি দেখায় যে শান্ত বিশ্রামও অর্থবহ কাজ হতে পারে, আবার ব্যস্ত কাজের মাঝেও অন্তরের স্থিরতা বজায় রাখা যায়।',
      hi: 'यह सिखाता है कि शांत विश्राम भी सार्थक कर्म हो सकता है और सक्रिय कार्य के बीच भी आंतरिक शांति रह सकती है।',
    },
    whatItDoesNotMean: {
      en: 'It does not confuse laziness with wisdom; even choosing to pause is evaluated honestly for its real effect and motive.',
      bn: 'এটি অলসতাকে জ্ঞান বলে গুলিয়ে দেয় না; বরং থামার সিদ্ধান্তটিও সৎ উদ্দেশ্য ও ফলের বিচারে নিতে শেখায়।',
      hi: 'यह आलस्य को विवेक नहीं मानता; ठहरने के निर्णय को भी ईमानदार उद्देश्य और प्रभाव से परखा जाना चाहिए।',
    },
    interpretations: {
      modern: {
        en: 'Deciding NOT to send an angry message is still a powerful action. Rest, restraint, and execution all carry real impact.',
        bn: 'রাগের মাথায় বার্তা না পাঠানোও একটি শক্তিশালী কাজ। বিশ্রাম, সংযম ও সক্রিয় পদক্ষেপ—সবকিছুরই বাস্তব প্রভাব আছে।',
        hi: 'क्रोध में संदेश न भेजना भी एक महत्वपूर्ण कर्म है। विश्राम, संयम और सक्रिय प्रयास—तीनों का गहरा प्रभाव होता है।',
      },
      advaita: {
        en: 'The body moves while the witnessing Self stays unentangled; rest and work are equally clear.',
        bn: 'শরীর কাজ করে, কিন্তু সাক্ষী আত্মা নির্লিপ্ত থাকে; বিশ্রাম ও কর্ম উভয়ই সমান স্বচ্ছ।',
        hi: 'शरीर गतिशील रहता है जबकि साक्षी चैतन्य अलिप्त रहता है; विश्राम और कर्म दोनों समान रूप से स्पष्ट हैं।',
      },
      bhakti: {
        en: 'When the heart rests in trust, even heavy responsibilities feel remarkably calm.',
        bn: 'হৃদয় যখন ভরসায় স্থির থাকে, তখন বড় দায়িত্বও অদ্ভুত শান্ত মনে হয়।',
        hi: 'जब हृदय शांत विश्वास में टिका हो, तब बड़े दायित्व भी सहज और हल्के लगने लगते हैं।',
      },
    },
    topics: ['work', 'self_control', 'purpose'],
    keywords: ['stillness', 'inaction', 'restraint', 'rest', 'wise action', 'clarity', 'balance'],
  }),
  makeVerse({
    id: 'BG-4.34',
    chapter: 4,
    verse: 34,
    sanskrit: 'तद्विद्धि प्रणिपातेन परिप्रश्नेन सेवया । उपदेक्ष्यन्ति ते ज्ञानं ज्ञानिनस्तत्त्वदर्शिनः ॥',
    transliteration: 'tad viddhi praṇipātena paripraśnena sevayā | upadekṣyanti te jñānaṁ jñāninas tattva-darśinaḥ ||',
    translation: {
      en: 'Know this by prostrating, by enquiring, and by service. The wise who have seen the truth will instruct you in knowledge.',
      bn: 'প্রণাম, প্রশ্ন ও সেবার মাধ্যমে এটি জানো। সত্যদ্রষ্টা জ্ঞানীগণ তোমাকে জ্ঞান উপদেশ দেবেন।',
      hi: 'उस ज्ञान को साष्टांग प्रणाम, सरल प्रश्न तथा सेवा करके जानो; ये तत्त्वदर्शी ज्ञानी पुरुष तुम्हें ज्ञान का उपदेश करेंगे।',
    },
    context: {
      en: 'After describing selfless action and inner clarity, Krishna explains how genuine wisdom is learned—not through arrogance, but through humility, sincere questions, and helpfulness.',
      bn: 'নিষ্কাম কর্ম ও জ্ঞানের মহিমা বলার পর শ্রীকৃষ্ণ শেখার সঠিক পথ দেখান: বিনয়, আন্তরিক প্রশ্ন এবং সেবার মনোভাব।',
      hi: 'निष्काम कर्म और ज्ञान की महिमा बताने के बाद श्रीकृष्ण सच्चे ज्ञान को सीखने की विधि बताते हैं: विनम्रता, ईमानदार जिज्ञासा और सेवा।',
    },
    whyThisVerse: {
      en: 'When facing confusion you cannot untangle alone, it reminds you that wise mentorship and honest questioning are strengths.',
      bn: 'একা জটিল সিদ্ধান্তে আটকে গেলে এটি মনে করায় যে অভিজ্ঞ পরামর্শদাতা ও সৎ প্রশ্ন করা দুর্বলতা নয়, শক্তির পরিচয়।',
      hi: 'जब उलझन अकेले न सुलझे, तो यह श्लोक याद दिलाता है कि योग्य मार्गदर्शन और सच्चे प्रश्न पूछना समझदारी की निशानी है।',
    },
    whatItDoesNotMean: {
      en: 'It does not promote blind obedience without questions—note that Krishna explicitly includes sincere inquiry (pariprashna).',
      bn: 'এর অর্থ প্রশ্নহীন অন্ধ আনুগত্য নয়—শ্রীকৃষ্ণ নিজেই আন্তরিক প্রশ্ন (পরিপ্ৰশ্ন)-কে শেখার মূল অংশ বলেছেন।',
      hi: 'इसका अर्थ बिना सोचे-समझे अंधा अनुसरण नहीं है—श्रीकृष्ण ने स्वयं सच्ची जिज्ञासा और प्रश्न पूछने को अनिवार्य माना है।',
    },
    interpretations: {
      modern: {
        en: 'Humility + good questions + service is the fastest learning loop. Find a mentor, then earn their time.',
        bn: 'বিনয় + ভালো প্রশ্ন + সেবা—দ্রুততম শিখনচক্র। একজন গুরু খোঁজো, তারপর তার সময় অর্জন করো।',
        hi: 'विनम्रता, सटीक प्रश्न और सेवा सीखने की सबसे तेज़ प्रक्रिया है। अच्छे मार्गदर्शक से सीखें और अभ्यास करें।',
      },
      advaita: {
        en: 'The teacher outside points to the teacher within. Enquiry (paripraśnā) is the movement of the same Self.',
        bn: 'বাইরের গুরু ভেতরের গুরুর দিকে দেখান। প্রশ্নই আত্মার স্বীকৃতি।',
        hi: 'बाहर का मार्गदर्शक भीतर के विवेक की ओर संकेत करता है। सच्ची जिज्ञासा स्वयं सत्य तक ले जाती है।',
      },
      bhakti: {
        en: 'Surrender first, then learn. The ego cannot receive what it insists on judging.',
        bn: 'আগে আত্মসমর্পণ, তারপর শেখা। অহং যাকে বিচার করে, তা গ্রহণ করতে পারে না।',
        hi: 'पहले अहंकार छोड़कर विनम्र हों, फिर सीखें; खुला हृदय ही वास्तविक ज्ञान ग्रहण कर पाता है।',
      },
    },
    topics: ['purpose', 'work', 'duty'],
    keywords: ['mentor', 'learning', 'humility', 'questions', 'inquiry', 'service', 'guidance', 'wisdom'],
  }),
  makeVerse({
    id: 'BG-4.38',
    chapter: 4,
    verse: 38,
    sanskrit: 'न हि ज्ञानेन सदृशं पवित्रमिह विद्यते । तत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति ॥',
    transliteration: 'Na hi jñānena sadṛśaṁ pavitram iha vidyate | Tat svayaṁ yoga-saṁsiddhaḥ kālenātmani vindati ||',
    translation: {
      en: 'In this world, there is nothing as clarifying and purifying as genuine knowledge. With steady practice, one discovers it within oneself in due time.',
      bn: 'এই জগতে প্রকৃত জ্ঞানের মতো পবিত্র ও স্বচ্ছ কিছু নেই। নিয়মিত ও স্থির অনুশীলনের মাধ্যমে মানুষ সময়ের সাথে সাথে তা নিজের ভেতরেই খুঁজে পায়।',
      hi: 'इस संसार में ज्ञान के समान पवित्र और कुछ भी नहीं है। निरंतर अभ्यास से परिपक्व होकर व्यक्ति समय के साथ इसे अपने भीतर ही पा लेता है।',
    },
    context: {
      en: 'Krishna summarizes Chapter 4 by assuring Arjuna that clarity isn’t a rare magic gift—it grows gradually through honest inquiry and steady practice.',
      bn: 'চতুর্থ অধ্যায়ের শেষে শ্রীকৃষ্ণ আশ্বস্ত করেন যে স্বচ্ছ বোধ কোনো হঠাৎ পাওয়া জাদু নয়—সৎ অনুসন্ধান ও অভ্যাসের মাধ্যমে তা ধীরে ধীরে গড়ে ওঠে।',
      hi: 'चौथे अध्याय के अंत में श्रीकृष्ण भरोसा दिलाते हैं कि स्पष्टता कोई अचानक मिलने वाला चमत्कार नहीं—यह निरंतर समझ और अभ्यास से आती है।',
    },
    whyThisVerse: {
      en: 'Encourages patience with your own learning curve when you feel stuck or uncertain about what comes next.',
      bn: 'যখন আপনি আটকে আছেন বা পরের ধাপ নিয়ে অনিশ্চিত, তখন নিজের শেখার প্রক্রিয়ার প্রতি ধৈর্য রাখতে সাহায্য করে।',
      hi: 'जब आप उलझे हुए हों या अगला कदम अनिश्चित लगे, तब अपनी समझ के विकास के प्रति धैर्य बनाए रखने में मदद करता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean endless over-studying without ever taking a real step.',
      bn: 'এর অর্থ কোনো বাস্তব পদক্ষেপ না নিয়ে কেবল অসীম তথ্য জমানো নয়।',
      hi: 'इसका अर्थ बिना व्यावहारिक कदम उठाए केवल जानकारी जमा करना नहीं है।',
    },
    interpretations: {
      modern: {
        en: 'Ask clearer questions, test small assumptions, and give yourself time to integrate what you learn.',
        bn: 'আরও স্পষ্ট প্রশ্ন করুন, ছোট অনুমানগুলো যাচাই করুন এবং অভিজ্ঞতা থেকে শেখার জন্য নিজেকে সময় দিন।',
        hi: 'स्पष्ट प्रश्न पूछें, छोटे प्रयोग करें और अनुभव से मिली सीख को अपनाने का समय दें।',
      },
      advaita: {
        en: 'Direct insight clears confusion much as daylight reveals what was hidden in dim shadows.',
        bn: 'ভোরের আলো যেমন আবছায়া দূর করে, তেমনি স্পষ্ট উপলব্ধি মনের বিভ্রান্তি কাটায়।',
        hi: 'जैसे दिन का प्रकाश धुंधलापन मिटाता है, वैसे ही सीधी समझ मन का भ्रम दूर करती है।',
      },
      bhakti: {
        en: 'Humility keeps the mind open so wisdom can grow naturally over seasons.',
        bn: 'বিনয় মনকে খোলা রাখে, ফলে প্রজ্ঞা সময়ের সাথে স্বাভাবিকভাবে বেড়ে ওঠে।',
        hi: 'विनम्रता मन को खुला रखती है, जिससे समय के साथ ज्ञान सहजता से परिपक्व होता है।',
      },
    },
    topics: ['purpose', 'work', 'self_control'],
    keywords: ['clarity', 'knowledge', 'wisdom', 'learning', 'patience', 'time', 'confused', 'stuck'],
  }),
  makeVerse({
    id: 'BG-4.39',
    chapter: 4,
    verse: 39,
    sanskrit: 'श्रद्धावाँल्लभते ज्ञानं तत्परः संयतेन्द्रियः । ज्ञानं लब्ध्वा परां शान्तिमचिरेणाधिगच्छति ॥',
    transliteration: 'śraddhāvām̐l labhate jñānaṁ tat-paraḥ saṁyatendriyaḥ | jñānaṁ labdhvā parāṁ śāntim acireṇādhigacchati ||',
    translation: {
      en: 'One who has sincere trust, dedication, and self-restraint attains wisdom; and attaining wisdom, soon reaches supreme peace.',
      bn: 'যিনি শ্রদ্ধাবান, একনিষ্ঠ ও সংযতেন্দ্রিয়, তিনিই জ্ঞান লাভ করেন; আর জ্ঞান লাভ করে তিনি শীঘ্রই পরম শান্তি অর্জন করেন।',
      hi: 'श्रद्धावान, तत्पर और जितेन्द्रिय पुरुष ज्ञान प्राप्त करता है; और ज्ञान प्राप्त करके वह शीघ्र ही परम शान्ति को प्राप्त हो जाता है।',
    },
    context: {
      en: 'Immediately following BG-4.38 (‘nothing purifies like wisdom’), Krishna names the three practical qualities that make wisdom truly accessible.',
      bn: '৪.৩৮ শ্লোকে জ্ঞানের পবিত্রতার কথা বলার ঠিক পরেই শ্রীকৃষ্ণ তিনটি ব্যবহারিক গুণের কথা বলেন যার মাধ্যমে জ্ঞান অর্জিত হয়।',
      hi: 'श्लोक ४.३८ (ज्ञान की पवित्रता) के तुरंत बाद श्रीकृष्ण वे तीन व्यावहारिक गुण बताते हैं जिनसे सच्चा ज्ञान प्राप्त होता है।',
    },
    whyThisVerse: {
      en: 'It gives a grounded recipe for deep learning: open trust, sustained focus, and disciplined habits.',
      bn: 'গভীর শিক্ষার একটি বাস্তব সূত্র এটি দেয়: খোলা আস্থা, একনিষ্ঠ মনোযোগ এবং সংযত অভ্যাস।',
      hi: 'यह गहरे सीखने का व्यावहारिक सूत्र देता है: सच्ची श्रद्धा, निरंतर समर्पण और संयमित आदतें।',
    },
    whatItDoesNotMean: {
      en: 'Here shraddha (trust) is not blind credulity—it is sincere openness to learn and test wisdom in real life.',
      bn: 'এখানে শ্রদ্ধা মানে অন্ধ বিশ্বাস নয়; বরং খোলা মনে শিখে নিজের জীবনে তা যাচাই করার আন্তরিকতা।',
      hi: 'यहाँ श्रद्धा का अर्थ अंधविश्वास नहीं है; यह खुले मन से सीखने और अनुभव से परखने की ईमानदार निष्ठा है।',
    },
    interpretations: {
      modern: {
        en: 'Three conditions unlock mastery in anything: belief it can be learned, consistent effort, and limiting distractions.',
        bn: 'যেকোনো বিষয়ে দক্ষতার তিনটি শর্ত: শেখা সম্ভব এই আস্থা, নিয়মিত চেষ্টা এবং বিক্ষিপ্ততা কমানো।',
        hi: 'किसी भी विषय में निपुणता की तीन शर्तें हैं: सीखने पर विश्वास, निरंतर अभ्यास और भटकाव पर नियंत्रण।',
      },
      advaita: {
        en: 'Quiet steadiness prepares the intellect to recognize truth directly, bringing swift peace.',
        bn: 'শান্ত স্থিরতা বুদ্ধিকে সরাসরি সত্য চেনার উপযোগী করে এবং দ্রুত প্রশান্তি আনে।',
        hi: 'शांत संयम बुद्धि को प्रत्यक्ष सत्य पहचानने योग्य बनाता है, जिससे शीघ्र ही गहरी शांति मिलती है।',
      },
      bhakti: {
        en: 'Sincere trust paired with gentle discipline matures naturally into deep serenity.',
        bn: 'আন্তরিক আস্থা ও কোমল শৃঙ্খলার মিলনে স্বাভাবিকভাবেই গভীর প্রশান্তি জন্ম নেয়।',
        hi: 'सच्ची श्रद्धा और कोमल अनुशासन के संगम से स्वाभाविक रूप से गहरी शांति खिल उठती है।',
      },
    },
    topics: ['purpose', 'self_control', 'work'],
    keywords: ['faith', 'trust', 'dedication', 'discipline', 'wisdom', 'peace', 'learning', 'focus'],
  }),
  makeVerse({
    id: 'BG-5.10',
    chapter: 5,
    verse: 10,
    sanskrit: 'ब्रह्मण्याधाय कर्माणि सङ्गं त्यक्त्वा करोति यः । लिप्यते न स पापेन पद्मपत्रमिवाम्भसा ॥',
    transliteration: 'Brahmaṇy ādhāya karmāṇi saṅgaṁ tyaktvā karoti yaḥ | Lipyate na sa pāpena padma-patram ivāmbhasā ||',
    translation: {
      en: 'One who acts with dedication while releasing clinging attachment remains untouched by turmoil, just as a lotus leaf rests unstained by water.',
      bn: 'যিনি নিষ্ঠার সাথে কাজ করেন অথচ ফলের প্রতি আসক্তি ছেড়ে দেন, তিনি অস্থিরতায় জড়িয়ে পড়েন না—যেমন পদ্মপাতা জলের মাঝে থেকেও ভিজে যায় না।',
      hi: 'जो व्यक्ति आसक्ति त्यागकर समर्पण भाव से कार्य करता है, वह दोष और अशांति से अलिप्त रहता है—जैसे कमल का पत्ता जल से भीगता नहीं।',
    },
    context: {
      en: 'Chapter 5 resolves the tension between withdrawal and engagement by introducing the timeless lotus leaf image.',
      bn: 'পঞ্চম অধ্যায়ে সংসারত্যাগ ও সক্রিয় জীবনের মধ্যকার দ্বন্দ্ব দূর করতে শ্রীকৃষ্ণ পদ্মপাতার এই চিরন্তন উপমাটি দেন।',
      hi: 'पाँचवें अध्याय में त्याग और सक्रिय जीवन के द्वंद्व को सुलझाते हुए श्रीकृष्ण कमल के पत्ते की उपमा देते हैं।',
    },
    whyThisVerse: {
      en: 'Shows how to stay engaged in messy workplaces or family dynamics without letting resentment or chaos soak into your peace.',
      bn: 'জটিল কর্মক্ষেত্র বা পারিবারিক পরিস্থিতির মাঝেও কীভাবে তিক্ততা বা অস্থিরতাকে নিজের ভেতরে ঢুকতে না দিয়ে কাজ করা যায়—তা শেখায়।',
      hi: 'जटिल कार्यस्थल या पारिवारिक परिस्थितियों में रहते हुए भी अशांति और कड़वाहट से भीतर को सुरक्षित रखने की राह दिखाता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean being cold, distant, or unaccountable for how your actions affect others.',
      bn: 'এর অর্থ নির্দয় বা দূরবর্তী হয়ে থাকা নয়, বরং নিজের কাজের দায়িত্ব সম্পর্কে সচেতন থাকা।',
      hi: 'इसका अर्थ संवेदनहीन या उदासीन होना नहीं है, बल्कि अपने व्यवहार के प्रभाव के प्रति सजग रहना है।',
    },
    interpretations: {
      modern: {
        en: 'Healthy boundaries let you care deeply about people and quality without absorbing everyone else’s panic.',
        bn: 'সুস্থ সীমারেখা আপনাকে অন্যের আতঙ্ক নিজের মাথায় না নিয়েই আন্তরিকভাবে যত্ন নেওয়ার শক্তি দেয়।',
        hi: 'स्वस्थ सीमाएँ आपको दूसरों की घबराहट ओढ़े बिना गहराई से सहयोग करने की क्षमता देती हैं।',
      },
      advaita: {
        en: 'Stay present in the world without letting passing roles stain your inner stillness.',
        bn: 'পৃথিবীর সমস্ত কাজে যুক্ত থাকুন, কিন্তু পরিবর্তনশীল ভূমিকাকে নিজের অন্তরের শান্তি ঢাকতে দেবেন না।',
        hi: 'संसार के कार्यों में सहभागी रहें, पर बदलती भूमिकाओं को अपनी आंतरिक शांति पर हावी न होने दें।',
      },
      bhakti: {
        en: 'Acting with quiet dedication turns daily duties into grace rather than anxiety.',
        bn: 'নীরব নিষ্ঠার সাথে কাজ করলে দৈনন্দিন দায়িত্ব উদ্বেগের বদলে প্রসন্নতায় রূপ নেয়।',
        hi: 'शांत समर्पण से किए गए दैनिक कर्तव्य चिंता की बजाय प्रसन्नता का स्रोत बनते हैं।',
      },
    },
    topics: ['relationships', 'work', 'self_control'],
    keywords: ['lotus', 'boundaries', 'let go', 'calm', 'detached', 'toxic', 'relationship', 'ego', 'unstained'],
  }),
  makeVerse({
    id: 'BG-5.18',
    chapter: 5,
    verse: 18,
    sanskrit: 'विद्याविनयसम्पन्ने ब्राह्मणे गवि हस्तिनि । शुनि चैव श्वपाके च पण्डिताः समदर्शिनः ॥',
    transliteration: 'vidyā-vinaya-sampanne brāhmaṇe gavi hastini | śuni caiva śva-pāke ca paṇḍitāḥ sama-darśinaḥ ||',
    translation: {
      en: 'The truly wise look with equal vision upon a learned and humble scholar, a cow, an elephant, a dog, and an outcast.',
      bn: 'বিদ্যা ও বিনয়ে সমৃদ্ধ ব্রাহ্মণ, গাভী, হস্তী, কুকুর এবং চণ্ডাল—সকলের মধ্যেই প্রকৃত জ্ঞানীগণ সমদৃষ্টি রাখেন।',
      hi: 'ज्ञानीजन विद्या और विनय से सम्पन्न ब्राह्मण, गाय, हाथी, श्वान और चाण्डाल — इन सभी में समान तत्त्व का दर्शन करते हैं।',
    },
    context: {
      en: 'In Chapter 5, Krishna shows how inward clarity expresses itself outwardly: not as superiority, but as deep fairness and respect for every living being.',
      bn: 'পঞ্চম অধ্যায়ে শ্রীকৃষ্ণ দেখান অন্তরের স্বচ্ছতা বাইরে কীভাবে প্রকাশ পায়—শ্রেষ্ঠত্বের অহংকারে নয়, বরং প্রতিটি প্রাণের প্রতি সমতা ও সম্মানে।',
      hi: 'पाँचवें अध्याय में श्रीकृष्ण बताते हैं कि आंतरिक स्पष्टता बाहर कैसे दिखती है—श्रेष्ठता के अहंकार में नहीं, बल्कि हर प्राणी के प्रति समदृष्टि और सम्मान में।',
    },
    whyThisVerse: {
      en: 'It sets an uncompromising ethical benchmark against prejudice, status bias, and contempt.',
      bn: 'পক্ষপাত, সামাজিক মর্যাদার অহংকার এবং অবজ্ঞার বিরুদ্ধে এটি এক সুস্পষ্ট নৈতিক মানদণ্ড স্থাপন করে।',
      hi: 'यह पक्षपात, पद-अहंकार और तिरस्कार के विरुद्ध एक ऊँचा और स्पष्ट नैतिक मानदंड स्थापित करता है।',
    },
    whatItDoesNotMean: {
      en: 'Equal vision does not ignore practical differences or safety; you treat everyone with dignity while interacting wisely.',
      bn: 'সমদৃষ্টি মানে ব্যবহারিক পার্থক্য বা নিরাপত্তা উপেক্ষা করা নয়; বরং বিচক্ষণ আচরণের সাথেই সকলের মর্যাদা রক্ষা করা।',
      hi: 'समदृष्टि का अर्थ व्यावहारिक अंतर या सुरक्षा को नज़रअंदाज़ करना नहीं है; यह विवेकपूर्ण व्यवहार के साथ सबका सम्मान है।',
    },
    interpretations: {
      modern: {
        en: 'Judge character by how someone treats people with less status or power—dignity applies equally to all.',
        bn: 'মানুষের আসল পরিচয় বোঝা যায় কম ক্ষমতাবান মানুষের প্রতি তাঁর আচরণে—মর্যাদা সবার জন্য সমান।',
        hi: 'व्यक्ति के वास्तविक चरित्र की पहचान इससे होती है कि वह साधारण और कमज़ोर लोगों से कैसे व्यवहार करता है।',
      },
      advaita: {
        en: 'Outward forms differ endlessly, yet the same conscious presence animates every living being.',
        bn: 'বাইরের রূপ অসংখ্য রকমের হলেও প্রতিটি জীবের মাঝে একই চৈতন্যময় উপস্থিতি বিরাজমান।',
        hi: 'बाहरी रूप अनेक हैं, पर हर जीव के भीतर वही एक चैतन्यमय उपस्थिति विद्यमान है।',
      },
      bhakti: {
        en: 'True devotion removes contempt and replaces it with quiet humility and kindness toward all life.',
        bn: 'প্রকৃত ভক্তি অবজ্ঞাকে দূর করে এবং সকল প্রাণের প্রতি বিনয় ও দয়া জাগায়।',
        hi: 'सच्ची भक्ति तिरस्कार को मिटाकर हर प्राणी के प्रति विनम्रता और करुणा जगाती है।',
      },
    },
    topics: ['relationships', 'duty', 'purpose'],
    keywords: ['equality', 'respect', 'dignity', 'fairness', 'prejudice', 'compassion', 'humility'],
  }),
  makeVerse({
    id: 'BG-5.22',
    chapter: 5,
    verse: 22,
    sanskrit: 'ये हि संस्पर्शजा भोगा दुःखयोनय एव ते । आद्यन्तवन्तः कौन्तेय न तेषु रमते बुधः ॥',
    transliteration: 'ye hi saṁsparśa-jā bhogā duḥkha-yonaya eva te | ādy-antavantaḥ kaunteya na teṣu ramate budhaḥ ||',
    translation: {
      en: 'The pleasures born of sensory contact are truly sources of sorrow; they have a beginning and an end, O son of Kunti, and the wise do not place their happiness wholly in them.',
      bn: 'হে কৌন্তেয়, ইন্দ্রিয় ও বিষয়ের সংস্পর্শ থেকে জন্মানো ভোগগুলো শেষপর্যন্ত দুঃখেরই উৎস; সেগুলোর শুরু ও শেষ আছে, তাই বিবেকবান মানুষ তাতে আসক্ত হয়ে থাকেন না।',
      hi: 'हे कौन्तेय! इन्द्रिय और विषयों के संयोग से उत्पन्न होने वाले भोग वास्तव में दुख के ही कारण हैं, क्योंकि उनका आदि और अंत होता है; बुद्धिमान मनुष्य उनमें नहीं रमता।',
    },
    context: {
      en: 'After honoring equanimity toward all beings, Krishna cautions against outsourcing lasting contentment to fleeting thrills.',
      bn: 'সকলের প্রতি সমদৃষ্টির প্রশংসা করার পর শ্রীকৃষ্ণ ক্ষণস্থায়ী ভোগের ওপর স্থায়ী সুখ নির্ভর না করার বিষয়ে সতর্ক করেন।',
      hi: 'समदृष्टि के उपदेश के बाद श्रीकृष्ण स्थायी संतोष को क्षणभंगुर भोगों पर न टिकाने की सावधानी देते हैं।',
    },
    whyThisVerse: {
      en: 'It helps explain why chasing quick hits of comfort, approval, or scrolling leaves an empty hangover afterward.',
      bn: 'দ্রুত আনন্দ, বাহবা বা আসক্তিপূর্ণ বিনোদনের পর কেন ভেতরে শূন্যতা লাগে, এটি তা সহজভাবে বোঝায়।',
      hi: 'यह समझाता है कि तुरंत सुख, प्रशंसा या क्षणिक आकर्षण के पीछे दौड़ने के बाद मन खाली क्यों हो जाता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not ban healthy enjoyment, good food, or art; it warns against treating temporary highs as your core source of peace.',
      bn: 'এটি সুস্থ আনন্দ, ভালো খাবার বা শিল্পকে নিষেধ করে না; শুধু ক্ষণস্থায়ী উত্তেজনাকে শান্তির মূল উৎস ভাবতে নিষেধ করে।',
      hi: 'यह स्वस्थ आनंद, भोजन या कला को वर्जित नहीं करता; केवल क्षणिक उत्तेजना को शांति का स्थायी आधार मानने से बचाता है।',
    },
    interpretations: {
      modern: {
        en: 'Notice the difference between short-lived dopamine highs and lasting contentment. Enjoy pleasant moments lightly without clinging.',
        bn: 'ক্ষণস্থায়ী উত্তেজনা আর দীর্ঘস্থায়ী তৃপ্তির পার্থক্য চিনুন। সুন্দর মুহূর্ত উপভোগ করুন, কিন্তু আঁকড়ে ধরবেন না।',
        hi: 'क्षणिक उत्तेजना और स्थायी संतोष का अंतर पहचानें। अच्छे अनुभवों को सहजता से लें, पर उन पर निर्भर न हों।',
      },
      advaita: {
        en: 'Anything with a beginning and an end cannot fulfill the yearning for enduring peace.',
        bn: 'যার শুরু ও শেষ আছে, তা চিরস্থায়ী শান্তির তৃষ্ণাকে কখনো পূর্ণ করতে পারে না।',
        hi: 'जिस अनुभव का आरंभ और अंत है, वह स्थायी शांति की आकांक्षा को पूरी तरह तृप्त नहीं कर सकता।',
      },
      bhakti: {
        en: 'Seeking lasting sweetness in gratitude and love fulfills the heart far more than passing cravings.',
        bn: 'ক্ষণস্থায়ী কামনার চেয়ে কৃতজ্ঞতা ও আন্তরিক ভালোবাসা হৃদয়কে অনেক বেশি পূর্ণ করে।',
        hi: 'क्षणिक लालसा की अपेक्षा कृतज्ञता और सच्चा प्रेम हृदय को कहीं अधिक तृप्त करता है।',
      },
    },
    topics: ['self_control', 'anxiety', 'purpose'],
    keywords: ['pleasure', 'impermanence', 'addiction', 'contentment', 'scrolling', 'craving', 'empty'],
  }),
  makeVerse({
    id: 'BG-6.5',
    chapter: 6,
    verse: 5,
    sanskrit: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत् । आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥',
    transliteration: 'Uddhared ātmanātmānaṁ nātmānam avasādayet | Ātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ ||',
    translation: {
      en: 'Lift yourself through your own mind; do not let yourself sink into self-defeat. For the mind alone can be your closest friend, and the mind alone can be your own adversary.',
      bn: 'নিজের দ্বারাই নিজেকে উন্নীত করো, কখনো নিজেকে হীন বা অবসন্ন কোরো না। মনই নিজের পরম বন্ধু, আবার মনই নিজের শত্রু।',
      hi: 'अपने द्वारा स्वयं का उद्धार करो, स्वयं को नीचे मत गिरने दो। मन ही आत्मा का मित्र है और मन ही शत्रु भी बन सकता है।',
    },
    context: {
      en: 'Opening the chapter on meditation and inner discipline, Krishna reminds Arjuna that real steadiness starts with how we speak to and guide ourselves.',
      bn: 'ধ্যান ও আত্মসংযম অধ্যায়ের শুরুতেই শ্রীকৃষ্ণ অর্জুনকে মনে করিয়ে দেন যে প্রকৃত স্থিরতার সূচনা হয় নিজের সাথে নিজের আচরণ থেকে।',
      hi: 'ध्यान और आत्मसंयम के अध्याय की शुरुआत में श्रीकृष्ण बताते हैं कि सच्ची स्थिरता अपने साथ के संवाद से शुरू होती है।',
    },
    whyThisVerse: {
      en: 'A strong anchor against harsh self-criticism, helplessness, and habits that undermine your own well-being.',
      bn: 'কঠোর আত্মসমালোচনা, অসহায়ত্ব ও নিজের ক্ষতি করে এমন অভ্যাস কাটিয়ে উঠতে এটি অত্যন্ত কার্যকর।',
      hi: 'कठोर आत्म-आलोचना, निराशा और स्वयं को कमज़ोर करने वाली आदतों से निकलने में यह विशेष रूप से सहायक है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean refusing help from friends, family, or professionals. Being a friend to yourself includes asking for support when needed.',
      bn: 'এর অর্থ বন্ধু, পরিবার বা বিশেষজ্ঞের সাহায্য না নেওয়া নয়। নিজেকে ভালো রাখা মানে প্রয়োজনে সহায়তা চাওয়াও বটে।',
      hi: 'इसका अर्थ अपनों या विशेषज्ञों की सहायता न लेना नहीं है। स्वयं का मित्र होने में ज़रूरत पड़ने पर मदद माँगना भी शामिल है।',
    },
    interpretations: {
      modern: {
        en: 'Notice your inner voice today. Would you speak to a close friend the way you speak to yourself after a mistake?',
        bn: 'আজ নিজের ভেতরের কণ্ঠস্বর লক্ষ করুন। ভুল করলে আপনি কি একজন প্রিয় বন্ধুর সাথে এভাবেই কথা বলতেন?',
        hi: 'आज अपने भीतर की आवाज़ पर ध्यान दें। क्या गलती होने पर आप किसी प्रिय मित्र से ऐसे ही बात करते?',
      },
      advaita: {
        en: 'A scattered, unexamined mind binds itself in doubt; a disciplined, quiet mind becomes the doorway to clarity.',
        bn: 'অস্থির ও অপরীক্ষিত মন সন্দেহে জড়িয়ে থাকে; আর শান্ত ও সংযত মন স্বচ্ছতার দরজা খুলে দেয়।',
        hi: 'चंचल मन स्वयं संदेह बुनता है, जबकि सचेत और शांत मन स्पष्टता का द्वार खोलता है।',
      },
      bhakti: {
        en: 'Caring for your mind with gentleness honors the quiet strength entrusted to you.',
        bn: 'কোমলতার সাথে নিজের মনের যত্ন নেওয়া আপনার ভেতরের নীরব শক্তিকে সম্মান জানানো।',
        hi: 'सौम्यता और अनुशासन से मन की देखभाल करना भीतर की शक्ति का सम्मान करना है।',
      },
    },
    topics: ['self_control', 'anxiety', 'purpose'],
    keywords: ['discipline', 'self-control', 'habit', 'mind', 'loneliness', 'lonely', 'friend', 'confidence', 'lift', 'self-talk'],
  }),
  makeVerse({
    id: 'BG-6.6',
    chapter: 6,
    verse: 6,
    sanskrit: 'बन्धुरात्मात्मनस्तस्य येनात्मैवात्मना जितः । अनात्मनस्तु शत्रुत्वे वर्तेतात्मैव शत्रुवत् ॥',
    transliteration: 'bandhur ātmātmanas tasya yenātmaivātmanā jitaḥ | anātmanas tu śatrutve vartetātmaiva śatruvat ||',
    translation: {
      en: 'For one who has mastered the mind, that very mind is the best friend; for one who has not mastered it, the mind itself acts like an enemy.',
      bn: 'যিনি নিজের দ্বারা নিজের মনকে জয় করেছেন, তাঁর সেই মনই তাঁর পরম বন্ধু; আর যিনি তা পারেননি, তাঁর নিজের মনই তাঁর প্রতি শত্রুর মতো আচরণ করে।',
      hi: 'जिसने अपने द्वारा अपने मन और इंद्रियों को जीत लिया है, उसका मन ही उसका सच्चा मित्र होता है; परन्तु अजितेन्द्रिय के लिए उसका मन स्वयं शत्रु के समान आचरण करता है।',
    },
    context: {
      en: 'Right after BG-6.5 (‘lift yourself by yourself’), Krishna shows how dramatically our own inner voice shapes daily life.',
      bn: '৬.৫ শ্লোকের (‘নিজেই নিজেকে উত্তীর্ণ করো’) ঠিক পরেই শ্রীকৃষ্ণ দেখান আমাদের নিজের মনই কীভাবে জীবনের সবচেয়ে বড় মিত্র বা বাধা হয়ে ওঠে।',
      hi: 'श्लोक ६.५ (‘स्वयं ही अपना उद्धार करो’) के तुरंत बाद श्रीकृष्ण बताते हैं कि हमारा मन ही हमारा सबसे बड़ा मित्र या बाधक बन सकता है।',
    },
    whyThisVerse: {
      en: 'It brings practical self-compassion and accountability to inner self-talk, habits, and focus.',
      bn: 'নিজের সাথে কথা বলা, অভ্যাস ও মনোযোগে বাস্তব দায়বদ্ধতা এবং সহমর্মিতা আনতে এটি সাহায্য করে।',
      hi: 'यह आत्म-संवाद, आदतों और एकाग्रता के प्रति व्यावहारिक जिम्मेदारी तथा संयम सिखाता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean beating yourself up when thoughts wander; befriending the mind happens through gentle, steady practice.',
      bn: 'মন চঞ্চল হলে নিজেকে তিরস্কার করা এর অর্থ নয়; কোমল ও নিয়মিত অভ্যাসের মাধ্যমেই মন বন্ধু হয়ে ওঠে।',
      hi: 'इसका अर्थ मन भटकने पर स्वयं को कोसना नहीं है; कोमल और नियमित अभ्यास से ही मन सच्चा मित्र बनता है।',
    },
    interpretations: {
      modern: {
        en: 'A trained mind turns into your strongest ally under pressure; an untrained mind magnifies every minor worry into a crisis.',
        bn: 'প্রশিক্ষিত মন চাপের সময়ে আপনার সবচেয়ে বড় শক্তি; আর অসংযত মন ছোট চিন্তাকেও বড় সংকট বানিয়ে ফেলে।',
        hi: 'संतुलित मन कठिन समय में आपका सबसे बड़ा साथी है; असंतुलित मन छोटी चिंता को भी बड़ा संकट बना देता है।',
      },
      advaita: {
        en: 'When awareness governs thought instead of following every impulse, inner conflict settles into harmony.',
        bn: 'চৈতন্য যখন প্রতিটি তাড়নার পিছে না ছুটে চিন্তাকে পরিচালিত করে, তখন অন্তর্দ্বন্দ্ব শান্তিতে বদলায়।',
        hi: 'जब विवेक हर आवेग के पीछे न भागकर मन को दिशा देता है, तब आंतरिक संघर्ष शांत हो जाता है।',
      },
      bhakti: {
        en: 'Steady remembrance turns a restless mind into a warm, quiet companion.',
        bn: 'নিয়মিত স্মরণ ও কৃতজ্ঞতা অস্থির মনকে এক শান্ত ও মধুর সঙ্গীতে রূপান্তরিত করে।',
        hi: 'नियमित स्मरण और श्रद्धा चंचल मन को एक शांत और आत्मीय साथी बना देते हैं।',
      },
    },
    topics: ['self_control', 'anxiety', 'work'],
    keywords: ['mind', 'friend', 'enemy', 'self-talk', 'discipline', 'habits', 'inner voice'],
  }),
  makeVerse({
    id: 'BG-6.17',
    chapter: 6,
    verse: 17,
    sanskrit: 'युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु । युक्तस्वप्नावबोधस्य योगो भवति दुःखहा ॥',
    transliteration: 'yuktāhāra-vihārasya yukta-ceṣṭasya karmasu | yukta-svapnāvabodhasya yogo bhavati duḥkha-hā ||',
    translation: {
      en: 'Yoga becomes a destroyer of sorrow for one who is balanced in eating and recreation, moderate in effort at work, and regulated in sleep and waking.',
      bn: 'যাঁর আহার ও বিহার পরিমিত, কর্মে প্রচেষ্টা ভারসাম্যপূর্ণ এবং ঘুম ও জাগরণ নিয়মিত—তাঁর জন্যই যোগ দুঃখনাশক হয়ে ওঠে।',
      hi: 'जो मनुष्य आहार और विहार में संतुलित है, कर्मों में उचित प्रयास करता है और सोने व जागने में संयमित है, उसी के लिए योग दुख का नाश करने वाला होता है।',
    },
    context: {
      en: 'Immediately after advising against extremes of overindulgence and harsh deprivation (6.16), Krishna defines the practical middle way.',
      bn: 'অতিরিক্ত ভোগ এবং কঠোর কৃচ্ছ্রসাধন—উভয় চরমপন্থা বর্জনের (৬.১৬) ঠিক পরেই শ্রীকৃষ্ণ ব্যবহারিক মধ্যম পন্থাটি দেখান।',
      hi: 'अधिक भोग और कठोर संयम—दोनों अतियों से बचने (६.१६) के ठीक बाद श्रीकृष्ण जीवन का व्यावहारिक मध्यम मार्ग बताते हैं।',
    },
    whyThisVerse: {
      en: 'It grounds mental clarity in ordinary daily basics: meals, rest, movement, work pace, and sleep.',
      bn: 'মানসিক স্বচ্ছতাকে এটি দৈনন্দিন সাধারণ অভ্যাসের সাথে যুক্ত করে: খাবার, বিশ্রাম, কাজ ও ঘুমের ভারসাম্য।',
      hi: 'यह मानसिक स्पष्टता को दैनिक जीवन के मूल स्तंभों से जोड़ता है: संतुलित भोजन, विश्राम, कार्य और नींद।',
    },
    whatItDoesNotMean: {
      en: 'It does not impose rigid guilt over occasional bad days; it encourages sustainable rhythm over harsh extremes.',
      bn: 'মাঝে মাঝে ছন্দ কাটলে অপরাধবোধের চাপ দেয় না; এটি কঠোর চরমপন্থার বদলে টেকসই নিয়মিততা শেখায়।',
      hi: 'यह किसी एक दिन नियम टूटने पर अपराधबोध नहीं देता; यह कठोर अति की बजाय टिकाऊ संतुलन सिखाता है।',
    },
    interpretations: {
      modern: {
        en: 'Before diagnosing a life crisis, check your basics: sleep, food, sunlight, movement, and reasonable work hours.',
        bn: 'বড় জীবনসংকট ভাবার আগে মৌলিক বিষয়গুলো দেখুন: ঘুম, খাবার, বিশ্রাম ও কাজের পরিমিত সময়।',
        hi: 'बड़े संकट का निष्कर्ष निकालने से पहले मूल बातें जाँचें: नींद, भोजन, विश्राम और कार्य का संतुलित समय।',
      },
      advaita: {
        en: 'A harmonized body-mind instrument quietens noise naturally, supporting steady self-inquiry.',
        bn: 'ভারসাম্যপূর্ণ দেহ ও মন স্বাভাবিকভাবেই অস্থিরতা কমিয়ে গভীর আত্মজিজ্ঞাসাকে সহায়তা করে।',
        hi: 'संतुलित शरीर और मन स्वाभाविक रूप से अशांति कम करके गहरे आत्मचिंतन में सहायक होते हैं।',
      },
      bhakti: {
        en: 'Caring gently for the body’s sleep, food, and rest is humble stewardship of a precious gift.',
        bn: 'শরীরের ঘুম, আহার ও বিশ্রামের যত্ন নেওয়া এক অমূল্য উপহারের বিনয়ী সুরক্ষা।',
        hi: 'शरीर के भोजन, नींद और विश्राम की देखभाल जीवन के अमूल्य उपहार का विनम्र सम्मान है।',
      },
    },
    topics: ['self_control', 'work', 'anxiety'],
    keywords: ['sleep', 'diet', 'balance', 'routine', 'health', 'burnout', 'moderation', 'rest'],
  }),
  makeVerse({
    id: 'BG-6.19',
    chapter: 6,
    verse: 19,
    sanskrit: 'यथा दीपो निवातस्थो नेङ्गते सोपमा स्मृता । योगिनो यतचित्तस्य युञ्जतो योगमात्मनः ॥',
    transliteration: 'yathā dīpo nivāta-stho neṅgate sopamā smṛtā | yogino yata-cittasya yuñjato yogam ātmanaḥ ||',
    translation: {
      en: 'As a lamp in a windless place does not flicker, such is the image of the steady mind of a yogi practicing inner stillness.',
      bn: 'বায়ুশূন্য স্থানে রাখা প্রদীপের শিখা যেমন কাঁপে না, আত্মযোগে যুক্ত সংযতচিত্ত যোগীর স্থির মনের তেমনই উপমা দেওয়া হয়।',
      hi: 'जैसे वायुरहित स्थान में स्थित दीपक की लौ नहीं काँपती, वैसे ही अपने मन को वश में करके आत्मयोग का अभ्यास करने वाले योगी के स्थिर चित्त की उपमा दी गई है।',
    },
    context: {
      en: 'Deep inside the chapter on meditation, Krishna offers one of world literature’s clearest metaphors for calm, attentive steadiness.',
      bn: 'ধ্যানযোগ অধ্যায়ের গভীরে শ্রীকৃষ্ণ শান্ত ও একাগ্র স্থিরতার এক অবিস্মরণীয় উপমা দেন—বাতাসহীন ঘরে স্থির প্রদীপের শিখা।',
      hi: 'ध्यानयोग अध्याय में श्रीकृष्ण शांत और एकाग्र स्थिरता की एक अनुपम उपमा देते हैं—वायु-रहित स्थान में अडिग दीपक की लौ।',
    },
    whyThisVerse: {
      en: 'It gives an immediate visual anchor for meditation and focus: bright, warm, and unshaken by mental drafts.',
      bn: 'ধ্যান ও মনোযোগের জন্য এটি একটি সুন্দর মানসিক ছবি দেয়—উজ্জ্বল, উষ্ণ এবং অস্থির বাতাসে অবিচল।',
      hi: 'यह ध्यान और एकाग्रता के लिए एक सुंदर दृश्य आधार देता है—उज्ज्वल, शांत और चंचल हवाओं से अप्रभावित।',
    },
    whatItDoesNotMean: {
      en: 'A still flame is alive and glowing, not dark or blank; real focus is calm awareness rather than forced suppression.',
      bn: 'স্থির শিখা অন্ধকার বা ফাঁকা নয়—তা উজ্জ্বল ও জীবন্ত; প্রকৃত একাগ্রতা জোর করে চেপে রাখা নয়, শান্ত সচেতনতা।',
      hi: 'अडिग लौ बुझी या शून्य नहीं, बल्कि प्रकाशित और जीवंत होती है; सच्ची एकाग्रता दबाव नहीं, शांत जागरूकता है।',
    },
    interpretations: {
      modern: {
        en: 'Deep work and calm breathing feel like shielding a candle from wind: silence unnecessary alerts and protect one bright beam of attention.',
        bn: 'গভীর কাজ ও শান্ত শ্বাস-প্রশ্বাস হলো প্রদীপকে বাতাস থেকে আড়াল করা—অপ্রয়োজনীয় বিক্ষিপ্ততা কমিয়ে মনোযোগটি ধরে রাখুন।',
        hi: 'गहरा कार्य और शांत श्वास दीपक को हवा से बचाने जैसा है—अनावश्यक बाधाएँ हटाएँ और एक स्पष्ट ध्यान बनाए रखें।',
      },
      advaita: {
        en: 'Pure awareness glows steadily by itself once restless thoughts settle.',
        bn: 'চঞ্চল চিন্তা শান্ত হলেই শুদ্ধ চৈতন্য নিজের আলোয় স্থিরভাবে জ্বলতে থাকে।',
        hi: 'चंचल विचारों के शांत होते ही शुद्ध चेतना अपने प्रकाश में अडिग प्रकाशित रहती है।',
      },
      bhakti: {
        en: 'A quiet, unflickering heart becomes a gentle sanctuary where gratitude shines clearly.',
        bn: 'শান্ত ও অকম্পিত হৃদয় এক কোমল আশ্রয় হয়ে ওঠে যেখানে কৃতজ্ঞতা স্পষ্টভাবে আলো ছড়ায়।',
        hi: 'शांत और अडिग हृदय वह कोमल आश्रय बनता है जहाँ कृतज्ञता स्पष्ट रूप से चमकती है।',
      },
    },
    topics: ['self_control', 'anxiety', 'work'],
    keywords: ['lamp', 'flame', 'meditation', 'stillness', 'focus', 'calm', 'attention'],
  }),
  makeVerse({
    id: 'BG-6.26',
    chapter: 6,
    verse: 26,
    sanskrit: 'यतो यतो निश्चरति मनश्चञ्चलमस्थिरम् । ततस्ततो नियम्यैतदात्मन्येव वशं नयेत् ॥',
    transliteration: 'Yato yato niścarati manaś cañcalam asthiram | Tatas tato niyamyaitad ātmany eva vaśaṁ nayet ||',
    translation: {
      en: 'Whenever the restless, unsteady mind wanders away, gently draw it back and bring it home to steady awareness.',
      bn: 'অস্থির ও চঞ্চল মন যেদিকে যেদিকে ছুটে যায়, সেখান থেকে শান্তভাবে ফিরিয়ে এনে আবার নিজের ভেতরের স্থিরতায় প্রতিষ্ঠিত করো।',
      hi: 'यह चंचल और अस्थिर मन जिस-जिस कारण से भटककर बाहर जाता है, वहाँ-वहाँ से उसे रोककर धीरे-धीरे शांत आत्मभाव में वापस लाओ।',
    },
    context: {
      en: 'In practical meditation instruction, Krishna acknowledges that the mind wanders constantly—and prescribes patient return, not harsh frustration.',
      bn: 'ধ্যানের ব্যবহারিক নির্দেশনায় শ্রীকৃষ্ণ স্বীকার করেন যে মন বারবার এদিক-ওদিক ছুটে যায়—এবং বিরক্ত না হয়ে শান্তভাবে ফিরিয়ে আনার পরামর্শ দেন।',
      hi: 'ध्यान के व्यावहारिक मार्गदर्शन में श्रीकृष्ण मानते हैं कि मन भटकता है—और उसे धैर्यपूर्वक वापस लाने की सलाह देते हैं।',
    },
    whyThisVerse: {
      en: 'Ideal for distraction, racing thoughts, and anxiety loops—clarity comes from returning gently, again and again.',
      bn: 'অমনোযোগিতা, ছুটে চলা চিন্তা ও উদ্বেগের চক্র সামলাতে দারুণ কার্যকর—বারবার শান্তভাবে ফিরে আসাই অনুশীলন।',
      hi: 'भटकाव, तेज़ विचारों और चिंता के चक्र में अत्यंत उपयोगी—हर बार कोमलता से वापस लौटना ही अभ्यास है।',
    },
    whatItDoesNotMean: {
      en: 'You do not have to force your mind to go completely blank. Noticing the drift and returning once is already success.',
      bn: 'মনকে জোর করে সম্পূর্ণ শূন্য করতে হবে না। মন সরে গেছে তা টের পেয়ে একবার ফিরিয়ে আনাই সাফল্য।',
      hi: 'मन को जबरदस्ती शून्य करना आवश्यक नहीं है। भटकन को पहचानकर एक बार वापस लौटना ही अभ्यास की जीत है।',
    },
    interpretations: {
      modern: {
        en: 'Every time you catch yourself scrolling or ruminating and return to the breath or task, you strengthen focus.',
        bn: 'যতবার আপনি অহেতুক ভাবনা বা স্ক্রলিং থামিয়ে শ্বাস বা কাজে ফিরে আসেন, ততবারই আপনার মনোযোগের শক্তি বাড়ে।',
        hi: 'जितनी बार आप भटकाव या अनावश्यक सोच से लौटकर श्वास या कार्य पर आते हैं, उतना ही ध्यान मज़बूत होता है।',
      },
      advaita: {
        en: 'The noticing itself is already calm; returning requires gentleness rather than wrestling with thoughts.',
        bn: 'চিন্তাটি লক্ষ করার সচেতনতাটিই নিজে শান্ত; তাই লড়াই নয়, কোমলভাবে ফিরে আসাই যথেষ্ট।',
        hi: 'विचार को देख पाना ही शांति की शुरुआत है; इसलिए संघर्ष नहीं, सहज वापसी पर्याप्त है।',
      },
      bhakti: {
        en: 'Returning to what matters most is like turning back to a quiet sanctuary whenever noise grows loud.',
        bn: 'বাইরের কোলাহল বাড়লে বারবার শান্ত আশ্রয়ে ফিরে আসার মতোই হলো মনের স্থিরতায় প্রত্যাবর্তন।',
        hi: 'बाहरी शोर बढ़ने पर बार-बार शांत आश्रय की ओर लौटने जैसा ही मन को वापस लाना है।',
      },
    },
    topics: ['anxiety', 'self_control'],
    keywords: ['restless', 'wandering', 'focus', 'meditate', 'breath', 'racing thoughts', 'calm', 'anxious', 'distracted'],
  }),
  makeVerse({
    id: 'BG-6.34',
    chapter: 6,
    verse: 34,
    sanskrit: 'चञ्चलं हि मनः कृष्ण प्रमाथि बलवद् दृढम् । तस्याहं निग्रहं मन्ये वायोरिव सुदुष्करम् ॥',
    transliteration: 'cañcalaṁ hi manaḥ kṛṣṇa pramāthi balavad dṛḍham | tasyāhaṁ nigrahaṁ manye vāyor iva suduṣkaram ||',
    translation: {
      en: 'For the mind is restless, turbulent, strong, and stubborn, O Krishna; I consider controlling it as difficult as holding the wind.',
      bn: 'হে কৃষ্ণ, এই মন অত্যন্ত চঞ্চল, বিক্ষুব্ধ, বলবান ও দৃঢ়; একে সংযত করা আমার কাছে বাতাসকে বাঁধার মতোই কঠিন মনে হয়।',
      hi: 'हे कृष्ण! यह मन निश्चय ही चंचल, मथ देने वाला, बलवान और दृढ़ है; इसका निग्रह करना मैं वायु को रोकने के समान अत्यंत कठिन मानता हूँ।',
    },
    context: {
      en: 'Arjuna speaks for everyone who has ever tried to sit quietly for two minutes—honestly admitting how wild the mind feels before Krishna answers in BG-6.35.',
      bn: 'যেকোনো মানুষ যিনি দুমিনিট শান্ত হয়ে বসার চেষ্টা করেছেন, অর্জুন যেন তাঁরই কথা বলছেন—মনের অস্থিরতা অকপটে স্বীকার করে নিচ্ছেন (যার উত্তর আসে ৬.৩৫ শ্লোকে)।',
      hi: 'अर्जुन हर उस व्यक्ति की ओर से बोलते हैं जिसने कभी मन को शांत करने की कोशिश की हो—वे ईमानदारी से मन की चंचलता स्वीकारते हैं (जिसका उत्तर ६.३५ में है)।',
    },
    whyThisVerse: {
      en: 'It normalizes distraction completely: even focused, brave Arjuna found the mind as hard to catch as the wind.',
      bn: 'এটি মনোযোগ ছিটকে যাওয়াকে সম্পূর্ণ স্বাভাবিক বলে স্বীকৃতি দেয়—সাহসী অর্জুনের কাছেও মনকে বাতাসের মতোই অস্থির লেগেছিল।',
      hi: 'यह भटकाव को पूरी तरह मानवीय मानता है—साहसी अर्जुन को भी मन वायु जितना चंचल लगा था।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean self-control is impossible; right after this, BG-6.35 gives the gentle answer: steady practice and letting go.',
      bn: 'এর অর্থ মনকে শান্ত করা অসম্ভব নয়; পরের শ্লোকেই (৬.৩৫) সহজ উত্তরটি দেওয়া হয়েছে—নিয়মিত অনুশীলন ও বৈরাগ্য।',
      hi: 'इसका अर्थ संयम असंभव होना नहीं है; ठीक अगले श्लोक (६.३५) में सरल उत्तर है—निरंतर अभ्यास और वैराग्य।',
    },
    interpretations: {
      modern: {
        en: 'Struggling with overthinking does not mean you are broken. Like steering in wind, patience and practice beat frustration.',
        bn: 'অতিরিক্ত চিন্তা মানেই আপনি ব্যর্থ নন। বাতাসের মধ্যে নৌকা চালানোর মতোই ধৈর্য ও অনুশীলনই এখানে আসল।',
        hi: 'अधिक सोचने का अर्थ कमज़ोरी नहीं है। मन को संभालना वायु के बीच दिशा साधने जैसा है—धैर्य और अभ्यास ही कुंजी है।',
      },
      advaita: {
        en: 'The wind cannot be held by a fist, yet it quiets naturally when resistance ceases and awareness widens.',
        bn: 'বাতাসকে মুঠোয় ধরা যায় না; কিন্তু জোর না করে প্রশস্ত সচেতনতায় দেখলে তা আপনিই শান্ত হয়।',
        hi: 'वायु को मुट्ठी में नहीं बांधा जा सकता; पर विरोध छोड़कर व्यापक साक्षी भाव रखने पर मन शांत होने लगता है।',
      },
      bhakti: {
        en: 'Bringing your honest difficulty to a trusted guide—just as Arjuna does—is already half the calm.',
        bn: 'অর্জুনের মতো নিজের অস্থিরতা অকপটে প্রকাশ করাতেই অর্ধেক প্রশান্তি চলে আসে।',
        hi: 'अर्जुन की तरह अपनी कठिनाई निष्कपट रूप से साझा कर देना ही शांति की आधी यात्रा है।',
      },
    },
    topics: ['anxiety', 'self_control'],
    keywords: ['restless mind', 'wind', 'overthinking', 'distraction', 'stubborn', 'meditation', 'racing thoughts'],
  }),
  makeVerse({
    id: 'BG-6.35',
    chapter: 6,
    verse: 35,
    sanskrit: 'असंशयं महाबाहो मनो दुर्निग्रहं चलम् । अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते ॥',
    transliteration: 'Asaṁśayaṁ mahā-bāho mano durnigrahaṁ calam | Abhyāsena tu kaunteya vairāgyeṇa ca gṛhyate ||',
    translation: {
      en: 'Without doubt, the mind is restless and hard to steady; yet through consistent practice and gentle letting go, it can be trained.',
      bn: 'নিঃসন্দেহে মন অত্যন্ত চঞ্চল ও নিয়ন্ত্রণ করা কঠিন; তবুও হে কৌন্তেয়, নিয়মিত অভ্যাস ও বৈরাগ্যের মাধ্যমে তা ধীরে ধীরে স্থির হয়।',
      hi: 'निःसंदेह मन अत्यंत चंचल और कठिनता से वश में होने वाला है; पर हे कौन्तेय, निरंतर अभ्यास और वैराग्य से यह सध जाता है।',
    },
    context: {
      en: 'Arjuna honestly protests that controlling the mind feels as difficult as trying to catch the wind! Krishna agrees completely, then offers two simple tools.',
      bn: 'অর্জুন অকপটে বলেন যে মনকে সামলানো বাতাস বাঁধার মতোই কঠিন! শ্রীকৃষ্ণ তা মেনে নিয়েই দুটি সহজ উপায় দেখান।',
      hi: 'अर्जुन खुलकर कहते हैं कि मन को रोकना हवा को पकड़ने जैसा कठिन है! श्रीकृष्ण इसे स्वीकार करते हुए दो सरल उपाय देते हैं।',
    },
    whyThisVerse: {
      en: 'Directly reassures anyone struggling with restless thoughts, anger, or habit change: two steady levers—practice and letting go.',
      bn: 'অস্থির চিন্তা, রাগ বা অভ্যাস পরিবর্তনে যাঁরা হিমশিম খাচ্ছেন, তাঁদের দুটি স্পষ্ট উপায় দেয়—নিয়মিত অভ্যাস ও অহেতুক চাপ ছাড়া।',
      hi: 'चंचल मन, क्रोध या आदत बदलने के संघर्ष में दो स्पष्ट आधार देता है—निरंतर अभ्यास और अनावश्यक पकड़ छोड़ना।',
    },
    whatItDoesNotMean: {
      en: 'It does not promise instant calm in one sitting. Steady, imperfect repetition matters more than intensity.',
      bn: 'এটি এক দিনে জাদুকরী শান্তির প্রতিশ্রুতি দেয় না; তীব্রতার চেয়ে নিয়মিত ও ছোট অনুশীলনই বেশি গুরুত্বপূর্ণ।',
      hi: 'यह एक ही दिन में पूर्ण शांति का दावा नहीं करता; तीव्रता से अधिक निरंतर, छोटा अभ्यास मायने रखता है।',
    },
    interpretations: {
      modern: {
        en: 'Abhyasa = showing up for small daily habits. Vairagya = loosening your grip on what drains you.',
        bn: 'অভ্যাস = প্রতিদিন ছোট ভালো কাজটি করে যাওয়া। বৈরাগ্য = যা আপনাকে ক্লান্ত করে তার ওপর থেকে অহেতুক জোর ছাড়া।',
        hi: 'अभ्यास = रोज़ का छोटा सार्थक कदम। वैराग्य = जो ऊर्जा खींचता है, उसकी पकड़ को हल्का करना।',
      },
      advaita: {
        en: 'Peace deepens as habitual reactions soften through observation and non-clinging.',
        bn: 'অভ্যাসগত প্রতিক্রিয়াগুলো পর্যবেক্ষণ ও অনাসক্তির মাধ্যমে যত নরম হয়, শান্তি তত গভীর হয়।',
        hi: 'सचेत अभ्यास और अनासक्ति से पुरानी प्रतिक्रियाएँ शांत होती जाती हैं।',
      },
      bhakti: {
        en: 'Trusting steady practice removes guilt when your mind slips—you simply begin again tomorrow.',
        bn: 'নিয়মিত অভ্যাসে আস্থা রাখলে মন ছিটকে গেলেও অপরাধবোধ হয় না—পরদিন আবার শান্তভাবে শুরু করা যায়।',
        hi: 'निरंतर अभ्यास पर भरोसा रखने से फिसलन पर आत्मग्लानि नहीं होती—आप सहजता से फिर शुरू करते हैं।',
      },
    },
    topics: ['self_control', 'anxiety', 'anger'],
    keywords: ['restless', 'practice', 'patience', 'habit', 'let go', 'mind', 'anxious', 'overthinking', 'abhyasa'],
  }),
  makeVerse({
    id: 'BG-7.7',
    chapter: 7,
    verse: 7,
    sanskrit: 'मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय । मयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव ॥',
    transliteration: 'mattaḥ parataraṁ nānyat kiñcid asti dhanañjaya | mayi sarvam idaṁ protaṁ sūtre maṇi-gaṇā iva ||',
    translation: {
      en: 'There is nothing higher than Me, O Dhananjaya; all of this universe is strung upon Me like pearls upon a thread.',
      bn: 'হে ধনঞ্জয়, আমার চেয়ে শ্রেষ্ঠ বা পরম আর কিছুই নেই; সুতায় গাঁথা মণি-মুক্তার মতো এই সমগ্র জগৎ আমার মধ্যেই গ্রথিত।',
      hi: 'हे धनंजय! मुझसे परे या श्रेष्ठ अन्य कुछ भी नहीं है; यह सम्पूर्ण जगत् सूत्र में पिरोए गए मणियों के समान मुझमें ही पिरोया हुआ है।',
    },
    context: {
      en: 'Opening Chapter 7’s vision of unity, Krishna offers an unforgettable poetic image: diverse lives held together by one unseen thread.',
      bn: 'সপ্তম অধ্যায়ের ঐক্যের দৃষ্টি শুরু করে শ্রীকৃষ্ণ এক অবিস্মরণীয় কাব্যিক উপমা দেন—একটি অদৃশ্য সুতায় গাঁথা অসংখ্য মুক্তা।',
      hi: 'सातवें अध्याय के एकता-दर्शन में श्रीकृष्ण एक अद्भुत काव्यात्मक उपमा देते हैं—एक अदृश्य धागे में पिरोए गए अनेक मोती।',
    },
    whyThisVerse: {
      en: 'It comforts loneliness and fragmentation by reminding you that scattered events belong to a coherent whole.',
      bn: 'একাকীত্ব ও ছিন্নবিচ্ছিন্ন বোধকে এটি সান্ত্বনা দেয়—ছড়িয়ে থাকা অভিজ্ঞতাগুলোও এক অখণ্ড সুতায় গাঁথা।',
      hi: 'यह अकेलेपन और बिखराव के बीच संबल देता है कि जीवन की बिखरी घटनाएँ एक गहरे सूत्र में जुड़ी हैं।',
    },
    whatItDoesNotMean: {
      en: 'It does not erase individuality or concrete responsibility; each pearl keeps its own shape while connected by the thread.',
      bn: 'এটি স্বতন্ত্রতা বা বাস্তব দায়িত্ব মুছে দেয় না; সুতায় গাঁথা থাকলেও প্রতিটি মুক্তার নিজস্ব সৌন্দর্য অটুট থাকে।',
      hi: 'यह व्यक्तिगत विशिष्टता या दायित्व को नहीं मिटाता; धागे से जुड़े रहकर भी हर मोती का अपना रूप बना रहता है।',
    },
    interpretations: {
      modern: {
        en: 'When life feels like disconnected pieces, pause to see the thread—your values, relationships, and growth link every chapter.',
        bn: 'জীবনকে এলোমেলো টুকরো মনে হলে থেমে সুতাটি খুঁজুন—আপনার মূল্যবোধ, সম্পর্ক ও বেড়ে ওঠা প্রতিটি অধ্যায়কে যুক্ত করে।',
        hi: 'जब जीवन बिखरा हुआ लगे, तब जोड़ने वाला सूत्र देखें—आपके मूल्य, संबंध और अनुभव हर अध्याय को जोड़ते हैं।',
      },
      advaita: {
        en: 'The many pearls appear distinct, yet one continuous thread silently sustains them all.',
        bn: 'বহু মুক্তাকে আলাদা দেখালেও একটি অবিচ্ছিন্ন সুতা নীরবে সবাইকে ধারণ করে আছে।',
        hi: 'अनेक मोती अलग दिखते हैं, पर एक ही अखंड सूत्र चुपचाप उन सबको थामे हुए है।',
      },
      bhakti: {
        en: 'No soul is ever unstrung or forgotten; every life is held lovingly in one unbroken grace.',
        bn: 'কোনো প্রাণই ছিন্ন বা বিস্মৃত নয়; প্রতিটি জীবন এক অখণ্ড করুণার সুতায় সযত্নে গাঁথা।',
        hi: 'कोई भी जीवन अलग-थलग या भुलाया हुआ नहीं है; सब एक अखंड करुणा के सूत्र में पिरोए हैं।',
      },
    },
    topics: ['purpose', 'grief', 'relationships'],
    keywords: ['unity', 'pearls', 'thread', 'connection', 'loneliness', 'belonging', 'whole'],
  }),
  makeVerse({
    id: 'BG-8.6',
    chapter: 8,
    verse: 6,
    sanskrit: 'यं यं वापि स्मरन्भावं त्यजत्यन्ते कलेवरम् । तं तमेवैति कौन्तेय सदा तद्भावभावितः ॥',
    transliteration: 'yaṁ yaṁ vāpi smaran bhāvaṁ tyajaty ante kalevaram | taṁ tam evaiti kaunteya sadā tad-bhāva-bhāvitaḥ ||',
    translation: {
      en: 'Whatever state of being one remembers at the end when leaving the body, O son of Kunti, that very state one attains, having always been shaped by that thought.',
      bn: 'হে কৌন্তেয়, মানুষ অন্তিমকালে যে যে ভাব স্মরণ করে দেহ ত্যাগ করে, চিরকাল সেই ভাবের চিন্তনে অভ্যস্ত থাকার ফলে সে সেই ভাবই লাভ করে।',
      hi: 'हे कौन्तेय! मनुष्य अंतकाल में जिस-जिस भाव का स्मरण करता हुआ शरीर त्यागता है, सदा उसी भाव के चिंतन से भावित होने के कारण वह उसी को प्राप्त होता है।',
    },
    context: {
      en: 'Answering Arjuna’s question about life’s final transition, Krishna emphasizes a profound everyday truth: what we repeatedly dwell on shapes who we become.',
      bn: 'জীবনের অন্তিম পর্যায় নিয়ে অর্জুনের প্রশ্নের উত্তরে শ্রীকৃষ্ণ এক গভীর দৈনন্দিন সত্য বলেন—আমরা প্রতিদিন যা ভাবি, তাই আমাদের গড়ে তোলে।',
      hi: 'अंतकाल से जुड़े अर्जुन के प्रश्न का उत्तर देते हुए श्रीकृष्ण एक गहरा जीवन-सत्य बताते हैं—निरंतर चिंतन ही हमारे स्वभाव को गढ़ता है।',
    },
    whyThisVerse: {
      en: 'It underlines the quiet power of daily mental habits: you become what you practice remembering.',
      bn: 'দৈনন্দিন মানসিক অভ্যাসের নীরব শক্তিটিকে এটি স্পষ্ট করে—আপনি প্রতিদিন যা স্মরণ ও অনুশীলন করেন, তাতেই আপনার মন গড়ে ওঠে।',
      hi: 'यह दैनिक मानसिक अभ्यास की शक्ति दिखाता है—जो विचार हम बार-बार सहेजते हैं, वही हमारा रूप बनता है।',
    },
    whatItDoesNotMean: {
      en: 'It is not meant to create panic about a single stray thought; note the phrase ‘sadā tad-bhāva-bhāvitaḥ’—shaped by long, steady habit.',
      bn: 'হঠাৎ আসা একটি এলোমেলো চিন্তা নিয়ে আতঙ্কিত হওয়ার কথা বলা হয়নি; মূল কথা হলো ‘সদা তদ্ভাবভাবিতঃ’—দীর্ঘদিনের ধারাবাহিক অভ্যাস।',
      hi: 'यह किसी एक क्षणिक विचार से डरने के लिए नहीं है; मूल बात ‘सदा तद्भावभावितः’ है—यानी दीर्घकालिक नियमित अभ्यास।',
    },
    interpretations: {
      modern: {
        en: 'In a crisis, you default to what you rehearsed daily. Feed your attention with steadiness, kindness, and clear values now.',
        bn: 'সংকটের মুহূর্তে আমরা তাই করি যা প্রতিদিন অনুশীলন করেছি। তাই এখনই স্থিরতা, দয়া ও স্পষ্ট মূল্যবোধের চর্চা করুন।',
        hi: 'संकट के समय व्यक्ति वही दोहराता है जिसका उसने रोज़ अभ्यास किया हो। अभी से शांति, करुणा और अच्छे मूल्यों का पोषण करें।',
      },
      advaita: {
        en: 'Repeated contemplation deepens awareness until truth feels natural rather than effortful.',
        bn: 'নিরন্তর মনন ও চর্চা সচেতনতাকে গভীর করে, ফলে সত্য স্বাভাবিক ও সহজ হয়ে ওঠে।',
        hi: 'निरंतर चिंतन जागरूकता को इतना गहरा कर देता है कि संतुलन स्वाभाविक हो जाता है।',
      },
      bhakti: {
        en: 'Gentle, daily remembrance of gratitude and grace makes the heart steady in every season.',
        bn: 'কৃতজ্ঞতা ও আস্থার নিত্য ও কোমল স্মরণ জীবনের প্রতিটি সময়ে হৃদয়কে স্থির রাখে।',
        hi: 'कृतज्ञता और श्रद्धा का नित्य स्मरण जीवन की हर परिस्थिति में हृदय को स्थिर रखता है।',
      },
    },
    topics: ['self_control', 'purpose', 'anxiety'],
    keywords: ['habit', 'memory', 'mindset', 'attention', 'focus', 'practice', 'character', 'thoughts'],
  }),
  makeVerse({
    id: 'BG-9.22',
    chapter: 9,
    verse: 22,
    sanskrit: 'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते । तेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम् ॥',
    transliteration: 'Ananyāś cintayanto māṁ ye janāḥ paryupāsate | Teṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham ||',
    translation: {
      en: 'To those who remain steadily and sincerely devoted, keeping their hearts anchored without distraction, their genuine needs and inner steadiness are cared for.',
      bn: 'যাঁরা একনিষ্ঠ ও স্থির হৃদয়ে আন্তরিকতার সাথে যুক্ত থাকেন, তাঁদের প্রকৃত প্রয়োজন ও অর্জিত শান্তি রক্ষার ভার আমিই বহন করি।',
      hi: 'जो लोग अनन्य भाव से स्थिर रहकर मेरी उपासना करते हैं, उन नित्य युक्त साधकों का योगक्षेम—जो चाहिए उसकी पूर्ति और जो है उसकी रक्षा—मैं वहन करता हूँ।',
    },
    context: {
      en: 'In Chapter 9’s heart-centered teaching, Krishna reassures seekers who feel lonely, unsupported, or anxious about carrying everything alone.',
      bn: 'নবম অধ্যায়ে শ্রীকৃষ্ণ তাঁদের আশ্বস্ত করেন যাঁরা একাকীত্ব, অনিশ্চয়তা বা সব দায়িত্ব একা সামলানোর চাপে ক্লান্ত।',
      hi: 'नौवें अध्याय में श्रीकृष्ण उन लोगों को आश्वासन देते हैं जो अकेलेपन या सब कुछ स्वयं सँभालने के बोझ से थक चुके हैं।',
    },
    whyThisVerse: {
      en: 'Speaks softly to feelings of loneliness, deep fear about the future, and needing a grounding sense of trust.',
      bn: 'একাকীত্ব, ভবিষ্যতের গভীর ভয় এবং একটু আশ্বাসের প্রয়োজনের মুহূর্তে এটি শান্ত ও কোমল সান্ত্বনা দেয়।',
      hi: 'अकेलेपन, भविष्य के भय और भीतर के भरोसे की तलाश में यह श्लोक शांत संबल देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not guarantee effortless wealth, zero hardship, or skipping practical planning.',
      bn: 'এর অর্থ বিনা পরিশ্রমে নিশ্চিত সাফল্য বা বাস্তব পরিকল্পনা বাদ দেওয়া নয়।',
      hi: 'इसका अर्थ बिना प्रयास के भौतिक लाभ की गारंटी या व्यावहारिक योजना छोड़ना नहीं है।',
    },
    interpretations: {
      modern: {
        en: 'You don’t have to micromanage every unknown corner of the future today. Stay faithful to what is honest and real.',
        bn: 'ভবিষ্যতের প্রতিটি অজানা দিক আজই নিয়ন্ত্রণ করার দরকার নেই। যা সৎ ও বাস্তব, তার প্রতি নিষ্ঠ থাকুন।',
        hi: 'भविष्य के हर अनजाने पहलू को आज ही साधने की चिंता न करें। आज जो सच्चा और उचित है, उसमें टिके रहें।',
      },
      advaita: {
        en: 'Wholeness does not need to be forced through fear; when fragmentation settles, clarity naturally sustains.',
        bn: 'ভয়ের মাধ্যমে পূর্ণতা আনা যায় না; মনের বিক্ষিপ্ততা কমলে স্বচ্ছতাই স্বাভাবিকভাবে পথ দেখায়।',
        hi: 'भय से पूर्णता नहीं आती; भीतर का बिखराव शांत होते ही स्पष्टता स्वयं संबल बनती है।',
      },
      bhakti: {
        en: 'A classic verse of trust and gratitude—releasing the illusion that you carry the entire universe alone.',
        bn: 'কৃতজ্ঞতা ও আস্থার এক চিরন্তন শ্লোক—সব কিছু একা বয়ে বেড়ানোর ভারটা একটু হালকা করতে শেখায়।',
        hi: 'श्रद्धा और कृतज्ञता का प्रसिद्ध श्लोक—यह बोझ हल्का करता है कि पूरी दुनिया अकेले ही सँभालनी है।',
      },
    },
    topics: ['anxiety', 'relationships'],
    keywords: ['loneliness', 'lonely', 'alone', 'trust', 'gratitude', 'support', 'fear', 'future', 'afraid'],
  }),
  makeVerse({
    id: 'BG-9.26',
    chapter: 9,
    verse: 26,
    sanskrit: 'पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति । तदहं भक्त्युपहृतमश्नामि प्रयतात्मनः ॥',
    transliteration: 'patraṁ puṣpaṁ phalaṁ toyaṁ yo me bhaktyā prayacchati | tad ahaṁ bhakty-upahṛtam aśnāmi prayatātmanaḥ ||',
    translation: {
      en: 'Whoever offers Me with devotion a leaf, a flower, a fruit, or water—I gladly accept that offering of a pure-hearted person.',
      bn: 'যিনি ভক্তিভরে আমাকে একটি পাতা, ফুল, ফল বা একটু জল নিবেদন করেন, শুদ্ধচিত্ত সেই মানুষের ভক্তিপূর্ণ উপহার আমি আনন্দে গ্রহণ করি।',
      hi: 'जो कोई भी भक्त मुझे भक्तिपूर्वक एक पत्र, पुष्प, फल या जल अर्पण करता है, उस शुद्ध चित्त वाले व्यक्ति के उस भक्तिपूर्ण उपहार को मैं प्रेम से स्वीकार करता हूँ।',
    },
    context: {
      en: 'After assuring seekers of steady care (9.22), Krishna strips away wealth, grandeur, and showmanship—honoring simple sincerity above all.',
      bn: 'আন্তরিক সাধকের রক্ষার আশ্বাস (৯.২২) দেওয়ার পর শ্রীকৃষ্ণ জাঁকজমক ও আড়ম্বরের বদলে সরল আন্তরিকতাকে সর্বোচ্চ সম্মান জানান।',
      hi: 'निष्ठ साधक के योगक्षेम के आश्वासन (९.२२) के बाद श्रीकृष्ण दिखावे और भव्यता से ऊपर सरल निष्कपट प्रेम को प्रतिष्ठित करते हैं।',
    },
    whyThisVerse: {
      en: 'It affirms that sincerity outranks grandeur—your small, honest best is genuinely enough.',
      bn: 'এটি আশ্বাস দেয় যে আড়ম্বরের চেয়ে আন্তরিকতা অনেক বড়—আপনার ছোট ও সৎ চেষ্টাই সত্যিই যথেষ্ট।',
      hi: 'यह आश्वस्त करता है कि दिखावे से अधिक सच्चाई मूल्यवान है—आपका छोटा और निष्कपट प्रयास भी पर्याप्त है।',
    },
    whatItDoesNotMean: {
      en: 'It does not dismiss thoughtful craftsmanship when resources allow; it simply refuses to tie worth to luxury or status.',
      bn: 'সামর্থ্য থাকলে সুন্দর আয়োজন করা দোষের নয়; শুধু মর্যাদা বা গ্রহণযোগ্যতাকে বিলাসিতা বা অর্থের সাথে বাঁধতে নিষেধ করে।',
      hi: 'समर्थ होने पर अच्छे प्रयास का विरोध नहीं है; यह केवल मूल्य को धन या आडंबर से जोड़ने से मुक्त करता है।',
    },
    interpretations: {
      modern: {
        en: 'Do not let perfection or lack of fancy resources stop you. A small, heartfelt gesture beats grand, hollow performance.',
        bn: 'বড় আয়োজন বা নিখুঁততার অভাবে থেমে থাকবেন না। আন্তরিক ছোট উদ্যোগও অন্তঃসারশূন্য বড় প্রদর্শনীর চেয়ে শ্রেয়।',
        hi: 'भव्य संसाधनों की कमी से रुकें नहीं। सच्चे मन से किया गया छोटा प्रयास भी खोखले प्रदर्शन से बड़ा है।',
      },
      advaita: {
        en: 'The purity of attention behind an offering matters infinitely more than the size of the object.',
        bn: 'উপহারের আকারের চেয়ে তার পেছনের মনোযোগ ও শুদ্ধতাই অসীম বেশি গুরুত্বপূর্ণ।',
        hi: 'अर्पित वस्तु के आकार की बजाय उसके पीछे की शुद्ध भावना और जागरूकता का मूल्य अनंत है।',
      },
      bhakti: {
        en: 'Simple love needs no ticket or privilege—even a cup of water offered sincerely is treasured.',
        bn: 'সরল ভালোবাসার কোনো দাম বা বিশেষ যোগ্যতা লাগে না—আন্তরিকভাবে দেওয়া একটু জলও পরম প্রিয়।',
        hi: 'सरल प्रेम को किसी भव्यता की आवश्यकता नहीं—निष्कपट भाव से दिया गया जल भी परम प्रिय है।',
      },
    },
    topics: ['purpose', 'relationships', 'grief'],
    keywords: ['simplicity', 'offering', 'sincerity', 'flower', 'water', 'enough', 'humility', 'love'],
  }),
  makeVerse({
    id: 'BG-10.8',
    chapter: 10,
    verse: 8,
    sanskrit: 'अहं सर्वस्य प्रभवो मत्तः सर्वं प्रवर्तते । इति मत्वा भजन्ते मां बुधा भावसमन्विताः ॥',
    transliteration: 'ahaṁ sarvasya prabhavo mattaḥ sarvaṁ pravartate | iti matvā bhajante māṁ budhā bhāva-samanvitāḥ ||',
    translation: {
      en: 'I am the source of all things; from Me everything proceeds. Knowing this, the wise worship Me with heartfelt devotion.',
      bn: 'আমিই সবকিছুর উৎপত্তিস্থল; আমার থেকেই সব কিছু প্রবর্তিত হয়। এই সত্য জেনে বিবেকী ও জ্ঞানীগণ গভীর ভাবসহ আমাকে ভজনা করেন।',
      hi: 'मैं ही सबकी उत्पत्ति का स्रोत हूँ और मुझसे ही सम्पूर्ण जगत् प्रवृत्त होता है; ऐसा जानकर बुद्धिमान जन हृदय के भाव सहित मेरी उपासना करते हैं।',
    },
    context: {
      en: 'Opening the Chatur-shloki (the four essence verses of the Gita, 10.8–10.11), Krishna condenses wisdom and devotion into a single luminous foundation.',
      bn: 'গীতার সারস্বরূপ চতুঃশ্লোকী (১০.৮–১০.১১)-র সূচনায় শ্রীকৃষ্ণ জ্ঞান ও ভক্তিকে এক উজ্জ্বল সূত্রে একত্র করেন।',
      hi: 'गीता के सारस्वरूप चतुःश्लोकी (१०.८–१०.११) के आरंभ में श्रीकृष्ण ज्ञान और भक्ति को एक उज्ज्वल आधार में जोड़ते हैं।',
    },
    whyThisVerse: {
      en: 'It anchors gratitude and humility: recognizing the shared source of life softens arrogance and anxious self-reliance.',
      bn: 'এটি কৃতজ্ঞতা ও বিনয়কে দৃঢ় করে—জীবনের অভিন্ন উৎসকে চিনলে অহংকার ও একাকীত্বের উদ্বেগ কমে।',
      hi: 'यह कृतज्ञता और विनम्रता को स्थिर करता है—सबके मूल स्रोत को पहचानने से अहंकार और अकेलेपन का तनाव घटता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not dismiss human effort or practical responsibility; gratitude deepens wise action rather than replacing it.',
      bn: 'এটি মানুষের চেষ্টা বা দায়িত্বকে ছোট করে না; বরং কৃতজ্ঞতা সচেতন কর্মকে আরও গভীর ও সুন্দর করে।',
      hi: 'यह मानवीय प्रयास या जिम्मेदारी को नकारता नहीं है; कृतज्ञता विवेकपूर्ण कर्म को और गहरा बनाती है।',
    },
    interpretations: {
      modern: {
        en: 'Notice how deeply everything you rely on—skills, support, nature, insight—comes from beyond your isolated ego. Start decisions from gratitude.',
        bn: 'আপনার দক্ষতা, সহায়তা, প্রকৃতি ও অন্তর্দৃষ্টি সবই এক বৃহৎ উৎস থেকে আসে—কৃতজ্ঞতা থেকে সিদ্ধান্ত শুরু করুন।',
        hi: 'आपकी क्षमता, सहयोग और सूझ सब एक व्यापक स्रोत से आते हैं—कृतज्ञता की नींव से निर्णय लें।',
      },
      advaita: {
        en: 'All apparent multiplicity springs from and rests within one undivided source.',
        bn: 'সমস্ত দৃশ্যমান বৈচিত্র্য একই অখণ্ড উৎস থেকে উৎপন্ন হয় ও তাতেই অবস্থিত থাকে।',
        hi: 'समस्त दृश्य विविधता एक ही अखंड मूल स्रोत से प्रकट होती और उसी में टिकी रहती है।',
      },
      bhakti: {
        en: 'Knowing the source personally turns dry philosophy into warm, living love.',
        bn: 'জীবনের উৎসকে আন্তরিকভাবে চিনলে শুষ্ক দর্শন উষ্ণ ও জীবন্ত ভালোবাসায় পরিণত হয়।',
        hi: 'जीवन के मूल स्रोत से आत्मीय जुड़ाव होने पर सूखा दर्शन भी जीवंत प्रेम बन जाता है।',
      },
    },
    topics: ['purpose', 'grief', 'relationships'],
    keywords: ['source', 'origin', 'gratitude', 'devotion', 'wisdom', 'essence', 'humility'],
  }),
  makeVerse({
    id: 'BG-10.9',
    chapter: 10,
    verse: 9,
    sanskrit: 'मच्चित्ता मद्गतप्राणा बोधयन्तः परस्परम् । कथयन्तश्च मां नित्यं तुष्यन्ति च रमन्ति च ॥',
    transliteration: 'mac-cittā mad-gata-prāṇā bodhayantaḥ parasparam | kathayantaś ca māṁ nityaṁ tuṣyanti ca ramanti ca ||',
    translation: {
      en: 'With minds fixed on Me and lives dedicated to Me, enlightening one another and continually speaking of Me, they feel deep contentment and joy.',
      bn: 'তাঁদের চিত্ত আমারেই নিবদ্ধ, প্রাণ আমারেই সমর্পিত; পরস্পরকে এই তত্ত্ব বোঝাতে ও আমার কথা আলোচনা করতে গিয়ে তাঁরা নিত্য সন্তোষ ও আনন্দ লাভ করেন।',
      hi: 'मुझमें ही चित्त स्थिर करने वाले और मुझे ही प्राण अर्पित करने वाले जन सदैव परस्पर बोध कराते हुए और मेरे विषय में संवाद करते हुए संतोष और आनंद पाते हैं।',
    },
    context: {
      en: 'Second of the four essence verses (10.8–10.11), Krishna highlights the quiet power of healthy, uplifting community.',
      bn: 'চতুঃশ্লোকীর দ্বিতীয় শ্লোকে শ্রীকৃষ্ণ সুস্থ ও অনুপ্রেরণাদায়ী সৎসঙ্গের নীরব শক্তির কথা তুলে ধরেন।',
      hi: 'चतुःश्लोकी के दूसरे श्लोक में श्रीकृष्ण सकारात्मक और प्रेरक संगति की शांत शक्ति को रेखांकित करते हैं।',
    },
    whyThisVerse: {
      en: 'Shared meaning multiplies peace: growth deepens when honest seekers encourage and learn from each other.',
      bn: 'সম্মিলিত অর্থবোধ শান্তি বাড়ায়—সৎ অন্বেষীরা পরস্পরকে উৎসাহ দিলে ও শিখলে বৃদ্ধি আরও গভীর হয়।',
      hi: 'साझा उद्देश्य शांति को बढ़ाता है—सच्चे साथी जब एक-दूसरे को प्रेरित करते हैं तो विकास गहरा होता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not encourage insular echo chambers; healthy dialogue shares warmth, humility, and mutual clarity.',
      bn: 'এটি সংকীর্ণ গোষ্ঠীবদ্ধতাকে সমর্থন করে না; সুস্থ সংলাপ উষ্ণতা, বিনয় ও পারস্পরিক স্বচ্ছতা বাড়ায়।',
      hi: 'यह संकीर्ण दायरे की बात नहीं करता; स्वस्थ संवाद विनम्रता, संवेदनशीलता और स्पष्टता बढ़ाता है।',
    },
    interpretations: {
      modern: {
        en: 'Who you talk with shapes your nervous system. Invest time in conversations that uplift clarity rather than fuel gossip or anxiety.',
        bn: 'আপনি যাঁদের সাথে কথা বলেন তাঁরা আপনার মানসিক স্থিতিকে গড়েন। গুজব নয়, স্বচ্ছতা বাড়ায় এমন আলাপে সময় দিন।',
        hi: 'आपकी संगति और संवाद आपके मन को गढ़ते हैं। चिंता बढ़ाने वाली बातों की बजाय स्पष्टता देने वाले संवाद चुनें।',
      },
      advaita: {
        en: 'Dialogue centered on timeless truth quiets surface agitation and awakens shared understanding.',
        bn: 'চিরন্তন সত্যকেন্দ্রিক আলোচনা মনের অস্থিরতা কমিয়ে অভিন্ন বোধ জাগ্রত করে।',
        hi: 'सत्य-केंद्रित संवाद सतही बेचैनी शांत कर साझा विवेक को जगाता है।',
      },
      bhakti: {
        en: 'Joy expands naturally when gratitude and sacred stories are shared among friends.',
        bn: 'বন্ধুদের মাঝে কৃতজ্ঞতা ও পবিত্র কথা ভাগ করে নিলে আনন্দ স্বাভাবিকভাবেই বেড়ে ওঠে।',
        hi: 'समान हृदय वाले मित्रों में कृतज्ञता और आस्था बाँटने से आनंद स्वाभाविक रूप से बढ़ता है।',
      },
    },
    topics: ['relationships', 'purpose', 'grief'],
    keywords: ['community', 'sangha', 'friends', 'contentment', 'joy', 'conversation', 'support'],
  }),
  makeVerse({
    id: 'BG-10.10',
    chapter: 10,
    verse: 10,
    sanskrit: 'तेषां सततयुक्तानां भजतां प्रीतिपूर्वकम् । ददामि बुद्धियोगं तं येन मामुपयान्ति ते ॥',
    transliteration: 'teṣāṁ satata-yuktānāṁ bhajatāṁ prīti-pūrvakam | dadāmi buddhi-yogaṁ taṁ yena mām upayānti te ||',
    translation: {
      en: 'To those who remain steadily connected and serve with sincere love, I grant the clarity of wise discernment by which they reach Me.',
      bn: 'যাঁরা নিরন্তর যুক্ত থেকে ভালোবাসা ও আন্তরিকতার সাথে ভজনা করেন, আমি তাঁদের সেই বুদ্ধিযোগ (স্বচ্ছ বিবেক) দান করি যার মাধ্যমে তাঁরা আমাকে লাভ করেন।',
      hi: 'जो नित्य युक्त रहकर प्रेमपूर्वक मेरा भजन करते हैं, उन्हें मैं वह ‘बुद्धियोग’ (सही विवेक) देता हूँ जिससे वे मुझ तक पहुँच पाते हैं।',
    },
    context: {
      en: 'Third verse of the Chatur-shloki: Krishna promises practical discernment (buddhi-yoga) to those who stay sincere and steady.',
      bn: 'চতুঃশ্লোকীর তৃতীয় শ্লোকে শ্রীকৃষ্ণ আন্তরিক ও স্থির সাধকদের প্রতি স্বচ্ছ বিবেক বা বুদ্ধিযোগের আশ্বাস দেন।',
      hi: 'चतुःश्लोकी के तीसरे श्लोक में श्रीकृष्ण स्थिर और सच्चे साधक को व्यावहारिक विवेक (बुद्धियोग) देने का आश्वासन देते हैं।',
    },
    whyThisVerse: {
      en: 'When you feel unsure which path to take, sincere consistency invites the right insight at the right moment.',
      bn: 'কোন পথটি ঠিক তা বুঝতে না পারলে আন্তরিক ধারাবাহিকতা সঠিক সময়ে সঠিক অন্তর্দৃষ্টি এনে দেয়।',
      hi: 'जब सही रास्ता स्पष्ट न हो, तब सच्ची निरंतरता सही समय पर सही विवेक प्रकट करती है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean skipping careful thought; buddhi-yoga sharpens discernment rather than bypassing it.',
      bn: 'এর অর্থ সচেতন চিন্তা বাদ দেওয়া নয়; বুদ্ধিযোগ বিচারবুদ্ধিকে এড়ায় না, বরং আরও শাণিত করে।',
      hi: 'इसका अर्थ सोच-विचार छोड़ देना नहीं है; बुद्धियोग विवेक को स्थगित नहीं करता, बल्कि निखारता है।',
    },
    interpretations: {
      modern: {
        en: 'Clarity rarely arrives while panicking. Stay steady with the values you know, and sharper insight emerges naturally.',
        bn: 'আতঙ্কের মধ্যে স্পষ্টতা আসে না। পরিচিত মূল্যবোধে স্থির থাকুন, সঠিক অন্তর্দৃষ্টি স্বাভাবিকভাবেই ফুটে উঠবে।',
        hi: 'घबराहट में स्पष्टता नहीं मिलती। अपने मूल्यों में स्थिर रहें; सही समझ अपने समय पर प्रकट होती है।',
      },
      advaita: {
        en: 'A calm, loving intellect becomes transparent enough to discern the lasting from the fleeting.',
        bn: 'শান্ত ও আন্তরিক বুদ্ধি ক্ষণস্থায়ী ও চিরস্থায়ীর পার্থক্য স্পষ্টভাবে দেখতে সক্ষম হয়।',
        hi: 'शांत और निर्मल बुद्धि स्थायी और अस्थायी के बीच का भेद स्पष्ट रूप से देख लेती है।',
      },
      bhakti: {
        en: 'Devotion is never blind—sincere love itself awakens wise, steady understanding.',
        bn: 'ভক্তি কখনো অন্ধ নয়—আন্তরিক ভালোবাসাই প্রজ্ঞাপূর্ণ ও স্থির বোধ জাগিয়ে তোলে।',
        hi: 'सच्ची श्रद्धा अंधी नहीं होती—निष्कपट प्रेम स्वयं स्पष्ट और स्थिर विवेक को जन्म देता है।',
      },
    },
    topics: ['purpose', 'duty', 'anxiety'],
    keywords: ['discernment', 'clarity', 'buddhi', 'insight', 'wisdom', 'consistency', 'guidance'],
  }),
  makeVerse({
    id: 'BG-10.11',
    chapter: 10,
    verse: 11,
    sanskrit: 'तेषामेवानुकम्पार्थमहमज्ञानजं तमः । नाशयाम्यात्मभावस्थो ज्ञानदीपेन भास्वता ॥',
    transliteration: 'teṣām evānukampārtham aham ajñāna-jaṁ tamaḥ | nāśayāmy ātma-bhāva-stho jñāna-dīpena bhāsvatā ||',
    translation: {
      en: 'Out of compassion for them alone, dwelling within their very hearts, I dispel the darkness born of ignorance with the shining lamp of knowledge.',
      bn: 'তাঁদের প্রতি অনুকম্পা করেই আমি তাঁদের অন্তরে অবস্থান করে অজ্ঞানজনিত অন্ধকারকে উজ্জ্বল জ্ঞানের প্রদীপ দিয়ে নাশ করি।',
      hi: 'उन पर अनुग्रह करने के लिए ही मैं उनके अन्तःकरण में स्थित होकर अज्ञान से उत्पन्न अंधकार को प्रकाशमय ज्ञान के दीपक द्वारा नष्ट करता हूँ।',
    },
    context: {
      en: 'Closing the Chatur-shloki (10.8–10.11), Krishna offers one of the Gita’s gentlest images: a radiant lamp lit from inside the heart.',
      bn: 'চতুঃশ্লোকীর উপসংহারে শ্রীকৃষ্ণ গীতার অন্যতম কোমল ছবিটি দেন—হৃদয়ের ভেতর থেকে জ্বলে ওঠা উজ্জ্বল জ্ঞানের প্রদীপ।',
      hi: 'चतुःश्लोकी के समापन में श्रीकृष्ण गीता का एक अत्यंत कोमल चित्र देते हैं—हृदय के भीतर जलता हुआ ज्ञान का उज्ज्वल दीपक।',
    },
    whyThisVerse: {
      en: 'It reassures anyone feeling lost in confusion that darkness is removed by gentle light, never by harsh self-condemnation.',
      bn: 'বিভ্রান্তির অন্ধকারে থাকা মানুষকে এটি আশ্বাস দেয়—অন্ধকার কাটে কঠোর আত্মতিরস্কারে নয়, কোমল আলোর স্পর্শে।',
      hi: 'यह भ्रम में घिरे मन को आश्वस्त करता है कि अंधकार स्वयं को कोसने से नहीं, बल्कि शांत प्रकाश से दूर होता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not promise instant omniscience; it affirms that honest understanding gradually dissolves fear and confusion.',
      bn: 'এটি হঠাৎ সব জেনে ফেলার প্রতিশ্রুতি নয়; বরং সৎ বোধ ধীরে ধীরে ভয় ও বিভ্রান্তি দূর করে।',
      hi: 'यह अचानक सब कुछ जान लेने का दावा नहीं है; यह बताता है कि सच्ची समझ धीरे-धीरे भय और भ्रम को मिटाती है।',
    },
    interpretations: {
      modern: {
        en: 'You do not fight darkness by yelling at it—you turn on a light. One clear fact or honest reflection breaks hours of worry.',
        bn: 'অন্ধকারের সাথে চিৎকার করে লড়া যায় না—একটি প্রদীপ জ্বালাতে হয়। একটি স্পষ্ট তথ্য বা সৎ ভাবনাই দীর্ঘ উদ্বেগ কাটিয়ে দেয়।',
        hi: 'अंधकार से लड़ने की बजाय दीपक जलाएँ—एक स्पष्ट तथ्य या ईमानदार विचार घंटों की चिंता शांत कर सकता है।',
      },
      advaita: {
        en: 'Knowledge does not push ignorance aside physically; the light of clarity simply ends misperception.',
        bn: 'জ্ঞান জোর করে অন্ধকার ঠেলে সরায় না; স্বচ্ছতার আলো জ্বললেই ভ্রান্ত ধারণা আপনিই মিলিয়ে যায়।',
        hi: 'विवेक का प्रकाश जलते ही अज्ञानजनित भ्रम स्वाभाविक रूप से समाप्त हो जाता है।',
      },
      bhakti: {
        en: 'Grace meets your willingness inside your own heart, gently lighting one step at a time.',
        bn: 'আন্তরিক ইচ্ছাকে কৃপা নিজের হৃদয়ের ভেতরেই সাড়া দেয় এবং ধীরে ধীরে একটি একটি করে পথ আলোকিত করে।',
        hi: 'आपकी सच्ची इच्छा को अनुग्रह आपके भीतर ही मिलता है और एक-एक कदम को धीरे-धीरे प्रकाशित करता है।',
      },
    },
    topics: ['anxiety', 'purpose', 'grief'],
    keywords: ['lamp', 'light', 'darkness', 'ignorance', 'compassion', 'clarity', 'hope'],
  }),
  makeVerse({
    id: 'BG-10.20',
    chapter: 10,
    verse: 20,
    sanskrit: 'अहमात्मा गुडाकेश सर्वभूताशयस्थितः । अहमादिश्च मध्यं च भूतानामन्त एव च ॥',
    transliteration: 'aham ātmā guḍākeśa sarva-bhūtāśaya-sthitaḥ | aham ādiś ca madhyaṁ ca bhūtānām anta eva ca ||',
    translation: {
      en: 'I am the inner Self, O conqueror of sleep, seated within the hearts of all beings; I am the beginning, the middle, and the end of all beings.',
      bn: 'হে গুড়াকেশ, আমিই সকল জীবের হৃদয়ে অবস্থিত আত্মা; এবং সকল প্রাণের আদি, মধ্য ও অন্তও আমিই।',
      hi: 'हे गुडाकेश! मैं ही समस्त प्राणियों के हृदय में स्थित सबकी आत्मा हूँ, और सम्पूर्ण प्राणियों का आदि, मध्य तथा अंत भी मैं ही हूँ।',
    },
    context: {
      en: 'Before naming examples of excellence in nature and life, Krishna first anchors the ultimate truth inside every living heart.',
      bn: 'প্রকৃতি ও জীবনের নানা মহৎ প্রকাশের নাম বলার আগে শ্রীকৃষ্ণ প্রথমেই মূল সত্যটি প্রতিষ্ঠা করেন—প্রতিটি প্রাণের হৃদয়ে অবস্থান।',
      hi: 'प्रकृति और जीवन की विभूतियों के उदाहरण देने से पहले श्रीकृष्ण मूल सत्य को हर प्राणी के हृदय में स्थापित करते हैं।',
    },
    whyThisVerse: {
      en: 'It affirms belonging and inner worth: the deepest steadiness is not distant—it resides right within.',
      bn: 'এটি আত্মমর্যাদা ও আপনত্বের আশ্বাস দেয়—গভীরতম স্থিরতা দূরে কোথাও নয়, নিজের ভেতরেই রয়েছে।',
      hi: 'यह गहरे अपनेपन और सम्मान का बोध देता है—परम स्थिरता कहीं दूर नहीं, आपके भीतर ही स्थित है।',
    },
    whatItDoesNotMean: {
      en: 'It does not imply personal arrogance; the same presence lives equally in every other person’s heart too.',
      bn: 'এর অর্থ ব্যক্তিগত অহংকার নয়; একই উপস্থিতি প্রতিটি অন্য মানুষের হৃদয়েও সমানভাবে বিরাজমান।',
      hi: 'इसका अर्थ व्यक्तिगत अहंकार नहीं है; यही उपस्थिति हर दूसरे प्राणी के हृदय में भी समान रूप से विराजमान है।',
    },
    interpretations: {
      modern: {
        en: 'Every life stage—beginning, middle, and ending—belongs to your full story. Pause inward when the outside world grows noisy.',
        bn: 'শুরু, মধ্য ও শেষ—জীবনের প্রতিটি পর্যায়ই আপনার পূর্ণ গল্পের অংশ। বাইরে কোলাহল বাড়লে একটু অন্তর্মুখী হোন।',
        hi: 'आरंभ, मध्य और अंत—हर चरण आपकी पूरी यात्रा का भाग है। बाहर शोर बढ़े तो कुछ पल भीतर लौटें।',
      },
      advaita: {
        en: 'One conscious Self quietly underlies the birth, duration, and passing of every form.',
        bn: 'একই চৈতন্যময় আত্মা প্রতিটি রূপের জন্ম, স্থিতি ও লয়ের নেপথ্যে নীরবে বিদ্যমান।',
        hi: 'एक ही चैतन्य हर रूप की उत्पत्ति, स्थिति और विलय के मूल में शांत स्थित रहता है।',
      },
      bhakti: {
        en: 'You are never truly abandoned; the closest friend dwells quietly within your own heart.',
        bn: 'আপনি কখনোই একা বা পরিত্যক্ত নন—সবচেয়ে কাছের আশ্রয় নিজের হৃদয়েই নীরবে আছেন।',
        hi: 'आप कभी सच में अकेले नहीं हैं—सबसे आत्मीय संबल आपके ही हृदय में शांत बसता है।',
      },
    },
    topics: ['purpose', 'grief', 'relationships'],
    keywords: ['inner self', 'heart', 'beginning', 'middle', 'end', 'belonging', 'presence'],
  }),
  makeVerse({
    id: 'BG-10.41',
    chapter: 10,
    verse: 41,
    sanskrit: 'यद्यद्विभूतिमत्सत्त्वं श्रीमदूर्जितमेव वा । तत्तदेवावगच्छ त्वं मम तेजोंऽशसम्भवम् ॥',
    transliteration: 'yad yad vibhūtimat sattvaṁ śrīmad ūrjitam eva vā | tat tad evāvagaccha tvaṁ mama tejo-’ṁśa-sambhavam ||',
    translation: {
      en: 'Whatever being or thing shines with greatness, beauty, prosperity, or strength—know that it springs from a spark of My splendor.',
      bn: 'যা কিছু মহিমান্বিত, সৌন্দর্যময়, সমৃদ্ধ বা শক্তিমান বলে দেখা যায়, জেনে রাখো তা সবই আমার তেজেরই একটি অংশ থেকে উদ্ভূত।',
      hi: 'जो कोई भी प्राणी या वस्तु ऐश्वर्य, सौंदर्य, कान्ति या शक्ति से युक्त है, उसे तुम मेरे ही तेज के अंश से उत्पन्न जानो।',
    },
    context: {
      en: 'After listing dozens of vivid symbols of wonder in Chapter 10, Krishna closes with one generous rule for recognizing excellence everywhere.',
      bn: 'দশম অধ্যায়ে বিস্ময় ও মহত্বের বহু উদাহরণের পর শ্রীকৃষ্ণ সর্বত্র সৌন্দর্য ও উৎকর্ষকে চেনার একটি সহজ সূত্র দেন।',
      hi: 'दसवें अध्याय में अनेक उदाहरण देने के बाद श्रीकृष्ण सर्वत्र उत्कृष्टता और सौंदर्य को पहचानने का सरल सूत्र देते हैं।',
    },
    whyThisVerse: {
      en: 'It turns envy into awe: whenever you admire real beauty, courage, or mastery, appreciate the shared spark behind it.',
      bn: 'এটি ঈর্ষাকে বিস্ময়ে বদলে দেয়—যেখানেই সৌন্দর্য, সাহস বা দক্ষতা দেখবেন, তার পেছনের অভিন্ন আলোককণাটিকে সম্মান জানান।',
      hi: 'यह ईर्ष्या को विस्मय और सराहना में बदलता है—जहाँ भी उत्कृष्टता दिखे, उसके पीछे की साझा शक्ति को नमन करें।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean worshipping wealth, power, or status blindly; it honors wholesome vitality and quiet beauty.',
      bn: 'এর অর্থ ধন বা ক্ষমতার অন্ধ পূজা নয়; বরং সুস্থ প্রাণশক্তি, সততা ও প্রকৃত সৌন্দর্যকে সম্মান জানানো।',
      hi: 'इसका अर्थ धन या सत्ता की अंधी पूजा नहीं है; यह सकारात्मक ऊर्जा, सौंदर्य और सद्गुण का सम्मान सिखाता है।',
    },
    interpretations: {
      modern: {
        en: 'Replace comparison with appreciation. Celebrating excellence in others expands your own vision instead of shrinking it.',
        bn: 'তুলনার বদলে প্রশংসা করুন। অন্যের উৎকর্ষকে সম্মান জানালে নিজের মনও প্রসারিত হয়।',
        hi: 'तुलना को सराहना से बदलें। दूसरों की उत्कृष्टता का सम्मान आपकी अपनी दृष्टि को बड़ा करता है।',
      },
      advaita: {
        en: 'Every spark of brilliance mirrors the same undivided radiance.',
        bn: 'প্রতিটি উজ্জ্বল গুণ ও সৌন্দর্য একই অখণ্ড আলোরই প্রতিফলন।',
        hi: 'हर चमकता सद्गुण और सौंदर्य उसी एक अखंड प्रकाश का प्रतिबिंब है।',
      },
      bhakti: {
        en: 'Wonder at a sunset, a kind act, or a clear mind becomes a natural moment of prayer.',
        bn: 'সূর্যাস্ত, একটি দয়ার কাজ বা শান্ত মন—প্রতিটি বিস্ময়ই তখন সহজ প্রার্থনায় পরিণত হয়।',
        hi: 'सूर्यास्त, किसी दयापूर्ण कार्य या शांत मन को देखकर जागा विस्मय सहज प्रार्थना बन जाता है।',
      },
    },
    topics: ['purpose', 'relationships', 'work'],
    keywords: ['excellence', 'beauty', 'awe', 'strength', 'envy', 'appreciation', 'spark'],
  }),
  makeVerse({
    id: 'BG-11.32',
    chapter: 11,
    verse: 32,
    sanskrit: 'कालोऽस्मि लोकक्षयकृत्प्रवृद्धो लोकान्समाहर्तुमिह प्रवृत्तः । ऋतेऽपि त्वां न भविष्यन्ति सर्वे येऽवस्थिताः प्रत्यनीकेषु योधाः ॥',
    transliteration: 'kālo ’smi loka-kṣaya-kṛt pravṛddho lokān samāhartum iha pravṛttaḥ | ṛte ’pi tvāṁ na bhaviṣyanti sarve ye ’vasthitāḥ pratyanīkeṣu yodhāḥ ||',
    translation: {
      en: 'I am Time, the great destroyer of worlds, arisen here to destroy all people. Even without you, all the warriors arrayed in opposing armies shall cease to be.',
      bn: 'আমি কাল, লোকক্ষয়কারী মহান, এখানে সবাইকে নষ্ট করতে উদ্যত। তুমি ছাড়াও যোদ্ধারা—যারা প্রতিপক্ষে দাঁড়িয়ে আছে—সবাই লুপ্ত হবে।',
      hi: 'मैं लोकों का नाश करने वाला प्रवृद्ध काल हूँ और इस समय इन लोकों का संहार करने में प्रवृत्त हूँ। जो प्रतिपक्षियों की सेना में स्थित योद्धा हैं, वे सब तुम्हारे बिना भी नहीं रहेंगे।',
    },
    context: {
      en: 'Overwhelmed by the vast cosmic vision revealed in Chapter 11, Arjuna asks who this immense presence is. Krishna replies as Time, placing individual anxiety inside a far larger horizon.',
      bn: 'একাদশ অধ্যায়ে বিশাল বিশ্বরূপ দেখে বিস্মিত অর্জুন জানতে চান এই মহাশক্তি কে। উত্তরে শ্রীকৃষ্ণ নিজেকে কালরূপে পরিচয় দিয়ে ব্যক্তিগত ভয়কে বৃহৎ পরিসরে স্থাপন করেন।',
      hi: 'ग्यारहवें अध्याय के विराट स्वरूप को देखकर विस्मित अर्जुन उसका परिचय पूछते हैं। श्रीकृष्ण स्वयं को काल बताकर व्यक्तिगत चिंता को व्यापक दृष्टिकोण में रखते हैं।',
    },
    whyThisVerse: {
      en: 'It softens the burden of feeling solely responsible for controlling every outcome beyond your human reach.',
      bn: 'সব কিছু একা নিয়ন্ত্রণ করার অসহনীয় ভারকে এটি হালকা করে, নিজের সীমা মেনে শান্তভাবে এগিয়ে যেতে সাহায্য করে।',
      hi: 'यह हर परिणाम को अकेले नियंत्रित करने का भारी तनाव हल्का करता है और समय के व्यापक प्रवाह को समझने की दृष्टि देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not promote fatalism, apathy, or harm; it frees you from the illusion of absolute control so you act responsibly.',
      bn: 'এর অর্থ ভাগ্যবাদ, উদাসীনতা বা ক্ষতিকে সমর্থন নয়; বরং পূর্ণ নিয়ন্ত্রণের ভ্রম থেকে মুক্ত হয়ে দায়িত্বশীল কাজ করা।',
      hi: 'इसका अर्थ भाग्यवाद या उदासीनता नहीं है; यह पूर्ण नियंत्रण के भ्रम से मुक्त होकर जिम्मेदारी से कार्य करने की प्रेरणा है।',
    },
    interpretations: {
      modern: {
        en: 'Time is the true arbiter. Act with urgency but without delusion that you are irreplaceable.',
        bn: 'কালই প্রকৃত বিচারক। দ্রুত কাজ করো, কিন্তু "আমি ছাড়া হবে না" এই ভ্রম ছাড়া।',
        hi: 'समय ही सबसे बड़ा निर्णायक है। तत्परता से काम करें, पर इस भ्रम के बिना कि सब कुछ केवल आप पर ही टिका है।',
      },
      advaita: {
        en: 'The universal form reveals that you are part of a vast process, not its author.',
        bn: 'বিশ্বরূপ দেখায় তুমি এক বিশাল প্রক্রিয়ার অংশ, তার রচয়িতা নও।',
        hi: 'यह व्यापक दृष्टि दर्शाती है कि हम एक विशाल प्रक्रिया का हिस्सा हैं, उसके अकेले रचयिता नहीं।',
      },
      bhakti: {
        en: 'Seeing the cosmic scale, surrender your need to control. Awe is the beginning of devotion.',
        bn: 'মহাবিশ্ব-মহিমা দেখে নিয়ন্ত্রণ-চাহিদা সমর্পণ করো। বিস্ময়ই ভক্তির শুরু।',
        hi: 'इस अनंत विस्तार को देखकर नियंत्रण की जिद छोड़ें; विनम्र विस्मय ही गहरी आस्था की शुरुआत है।',
      },
    },
    topics: ['anxiety', 'grief', 'purpose'],
    keywords: ['time', 'impermanence', 'control', 'perspective', 'awe', 'change', 'scale', 'surrender'],
  }),
  makeVerse({
    id: 'BG-12.13',
    chapter: 12,
    verse: 13,
    sanskrit: 'अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च । निर्ममो निरहङ्कारः समदुःखसुखः क्षमी ॥',
    transliteration: 'Adveṣṭā sarva-bhūtānāṁ maitraḥ karuṇa eva ca | Nirmamo nirahaṅkāraḥ sama-duḥkha-sukhaḥ kṣamī ||',
    translation: {
      en: 'Free from malice toward all beings, friendly and compassionate, without possessiveness or ego, balanced in pain and pleasure, and ever forgiving.',
      bn: 'যিনি কারও প্রতি বিদ্বেষ পোষণ করেন না, সকলের প্রতি মৈত্রীপরায়ণ ও করুণাময়, অহংকার ও মমত্বমুক্ত, সুখ-দুঃখে সমান এবং ক্ষমাশীল।',
      hi: 'जो सभी प्राणियों के प्रति द्वेषरहित, मैत्रीपूर्ण और करुणावान है, अहंकार और आसक्ति से मुक्त है, सुख-दुख में समान और क्षमाशील है।',
    },
    context: {
      en: 'Arjuna asks what qualities define true spiritual maturity. Instead of listing rituals, Krishna describes everyday kindness, humility, and forgiveness.',
      bn: 'প্রকৃত পরিপক্ব মানুষের গুণ কী—অর্জুনের এই প্রশ্নের উত্তরে শ্রীকৃষ্ণ আচার-অনুষ্ঠানের বদলে প্রতিদিনের মৈত্রী, বিনয় ও ক্ষমার কথা বলেন।',
      hi: 'अर्जुन पूछते हैं कि सच्ची परिपक्वता के गुण क्या हैं। श्रीकृष्ण बाहरी कर्मकांड की बजाय मैत्री, करुणा, विनम्रता और क्षमा को रखते हैं।',
    },
    whyThisVerse: {
      en: 'Directly supports hard relationship decisions, forgiveness, and letting go of ego or bitterness.',
      bn: 'জটিল সম্পর্ক, ক্ষমাশীলতা এবং অহংকার বা তিক্ততা ছাড়ার ক্ষেত্রে এটি সরাসরি পথপ্রদর্শক।',
      hi: 'कठिन रिश्तों, क्षमा करने और अहंकार या कड़वाहट छोड़ने के समय यह सीधे मार्गदर्शन देता है।',
    },
    whatItDoesNotMean: {
      en: 'Forgiving does not mean excusing ongoing mistreatment or staying unprotected in harmful dynamics.',
      bn: 'ক্ষমা মানে বারবার চলা অন্যায় মেনে নেওয়া বা ক্ষতিকর সম্পর্কে অরক্ষিত অবস্থায় থেকে যাওয়া নয়।',
      hi: 'क्षमा का अर्थ लगातार होने वाले अन्याय को स्वीकार करना या स्वयं को असुरक्षित रखना नहीं है।',
    },
    interpretations: {
      modern: {
        en: 'Firmness and kindness can coexist. Release resentment for your own peace while keeping clear boundaries.',
        bn: 'দৃঢ়তা ও দয়া একসাথে থাকতে পারে। স্পষ্ট সীমারেখা রেখেও নিজের শান্তির জন্য বিদ্বেষ ছেড়ে দিন।',
        hi: 'दृढ़ता और करुणा साथ रह सकती हैं। स्पष्ट सीमाएँ रखते हुए भी अपनी शांति के लिए द्वेष छोड़ें।',
      },
      advaita: {
        en: 'Recognizing shared humanity softens ego-driven defensiveness and makes compassion natural.',
        bn: 'সবার মাঝে একই মানবিকতা দেখতে পেলে অহংকার কমে এবং সহমর্মিতা স্বাভাবিক হয়ে ওঠে।',
        hi: 'सभी में समान मानवता देखने से अहंकार घटता है और करुणा सहज बन जाती है।',
      },
      bhakti: {
        en: 'Compassion and forgiveness are lived devotion—offering warmth even where perfection is absent.',
        bn: 'করুণা ও ক্ষমাই জীবন্ত নিষ্ঠা—অপূর্ণতার মাঝেও আন্তরিকতা ও স্নিগ্ধতা ধরে রাখা।',
        hi: 'करुणा और क्षमा ही जीवित भक्ति हैं—अपूर्णताओं के बीच भी सौम्यता बनाए रखना।',
      },
    },
    topics: ['relationships', 'anger', 'self_control'],
    keywords: ['forgiveness', 'forgive', 'ego', 'relationship', 'kindness', 'compassion', 'friend', 'malice', 'hard'],
  }),
  makeVerse({
    id: 'BG-12.15',
    chapter: 12,
    verse: 15,
    sanskrit: 'यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः । हर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः ॥',
    transliteration: 'Yasmān nodvijate loko lokān nodvijate ca yaḥ | Harṣāmarṣa-bhayodvegair mukto yaḥ sa ca me priyaḥ ||',
    translation: {
      en: 'One by whom the world is not agitated, and who is not agitated by the world—free from volatile excitement, resentment, fear, and anxiety—is deeply dear.',
      bn: 'যাঁর দ্বারা অন্য মানুষ উত্তেজিত বা আহত হয় না, এবং যিনি নিজেও অন্যের আচরণে অস্থির হয়ে পড়েন না—অতিরিক্ত উচ্ছ্বাস, বিদ্বেষ, ভয় ও উদ্বেগ থেকে মুক্ত—তিনিই প্রিয়।',
      hi: 'जिससे संसार व्यथित नहीं होता और जो संसार से व्यथित नहीं होता—जो हर्ष, ईर्ष्या, भय और उद्वेग से मुक्त है—वह मुझे प्रिय है।',
    },
    context: {
      en: 'Continuing Chapter 12’s description of calm character, Krishna links personal peace with the gentle impact we have on others.',
      bn: 'দ্বাদশ অধ্যায়ে শান্ত চরিত্রের বর্ণনায় শ্রীকৃষ্ণ নিজের শান্তির সাথে অন্যের ওপর আমাদের আচরণের প্রভাবকে যুক্ত করেন।',
      hi: 'बारहवें अध्याय में शांत स्वभाव का वर्णन करते हुए श्रीकृष्ण भीतरी शांति को दूसरों पर पड़ने वाले प्रभाव से जोड़ते हैं।',
    },
    whyThisVerse: {
      en: 'Offers a clear ethical test for difficult conversations: speak so you do not needlessly provoke fear, and stay grounded when provoked.',
      bn: 'কঠিন কথোপকথনের জন্য একটি চমৎকার মানদণ্ড দেয়: এমনভাবে বলুন যাতে অকারণে ভয় না জাগে, এবং কেউ উসকালেও স্থির থাকুন।',
      hi: 'कठिन संवाद के लिए स्पष्ट कसौटी देता है: ऐसे बोलें कि अनावश्यक भय न फैले, और उकसावे में भी शांत रहें।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean avoiding honest feedback just to keep artificial peace.',
      bn: 'এর অর্থ কৃত্রিম শান্তি বজায় রাখতে সৎ ও প্রয়োজনীয় মতামত এড়িয়ে যাওয়া নয়।',
      hi: 'इसका अर्थ दिखावटी शांति के लिए सच्ची और ज़रूरी बात कहने से बचना नहीं है।',
    },
    interpretations: {
      modern: {
        en: 'Before sending a heated reply, ask: will this reduce agitation or add to it?',
        bn: 'উত্তেজিত অবস্থায় কোনো বার্তা পাঠানোর আগে ভাবুন: এটি কি অস্থিরতা কমাবে নাকি আরও বাড়াবে?',
        hi: 'किसी तीखी प्रतिक्रिया को भेजने से पहले पूछें: क्या यह तनाव कम करेगी या बढ़ाएगी?',
      },
      advaita: {
        en: 'Emotional freedom works both ways—not creating unnecessary distress and not handing away your inner steadiness.',
        bn: 'মানসিক স্বাধীনতা দুই দিকেই কাজ করে—অন্যকে অকারণে কষ্ট না দেওয়া এবং নিজের স্থিরতা অন্যের হাতে ছেড়ে না দেওয়া।',
        hi: 'मानसिक स्वतंत्रता दोतरफ़ा है—किसी को व्यर्थ दुख न देना और अपनी शांति दूसरों के हाथ न सौंपना।',
      },
      bhakti: {
        en: 'A non-reactive presence becomes a quiet refuge for family, colleagues, and friends.',
        bn: 'অ-প্রতিক্রিয়াশীল শান্ত উপস্থিতি পরিবার, সহকর্মী ও বন্ধুদের জন্য এক নীরব আশ্রয় হয়ে ওঠে।',
        hi: 'शांत और संतुलित उपस्थिति परिवार, मित्रों और सहकर्मियों के लिए एक आश्रय बन जाती है।',
      },
    },
    topics: ['relationships', 'anger', 'anxiety'],
    keywords: ['calm', 'relationship', 'agitated', 'fear', 'anxious', 'ego', 'communication', 'boundary', 'peace'],
  }),
  makeVerse({
    id: 'BG-13.2',
    chapter: 13,
    verse: 2,
    sanskrit: 'क्षेत्रज्ञं चापि मां विद्धि सर्वक्षेत्रेषु भारत । क्षेत्रक्षेत्रज्ञयोर्ज्ञानं यत्तज्ज्ञानं मतं मम ॥',
    transliteration: 'kṣetrajñaṁ cāpi māṁ viddhi sarva-kṣetreṣu bhārata | kṣetra-kṣetrajñayor jñānaṁ yat taj jñānaṁ mataṁ mama ||',
    translation: {
      en: 'Know Me also to be the Knower within all fields, O Bharata. True knowledge, in My view, is understanding both the field and its Knower.',
      bn: 'হে ভারত, সকল ক্ষেত্রে (শরীর-মনের জগতে) আমাকেই ক্ষেত্রজ্ঞ (সচেতন জ্ঞাতা) হিসেবে জানো। আমার মতে ক্ষেত্র এবং ক্ষেত্রজ্ঞ—এই উভয়ের যথার্থ জ্ঞানই প্রকৃত জ্ঞান।',
      hi: 'हे भारत! तुम समस्त क्षेत्रों (शरीर और मन) में क्षेत्रज्ञ मुझे ही जानो। क्षेत्र और क्षेत्रज्ञ दोनों का जो यथार्थ ज्ञान है, वही मेरे मत में वास्तविक ज्ञान है।',
    },
    context: {
      en: 'Having defined the body-mind as the ‘field’ (kshetra) and awareness as its ‘knower’ (kshetrajna) in the opening verse, Krishna identifies real wisdom as understanding both together.',
      bn: 'প্রথম শ্লোকে দেহ-মনকে ‘ক্ষেত্র’ ও সচেতন জ্ঞাতাকে ‘ক্ষেত্রজ্ঞ’ বলে চিহ্নিত করার পর শ্রীকৃষ্ণ বলেন—এই দুটির যথার্থ উপলব্ধিই প্রকৃত জ্ঞান।',
      hi: 'पहले श्लोक में शरीर-मन को ‘क्षेत्र’ और जानने वाले को ‘क्षेत्रज्ञ’ बताने के बाद श्रीकृष्ण दोनों की समग्र समझ को वास्तविक ज्ञान कहते हैं।',
    },
    whyThisVerse: {
      en: 'It gives a crisp mental model for self-awareness: separating the thoughts/events passing through you from the calm observer noticing them.',
      bn: 'আত্মসচেতনতার এক পরিষ্কার মডেল এটি দেয়—আপনার মধ্য দিয়ে বয়ে যাওয়া চিন্তা বা পরিস্থিতিকে এবং তার শান্ত সাক্ষীকে আলাদা করে দেখা।',
      hi: 'यह आत्म-जागरूकता का स्पष्ट सूत्र देता है—बदलते विचारों और उन्हें देखने वाले शांत साक्षी के बीच भेद समझना।',
    },
    whatItDoesNotMean: {
      en: 'It does not dismiss the body’s practical needs; understanding both ‘field’ and ‘knower’ honors physical reality alongside awareness.',
      bn: 'এটি শরীরের বাস্তব প্রয়োজনকে অবজ্ঞা করে না; ক্ষেত্র ও ক্ষেত্রজ্ঞ উভয়কে বোঝা মানে বাস্তবতা ও সচেতনতা—দুটিকেই সম্মান দেওয়া।',
      hi: 'यह शरीर की वास्तविक ज़रूरतों को नहीं नकारता; दोनों का ज्ञान भौतिक दायित्व और चेतना दोनों का सम्मान करता है।',
    },
    interpretations: {
      modern: {
        en: 'You are not the anxious thought or the messy mood—you are the awareness able to notice, question, and guide it.',
        bn: 'আপনি অস্থির চিন্তা বা ভারী মেজাজটি নন—আপনি সেই সচেতনতা যা তা লক্ষ্য করতে ও সঠিক পথে চালাতে পারে।',
        hi: 'आप कोई बेचैन विचार या क्षणिक मूड नहीं हैं—आप वह जागरूकता हैं जो उसे देखकर दिशा दे सकती है।',
      },
      advaita: {
        en: 'The changing field is known objectively; the witnessing Knower stays one and undivided across all bodies.',
        bn: 'পরিবর্তনশীল ক্ষেত্র হলো দৃশ্য; আর সাক্ষী ক্ষেত্রজ্ঞ সকল দেহে এক ও অখণ্ড।',
        hi: 'बदलता क्षेत्र दृश्य है और जानने वाला साक्षी सभी शरीरों में एक और अखंड है।',
      },
      bhakti: {
        en: 'Recognizing the divine Knower in every heart deepens reverence for yourself and for others.',
        bn: 'প্রতিটি হৃদয়ে এক চিরন্তন জ্ঞাতার উপস্থিতি অনুভব করলে নিজের ও অন্যের প্রতি শ্রদ্ধা গভীর হয়।',
        hi: 'हर हृदय में दिव्य साक्षी की उपस्थिति पहचानने से स्वयं और दूसरों के प्रति आदर बढ़ता है।',
      },
    },
    topics: ['self_control', 'purpose', 'anxiety'],
    keywords: ['awareness', 'observer', 'field', 'knower', 'witness', 'mind', 'self-knowledge'],
  }),
  makeVerse({
    id: 'BG-13.8',
    chapter: 13,
    verse: 8,
    sanskrit: 'इन्द्रियार्थेषु वैराग्यमनहंकार एव च । जन्ममृत्युजराव्याधिदुःखदोषानुदर्शनम् ॥',
    transliteration: 'indriyārtheṣu vairāgyam anahaṅkāra eva ca | janma-mṛtyu-jarā-vyādhi-duḥkha-doṣānudarśanam ||',
    translation: {
      en: 'Detachment from sense-objects, freedom from egoism, and honest reflection on the limitations of birth, death, old age, illness, and sorrow—these are qualities of wisdom.',
      bn: 'ইন্দ্রিয়ের ভোগ্যবিষয়ে বৈরাগ্য, অহংকারহীনতা এবং জন্ম, মৃত্যু, বার্ধক্য, ব্যাধি ও দুঃখের সীমাবদ্ধতাকে সৎভাবে উপলব্ধি করা—এসবই প্রকৃত জ্ঞানের লক্ষণ।',
      hi: 'इन्द्रियों के विषयों के प्रति वैराग्य, अहंकार का अभाव तथा जन्म, मृत्यु, वृद्धावस्था, रोग और दुख की सीमाओं का यथार्थ अवलोकन — ये ज्ञान के लक्षण हैं।',
    },
    context: {
      en: 'Listing the practical inner traits of genuine wisdom in Chapter 13 (standard 700-verse numbering), Krishna links clear seeing with humility and sober realism.',
      bn: 'ত্রয়োদশ অধ্যায়ে প্রকৃত জ্ঞানের ব্যবহারিক গুণাবলি বর্ণনা করতে গিয়ে শ্রীকৃষ্ণ স্পষ্ট দৃষ্টিকে বিনয় ও সংযত বাস্তববোধের সাথে যুক্ত করেন।',
      hi: 'तेरहवें अध्याय में वास्तविक ज्ञान के व्यावहारिक लक्षण बताते हुए श्रीकृष्ण स्पष्ट दृष्टि को विनम्रता और यथार्थबोध से जोड़ते हैं।',
    },
    whyThisVerse: {
      en: 'It defines maturity not as pretending life is always easy, but staying humble and unhooked from compulsive craving amid real fragility.',
      bn: 'পরিপক্বতা মানে জীবন সবসময় সহজ ভাবার ভান নয়; বরং বাস্তব সীমাবদ্ধতার মাঝেও বিনয়ী ও আসক্তিমুক্ত থাকা।',
      hi: 'परिपक्वता जीवन को सदा आसान मान लेने में नहीं, बल्कि वास्तविक नश्वरता के बीच विनम्र और संयमित रहने में है।',
    },
    whatItDoesNotMean: {
      en: 'It is not gloomy pessimism or hating life; seeing fragility clearly sparks compassion, gratitude, and wiser priorities.',
      bn: 'এটি হতাশাবাদ বা জীবনের প্রতি বিরাগ নয়; ভঙ্গুরতাকে স্পষ্টভাবে দেখলে বরং সহমর্মিতা, কৃতজ্ঞতা ও সঠিক অগ্রাধিকার জন্ম নেয়।',
      hi: 'यह निराशावाद नहीं है; जीवन की नश्वरता की समझ से करुणा, कृतज्ञता और सही प्राथमिकताएँ विकसित होती हैं।',
    },
    interpretations: {
      modern: {
        en: 'Remembering health and time are finite cuts through petty ego battles and pulls attention back to what genuinely matters.',
        bn: 'সময় ও স্বাস্থ্য সীমিত—এই সৎ উপলব্ধি তুচ্ছ অহংকারের লড়াই কমিয়ে আসল গুরুত্বপূর্ণ বিষয়ে মন ফিরিয়ে আনে।',
        hi: 'समय और स्वास्थ्य सीमित हैं—यह यथार्थ छोटे अहंकारों को हटाकर वास्तव में ज़रूरी बातों पर ध्यान लौटाता है।',
      },
      advaita: {
        en: 'Honest dispassion (vairagya) loosens blind grasping so clear Self-knowledge can stay steady.',
        bn: 'সৎ বৈরাগ্য অন্ধ আঁকড়ে ধরাকে শিথিল করে, ফলে স্পষ্ট আত্মজ্ঞান স্থির থাকতে পারে।',
        hi: 'सच्चा वैराग्य अंधी पकड़ को ढीला करता है, जिससे स्पष्ट आत्मज्ञान स्थिर बना रहता है।',
      },
      bhakti: {
        en: 'Recognizing our limits naturally softens pride and opens the heart to empathy and prayer.',
        bn: 'নিজের সীমাবদ্ধতা বোঝা অহংকারকে নরম করে এবং হৃদয়ে সহমর্মিতা ও প্রার্থনার জায়গা তৈরি করে।',
        hi: 'अपनी सीमाओं का बोध अभिमान घटाता है और हृदय में करुणा व विनम्र प्रार्थना जगाता है।',
      },
    },
    topics: ['self_control', 'grief', 'purpose'],
    keywords: ['humility', 'detachment', 'ego', 'realism', 'aging', 'priorities', 'mortality'],
  }),
  makeVerse({
    id: 'BG-13.13',
    chapter: 13,
    verse: 13,
    sanskrit: 'सर्वतः पाणिपादं तत्सर्वतोऽक्षिशिरोमुखम् । सर्वतः श्रुतिमल्लोके सर्वमावृत्य तिष्ठति ॥',
    transliteration: 'sarvataḥ pāṇi-pādaṁ tat sarvato-’kṣi-śiro-mukham | sarvataḥ śrutimal loke sarvam āvṛtya tiṣṭhati ||',
    translation: {
      en: 'With hands and feet everywhere, eyes, heads, and mouths everywhere, and ears everywhere, That pervades everything in the universe.',
      bn: 'সর্বত্র তাঁর হাত ও পা, সর্বত্র তাঁর চোখ, মাথা ও মুখ, এবং সর্বত্র তাঁর কান—এইভাবে তিনি জগতে সব কিছুকে ব্যাপ্ত করে বিরাজ করছেন।',
      hi: 'वह (ज्ञेय तत्त्व) सब ओर हाथ-पैर वाला, सब ओर नेत्र, सिर और मुख वाला तथा सब ओर कानों वाला है; वह इस जगत् में सबको व्याप्त करके स्थित है।',
    },
    context: {
      en: 'Describing what lies beneath all visible life, Krishna uses vivid poetic imagery to convey a living presence that sees, hears, and works everywhere.',
      bn: 'দৃশ্যমান জগতের গভীরে কী বিরাজ করছে তা বোঝাতে শ্রীকৃষ্ণ এক কাব্যিক উপমা ব্যবহার করেন—যিনি সর্বত্র দেখেন, শোনেন ও কাজ করেন।',
      hi: 'दृश्य जगत् के भीतर व्याप्त सत्य को समझाने के लिए श्रीकृष्ण एक काव्यमयी छवि देते हैं—जो हर जगह देखता, सुनता और कार्य करता है।',
    },
    whyThisVerse: {
      en: 'It invites deep integrity and empathy: every act of kindness—or harm—touches the same pervading life.',
      bn: 'এটি গভীর সততা ও সহমর্মিতার আহ্বান জানায়—প্রতিটি দয়ার কাজ কিংবা আঘাত একই সর্বব্যাপী প্রাণকে স্পর্শ করে।',
      hi: 'यह गहरी ईमानदारी और संवेदना सिखाता है—हर दयापूर्ण या हानिकारक कार्य उसी सर्वव्यापी जीवन को छूता है।',
    },
    whatItDoesNotMean: {
      en: 'It is poetic symbolic truth, not a reason for paranoid fear of being watched; it evokes reverence and care.',
      bn: 'এটি প্রতীকী ও কাব্যিক সত্য—ভীত হয়ে থাকার কারণ নয়, বরং শ্রদ্ধা ও যত্নশীল হওয়ার অনুপ্রেরণা।',
      hi: 'यह प्रतीकात्मक दर्शन है—डर पैदा करने के लिए नहीं, बल्कि सम्मान, सावधानी और करुणा जगाने के लिए है।',
    },
    interpretations: {
      modern: {
        en: 'Treat private integrity and public behavior as one. How you speak and act when no one famous is watching still shapes the world.',
        bn: 'আড়ালের সততা ও প্রকাশ্য আচরণকে একই রাখুন। কেউ না দেখলেও আপনার কথা ও কাজ জগতের ওপর প্রভাব ফেলে।',
        hi: 'निजी ईमानदारी और सार्वजनिक व्यवहार को एक रखें; कोई न देख रहा हो तब भी आपके आचरण का वास्तविक असर होता है।',
      },
      advaita: {
        en: 'All eyes that see and all hands that help express one seamless, all-pervading consciousness.',
        bn: 'যত চোখ দেখে আর যত হাত সাহায্য করে, সবই একই অখণ্ড ও সর্বব্যাপী চৈতন্যের প্রকাশ।',
        hi: 'सभी देखने वाली आँखें और मदद करने वाले हाथ एक ही अखंड, सर्वव्यापी चैतन्य की अभिव्यक्ति हैं।',
      },
      bhakti: {
        en: 'Serving a person in need with open hands is literally offering care to the omnipresent Divine.',
        bn: 'কোনো অসহায় মানুষের সেবা করা মানেই সর্বব্যাপী পরম সত্তার প্রতি আন্তরিক যত্ন নিবেদন।',
        hi: 'किसी जरूरतमंद की सहायता करना सर्वव्यापी परमात्मा की ही प्रत्यक्ष सेवा है।',
      },
    },
    topics: ['relationships', 'duty', 'purpose'],
    keywords: ['omnipresent', 'integrity', 'empathy', 'service', 'unity', 'pervading', 'conscience'],
  }),
  makeVerse({
    id: 'BG-13.22',
    chapter: 13,
    verse: 22,
    sanskrit: 'उपद्रष्टानुमन्ता च भर्ता भोक्ता महेश्वरः । परमात्मेति चाप्युक्तो देहेऽस्मिन्पुरुषः परः ॥',
    transliteration: 'upadraṣṭānumantā ca bhartā bhoktā maheśvaraḥ | paramātmeti cāpy ukto dehe ’smin puruṣaḥ paraḥ ||',
    translation: {
      en: 'The supreme Being dwelling in this body is spoken of as the Witness, the Permitter, the Sustainer, the Experiencer, the great Lord, and the highest Self.',
      bn: 'এই দেহে অবস্থিত পরম পুরুষকে উপদ্রষ্টা (সাক্ষী), অনুমন্তা, ভর্তা, ভোক্তা, মহেশ্বর এবং পরমাত্মাও বলা হয়ে থাকে।',
      hi: 'इस देह में स्थित वह परम पुरुष ही उपद्रष्टा (साक्षी), अनुमन्ता, भरण-पोषण करने वाला, भोक्ता, महेश्वर और परमात्मा कहा जाता है।',
    },
    context: {
      en: 'Clarifying how the deepest consciousness relates to everyday bodily life, Krishna names its gentle, sustaining roles within each person.',
      bn: 'দৈনন্দিন দেহ-মনের জীবনের সাথে গভীরতম চৈতন্যের সম্পর্ক স্পষ্ট করতে গিয়ে শ্রীকৃষ্ণ প্রতিটি মানুষের ভেতরে তার ধারণকারী ভূমিকাগুলো বর্ণনা করেন।',
      hi: 'दैनिक जीवन और गहरी चेतना का संबंध समझाते हुए श्रीकृष्ण हर मनुष्य के भीतर विद्यमान उसके शांत आधार का परिचय देते हैं।',
    },
    whyThisVerse: {
      en: 'It reminds us of an unshakeable witness and quiet support inside, even when outer circumstances feel chaotic.',
      bn: 'বাইরের পরিস্থিতি অস্থির হলেও ভেতরে যে এক অটল সাক্ষী ও নীরব অবলম্বন রয়েছে, তা এটি মনে করিয়ে দেয়।',
      hi: 'बाहरी हालात कितने भी अस्त-व्यस्त हों, भीतर एक अडिग साक्षी और शांत आधार हमेशा मौजूद रहता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not take away personal accountability for choices—‘witnessing’ invites clearer responsibility, not blame shifting.',
      bn: 'এটি ব্যক্তিগত সিদ্ধান্তের দায়িত্ব মুছে দেয় না; সাক্ষীভাবে থাকা বরং আরও স্পষ্ট দায়বদ্ধতা তৈরি করে।',
      hi: 'यह अपने निर्णयों की जिम्मेदारी नहीं हटाता; साक्षी भाव और अधिक स्पष्ट विवेक तथा उत्तरदायित्व देता है।',
    },
    interpretations: {
      modern: {
        en: 'Before reacting, step into the Witness seat. Quiet observation restores calm perspective and stronger self-command.',
        bn: 'প্রতিক্রিয়া জানানোর আগে সাক্ষীর আসনে বসুন। শান্ত পর্যবেক্ষণ মানসিক স্থিরতা ও আত্মনিয়ন্ত্রণ ফিরিয়ে আনে।',
        hi: 'प्रतिक्रिया देने से पहले साक्षी भाव में ठहरें। शांत अवलोकन तुरंत संतुलन और आत्मनियंत्रण लौटाता है।',
      },
      advaita: {
        en: 'The witnessing Self sustains experience silently without ever being bruised by passing events.',
        bn: 'সাক্ষী আত্মা নীরবে সকল অভিজ্ঞতাকে ধারণ করে, তবুও ক্ষণস্থায়ী ঘটনায় কখনো আহত হয় না।',
        hi: 'साक्षी चैतन्य चुपचाप हर अनुभव को थामे रहता है, पर बदलती घटनाओं से कभी आहत नहीं होता।',
      },
      bhakti: {
        en: 'You carry a steadfast guardian and patient friend within every breath you take.',
        bn: 'আপনার প্রতিটি শ্বাসের সাথেই এক অটল রক্ষক ও ধৈর্যশীল বন্ধু অন্তরে উপস্থিত রয়েছেন।',
        hi: 'आपकी हर श्वास के साथ एक स्थिर संरक्षक और धैर्यवान साथी भीतर मौजूद है।',
      },
    },
    topics: ['self_control', 'anxiety', 'purpose'],
    keywords: ['witness', 'sustainer', 'inner self', 'paramatma', 'calm', 'grounding', 'support'],
  }),
  makeVerse({
    id: 'BG-13.27',
    chapter: 13,
    verse: 27,
    sanskrit: 'समं सर्वेषु भूतेषु तिष्ठन्तं परमेश्वरम् । विनश्यत्स्वविनश्यन्तं यः पश्यति स पश्यति ॥',
    transliteration: 'samaṁ sarveṣu bhūteṣu tiṣṭhantaṁ parameśvaram | vinaśyatsv avinaśyantaṁ yaḥ paśyati sa paśyati ||',
    translation: {
      en: 'One who sees the Supreme Lord dwelling equally within all beings—the imperishable within the perishable—truly sees.',
      bn: 'যিনি সকল নশ্বর প্রাণের মধ্যে অবিনশ্বর পরমেশ্বরকে সমভাবে অবস্থান করতে দেখেন, তিনিই প্রকৃতভাবে দেখেন।',
      hi: 'जो मनुष्य समस्त नश्वर प्राणियों में अविनाशी परमेश्वर को समभाव से स्थित देखता है, वही वास्तव में सही देखता है।',
    },
    context: {
      en: 'One of the Gita’s brightest ethical peaks: Krishna defines ‘true vision’ not as seeing differences, but as recognizing equal enduring dignity in all.',
      bn: 'গীতার অন্যতম উজ্জ্বল নৈতিক শিখরে দাঁড়িয়ে শ্রীকৃষ্ণ ‘প্রকৃত দৃষ্টি’ বলতে বোঝান—ভেদাভেদ নয়, সকল প্রাণের মধ্যে সমান অবিনশ্বর মর্যাদা দেখা।',
      hi: 'गीता के सबसे उज्ज्वल नैतिक शिखर पर श्रीकृष्ण ‘सच्ची दृष्टि’ की परिभाषा देते हैं—सब नश्वर प्राणियों में एक अविनाशी समानता देखना।',
    },
    whyThisVerse: {
      en: 'It cuts cleanly through prejudice, comparison, and despair over impermanence in a single unforgettable line.',
      bn: 'একটি অবিস্মরণীয় শ্লোকেই এটি পক্ষপাত, তুলনা এবং ক্ষণস্থায়িত্বের হতাশা দূর করে দেয়।',
      hi: 'यह एक ही अद्भुत श्लोक में पक्षपात, तुलना और नश्वरता से जुड़ी निराशा को पार कर देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean ignoring harmful conduct or failing to protect safety; equal dignity goes hand-in-hand with wise boundaries.',
      bn: 'এর অর্থ ক্ষতিকর আচরণ মেনে নেওয়া বা নিরাপত্তা উপেক্ষা করা নয়; সমান মর্যাদা এবং বিচক্ষণ সীমারেখা একসাথেই চলে।',
      hi: 'इसका अर्थ अन्याय सहना या सुरक्षा छोड़ना नहीं है; समान सम्मान और विवेकपूर्ण सीमाएँ साथ चलती हैं।',
    },
    interpretations: {
      modern: {
        en: 'Notice both truths at once: situations and bodies change, yet human dignity and worth stay equal across everyone you meet.',
        bn: 'একসাথে দুটি সত্য মনে রাখুন—পরিস্থিতি ও সময় বদলায়, কিন্তু প্রতিটি মানুষের মর্যাদা সমান ও অটুট।',
        hi: 'दोनों सत्य साथ देखें—हालात और रूप बदलते हैं, पर हर व्यक्ति की मूल गरिमा और सम्मान समान है।',
      },
      advaita: {
        en: 'Seeing the changeless within the changing is the clearest possible definition of non-dual vision.',
        bn: 'পরিবর্তনশীলের মাঝে অপরিবর্তনীয়কে দেখা অদ্বৈত দৃষ্টির সবচেয়ে স্বচ্ছ পরিচয়।',
        hi: 'बदलते जगत में न बदलने वाले सत्य को देखना ही सच्चे समत्व और अद्वैत दर्शन का सार है।',
      },
      bhakti: {
        en: 'Meeting everyone with quiet tenderness honors the imperishable presence living in them.',
        bn: 'প্রতিটি মানুষের সাথে কোমল সম্মানে মিলিত হওয়া তাঁর অন্তরের অবিনশ্বর উপস্থিতিকেই শ্রদ্ধা জানানো।',
        hi: 'हर प्राणी से कोमल आदरपूर्वक मिलना उसके भीतर स्थित अविनाशी उपस्थिति का सम्मान करना है।',
      },
    },
    topics: ['relationships', 'grief', 'purpose'],
    keywords: ['equal vision', 'imperishable', 'dignity', 'respect', 'seeing', 'unity', 'compassion'],
  }),
  makeVerse({
    id: 'BG-14.5',
    chapter: 14,
    verse: 5,
    sanskrit: 'सत्त्वं रजस्तम इति गुणाः प्रकृतिसम्भवाः । निबध्नन्ति महाबाहो देहे देहिनमव्ययम् ॥',
    transliteration: 'sattvaṁ rajas tama iti guṇāḥ prakṛti-sambhavāḥ | nibadhnanti mahā-bāho dehe dehinam avyayam ||',
    translation: {
      en: 'Sattva, rajas and tamas — the qualities born of nature — bind the imperishable dweller in the body, O mighty-armed one.',
      bn: 'প্রকৃতি থেকে জন্ম নেওয়া সত্ত্ব, রজঃ ও তমঃ—এই গুণ তিনটি অক্ষয় দেহীর দেহে বন্ধন ঘটায়, হে মহাবাহু।',
      hi: 'हे महाबाहो! सत्त्व, रज और तम — ये प्रकृति से उत्पन्न तीनों गुण अविनाशी देही आत्मा को देह के साथ बाँध देते हैं।',
    },
    context: {
      en: 'Opening the analysis of the three qualities of nature (gunas), Krishna explains why our mind swings between calm clarity, restless drive, and heavy inertia.',
      bn: 'প্রকৃতির তিনটি গুণের ব্যাখ্যা শুরু করে শ্রীকৃষ্ণ বোঝান কেন আমাদের মন কখনো স্বচ্ছ ও শান্ত, কখনো অস্থির, আবার কখনো জড়তায় ভরে ওঠে।',
      hi: 'प्रकृति के तीन गुणों की चर्चा आरंभ करते हुए श्रीकृष्ण बताते हैं कि हमारा मन क्यों कभी शांत स्पष्टता, कभी बेचैन सक्रियता और कभी भारी सुस्ती में झूलता है।',
    },
    whyThisVerse: {
      en: 'Naming your current mental state (calm, agitated, or drained) creates instant distance before making an important choice.',
      bn: 'নিজের বর্তমান মানসিক অবস্থা (শান্ত, অস্থির বা ক্লান্ত) চিনতে পারলে গুরুত্বপূর্ণ সিদ্ধান্তের আগে একটু পরিষ্কার দূরত্ব তৈরি হয়।',
      hi: 'अपनी वर्तमान मानसिक स्थिति (शांत, चंचल या थकी हुई) को पहचानने से बड़े निर्णय से पहले स्पष्टता मिलती है।',
    },
    whatItDoesNotMean: {
      en: 'It does not label you permanently as stuck or flawed; gunas are shifting weather patterns, not fixed identities.',
      bn: 'এটি আপনাকে স্থায়ীভাবে দুর্বল বা ত্রুটিপূর্ণ বলে চিহ্নিত করে না; গুণগুলো বদলে যাওয়া আবহাওয়ার মতো, স্থায়ী পরিচয় নয়।',
      hi: 'यह आपको स्थायी रूप से कमज़ोर नहीं मानता; ये तीनों गुण बदलते मौसम की तरह हैं, आपकी स्थायी पहचान नहीं।',
    },
    interpretations: {
      modern: {
        en: 'Know your state before you decide. Tamas says sleep; rajas says act; sattva says see clearly. Choose the seat of clarity.',
        bn: 'সিদ্ধান্তের আগে নিজের অবস্থা জানো। তমঃ বলে ঘুমাও; রজঃ বলে কাজ করো; সত্ত্ব বলে স্পষ্ট দেখো। স্পষ্টতার আসন বেছে নাও।',
        hi: 'निर्णय से पहले अपनी अवस्था पहचानें। तमस रुककर सुस्ताना चाहता है, रजस तुरंत प्रतिक्रिया; सत्त्व स्पष्ट देखता है। स्पष्टता का स्थान चुनें।',
      },
      advaita: {
        en: 'You are beyond the three gunas. Watching them move is freedom from being moved by them.',
        bn: 'তুমি তিন গুণের অতীত। তাদের চলা দেখাই তাদের দ্বারা চালিত না হওয়ার স্বাধীনতা।',
        hi: 'आप इन तीनों गुणों से परे हैं। उनके बदलाव को शांत होकर देखना ही उनसे मुक्त होने का मार्ग है।',
      },
      bhakti: {
        en: 'Sattva is the clean mirror; devotion is the light that fills it. Seek both.',
        bn: 'সত্ত্ব স্বচ্ছ আয়না; ভক্তি সেই আয়নায় আলো। দুটোই চাও।',
        hi: 'सत्त्व स्वच्छ दर्पण है और भक्ति उसमें जलने वाला प्रकाश; संतुलन और श्रद्धा दोनों को सहेजें।',
      },
    },
    topics: ['self_control', 'anxiety', 'work'],
    keywords: ['gunas', 'sattva', 'rajas', 'tamas', 'mood', 'clarity', 'restless', 'inertia', 'awareness'],
  }),
  makeVerse({
    id: 'BG-15.6',
    chapter: 15,
    verse: 6,
    sanskrit: 'न तद्भासयते सूर्यो न शशाङ्को न पावकः । यद्गत्वा न निवर्तन्ते तद्धाम परमं मम ॥',
    transliteration: 'na tad bhāsayate sūryo na śaśāṅko na pāvakaḥ | yad gatvā na nivartante tad dhāma paramaṁ mama ||',
    translation: {
      en: 'Neither the sun, nor the moon, nor fire illuminates That; having reached which one does not return—that is My supreme abode.',
      bn: 'সূর্য, চন্দ্র বা অগ্নি—কেউই তা আলোকিত করতে পারে না; যেখানে পৌঁছালে আর ফিরে আসতে হয় না—সেটাই আমার পরম ধাম।',
      hi: 'उसे न सूर्य प्रकाशित कर सकता है, न चन्द्रमा और न अग्नि; जिसे प्राप्त करके मनुष्य पुनः लौटता नहीं है—वही मेरा परम धाम है।',
    },
    context: {
      en: 'After describing the tangled, changing tree of worldly existence (15.1–15.5), Krishna points beyond outer light to a self-luminous peace.',
      bn: 'সংসাররূপ পরিবর্তনশীল বৃক্ষের বর্ণনার (১৫.১–১৫.৫) পর শ্রীকৃষ্ণ বাইরের আলোর ওপারে এক স্বয়ংপ্রকাশ প্রশান্তির কথা বলেন।',
      hi: 'बदलते संसार-वृक्ष के वर्णन (१५.१–१५.५) के बाद श्रीकृष्ण बाहरी प्रकाश के परे एक स्वयं-प्रकाशित शांति की ओर संकेत करते हैं।',
    },
    whyThisVerse: {
      en: 'It reminds us that the deepest clarity is not borrowed from applause, headlines, or passing moods—it shines steadily from within.',
      bn: 'গভীরতম স্বচ্ছতা প্রশংসা, খবর বা ক্ষণস্থায়ী মেজাজ থেকে ধার করা নয়—তা নিজের ভেতরের স্থির আলো থেকেই প্রকাশ পায়।',
      hi: 'यह याद दिलाता है कि गहरी शांति बाहरी वाहवाही या बदलते माहौल से नहीं, बल्कि भीतर के स्थिर प्रकाश से मिलती है।',
    },
    whatItDoesNotMean: {
      en: 'It does not reject ordinary beauty or daylight; it uses sunlight and fire as metaphors to highlight what is self-luminous.',
      bn: 'এটি সাধারণ দিন বা প্রকৃতির সৌন্দর্যকে নাকচ করে না; বরং স্বয়ংপ্রকাশ সত্যকে বোঝাতে সূর্য, চন্দ্র ও আগুনের উপমা ব্যবহার করে।',
      hi: 'यह प्रकृति के सौंदर्य का तिरस्कार नहीं करता; सूर्य और अग्नि की उपमा से केवल भीतर के स्वयं-प्रकाश सत्य को दर्शाता है।',
    },
    interpretations: {
      modern: {
        en: 'Seek an inner anchor that stays lit even on gloomy days when external validation goes dark.',
        bn: 'এমন এক অভ্যন্তরীণ অবলম্বন গড়ে তুলুন যা বাইরের প্রশংসা থেমে গেলেও ও কঠিন দিনেও আলো জ্বালিয়ে রাখে।',
        hi: 'ऐसा आंतरिक आधार बनाएँ जो बाहरी प्रशंसा बंद होने पर और कठिन दिनों में भी प्रकाशमान रहे।',
      },
      advaita: {
        en: 'Consciousness itself illuminates sun, moon, and fire—it needs no second light to shine.',
        bn: 'চৈতন্য নিজেই সূর্য, চন্দ্র ও অগ্নিকে আলোকিত করে—তার নিজের প্রকাশের জন্য দ্বিতীয় কোনো আলোর দরকার নেই।',
        hi: 'चैतन्य स्वयं सूर्य, चन्द्र और अग्नि को प्रकाशित करता है; उसे चमकने के लिए किसी अन्य प्रकाश की आवश्यकता नहीं।',
      },
      bhakti: {
        en: 'The heart finds its true, unshakeable home in quiet love and lasting refuge.',
        bn: 'শান্ত ভালোবাসা ও চিরস্থায়ী আশ্রয়েই হৃদয় তার প্রকৃত ও অবিচল ঠিকানা খুঁজে পায়।',
        hi: 'शांत प्रेम और शाश्वत आश्रय में ही हृदय को अपना सच्चा और अडिग घर मिलता है।',
      },
    },
    topics: ['purpose', 'grief', 'anxiety'],
    keywords: ['light', 'sun', 'moon', 'peace', 'home', 'self-luminous', 'refuge'],
  }),
  makeVerse({
    id: 'BG-15.7',
    chapter: 15,
    verse: 7,
    sanskrit: 'ममैवांशो जीवलोके जीवभूतः सनातनः । मनःषष्ठानीन्द्रियाणि प्रकृतिस्थानि कर्षति ॥',
    transliteration: 'mamaivāṁśo jīva-loke jīva-bhūtaḥ sanātanaḥ | manaḥ-ṣaṣṭhānīndriyāṇi prakṛti-sthāni karṣati ||',
    translation: {
      en: 'An eternal fragment of Myself becomes the living soul in this world of beings, drawing to itself the five senses and the mind as the sixth, abiding in nature.',
      bn: 'এই জীবজগতে আমারই একটি সনাতন অংশ জীবরূপ ধারণ করেছে; প্রকৃতিতে অবস্থিত মনসহ ষষ্ঠ ইন্দ্রিয়গুলোকে সে নিজের দিকে আকর্ষণ করে।',
      hi: 'इस जीवलोक में मेरा ही एक सनातन अंश जीव बना है; वह प्रकृति में स्थित मन सहित पाँचों इन्द्रियों को अपनी ओर आकर्षित करता है।',
    },
    context: {
      en: 'Moving from the cosmic abode to daily embodied life, Krishna emphasizes the dignity and kinship of every individual soul.',
      bn: 'পরম ধামের বর্ণনা থেকে দৈনন্দিন জীবনে নেমে এসে শ্রীকৃষ্ণ প্রতিটি জীবের অনন্য মর্যাদা ও আত্মীয়তার কথা তুলে ধরেন।',
      hi: 'परम धाम के वर्णन से दैनिक जीवन पर आते हुए श्रीकृष्ण प्रत्येक जीव की गरिमा और दिव्य संबंध को स्पष्ट करते हैं।',
    },
    whyThisVerse: {
      en: 'It restores quiet self-respect without ego: you are never worthless or disposable, and neither is anyone else.',
      bn: 'এটি অহংকার ছাড়াই শান্ত আত্মমর্যাদা ফিরিয়ে আনে—আপনি যেমন মূল্যহীন নন, অন্য কেউও নয়।',
      hi: 'यह बिना अहंकार के स्वाभाविक आत्मसम्मान लौटाता है—न आप तुच्छ हैं और न कोई दूसरा प्राणी।',
    },
    whatItDoesNotMean: {
      en: 'Being an ‘eternal fragment’ never justifies pride over others—every single living being shares the exact same noble lineage.',
      bn: '‘সনাতন অংশ’ হওয়ার অর্থ অন্যের চেয়ে নিজেকে বড় ভাবা নয়—প্রতিটি জীবেরই এই একই মহৎ পরিচয়।',
      hi: '‘सनातन अंश’ होने का अर्थ दूसरों से श्रेष्ठता दिखाना नहीं है—हर जीव इसी समान गरिमा का भागी है।',
    },
    interpretations: {
      modern: {
        en: 'Self-worth is intrinsic, not earned solely by productivity or applause. Care gently for how your mind and senses are steered.',
        bn: 'আত্মমর্যাদা সহজাত, তা কেবল কাজ বা প্রশংসায় তৈরি হয় না। আপনার মন ও ইন্দ্রিয় কোন দিকে যাচ্ছে সেদিকে সযত্নে নজর রাখুন।',
        hi: 'आत्मसम्मान जन्मजात है, केवल प्रदर्शन या प्रशंसा से नहीं बनता। अपने मन और इंद्रियों की दिशा पर ध्यान दें।',
      },
      advaita: {
        en: 'Just as space inside a jar shares the nature of the vast sky, individual awareness shares one timeless essence.',
        bn: 'কলসির ভেতরের আকাশ যেমন বিশাল আকাশেরই অংশ, তেমনই প্রতিটি জীবের চৈতন্য একই চিরন্তন সত্তার প্রকাশ।',
        hi: 'जैसे घड़े के भीतर का आकाश विशाल आकाश का ही रूप है, वैसे ही जीव की चेतना एक शाश्वत तत्त्व से जुड़ी है।',
      },
      bhakti: {
        en: 'Every soul is eternally cherished as belonging to the Divine family.',
        bn: 'প্রতিটি প্রাণই পরম পরিবারের অংশ হিসেবে চিরকাল স্নেহ ও সম্মানের সাথে গৃহীত।',
        hi: 'प्रत्येक जीव शाश्वत रूप से एक करुणामय परिवार के अंग के रूप में प्रिय है।',
      },
    },
    topics: ['purpose', 'relationships', 'self_control'],
    keywords: ['soul', 'worth', 'dignity', 'senses', 'mind', 'belonging', 'eternal'],
  }),
  makeVerse({
    id: 'BG-15.15',
    chapter: 15,
    verse: 15,
    sanskrit: 'सर्वस्य चाहं हृदि सन्निविष्टो मत्तः स्मृतिर्ज्ञानमपोहनञ्च । वेदैश्च सर्वैरहमेव वेद्यो वेदान्तकृद्वेदविदेव चाहम् ॥',
    transliteration: 'sarvasya cāhaṁ hṛdi sanniviṣṭo mattaḥ smṛtir jñānam apohanañ ca | vedaiś ca sarvair aham eva vedyo vedānta-kṛd veda-vid eva cāham ||',
    translation: {
      en: 'I am seated in the hearts of all; from Me come memory, knowledge, and their fading. I alone am to be known through all the Vedas; I am the author of Vedanta and the knower of the Vedas.',
      bn: 'আমি সকলের হৃদয়ে অবস্থিত; আমার থেকেই স্মৃতি, জ্ঞান এবং তাদের বিলুপ্তি ঘটে। সকল বেদের দ্বারা আমিই জ্ঞেয়; আমিই বেদান্তের প্রণেতা এবং বেদের প্রকৃত জ্ঞাতা।',
      hi: 'मैं ही समस्त प्राणियों के हृदय में स्थित हूँ; मुझसे ही स्मृति, ज्ञान और उनका लोप (अपोहन) होता है। समस्त वेदों द्वारा मैं ही जानने योग्य हूँ; मैं ही वेदान्त का कर्ता और वेदों का ज्ञाता हूँ।',
    },
    context: {
      en: 'Summarizing the entire reach of wisdom in Chapter 15, Krishna links everyday faculties—memory, learning, and forgetting—to the presence within every heart.',
      bn: 'পঞ্চদশ অধ্যায়ে জ্ঞানের সমগ্র পরিসর তুলে ধরে শ্রীকৃষ্ণ প্রতিদিনের স্মৃতি, শেখা ও ভুলে যাওয়াকেও হৃদয়ের অন্তরতম উপস্থিতির সাথে যুক্ত করেন।',
      hi: 'पंद्रहवें अध्याय में ज्ञान के पूरे विस्तार को समेटते हुए श्रीकृष्ण स्मृति, समझ और विस्मृति को हर हृदय की आंतरिक उपस्थिति से जोड़ते हैं।',
    },
    whyThisVerse: {
      en: 'It comforts both students and seekers: clarity and memory are gifts to be tended humbly, not reasons for ego or despair.',
      bn: 'শিক্ষার্থী ও অন্বেষী—উভয়ের জন্যই এটি সান্ত্বনাদায়ক: স্মৃতি ও স্বচ্ছতা অহংকার বা হতাশার নয়, বিনয়ী যত্নের বিষয়।',
      hi: 'यह विद्यार्थियों और साधकों को संबल देता है: स्मृति और स्पष्टता अहंकार या निराशा के नहीं, विनम्र प्रयास के विषय हैं।',
    },
    whatItDoesNotMean: {
      en: 'It does not dismiss study, rest, or effort; it pairs diligent learning with calm humility.',
      bn: 'এটি পড়াশোনা, বিশ্রাম বা চেষ্টাকে বাতিল করে না; বরং পরিশ্রমের সাথে শান্ত বিনয় যুক্ত করে।',
      hi: 'यह अध्ययन, विश्राम या अभ्यास का विकल्प नहीं है; बल्कि लगन के साथ शांत विनम्रता जोड़ता है।',
    },
    interpretations: {
      modern: {
        en: 'Do not panic when your mind forgets or blanks under stress. Rest, reset, and trust that recall returns in stillness.',
        bn: 'চাপের মধ্যে কিছু ভুলে গেলে আতঙ্কিত হবেন না। বিশ্রাম নিন, শান্ত হোন—স্থির মনেই স্মৃতি ও স্বচ্ছতা ফিরে আসে।',
        hi: 'तनाव में कुछ भूल जाने पर घबराएँ नहीं। थोड़ा रुकें और शांत हों; स्थिर मन में स्मृति और सूझ फिर लौटती है।',
      },
      advaita: {
        en: 'Both knowing and forgetting appear within the same steady awareness seated in the heart.',
        bn: 'জানা এবং ভুলে যাওয়া—উভয়ই হৃদয়ে অবস্থিত একই স্থির চৈতন্যের আলোয় ঘটে।',
        hi: 'जानना और भूलना—दोनों हृदय में स्थित एक ही शांत जागरूकता के साक्ष्य में घटित होते हैं।',
      },
      bhakti: {
        en: 'Offer study, creative work, and quiet forgetfulness alike with gratitude to the indwelling guide.',
        bn: 'পড়াশোনা, সৃজনশীল কাজ এবং সাময়িক ভুলে যাওয়া—সবই কৃতজ্ঞতার সাথে অন্তরতম পথপ্রদর্শককে অর্পণ করুন।',
        hi: 'अध्ययन, प्रयास और कभी की भूल को भी कृतज्ञता के साथ भीतर के मार्गदर्शक को सौंपें।',
      },
    },
    topics: ['purpose', 'self_control', 'work'],
    keywords: ['memory', 'knowledge', 'forgetting', 'heart', 'study', 'clarity', 'wisdom'],
  }),
  makeVerse({
    id: 'BG-15.19',
    chapter: 15,
    verse: 19,
    sanskrit: 'यो मामेवमसम्मूढो जानाति पुरुषोत्तमम् । स सर्वविद्भजति मां सर्वभावेन भारत ॥',
    transliteration: 'yo mām evam asammūḍho jānāti puruṣottamam | sa sarva-vid bhajati māṁ sarva-bhāvena bhārata ||',
    translation: {
      en: 'One who, free from delusion, knows Me thus as the Supreme Person, O Bharata, understands all essentials and worships Me with wholehearted devotion.',
      bn: 'হে ভারত, যিনি এভাবে মোহমুক্ত হয়ে আমাকে পুরুষোত্তম রূপে জানেন, তিনি সর্বজ্ঞ হয়ে সম্পূর্ণ হৃদয় ও সর্বভাব দিয়ে আমাকে ভজনা করেন।',
      hi: 'हे भारत! इस प्रकार जो मोहरहित मनुष्य मुझे पुरुषोत्तम रूप में जानता है, वह सबका सार जानने वाला बनकर सम्पूर्ण भाव से मेरी भक्ति करता है।',
    },
    context: {
      en: 'Concluding the doctrine of the perishable, the imperishable, and the supreme unity beyond both, Krishna unites clear insight with wholehearted love.',
      bn: 'ক্ষর, অক্ষর ও তার ঊর্ধ্বে পুরুষোত্তমের তত্ত্ব শেষ করে শ্রীকৃষ্ণ স্বচ্ছ জ্ঞান ও সর্বান্তঃকরণ ভালোবাসাকে একত্র করেন।',
      hi: 'क्षर, अक्षर और उनसे परे पुरुषोत्तम के वर्णन के अंत में श्रीकृष्ण स्पष्ट विवेक और पूर्ण समर्पण को जोड़ते हैं।',
    },
    whyThisVerse: {
      en: 'It affirms wholeheartedness: peace deepens when mind, values, and heart pull in the same direction.',
      bn: 'এটি পূর্ণ আন্তরিকতার গুরুত্ব তুলে ধরে—যখন মন, মূল্যবোধ ও হৃদয় একদিকে চলে, তখন শান্তি গভীর হয়।',
      hi: 'यह पूर्ण निष्ठा का महत्व दर्शाता है—जब मन, मूल्य और हृदय एक दिशा में चलते हैं तब शांति गहरी होती है।',
    },
    whatItDoesNotMean: {
      en: '‘Knowing all essentials’ does not mean memorizing every fact in the world; it means grasping the unifying center of life.',
      bn: '‘সর্বজ্ঞ’ হওয়ার অর্থ বিশ্বের প্রতিটি তথ্য মুখস্থ করা নয়; বরং জীবনের মূল ঐক্যসূত্রটি স্পষ্টভাবে বোঝা।',
      hi: '‘सब कुछ जानने’ का अर्थ हर बाहरी तथ्य रट लेना नहीं है; बल्कि जीवन के मूल केंद्र को समझ लेना है।',
    },
    interpretations: {
      modern: {
        en: 'Fragmented effort burns energy. Alignment—when thoughts, choices, and heart match—brings quiet confidence.',
        bn: 'বিচ্ছিন্ন প্রচেষ্টা শক্তি ক্ষয় করে। চিন্তা, কাজ ও হৃদয়ের সামঞ্জস্যই শান্ত আত্মবিশ্বাস এনে দেয়।',
        hi: 'बिखरा हुआ प्रयास ऊर्जा घटाता है। विचार, निर्णय और हृदय की एकता शांत आत्मविश्वास देती है।',
      },
      advaita: {
        en: 'Knowing reality beyond both the fleeting and the merely inert brings undivided stillness.',
        bn: 'ক্ষণস্থায়ী ও জড়ের ঊর্ধ্বে পূর্ণ সত্যকে চিনলে অন্তরে অখণ্ড স্থিরতা আসে।',
        hi: 'अस्थायी और जड़ दोनों के पार पूर्ण सत्य को जानने पर अविभाजित शांति मिलती है।',
      },
      bhakti: {
        en: 'Wholehearted love leaves no room for anxious half-measures.',
        bn: 'সর্বান্তঃকরণ ভালোবাসা ও আস্থায় দ্বিধাগ্রস্ত অস্থিরতার জায়গা থাকে না।',
        hi: 'पूर्ण हृदय की निष्ठा और प्रेम में अधूरे संकोच की चिंता शेष नहीं रहती।',
      },
    },
    topics: ['purpose', 'duty', 'anxiety'],
    keywords: ['wholehearted', 'alignment', 'clarity', 'freedom', 'delusion', 'integration', 'devotion'],
  }),
  makeVerse({
    id: 'BG-16.1',
    chapter: 16,
    verse: 1,
    sanskrit: 'अभयं सत्त्वसंशुद्धिर्ज्ञानयोगव्यवस्थितिः । दानं दमश्च यज्ञश्च स्वाध्यायस्तप आर्जवम् ॥',
    transliteration: 'Abhayaṁ sattva-saṁśuddhir jñāna-yoga-vyavasthitiḥ | Dānaṁ damaś ca yajñaś ca svādhyāyas tapa ārjavam ||',
    translation: {
      en: 'Fearlessness, purity of heart, steadiness in wisdom, generosity, self-restraint, honest reflection, simplicity, and straightforwardness.',
      bn: 'অভয়, চিত্তের স্বচ্ছতা, জ্ঞানে স্থিরতা, দানশীলতা, আত্মসংযম, আত্মপর্যালোচনা, সরলতা ও অকপটতা।',
      hi: 'निर्भयता, अंतःकरण की शुद्धता, ज्ञान में स्थिरता, दान, आत्मसंयम, स्वाध्याय, तप और सरलता।',
    },
    context: {
      en: 'Beginning the contrast between constructive and destructive habits of character, Krishna places fearlessness (abhayam) as the very first strength.',
      bn: 'গঠনমূলক ও ধ্বংসাত্মক মানসিক গুণের তুলনা শুরু করতে গিয়ে শ্রীকৃষ্ণ অভয়কে সবার প্রথম স্থানে রাখেন।',
      hi: 'सकारात्मक और नकारात्मक स्वभाव की तुलना करते समय श्रीकृष्ण निर्भयता को सबसे पहले स्थान पर रखते हैं।',
    },
    whyThisVerse: {
      en: 'When fear clouds choices, returning to simple integrity, honesty, and grounded courage restores footing.',
      bn: 'ভয় যখন সিদ্ধান্তকে ঝাপসা করে, তখন সরলতা, সততা ও শান্ত সাহস আপনাকে আবার দৃঢ় ভিত্তি দেয়।',
      hi: 'जब भय निर्णय को धुंधला कर दे, तब सरलता, ईमानदारी और शांत साहस फिर से आधार देते हैं।',
    },
    whatItDoesNotMean: {
      en: 'Fearlessness does not mean recklessness or ignoring legitimate safety precautions.',
      bn: 'অভয় মানে বেপরোয়া হওয়া বা বাস্তব নিরাপত্তার সতর্কতা বাদ দেওয়া নয়।',
      hi: 'निर्भयता का अर्थ लापरवाही या सुरक्षा की अनदेखी करना नहीं है।',
    },
    interpretations: {
      modern: {
        en: 'Character anchors hard decisions: ask whether an option honors honesty, simplicity, and respect.',
        bn: 'কঠিন সিদ্ধান্তে চরিত্রই আসল ভিত্তি: দেখুন কোন বিকল্পটি সততা, সরলতা ও সম্মান বজায় রাখে।',
        hi: 'कठिन निर्णयों में चरित्र ही सहारा है: देखें कि कौन सा विकल्प ईमानदारी, सरलता और सम्मान से मेल खाता है।',
      },
      advaita: {
        en: 'Clarity and inner honesty naturally dispel the smallness that fuels chronic fear.',
        bn: 'স্বচ্ছতা ও আন্তরিক সততা ধীরে ধীরে দীর্ঘস্থায়ী ভয়ের উৎসকে হালকা করে দেয়।',
        hi: 'स्पष्टता और भीतरी ईमानदारी धीरे-धीरे भय की जड़ को कमज़ोर करती हैं।',
      },
      bhakti: {
        en: 'Gratitude and generosity keep the heart spacious even in uncertain times.',
        bn: 'কৃতজ্ঞতা ও উদারতা অনিশ্চিত সময়েও হৃদয়কে প্রশস্ত ও উজ্জ্বল রাখে।',
        hi: 'कृतज्ञता और उदारता अनिश्चित समय में भी हृदय को खुला बनाए रखती हैं।',
      },
    },
    topics: ['duty', 'purpose', 'self_control'],
    keywords: ['fear', 'afraid', 'courage', 'fearless', 'integrity', 'honesty', 'gratitude', 'simplicity', 'character'],
  }),
  makeVerse({
    id: 'BG-16.21',
    chapter: 16,
    verse: 21,
    sanskrit: 'त्रिविधं नरकस्येदं द्वारं नाशनमात्मनः । कामः क्रोधस्तथा लोभस्तस्मादेतत्त्रयं त्यजेत् ॥',
    transliteration: 'tri-vidhaṁ narakasyedaṁ dvāraṁ nāśanam ātmanaḥ | kāmaḥ krodhas tathā lobhas tasmād etat trayaṁ tyajet ||',
    translation: {
      en: 'There are three gates leading to the destruction of the self: lust, anger, and greed. Therefore one should abandon these three.',
      bn: 'আত্মবিনাশের তিনটি দ্বার আছে: কাম, ক্রোধ ও লোভ। তাই এই তিনটি ত্যাগ করা উচিত।',
      hi: 'काम, क्रोध और लोभ — ये आत्मनाश के तीन द्वार हैं, इसलिए इन तीनों का त्याग कर देना चाहिए।',
    },
    context: {
      en: 'Summarizing the contrast between constructive and harmful inner tendencies, Krishna isolates three recurring triggers that erode peace and relationships.',
      bn: 'গঠনমূলক ও ক্ষতিকর মানসিক প্রবণতার তুলনার উপসংহারে শ্রীকৃষ্ণ তিনটি মূল কারণ চিহ্নিত করেন যা শান্তি ও সম্পর্ককে ক্ষতিগ্রস্ত করে।',
      hi: 'सकारात्मक और हानिकारक प्रवृत्तियों के अंतर को समेटते हुए श्रीकृष्ण उन तीन मूल कारणों को चिह्नित करते हैं जो शांति और संबंधों को नुकसान पहुँचाते हैं।',
    },
    whyThisVerse: {
      en: 'It offers a compact diagnostic check when you feel pulled into a choice you might regret: is desire, anger, or greed steering this?',
      bn: 'অনুশোচনা হতে পারে এমন কোনো সিদ্ধান্তের আগে এটি একটি সহজ প্রশ্ন দেয়: আমাকে কি অতিরিক্ত কামনা, রাগ নাকি লোভ চালিত করছে?',
      hi: 'किसी निर्णय से पहले यह एक सरल आत्म-जाँच देता है: क्या यह कदम तीव्र इच्छा, क्रोध या लोभ से संचालित हो रहा है?',
    },
    whatItDoesNotMean: {
      en: 'It does not forbid healthy goals, honest income, or setting boundaries; it warns against blind compulsion driving harm.',
      bn: 'এটি সুস্থ লক্ষ্য, সৎ উপার্জন বা সীমারেখা টানাকে নিষেধ করে না; শুধু অন্ধ আবেগের বশে ক্ষতিকর পথে যাওয়া থেকে সতর্ক করে।',
      hi: 'यह स्वस्थ लक्ष्यों, ईमानदार आजीविका या सीमाएँ तय करने से नहीं रोकता; केवल अंधी वासना, क्रोध और लालच से सावधान करता है।',
    },
    interpretations: {
      modern: {
        en: 'Name the exact gate you are standing in. Clarity about the vice is half the victory.',
        bn: 'তুমি কোন দ্বারে দাঁড়িয়ে আছো, নাম দাও। দোষ সম্পর্কে স্পষ্টতাই অর্ধেক জয়।',
        hi: 'आप किस आवेग के द्वार पर खड़े हैं, उसे स्पष्ट नाम दें। समस्या को पहचानना ही आधा समाधान है।',
      },
      advaita: {
        en: 'Lust, anger and greed all presuppose a lack in you. See that you lack nothing; the gates close.',
        bn: 'কাম, ক্রোধ ও লোভ—সবই তোমার অভাব কল্পনা করে। দেখো তোমার কোনো অভাব নেই; দ্বার বন্ধ হয়।',
        hi: 'काम, क्रोध और लोभ भीतर किसी कमी की कल्पना से जन्मते हैं। पूर्णता की अनुभूति होते ही इनका प्रभाव समाप्त हो जाता है।',
      },
      bhakti: {
        en: 'Ask for strength rather than for the thing you crave. The Lord’s grace is a more reliable remedy.',
        bn: 'যা চাও তা নয়, শক্তি চাও। প্রভুর কৃপা বেশি নির্ভরযোগ্য প্রতিকার।',
        hi: 'जिस वस्तु की लालसा हो, उसकी बजाय आत्मबल माँगें; शांत श्रद्धा और कृपा सबसे स्थिर सहारा हैं।',
      },
    },
    topics: ['anger', 'self_control', 'relationships'],
    keywords: ['greed', 'anger', 'craving', 'desire', 'lust', 'discipline', 'regret', 'self-control'],
  }),
  makeVerse({
    id: 'BG-17.3',
    chapter: 17,
    verse: 3,
    sanskrit: 'सत्त्वानुरूपा सर्वस्य श्रद्धा भवति भारत । श्रद्धामयोऽयं पुरुषो यो यच्छ्रद्धः स एव सः ॥',
    transliteration: 'sattvānurūpā sarvasya śraddhā bhavati bhārata | śraddhā-mayo ’yaṁ puruṣo yo yac-chraddhaḥ sa eva saḥ ||',
    translation: {
      en: 'The faith of every person accords with their inner nature, O Bharata. A person is made of faith; whatever one deeply trusts in, that is what one becomes.',
      bn: 'হে ভারত, প্রতিটি মানুষের শ্রদ্ধা তাঁর অন্তরের প্রকৃতি অনুযায়ী হয়। মানুষ শ্রদ্ধাময়—যাঁর শ্রদ্ধা ও বিশ্বাস যেমন, তিনি নিজেও তেমনই হন।',
      hi: 'हे भारत! सभी मनुष्यों की श्रद्धा उनके अन्तःकरण के स्वभाव के अनुरूप होती है। यह पुरुष श्रद्धामय है; जिसकी जैसी श्रद्धा होती है, वह स्वयं भी वैसा ही बन जाता है।',
    },
    context: {
      en: 'Opening Chapter 17 on the three forms of faith, Krishna points out that every human being operates on some deep guiding trust—good, restless, or heavy.',
      bn: 'সপ্তদশ অধ্যায়ে ত্রিবিধ শ্রদ্ধার আলোচনা শুরু করে শ্রীকৃষ্ণ বলেন—প্রতিটি মানুষই কোনো না কোনো গভীর বিশ্বাস বা মূল্যবোধের ওপর দাঁড়িয়ে জীবন চালান।',
      hi: 'सत्रहवें अध्याय के आरंभ में श्रीकृष्ण बताते हैं कि हर मनुष्य किसी न किसी गहरी श्रद्धा या मूल विश्वास के आधार पर जीवन जीता है।',
    },
    whyThisVerse: {
      en: 'It serves as a sharp mirror for self-reflection: what you consistently trust and prioritize quietly builds your character.',
      bn: 'আত্মপর্যালোচনার জন্য এটি এক স্বচ্ছ আয়না—আপনি প্রতিদিন যা বিশ্বাস ও গুরুত্ব দেন, তাই নীরবে আপনার চরিত্র গড়ে তোলে।',
      hi: 'यह आत्मचिंतन के लिए एक स्पष्ट दर्पण है—आप निरंतर किस पर भरोसा और समय देते हैं, वही आपका चरित्र बनता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not lock you permanently into past beliefs; by noticing what shapes your mind, you can choose higher, healthier values.',
      bn: 'এটি আপনাকে অতীতের অভ্যাসে চিরকাল আটকে রাখে না; যা মনকে গড়ছে তা চিনতে পারলে আরও সুস্থ মূল্যবোধ বেছে নেওয়া যায়।',
      hi: 'यह आपको पुरानी धारणाओं में कैद नहीं करता; अपनी श्रद्धा को पहचानकर आप अधिक स्वस्थ मूल्यों को चुन सकते हैं।',
    },
    interpretations: {
      modern: {
        en: 'Audit your real beliefs by looking at your calendar and habits. Upgrade what you trust in, and your trajectory shifts naturally.',
        bn: 'আপনার সময় ও অভ্যাস দেখে আসল বিশ্বাসটি চিনুন। নিজের লক্ষ্য ও মূল্যবোধ উন্নত করলে জীবনের পথও বদলে যায়।',
        hi: 'अपनी आदतों और समय से अपने वास्तविक विश्वास को परखें; सही मूल्यों पर भरोसा जीवन की दिशा बदल देता है।',
      },
      advaita: {
        en: 'Because the mind molds itself around what it holds sacred, clarifying your highest aim clarifies life itself.',
        bn: 'মন যাকে পরম বলে গ্রহণ করে তারই রূপ নেয়; তাই সর্বোচ্চ লক্ষ্য স্পষ্ট হলে জীবনও স্পষ্ট হয়।',
        hi: 'मन जिसे सबसे ऊँचा मानता है उसी का रूप लेता है; इसलिए लक्ष्य की स्पष्टता जीवन को स्पष्ट करती है।',
      },
      bhakti: {
        en: 'Place your deepest trust in kindness, truth, and grace—and watch your heart soften into their likeness.',
        bn: 'গভীরতম আস্থা রাখুন দয়া, সত্য ও করুণায়—ধীরে ধীরে আপনার হৃদয়ও সেই সৌন্দর্যে গড়ে উঠবে।',
        hi: 'अपना गहरा विश्वास सत्य, करुणा और सद्भाव में रखें; हृदय स्वाभाविक रूप से वैसा ही निर्मल बनता जाएगा।',
      },
    },
    topics: ['purpose', 'self_control', 'work'],
    keywords: ['faith', 'belief', 'values', 'character', 'identity', 'habits', 'trust'],
  }),
  makeVerse({
    id: 'BG-17.14',
    chapter: 17,
    verse: 14,
    sanskrit: 'देवद्विजगुरुप्राज्ञपूजनं शौचमार्जवम् । ब्रह्मचर्यमहिंसा च शारीरं तप उच्यते ॥',
    transliteration: 'deva-dvija-guru-prājña-pūjanaṁ śaucam ārjavam | brahmacaryam ahiṁsā ca śārīraṁ tapa ucyate ||',
    translation: {
      en: 'Reverence for the divine, teachers, and the wise; cleanliness, straightforwardness, self-restraint, and non-violence—this is called discipline of the body.',
      bn: 'দেবতা, গুরু ও জ্ঞানী মানুষের প্রতি শ্রদ্ধা, পরিচ্ছন্নতা, সরলতা, সংযম এবং অহিংসা—এগুলোকে কায়িক বা শরীরের তপস্যা বলা হয়।',
      hi: 'देवताओं, गुरुजनों और ज्ञानी पुरुषों का सम्मान, स्वच्छता, सरलता, संयम और अहिंसा — इन्हें शरीर का तप कहा जाता है।',
    },
    context: {
      en: 'Correcting the idea that austerity means punishing the body, Krishna redefines physical discipline as respectful, clean, non-harming conduct.',
      bn: 'তপস্যা মানে শরীরকে কষ্ট দেওয়া—এই ভুল ধারণা ভেঙে শ্রীকৃষ্ণ কায়িক শৃঙ্খলাকে সম্মানজনক, পরিচ্ছন্ন ও অহিংস আচরণ হিসেবে সংজ্ঞায়িত করেন।',
      hi: 'तप को शरीर को कष्ट देने की भ्रांति से निकालकर श्रीकृष्ण शारीरिक अनुशासन को सम्मान, स्वच्छता और अहिंसा के रूप में समझाते हैं।',
    },
    whyThisVerse: {
      en: 'It brings daily spirituality right into posture, hygiene, honesty, restraint, and harmlessness.',
      bn: 'দৈনন্দিন আধ্যাত্মিকতাকে এটি সরাসরি পরিচ্ছন্নতা, সরলতা, সংযম ও অহিংস আচরণের সাথে যুক্ত করে।',
      hi: 'यह आध्यात्मिकता को दैनिक जीवन की स्वच्छता, सरलता, संयम और अहिंसा से सीधे जोड़ता है।',
    },
    whatItDoesNotMean: {
      en: 'It never approves harsh self-torture or neglecting physical health; right discipline preserves and honors the body.',
      bn: 'এটি শরীরকে কঠোর যন্ত্রণা দেওয়া বা স্বাস্থ্যের অবহেলা সমর্থন করে না; সঠিক শৃঙ্খলা শরীরকে রক্ষা ও সম্মান করে।',
      hi: 'यह कठोर आत्मपीड़ा या स्वास्थ्य की अनदेखी नहीं सिखाता; सच्चा अनुशासन शरीर को स्वस्थ और सम्मानित रखता है।',
    },
    interpretations: {
      modern: {
        en: 'Physical discipline is simple and dignified: respect mentors, keep your space clean, be straightforward, manage energy wisely, and refuse harm.',
        bn: 'শারীরিক শৃঙ্খলা সহজ ও মর্যাদাপূর্ণ: গুরুজনকে সম্মান, পরিচ্ছন্ন পরিবেশ, সরল ব্যবহার, সংযম ও অহিংসা।',
        hi: 'शारीरिक अनुशासन सरल और गरिमापूर्ण है: सम्मान, स्वच्छता, सीधा व्यवहार, ऊर्जा का संयम और किसी को हानि न पहुँचाना।',
      },
      advaita: {
        en: 'Cleanliness, simplicity, and non-violence reduce friction between inner clarity and outer action.',
        bn: 'পরিচ্ছন্নতা, সরলতা ও অহিংসা অন্তরের স্বচ্ছতা ও বাইরের কাজের মাঝে বিরোধ কমিয়ে আনে।',
        hi: 'स्वच्छता, सरलता और अहिंसा आंतरिक स्पष्टता और बाहरी व्यवहार का संघर्ष समाप्त करते हैं।',
      },
      bhakti: {
        en: 'Every gentle, respectful, harmless act honors the life within all beings.',
        bn: 'প্রতিটি কোমল, শ্রদ্ধাপূর্ণ ও অহিংস কাজ সকল প্রাণের ভেতরের জীবনকেই সম্মান জানায়।',
        hi: 'हर विनम्र, स्वच्छ और अहिंसक आचरण सभी प्राणियों में स्थित जीवन का सम्मान है।',
      },
    },
    topics: ['self_control', 'duty', 'relationships'],
    keywords: ['non-violence', 'cleanliness', 'simplicity', 'respect', 'discipline', 'ahimsa', 'body'],
  }),
  makeVerse({
    id: 'BG-17.15',
    chapter: 17,
    verse: 15,
    sanskrit: 'अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत् । स्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते ॥',
    transliteration: 'anudvega-karaṁ vākyaṁ satyaṁ priya-hitaṁ ca yat | svādhyāyābhyasanaṁ caiva vāṅ-mayaṁ tapa ucyate ||',
    translation: {
      en: 'Speech that does not agitate or hurt, that is truthful, kind, and beneficial, together with regular study and self-reflection—this is called discipline of speech.',
      bn: 'যে কথা মনে অহেতুক উদ্বেগ বা আঘাত দেয় না, যা সত্য, প্রিয় ও কল্যাণকর—এবং নিয়মিত স্বাধ্যায় ও জ্ঞানচর্চা—একেই বাণীর তপস্যা বলা হয়।',
      hi: 'जो वाणी उद्वेग या आघात उत्पन्न न करने वाली हो, सत्य, प्रिय और हितकारी हो, तथा नियमित स्वाध्याय का अभ्यास हो — इसे वाणी का तप कहा जाता है।',
    },
    context: {
      en: 'Immediately after discipline of the body, Krishna offers the Gita’s timeless four-part filter for every difficult conversation.',
      bn: 'কায়িক শৃঙ্খলার ঠিক পরেই শ্রীকৃষ্ণ প্রতিটি কঠিন কথোপকথনের জন্য গীতার চিরন্তন চার-স্তর মানদণ্ড দেন।',
      hi: 'शारीरिक अनुशासन के तुरंत बाद श्रीकृष्ण हर कठिन संवाद के लिए गीता का कालजयी चार-सूत्री मापदंड देते हैं।',
    },
    whyThisVerse: {
      en: 'It transforms communication, conflict, and relationships: truthful AND non-agitating AND kind AND genuinely helpful.',
      bn: 'এটি কথোপকথন ও সম্পর্ককে সুন্দর করে: সত্য, পাশাপাশি অনুদ্বেগকর, কোমল ও বাস্তবে উপকারী।',
      hi: 'यह संवाद और रिश्तों को निखारता है: बात सत्य हो, पर साथ ही आहत न करे, प्रिय हो और वास्तविक हितकारी हो।',
    },
    whatItDoesNotMean: {
      en: 'It does not mean sugary flattery or hiding vital truth; ‘hita’ (beneficial) requires honest care over empty pleasing.',
      bn: 'এর অর্থ মেকি চাটুকারিতা বা জরুরি সত্য লুকানো নয়; ‘হিত’ (কল্যাণকর) মানে ফাঁকা প্রশংসার বদলে সৎ যত্ন।',
      hi: 'इसका अर्थ खोखली चापलूसी या आवश्यक सत्य छिपाना नहीं है; ‘हितकारी’ होने में ईमानदारी और कल्याण दोनों आते हैं।',
    },
    interpretations: {
      modern: {
        en: 'Before hitting send or speaking in anger, run four checks: Is it true? Is it calm? Is it kind? Will it actually help?',
        bn: 'কোনো বার্তা পাঠানো বা রাগে কথা বলার আগে চারটি প্রশ্ন করুন: এটি কি সত্য? শান্ত? কোমল? আর সত্যিই উপকারী?',
        hi: 'संदेश भेजने या क्रोध में बोलने से पहले चार जाँच करें: क्या यह सत्य है? शांत है? प्रिय है? और क्या यह सच में उपयोगी है?',
      },
      advaita: {
        en: 'Restrained, truthful speech prevents scattering energy and protects quiet clarity in both speaker and listener.',
        bn: 'সংযত ও সত্য বাণী শক্তি অপচয় রোধ করে এবং বক্তা ও শ্রোতা—উভয়ের শান্ত স্বচ্ছতা রক্ষা করে।',
        hi: 'संयमित और सत्य वाणी ऊर्जा का बिखराव रोकती है और बोलने व सुनने वाले दोनों की शांति बचाती है।',
      },
      bhakti: {
        en: 'Gentle, honest words heal bruised hearts more swiftly than any sharp argument.',
        bn: 'কঠোর তর্কের চেয়ে কোমল ও সৎ কথা আঘাতপ্রাপ্ত হৃদয়কে অনেক দ্রুত সুস্থ করে তোলে।',
        hi: 'तीखे तर्क की अपेक्षा कोमल और सच्चे शब्द आहत हृदय को कहीं अधिक जल्दी शांति देते हैं।',
      },
    },
    topics: ['relationships', 'anger', 'self_control'],
    keywords: ['speech', 'communication', 'truth', 'kindness', 'words', 'conflict', 'conversation'],
  }),
  makeVerse({
    id: 'BG-17.16',
    chapter: 17,
    verse: 16,
    sanskrit: 'मनः प्रसादः सौम्यत्वं मौनमात्मविनिग्रहः । भावसंशुद्धिरित्येतत्तपो मानसमुच्यते ॥',
    transliteration: 'manaḥ-prasādaḥ saumyatvaṁ maunam ātma-vinigrahaḥ | bhāva-saṁśuddhir ity etat tapo mānasam ucyate ||',
    translation: {
      en: 'Serenity of mind, gentleness, quiet silence, self-control, and purity of intention—this is called discipline of the mind.',
      bn: 'মনের প্রসন্নতা, সৌম্য ও কোমল ভাব, নীরবতা, আত্মসংযম এবং অন্তরের উদ্দেশ্যের শুদ্ধতা—এগুলোকে মানসিক তপস্যা বলা হয়।',
      hi: 'मन की प्रसन्नता, सौम्यता, मौन, आत्मसंयम और भाव (उद्देश्य) की शुद्धि — इन्हें मानसिक तप कहा जाता है।',
    },
    context: {
      en: 'Completing the triad of body, speech, and mind (17.14–17.16), Krishna highlights mental discipline as gentleness and clean intention—not stern tension.',
      bn: 'শরীর, বাণী ও মন—এই ত্রয়ী শৃঙ্খলার (১৭.১৪–১৭.১৬) সমাপ্তিতে শ্রীকৃষ্ণ মানসিক তপস্যাকে কঠোর চাপ নয়, বরং প্রশান্তি ও শুদ্ধ উদ্দেশ্য হিসেবে বর্ণনা করেন।',
      hi: 'शरीर, वाणी और मन के त्रिविध अनुशासन (१७.१४–१७.१६) को पूरा करते हुए श्रीकृष्ण मानसिक तप को तनाव नहीं, बल्कि प्रसन्नता और शुद्ध भावना बताते हैं।',
    },
    whyThisVerse: {
      en: 'It gives five gentle daily anchors for emotional wellbeing: calm cheerfulness, softness, pause, restraint, and honest motives.',
      bn: 'মানসিক সুস্থতার জন্য এটি পাঁচটি কোমল অবলম্বন দেয়: প্রসন্নতা, সৌম্যতা, নীরব বিরতি, সংযম এবং সৎ উদ্দেশ্য।',
      hi: 'यह मानसिक स्वास्थ्य के लिए पाँच कोमल आधार देता है: प्रसन्नता, सौम्यता, मौन, संयम और निष्कपट उद्देश्य।',
    },
    whatItDoesNotMean: {
      en: 'Silence here does not mean cold silent treatment; it means restorative inner quiet free from gossip and reactivity.',
      bn: 'এখানে মৌন মানে অভিমানী নীরবতা নয়; বরং গুজব ও প্রতিক্রিয়াহীন এক স্নিগ্ধ অন্তর্মুখী শান্তি।',
      hi: 'यहाँ मौन का अर्थ नाराज़गीभरी चुप्पी नहीं है; यह अनावश्यक प्रतिक्रिया से मुक्त शांत आंतरिक विराम है।',
    },
    interpretations: {
      modern: {
        en: 'Mental health hygiene in five words: serenity, gentleness, silence, self-control, and clean intentions.',
        bn: 'মানসিক স্বচ্ছতার পাঁচটি সহজ সূত্র: প্রসন্নতা, কোমলতা, নীরবতা, সংযম এবং নির্মল উদ্দেশ্য।',
        hi: 'मानसिक स्वच्छता के पाँच सरल सूत्र: प्रसन्नता, सौम्यता, मौन, आत्मसंयम और शुद्ध इरादा।',
      },
      advaita: {
        en: 'When intentions are transparent and noise settles, inner serenity rests effortlessly in its natural state.',
        bn: 'উদ্দেশ্য স্বচ্ছ হলে ও কোলাহল থামলে অন্তরের শান্তি অনায়াসেই নিজের স্বাভাবিক অবস্থায় স্থির হয়।',
        hi: 'भावना शुद्ध होने और शोर शांत होने पर मन स्वाभाविक रूप से प्रसन्न और स्थिर हो जाता है।',
      },
      bhakti: {
        en: 'Purity of heart is the simplest and most fragrant offering one can carry through a busy day.',
        bn: 'হৃদয়ের সরল শুদ্ধতাই ব্যস্ত দিনের মধ্যে বয়ে নিয়ে যাওয়ার সবচেয়ে সুন্দর অর্পণ।',
        hi: 'हृदय की सरल शुद्धता व्यस्त दिन में सँभालकर रखने योग्य सबसे निर्मल भेंट है।',
      },
    },
    topics: ['self_control', 'anxiety', 'relationships'],
    keywords: ['serenity', 'gentleness', 'silence', 'purity', 'intention', 'mental health', 'peace'],
  }),
  makeVerse({
    id: 'BG-17.20',
    chapter: 17,
    verse: 20,
    sanskrit: 'दातव्यमिति यद्दानं दीयतेऽनुपकारिणे । देशे काले च पात्रे च तद्दानं सात्त्विकं स्मृतम् ॥',
    transliteration: 'dātavyam iti yad dānaṁ dīyate ’nupakāriṇe | deśe kāle ca pātre ca tad dānaṁ sāttvikaṁ smṛtam ||',
    translation: {
      en: 'A gift given simply because it is right to give, without expecting anything in return, at the proper place and time and to a worthy recipient—that giving is considered pure (sattvic).',
      bn: 'কোনো প্রতিদানের আশা না করে ‘দেওয়া উচিত’ এই কর্তব্যবোধে, উপযুক্ত স্থান, কাল ও যোগ্য পাত্রকে যে দান করা হয়—তাকেই সাত্ত্বিক বা শুদ্ধ দান বলা হয়।',
      hi: 'जो दान बिना किसी प्रत्युपकार की अपेक्षा के, ‘देना ही कर्तव्य है’ इस भाव से, उचित स्थान, समय और योग्य पात्र को दिया जाता है — वह सात्त्विक दान कहा जाता है।',
    },
    context: {
      en: 'After detailing discipline of body, speech, and mind, Krishna turns to generosity—distinguishing pure giving from transactional favors or showmanship.',
      bn: 'কায়িক, বাচিক ও মানসিক শৃঙ্খলার পর শ্রীকৃষ্ণ দানের প্রকৃতি ব্যাখ্যা করেন—লেনদেন বা প্রদর্শনীর দান থেকে শুদ্ধ উদারতাকে আলাদা করেন।',
      hi: 'त्रिविध अनुशासन के बाद श्रीकृष्ण उदारता को समझाते हुए निष्कपट दान को स्वार्थ या दिखावे से अलग करते हैं।',
    },
    whyThisVerse: {
      en: 'It brings both warmth and discernment to helping others: generous heart, zero hidden strings, and thoughtful care about what truly helps.',
      bn: 'অন্যকে সাহায্য করার ক্ষেত্রে এটি উদারতা ও বিচক্ষণতা—দুটিই শেখায়: প্রতিদানহীন মন, আর যা সত্যিই কাজে লাগে তা বুঝে দেওয়া।',
      hi: 'यह सहायता में हृदय की उदारता और व्यावहारिक विवेक दोनों लाता है—बिना अपेक्षा दिए गए सहयोग का सही समय और उपयोग।',
    },
    whatItDoesNotMean: {
      en: 'It does not require reckless over-giving without boundaries; notice Krishna includes ‘proper place, time, and worthy recipient’.',
      bn: 'সীমারেখা ছাড়া অবিবেচক দান করতে বলা হয়নি; শ্রীকৃষ্ণ স্পষ্টভাবেই ‘দেশ, কাল ও পাত্র’—অর্থাৎ বিচক্ষণতার শর্ত যুক্ত করেছেন।',
      hi: 'यह बिना सोच-विचार के अंधे दान की माँग नहीं करता; इसमें ‘उचित स्थान, समय और पात्र’ का विवेक स्पष्ट शामिल है।',
    },
    interpretations: {
      modern: {
        en: 'Give time, help, or resources thoughtfully: no scorekeeping, no strings attached, and aimed where it creates genuine good.',
        bn: 'সময়, সাহায্য বা সম্পদ বুঝেশুনে দিন—হিসাব না রেখে, শর্ত ছাড়া, এবং যেখানে সত্যিই উপকার হয় সেখানে।',
        hi: 'समय, सहायता या संसाधन बिना हिसाब और शर्त के दें, और वहीं दें जहाँ उनका वास्तविक सदुपयोग हो।',
      },
      advaita: {
        en: 'Pure giving dissolves the illusion of scarcity and affirms shared interdependence.',
        bn: 'শুদ্ধ দান অভাবের ভ্রম দূর করে এবং সকলের পারস্পরিক নির্ভরশীলতাকে সম্মান জানায়।',
        hi: 'निष्काम दान कमी के भय को दूर कर आपसी जुड़ाव की सहज समझ को पुष्ट करता है।',
      },
      bhakti: {
        en: 'Quiet, unannounced generosity echoes the unfailing kindness we ourselves receive every day.',
        bn: 'নীরব ও প্রচারহীন উদারতা সেই অযাচিত দয়ারই প্রতিধ্বনি যা আমরা নিজেরাও প্রতিদিন পেয়ে থাকি।',
        hi: 'शांत और बिना प्रचार के की गई उदारता उसी निःस्वार्थ करुणा की झलक है जो हमें प्रतिदिन मिलती है।',
      },
    },
    topics: ['relationships', 'duty', 'purpose'],
    keywords: ['giving', 'generosity', 'charity', 'kindness', 'no strings', 'discernment', 'helping'],
  }),
  makeVerse({
    id: 'BG-18.47',
    chapter: 18,
    verse: 47,
    sanskrit: 'श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात् । स्वभावनियतं कर्म कुर्वन्नाप्नोति किल्बिषम् ॥',
    transliteration: 'śreyān sva-dharmo viguṇaḥ para-dharmāt sv-anuṣṭhitāt | svabhāva-niyataṁ karma kurvan nāpnoti kilbiṣam ||',
    translation: {
      en: 'Better one’s own dharma, though imperfect, than the dharma of another well performed. Performing the work ordained by one’s own nature, one incurs no sin.',
      bn: 'অপরের ধর্ম সুসম্পন্ন হলেও নিজের ধর্ম অসম্পূর্ণভাবে পালন শ্রেয়। স্বভাব-নির্ধারিত কর্ম করলে পাপ হয় না।',
      hi: 'अच्छी तरह से किए गए परधर्म की अपेक्षा गुणरहित अपना स्वधर्म श्रेष्ठ है। अपने स्वभाव के अनुसार नियत कर्म करते हुए मनुष्य पाप को प्राप्त नहीं होता।',
    },
    context: {
      en: 'In the closing chapter, Krishna revisits the theme of authentic vocation—reminding Arjuna that honoring one’s own genuine nature matters more than imitating someone else’s path.',
      bn: 'শেষ অধ্যায়ে শ্রীকৃষ্ণ আবারও নিজের প্রকৃত পথের গুরুত্ব তুলে ধরেন—অন্যের পথ অনুকরণের চেয়ে নিজের স্বভাবসুলভ কর্তব্য পালনই অধিক শান্তি দেয়।',
      hi: 'अंतिम अध्याय में श्रीकृष्ण पुनः स्वाभाविक कर्तव्य का महत्त्व समझाते हैं—किसी और की नकल करने से अधिक श्रेयस्कर अपनी प्रकृति के अनुकूल कार्य करना है।',
    },
    whyThisVerse: {
      en: 'It brings relief from social comparison, validating an honest path that fits your actual strengths and values.',
      bn: 'অন্যের সাথে তুলনার চাপ কমিয়ে এটি আপনার নিজের প্রকৃত শক্তি ও মূল্যবোধের সাথে মানানসই সৎ পথকে স্বীকৃতি দেয়।',
      hi: 'यह सामाजिक तुलना का दबाव कम करता है और आपकी वास्तविक क्षमताओं व मूल्यों के अनुरूप पथ को सम्मान देता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not freeze you out of learning new skills or changing careers; it invites authentic alignment over blind mimicry.',
      bn: 'এর অর্থ নতুন দক্ষতা শেখা বা পেশা বদলানো নিষেধ নয়; এটি অন্ধ অনুকরণের বদলে নিজের সাথে সৎ সামঞ্জস্যের আহ্বান জানায়।',
      hi: 'इसका अर्थ नए कौशल सीखने या दिशा बदलने पर रोक नहीं है; यह अंधी नकल की बजाय आत्म-सामंजस्य का आह्वान है।',
    },
    interpretations: {
      modern: {
        en: 'Design your life around your actual strengths, not a borrowed ideal. Fit beats prestige.',
        bn: 'জীবন গড়ো নিজের প্রকৃত শক্তির উপর, ধার করা আদর্শের উপর নয়। উপযুক্ততা খ্যাতির চেয়ে বড়।',
        hi: 'जीवन को उधार के आदर्शों की बजाय अपनी वास्तविक शक्ति पर गढ़ें। सही मेल दिखावे और प्रतिष्ठा से बड़ा है।',
      },
      advaita: {
        en: 'Svabhava is how the Self moves through you. Align action with it and effort becomes effortless.',
        bn: 'স্বভাব হলো আত্মা তোমার মধ্য দিয়ে যেভাবে চলে। কর্মকে তার সঙ্গে মিলাও, চেষ্টা অনায়াস হয়ে যায়।',
        hi: 'स्वभाव आपकी सहज चेतना की अभिव्यक्ति है। कर्म को उसके साथ जोड़ने पर प्रयास सहज हो जाता है।',
      },
      bhakti: {
        en: 'Do what your hands find to do, offered to Him. The offering purifies the work.',
        bn: 'যে কাজ তোমার হাতে আসে, তা তাঁকে অর্পণ করে করো। অর্পণই কর্মকে পবিত্র করে।',
        hi: 'जो कार्य आपके सामने है, उसे समर्पण भाव से करें; यही अर्पण कर्म को शुद्ध करता है।',
      },
    },
    topics: ['duty', 'work', 'purpose'],
    keywords: ['vocation', 'comparison', 'swadharma', 'strengths', 'career', 'authentic', 'nature', 'path'],
  }),
  makeVerse({
    id: 'BG-18.63',
    chapter: 18,
    verse: 63,
    sanskrit: 'इति ते ज्ञानमाख्यातं गुह्याद्गुह्यतरं मया । विमृश्यैतदशेषेण यथेच्छसि तथा कुरु ॥',
    transliteration: 'Iti te jñānam ākhyātaṁ guhyād guhyataraṁ mayā | Vimṛśyaitad aśeṣeṇa yathecchasi tathā kuru ||',
    translation: {
      en: 'Thus I have shared with you wisdom deeper than the deepest secret. Reflect upon it thoroughly, and then act as you yourself decide.',
      bn: 'এইভাবে আমি তোমাকে গভীরতম জ্ঞান বললাম। এটি সম্পূর্ণভাবে বিচার-বিশ্লেষণ করো, তারপর তোমার যেমন ইচ্ছা—নিজের বিবেচনায় তেমনটি করো।',
      hi: 'इस प्रकार मैंने तुम्हें अत्यंत गोपनीय ज्ञान कह दिया है। इस पर भली-भांति विचार करो और फिर जैसा उचित समझो, वैसा ही करो।',
    },
    context: {
      en: 'At the culmination of eighteen chapters of dialogue, Krishna refuses to force Arjuna’s hand—honoring his free agency to reflect and decide for himself.',
      bn: 'আঠারো অধ্যায়ের দীর্ঘ সংবাদের শেষে এসেও শ্রীকৃষ্ণ অর্জুনের ওপর সিদ্ধান্ত চাপিয়ে দেন না—তাঁকে নিজে ভেবে বেছে নেওয়ার পূর্ণ স্বাধীনতা দেন।',
      hi: 'अठारह अध्यायों के संवाद के अंत में भी श्रीकृष्ण अर्जुन पर कोई आदेश नहीं थोपते—बल्कि उन्हें स्वयं विचार कर निर्णय लेने की स्वतंत्रता देते हैं।',
    },
    whyThisVerse: {
      en: 'The founding principle of GitaClarity: wisdom illuminates your options, but the final decision always belongs to you.',
      bn: 'গীতা-ক্ল্যারিটির মূল দর্শন: জ্ঞান আপনার বিকল্পগুলো আলোকিত করবে, কিন্তু চূড়ান্ত সিদ্ধান্ত সর্বদা আপনারই।',
      hi: 'गीता-क्लैरिटी का मूल सिद्धांत: ज्ञान आपके विकल्पों को स्पष्ट करता है, किंतु अंतिम निर्णय सदैव आपका अपना है।',
    },
    whatItDoesNotMean: {
      en: 'Freedom does not remove accountability for consequences; it invites thoughtful ownership rather than blind compliance.',
      bn: 'স্বাধীনতা মানে ফলাফলের দায় এড়ানো নয়; এটি অন্ধ আনুগত্যের বদলে সচেতন দায়িত্ববোধের আহ্বান।',
      hi: 'स्वतंत्रता का अर्थ जिम्मेदारी से बचना नहीं है; यह अंधे पालन की बजाय सचेत स्वामित्व का निमंत्रण है।',
    },
    interpretations: {
      modern: {
        en: 'Good advice respects your agency. Pause, weigh facts and trade-offs, and choose deliberately.',
        bn: 'সঠিক পরামর্শ আপনার স্বাধীনতাকে সম্মান করে। থামুন, তথ্য ও সুবিধা-অসুবিধা বিচার করুন এবং সচেতনভাবে সিদ্ধান্ত নিন।',
        hi: 'सच्चा मार्गदर्शन आपकी स्वतंत्रता का सम्मान करता है। ठहरें, तथ्य और विकल्प तौलें और विवेक से चुनें।',
      },
      advaita: {
        en: 'True understanding cannot be borrowed blindly; it matures when reflected on directly by your own intellect.',
        bn: 'প্রকৃত বোধ অন্ধভাবে ধার করা যায় না; নিজের বুদ্ধিতে গভীরভাবে বিচার করলেই তা পরিপক্ব হয়।',
        hi: 'सच्ची समझ केवल उधार नहीं ली जा सकती; स्वयं के विवेक से विचार करने पर ही वह पक्की होती है।',
      },
      bhakti: {
        en: 'Even divine counsel honors consent and trust rather than coercion.',
        bn: 'সর্বোচ্চ উপদেশও জোরজবরদস্তির বদলে সম্মতি ও বিশ্বাসকে সম্মান জানায়।',
        hi: 'सर्वोच्च मार्गदर्शन भी दबाव की बजाय सहमति और विश्वास का सम्मान करता है।',
      },
    },
    topics: ['duty', 'purpose'],
    keywords: ['decision', 'choice', 'free will', 'agency', 'reflect', 'clarity', 'torn', 'responsibility', 'choose'],
  }),
  makeVerse({
    id: 'BG-18.66',
    chapter: 18,
    verse: 66,
    sanskrit: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज । अहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ॥',
    transliteration: 'sarva-dharmān parityajya mām ekaṁ śaraṇaṁ vraja | ahaṁ tvāṁ sarva-pāpebhyo mokṣayiṣyāmi mā śucaḥ ||',
    translation: {
      en: 'Abandon all varieties of dharma and simply surrender unto Me alone. I shall liberate you from all sins; do not grieve.',
      bn: 'সমস্ত ধর্ম ত্যাগ করে একমাত্র আমার শরণাপন্ন হও। আমি তোমাকে সব পাপ থেকে মুক্ত করব; শোক করো না।',
      hi: 'सब धर्मों का परित्याग करके तुम एक मेरी ही शरण में आओ; मैं तुम्हें समस्त पापों से मुक्त कर दूँगा, तुम शोक मत करो।',
    },
    context: {
      en: 'Immediately after inviting Arjuna to reflect freely (18.63), Krishna offers the Gita’s final reassurance: release crushing guilt and fear, trust deeply, and do not grieve.',
      bn: 'অর্জুনকে স্বাধীনভাবে বিচার করার আহ্বান জানানোর পর (১৮.৬৩), শ্রীকৃষ্ণ গীতার চূড়ান্ত আশ্বাস দেন: অতিরিক্ত অপরাধবোধ ও ভয় ছেড়ে নির্ভর করো, শোক কোরো না।',
      hi: 'अर्जुन को स्वतंत्र विचार के लिए प्रेरित करने (१८.६३) के तुरंत बाद श्रीकृष्ण गीता का अंतिम आश्वासन देते हैं: भारी अपराधबोध और भय छोड़कर विश्वास रखो, शोक मत करो।',
    },
    whyThisVerse: {
      en: 'It meets moments of deep exhaustion and guilt with quiet reassurance—reminding you that you do not have to carry everything alone.',
      bn: 'গভীর ক্লান্তি ও অপরাধবোধের মুহূর্তে এটি শান্ত আশ্বাস দেয়—সব ভার একা বয়ে বেড়াতে হয় না।',
      hi: 'गहरी थकान और अपराधबोध के क्षणों में यह शांत संबल देता है कि हर बोझ अकेले ढोना आवश्यक नहीं है।',
    },
    whatItDoesNotMean: {
      en: 'It does not excuse harming others or abandoning basic ethical care; true trust expresses itself through calm, responsible living.',
      bn: 'এর অর্থ অন্যের ক্ষতি করা বা নৈতিক দায়িত্ব এড়িয়ে যাওয়া নয়; প্রকৃত আস্থা প্রকাশ পায় শান্ত ও দায়িত্বশীল জীবনযাপনে।',
      hi: 'इसका अर्थ किसी को हानि पहुँचाना या नैतिक जिम्मेदारी से भागना नहीं है; सच्चा समर्पण शांत और जिम्मेदार जीवन में झलकता है।',
    },
    interpretations: {
      modern: {
        en: 'When over-analysis becomes paralysis, the wisest move is often a single act of trust in a larger order.',
        bn: 'অতিরিক্ত বিশ্লেষণ যখন পক্ষাঘাত হয়, তখন বড় কোনো ব্যবস্থার উপর একটিই ভরসার পদক্ষেপ সবচেয়ে জ্ঞানী।',
        hi: 'जब अत्यधिक विश्लेषण व्यक्ति को जकड़ ले, तब बड़े संतुलन पर विश्वास का एक शांत कदम सबसे समझदारी भरा होता है।',
      },
      advaita: {
        en: 'Surrender is the dissolution of the separate doer. What remains is peace itself.',
        bn: 'আত্মসমর্পণ পৃথক কর্তার বিলয়। যা অবশিষ্ট থাকে তা শান্তিই।',
        hi: 'समर्पण अलग अहंकारी कर्ता-भाव का विलय है; उसके बाद जो शेष रहता है, वही सच्ची शांति है।',
      },
      bhakti: {
        en: 'This is the heart of the Gita: let go and be held. Do not grieve.',
        bn: 'এটিই গীতার হৃদয়: ছেড়ে দাও, ধরা পড়ো। শোক করো না।',
        hi: 'यही गीता का हृदय है: अतिरिक्त चिंता छोड़ें, आश्रय लें और शोक न करें।',
      },
    },
    topics: ['grief', 'anxiety', 'purpose'],
    keywords: ['surrender', 'trust', 'let go', 'grief', 'guilt', 'overthinking', 'peace', 'refuge'],
  }),
  makeVerse({
    id: 'BG-18.78',
    chapter: 18,
    verse: 78,
    sanskrit: 'यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः । तत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम ॥',
    transliteration: 'yatra yogeśvaraḥ kṛṣṇo yatra pārtho dhanur-dharaḥ | tatra śrīr vijayo bhūtir dhruvā nītir matir mama ||',
    translation: {
      en: 'Wherever there is Krishna, the master of yoga, and wherever there is Arjuna, the skilled archer, there reside prosperity, victory, lasting wellbeing, and firm righteousness—such is my conviction.',
      bn: 'যেখানে যোগেশ্বর শ্রীকৃষ্ণ এবং যেখানে ধনুর্ধর অর্জুন উপস্থিত, সেখানেই শ্রী, বিজয়, ঐশ্বর্য ও অবিচল ন্যায়নীতি বিরাজ করে—এটাই আমার দৃঢ় মত।',
      hi: 'जहाँ योगेश्वर श्रीकृष्ण हैं और जहाँ धनुर्धारी अर्जुन हैं, वहीं श्री, विजय, विभूति और अटल नीति रहती है—ऐसा मेरा दृढ़ मत है।',
    },
    context: {
      en: 'In the very final verse of the Bhagavad Gita, Sanjaya summarizes the entire 700-verse dialogue as the partnership of calm wisdom and skilled action.',
      bn: 'ভগবদ্গীতার একেবারে শেষ শ্লোকে সঞ্জয় পুরো ৭০০ শ্লোকের সংবাদের সারসংক্ষেপ করেন—শান্ত জ্ঞান ও দক্ষ কর্মের সমন্বয়।',
      hi: 'भगवद्गीता के अंतिम श्लोक में संजय सम्पूर्ण ७०० श्लोकों के संवाद का सार देते हैं—शांत विवेक और कुशल कर्म का संगम।',
    },
    whyThisVerse: {
      en: 'It closes the Gita with a timeless formula: wisdom without action drifts, action without wisdom harms—together they flourish.',
      bn: 'এটি গীতাকে এক চিরন্তন সূত্রে শেষ করে: কর্মহীন জ্ঞান দিক হারায়, জ্ঞানহীন কর্ম ক্ষতি করে—উভয়ের মিলনেই প্রকৃত কল্যাণ।',
      hi: 'यह गीता का समापन एक शाश्वत सूत्र से करता है: कर्म बिना विवेक दिशाहीन है और विवेक बिना कर्म अधूरा—दोनों के मेल से कल्याण होता है।',
    },
    whatItDoesNotMean: {
      en: 'It does not promise effortless wealth without ethics; note the final anchor ‘dhruvā nītiḥ’—unwavering fairness and sound judgment.',
      bn: 'এটি নৈতিকতা ছাড়া সহজ সাফল্যের প্রতিশ্রুতি দেয় না; মূল ভিত্তিটি হলো ‘ধ্রুবা নীতিঃ’—অবিচল ন্যায় ও সৎ বিচারবুদ্ধি।',
      hi: 'यह बिना नैतिकता के आसान सफलता का वादा नहीं करता; अंतिम आधार ‘ध्रुवा नीतिः’ है—यानी अटल न्याय और सही विवेक।',
    },
    interpretations: {
      modern: {
        en: 'Pair clear strategy (wisdom) with disciplined execution (action). When both show up together, integrity and lasting results follow.',
        bn: 'স্পষ্ট পরিকল্পনা (জ্ঞান) এবং শৃঙ্খলাবদ্ধ বাস্তবায়নকে (কর্ম) একসাথে যুক্ত করুন—তবেই সততা ও দীর্ঘস্থায়ী সাফল্য আসে।',
        hi: 'स्पष्ट दृष्टि (विवेक) को अनुशासित क्रियान्वयन (कर्म) से जोड़ें—तभी नैतिकता और स्थायी परिणाम मिलते हैं।',
      },
      advaita: {
        en: 'When outer skill aligns harmoniously with inner clarity, life moves with strength and grace.',
        bn: 'বাইরের দক্ষতা যখন অন্তরের স্বচ্ছতার সাথে মিলে যায়, তখন জীবন শক্তি ও সৌন্দর্যে এগিয়ে চলে।',
        hi: 'जब बाहरी कौशल आंतरिक स्पष्टता के साथ जुड़ता है, तब जीवन बल और संतुलन से आगे बढ़ता है।',
      },
      bhakti: {
        en: 'Walk faithfully alongside grace while doing your honest part; together they sustain lasting goodness.',
        bn: 'নিজের সৎ দায়িত্ব পালন করে আস্থার সাথে এগিয়ে যান—এই যুগলবন্দিতেই স্থায়ী মঙ্গল নিহিত।',
        hi: 'अपना ईमानदार कर्तव्य निभाते हुए श्रद्धा के साथ चलें; इसी संगम में स्थायी मंगल बसता है।',
      },
    },
    topics: ['duty', 'work', 'purpose'],
    keywords: ['wisdom', 'action', 'partnership', 'victory', 'prosperity', 'ethics', 'finale', 'success'],
  }),
];

export const VERIFIED_VERSE_MAP = new Map<string, VerseRecord>(
  VERIFIED_VERSES.map((v) => [v.id, v])
);

export const VERIFIED_VERSE_IDS = new Set<string>(VERIFIED_VERSES.map((v) => v.id));

export function getVerifiedVerseById(id: string): VerseRecord | undefined {
  const verse = VERIFIED_VERSE_MAP.get(id);
  if (!verse || verse.status !== 'PUBLISHED') {
    return undefined;
  }
  return verse;
}
