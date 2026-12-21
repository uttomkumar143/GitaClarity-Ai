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
