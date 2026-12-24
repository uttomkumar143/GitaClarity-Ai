import type { SupportedLang } from './concepts';

export type EmotionId =
  | 'anxiety_fear'
  | 'grief_loss'
  | 'anger_hurt'
  | 'guilt_regret'
  | 'burnout_fatigue'
  | 'confusion_dilemma'
  | 'pride_ego'
  | 'devotion_longing'
  | 'curiosity_study'
  | 'neutral';

export type AddressStyle = 'partha' | 'friend';

export type InterpretationLens = 'modern' | 'advaita' | 'bhakti';

export type FollowUpIntent =
  | 'new_question'
  | 'simplify'
  | 'go_deeper'
  | 'give_example'
  | 'next_verse'
  | 'switch_lens'
  | 'why_meaning'
  | 'compare'
  | 'action_plan';

export type ArchetypeId =
  | 'outcome_fear'
  | 'heartbreak_grief'
  | 'anger_cooling'
  | 'career_confusion'
  | 'relationship_boundary'
  | 'self_doubt_failure'
  | 'burnout_reset'
  | 'guilt_healing'
  | 'devotion_calm'
  | 'inner_study';

export const ADDRESS_LABEL: Record<SupportedLang, Record<AddressStyle, string>> = {
  bn: { partha: 'পার্থ', friend: 'প্রিয় বন্ধু' },
  en: { partha: 'Partha', friend: 'Dear friend' },
  hi: { partha: 'पार्थ', friend: 'प्रिय सखा' },
};

export const EMOTION_OPENINGS: Record<SupportedLang, Record<EmotionId, string[]>> = {
  bn: {
    anxiety_fear: [
      '{addr}, ভবিষ্যতের অজানা শঙ্কা যখন মনের দরজায় কড়া নাড়ে, তখন শ্বাসও ভারী হয়ে আসে। একটু থামো—তোমার এই অস্থিরতা আমি গভীরভাবে অনুভব করছি।',
      '{addr}, যে চিন্তা এখনো ঘটেনি, তার বোঝা আজকের কাঁধে নিয়ে মনকে ক্লান্ত কোরো না। শান্ত হয়ে শোনো, তোমার ভেতরে স্থিরতার আশ্রয় আছে।',
      '{addr}, অনিশ্চয়তার মেঘ যতই ঘন মনে হোক, তোমার বর্তমান মুহূর্তের প্রচেষ্টাই সবচেয়ে সত্য। এই ভয়ের মাঝেও তুমি একা নও।',
    ],
    grief_loss: [
      '{addr}, হৃদয় ভেঙে গেলে বা প্রিয় কিছু হারালে পৃথিবীটা হঠাৎ নিঃশব্দ ও ভারী হয়ে ওঠে। তোমার এই বেদনা কোনো দুর্বলতা নয়—এটি গভীর অনুভবের চিহ্ন।',
      '{addr}, শোকের সময় জোর করে হাসার প্রয়োজন নেই। বুকের ভেতরের ভারটাকে একটু শান্তভাবে বয়ে যেতে দাও—আমি পাশে থেকে তোমাকে স্বচ্ছ আলোর দিকে নিয়ে যাচ্ছি।',
      '{addr}, যখন মনে হয় কোনো কিছুই আর আগের মতো হবে না, তখন স্থির হয়ে একটু নিশ্বাস নাও। কষ্টের রাত্রি কখনোই চিরস্থায়ী হয় না।',
    ],
    anger_hurt: [
      '{addr}, আঘাত পেলে বা অবিচার দেখলে মনের ভেতর ক্রোধের আগুন জ্বলে ওঠা স্বাভাবিক। কিন্তু আগুন প্রথমে সেই পাত্রকেই পোড়ায়, যে সেটিকে ধরে রাখে।',
      '{addr}, তোমার ক্ষোভ ও কষ্টের পেছনে নিশ্চয়ই গভীর কারণ আছে। তবু তাৎক্ষণিক প্রতিক্রিয়ার আগে একটি শান্ত শ্বাস তোমাকে নিজের সত্যিকারের শক্তি ফিরিয়ে দেবে।',
      '{addr}, অন্যের রূঢ় আচরণ যেন তোমার ভেতরের শান্তিকে কেড়ে নিতে না পারে। চলো, একটু ধীর হয়ে দেখি এই মুহূর্তে সবচেয়ে মর্যাদাপূর্ণ পথ কোনটি।',
    ],
    guilt_regret: [
      '{addr}, অতীতের ভুল বারবার মনে পড়লে নিজেকে ক্ষমা করা খুব কঠিন মনে হয়। কিন্তু মনে রেখো, অনুশোচনা যখন শেখায় তখন তা আলোকবর্তিকা—শুধু জ্বালালে তা শৃঙ্খল।',
      '{addr}, তুমি মানুষ—আর প্রতিটি মানুষই অভিজ্ঞতার মধ্য দিয়ে শেখে। নিজেকে দোষারোপের জাল থেকে মুক্ত করে আজকের সৎ পদক্ষেপে ফিরে এসো।',
      '{addr}, যা হয়ে গেছে তা বদলানো যাবে না, কিন্তু আজ তুমি কোন মানুষটি হবে তা তোমারই হাতে। এই বোঝা নামিয়ে রেখে শান্তভাবে শোনো।',
    ],
    burnout_fatigue: [
      '{addr}, দীর্ঘদিন ধরে সবার প্রত্যাশা ও দায়িত্ব বহন করতে করতে শরীর ও মন দুটোই ক্লান্ত হয়ে পড়েছে। এই ক্লান্তি লুকানোর নয়—এটি বিশ্রাম ও ভারসাম্যের ডাক।',
      '{addr}, টানা দৌড়াতে থাকলে পথও ঝাপসা হয়ে যায়। আজ একটু ধীরে চলো, নিশ্বাস নাও—নিজেকে নতুন করে গড়ে তোলার অধিকার তোমার আছে।',
      '{addr}, ভেতরের প্রদীপটা নিভে যায়নি, কেবল তেলের অভাব পড়েছে। চলো দেখি কীভাবে কর্ম ও শান্তির মাঝে সুন্দর সামঞ্জস্য ফেরানো যায়।',
    ],
    confusion_dilemma: [
      '{addr}, দুটি পথের মাঝে দাঁড়িয়ে মন যখন দোদুল্যমান হয়, তখন বোঝা যায় তুমি দায়িত্বশীলভাবে ভাবছ। দ্বিধা অজ্ঞতার নয়—সত্যিকারের গুরুত্ব দেওয়ারই লক্ষণ।',
      '{addr}, রণাঙ্গনের মাঝখানে আমার পাশে দাঁড়িয়ে অর্জুনের মনেও ঠিক এমনই দোটানা জেগেছিল। ধৈর্য ধরো, কুয়াশা সরে গেলে পথ স্পষ্ট দেখা যাবে।',
      '{addr}, তাড়াহুড়ো করে সিদ্ধান্ত নেওয়ার চাপ সরিয়ে রাখো। চলো, নিরপেক্ষ দৃষ্টিতে কর্তব্য, পরিণাম ও অন্তরের সত্যকে পরখ করি।',
    ],
    pride_ego: [
      '{addr}, সাফল্য বা অবস্থানের অহংকার অনেক সময় সূক্ষ্মভাবে এসে আমাদের সরলতা ও শান্তিকে আড়াল করে দেয়। নিজের ভেতরটাকে সৎভাবে দেখা বড় সাহসের কাজ।',
      '{addr}, যে মন নিজের সীমা স্বীকার করতে পারে, সেই মনই সত্যিকারের বড় হয়। চলো, বিনয় ও স্বচ্ছতার দৃষ্টিতে বিষয়টিকে দেখি।',
      '{addr}, প্রশংসা ও নিন্দা দুটোই ক্ষণস্থায়ী বাতাসের মতো। নিজেকে বড় প্রমাণ করার চাপ ছেড়ে সহজ স্বরূপে স্থির হও।',
    ],
    devotion_longing: [
      '{addr}, তোমার মনের এই ব্যাকুলতা ও প্রেমময় অনুসন্ধানই সবচেয়ে পবিত্র আহ্বান। যখন হৃদয় সত্যের খোঁজে নত হয়, তখন আলো নিজেই কাছে আসে।',
      '{addr}, বাহ্যিক কোলাহলের মাঝেও তুমি যে অন্তরের গভীর সংযোগ চাইছ, সেটাই আসল শক্তি। নীরব মনে এই বাণী গ্রহণ করো।',
      '{addr}, ভালোবাসা ও সমর্পণে কোনো জটিল আড়ম্বর লাগে না—শুধু খাঁটি হৃদয়ই যথেষ্ট। এসো, এই শ্লোকের রস আস্বাদন করি।',
    ],
    curiosity_study: [
      '{addr}, তোমার এই বিনীত জিজ্ঞাসা প্রশংসনীয়। গীতা কেবল পড়ার গ্রন্থ নয়—প্রতিদিনের জীবনকে স্পষ্টভাবে দেখার এক উজ্জ্বল আয়না।',
      '{addr}, যে মন প্রশ্ন করে এবং গভীরভাবে বুঝতে চায়, জ্ঞান তার কাছেই ধরা দেয়। চলো, শ্লোকের মূল তাৎপর্যে প্রবেশ করি।',
      '{addr}, খুব সুন্দর প্রশ্ন করেছ। প্রাচীন এই দর্শন আজকের জীবনেও কতটা জীবন্ত, চলো একসাথে তা দেখে নিই।',
    ],
    neutral: [
      '{addr}, তোমার মনের কথা শান্তভাবে আমার কাছে রেখেছ, এজন্য ধন্যবাদ। চলো, গীতার প্রামাণিক আলোকবর্তিকা দিয়ে বিষয়টিকে স্পষ্টভাবে দেখি।',
      '{addr}, জীবনের প্রতিটি প্রশ্নের উত্তর তাড়াহুড়োয় নয়, শান্ত উপলব্ধিতে মেলে। একটু স্থির হয়ে এই দিকনির্দেশনাটি পড়ো।',
      '{addr}, যে পরিস্থিতি এখন জটিল মনে হচ্ছে, সঠিক দৃষ্টিভঙ্গি পেলে তার ভেতর থেকেও শান্তির পথ বেরিয়ে আসে।',
    ],
  },
  en: {
    anxiety_fear: [
      '{addr}, when tomorrow feels uncertain, even a quiet breath can feel heavy. Pause for a moment—I hear how tense your mind is right now.',
      '{addr}, do not exhaust today carrying the weight of events that have not happened yet. Let us steady your gaze on what is actually in front of you.',
      '{addr}, however thick the fog of worry appears, steady effort in this present moment remains solid ground. You are not facing this storm blindly.',
    ],
    grief_loss: [
      '{addr}, when you lose someone or something dear, the whole world suddenly grows silent and heavy. This ache is not weakness—it is the measure of how deeply you cared.',
      '{addr}, you do not have to force cheerfulness through grief. Let the sorrow breathe gently while we look together toward what endures.',
      '{addr}, when nothing feels like it will ever be whole again, take one unhurried breath. Even the longest night of sorrow yields to dawn.',
    ],
    anger_hurt: [
      '{addr}, when hurt or unfairness strikes, anger rushes in quickly. Yet fire always scorches the vessel that holds it before it touches anyone else.',
      '{addr}, your frustration carries real hurt beneath it. Before reacting in heat, one quiet breath returns the reins of your dignity to your own hands.',
      '{addr}, do not let another person’s harshness steal your inner clarity. Let us step back together and find the response that honors your peace.',
    ],
    guilt_regret: [
      '{addr}, replaying past mistakes can trap a sincere heart in relentless self-blame. Remember: remorse that teaches is a lamp; remorse that only punishes is a chain.',
      '{addr}, you are human, and every growing soul learns through stumbles. Release the loop of harshness and return gently to what you can mend today.',
      '{addr}, yesterday cannot be rewritten, yet who you choose to become from this very hour belongs entirely to you.',
    ],
    burnout_fatigue: [
      '{addr}, carrying endless expectations without pausing drains both body and spirit. Your fatigue is not failure—it is an honest call for rhythm and rest.',
      '{addr}, running faster never clears a tired mind. Slow down for a moment and remember that sustainable effort requires quiet restoration.',
      '{addr}, your inner flame has not gone out; it simply needs fresh air and steady balance. Let us look at how to restore your strength.',
    ],
    confusion_dilemma: [
      '{addr}, standing torn between two paths shows that you care about choosing with conscience. Hesitation here is not weakness—it is the beginning of honest discernment.',
      '{addr}, Arjuna felt that very weight standing between two lines of duty. Let the urgency settle for a moment so clarity can rise.',
      '{addr}, set aside the pressure to solve everything in one rush. Let us weigh duty, consequences, and your deepest values calmly.',
    ],
    pride_ego: [
      '{addr}, pride often arrives quietly, wrapped inside achievement or wounded dignity. Looking honestly within takes rare courage and maturity.',
      '{addr}, a mind humble enough to pause and reflect grows far steadier than one defending its image. Let us view this with quiet clarity.',
      '{addr}, praise and criticism pass like shifting winds. Step out of the exhaustion of proving yourself and rest in grounded truth.',
    ],
    devotion_longing: [
      '{addr}, that quiet longing for truth and shelter is the purest movement of the heart. Whenever sincerity bends inward, grace meets it halfway.',
      '{addr}, seeking deeper connection amidst daily noise is itself a rare strength. Receive this verse with an unhurried, open mind.',
      '{addr}, genuine devotion asks for no grandeur—only an honest heart. Let us sit gently with what the Gita offers here.',
    ],
    curiosity_study: [
      '{addr}, your sincere question is welcome. The Gita is not merely ancient scripture to recite—it is a living mirror for thoughtful daily conduct.',
      '{addr}, clarity reveals itself to a mind that asks with humility and patience. Let us explore the heart of this teaching together.',
      '{addr}, that is a deeply worthwhile inquiry. Notice how sharply this timeless wisdom speaks to modern life.',
    ],
    neutral: [
      '{addr}, thank you for bringing this thought openly. Let us look at it calmly through the light of verified Gita wisdom.',
      '{addr}, enduring clarity rarely comes from hurried answers; it arrives when we examine life with steadiness. Consider this gently.',
      '{addr}, even a tangled situation softens once we view it from a wider, calmer standpoint.',
    ],
  },
  hi: {
    anxiety_fear: [
      '{addr}, जब भविष्य की अनिश्चितता मन के द्वार पर दस्तक देती है, तब शांत सांस लेना भी भारी लगने लगता है। थोड़ा ठहरो—मैं तुम्हारी इस बेचैनी को गहराई से समझता हूँ।',
      '{addr}, जो अभी हुआ ही नहीं, उसका बोझ आज के कंधों पर रखकर मन को मत थकाओ। शांत होकर देखो कि इस क्षण तुम्हारे हाथ में क्या है।',
      '{addr}, चिंता का कोहरा चाहे जितना घना हो, वर्तमान में किया गया सच्चा प्रयास हमेशा ठोस सहारा रहता है। इस घबराहट में तुम अकेले नहीं हो।',
    ],
    grief_loss: [
      '{addr}, जब कोई प्रियजन या प्यारी आशा छूट जाती है, तो चारों ओर अचानक सूनापन छा जाता है। तुम्हारी यह पीड़ा कमजोरी नहीं—गहरे प्रेम का प्रमाण है।',
      '{addr}, शोक की घड़ी में जबरदस्ती मुस्कुराने की जरूरत नहीं है। मन के भारीपन को सहजता से शांत होने दो—आओ, मिलकर उस सत्य की ओर देखें जो अडिग रहता है।',
      '{addr}, जब लगता है कि कुछ भी पहले जैसा नहीं होगा, तब एक धीमी गहरी सांस लो। दुख की लंबी रात भी सदैव भोर को जगह देती है।',
    ],
    anger_hurt: [
      '{addr}, जब आघात या अन्याय होता है, तो क्रोध तुरंत उभर आता है। पर क्रोध की आग सबसे पहले उसी पात्र को जलाती है जो उसे थामे रखता है।',
      '{addr}, तुम्हारे रोष के भीतर छिपी चोट वास्तविक है। तुरंत प्रतिक्रिया से पहले एक शांत श्वास तुम्हारे विवेक और गरिमा को वापस तुम्हारे हाथ में सौंप देगी।',
      '{addr}, किसी और की कठोरता को अपनी भीतरी शांति छीनने मत दो। आओ, थोड़ा ठहरकर सबसे संतुलित मार्ग देखें।',
    ],
    guilt_regret: [
      '{addr}, पुरानी गलतियाँ बार-बार याद आएँ तो स्वयं को क्षमा करना कठिन लगता है। पर याद रखो—जो पश्चाताप सिखाता है वह दीपक है, जो केवल जलाता है वह बंधन।',
      '{addr}, तुम मनुष्य हो, और हर बढ़ता हुआ मन अनुभव से सीखता है। आत्मग्लानि के चक्र से निकलकर आज के सच्चे सुधार पर लौट आओ।',
      '{addr}, बीता हुआ कल बदला नहीं जा सकता, पर आज तुम किस दिशा में चलोगे यह पूरी तरह तुम्हारे हाथ में है।',
    ],
    burnout_fatigue: [
      '{addr}, लगातार जिम्मेदारियाँ और अपेक्षाएँ ढोते रहने से शरीर व मन दोनों थक जाते हैं। यह थकान हार नहीं—संतुलन और विश्राम की पुकार है।',
      '{addr}, बिना रुके दौड़ने से मार्ग और धुंधला हो जाता है। थोड़ा धीमे चलो और गहरी सांस लो—विश्राम भी साधना का हिस्सा है।',
      '{addr}, तुम्हारे भीतर का दीपक बुझा नहीं है, उसे बस थोड़ी शांति और लय चाहिए। आओ देखते हैं संतुलन कैसे लौटे।',
    ],
    confusion_dilemma: [
      '{addr}, दो मार्गों के बीच उलझन में खड़ा होना दिखाता है कि तुम विवेकपूर्वक चुनाव करना चाहते हो। यह दुविधा कमजोरी नहीं, बल्कि ईमानदार चिंता है।',
      '{addr}, कुरुक्षेत्र में मेरे समीप खड़े होकर अर्जुन के भीतर भी यही द्वंद्व उठा था। थोड़ा धैर्य रखो, कोहरा छटते ही दिशा साफ दिखेगी।',
      '{addr}, जल्दबाजी में निर्णय लेने का दबाव थोड़ा कम करो। आओ कर्तव्य, परिणाम और भीतरी सत्य को शांत दृष्टि से परखें।',
    ],
    pride_ego: [
      '{addr}, अहंकार अक्सर सफलता या आहत स्वाभिमान के रूप में चुपचाप आ जाता है। अपने भीतर ईमानदारी से झाँकना सच्चे साहस का काम है।',
      '{addr}, जो मन विनम्रता से स्वयं को देख सकता है, वही वास्तव में स्थिर बनता है। आओ सरलता के प्रकाश में इसे समझें।',
      '{addr}, प्रशंसा और निंदा हवा के झोंकों की तरह आती-जाती हैं। स्वयं को सिद्ध करने की थकान छोड़कर शांत सत्य में ठहरो।',
    ],
    devotion_longing: [
      '{addr}, हृदय की यह प्रेमपूर्ण व्याकुलता और सत्य की पुकार सबसे पवित्र भाव है। जब मन सच्चाई से झुकता है, तब कृपा स्वयं मार्ग बना देती है।',
      '{addr}, बाहरी कोलाहल में भी गहरा संबंध खोजने की तुम्हारी चाह ही तुम्हारी सच्ची शक्ति है। शांत भाव से इस श्लोक को सुनो।',
      '{addr}, सच्ची भक्ति को किसी दिखावे की आवश्यकता नहीं—केवल सरल हृदय पर्याप्त है। आओ इस गीता-बोध में ठहरें।',
    ],
    curiosity_study: [
      '{addr}, तुम्हारी विनम्र जिज्ञासा सराहनीय है। गीता केवल पढ़ने का ग्रंथ नहीं, बल्कि दैनिक जीवन को स्पष्ट देखने का जीवंत दर्पण है।',
      '{addr}, जो मन धैर्य और प्रश्न के साथ खोजता है, बोध उसी के सामने खुलता है। आओ इस शिक्षा के मर्म में उतरें।',
      '{addr}, बहुत सुंदर प्रश्न है। देखो कि यह प्राचीन ज्ञान आज के जीवन में भी कितना सटीक और जीवंत है।',
    ],
    neutral: [
      '{addr}, अपने मन की बात सहजता से रखने के लिए धन्यवाद। आओ प्रमाणित गीता-ज्ञान के प्रकाश में इसे शांत होकर देखें।',
      '{addr}, सच्ची स्पष्टता जल्दबाजी के उत्तरों में नहीं, बल्कि शांत चिंतन में मिलती है। इस मार्गदर्शन को धीरे-धीरे पढ़ो।',
      '{addr}, जब हम व्यापक दृष्टि से देखते हैं, तो उलझी हुई परिस्थिति के बीच से भी संतुलित राह दिखाई देने लगती है।',
    ],
  },
};

export const LENS_BRIDGES: Record<SupportedLang, Record<InterpretationLens, string>> = {
  bn: {
    modern: 'আজকের বাস্তব জীবনের দৃষ্টিতে এর অর্থ হলো:',
    advaita: 'গভীর অদ্বৈত ও আত্মজ্ঞানের দৃষ্টিতে দেখলে:',
    bhakti: 'প্রেমময় ভক্তি ও শরণাগতির দৃষ্টিতে দেখলে:',
  },
  en: {
    modern: 'Viewed through everyday modern life:',
    advaita: 'Seen through non-dual self-inquiry:',
    bhakti: 'Heard through loving devotion and trust:',
  },
  hi: {
    modern: 'आज के व्यावहारिक जीवन की दृष्टि से:',
    advaita: 'अद्वैत और आत्मज्ञान की गहरी दृष्टि से:',
    bhakti: 'प्रेमपूर्ण भक्ति और शरणागति की दृष्टि से:',
  },
};

export const GUARDRAIL_INTRO: Record<SupportedLang, string> = {
  bn: 'একটি সূক্ষ্ম ভুল ধারণা এখানে এড়িয়ে চলা জরুরি—',
  en: 'One subtle misunderstanding worth setting aside—',
  hi: 'एक सूक्ष्म भ्रम से यहाँ बचना आवश्यक है—',
};

export const SECOND_VERSE_BRIDGE: Record<SupportedLang, string> = {
  bn: 'এর পরিপূরক হিসেবে গীতার আরও একটি শ্লোক এই দৃষ্টিকে সম্পূর্ণ করে:',
  en: 'A companion verse from the Gita rounds out this clarity:',
  hi: 'इसके पूरक रूप में गीता का एक और श्लोक इस समझ को पूरा करता है:',
};

export interface ArchetypeContent {
  steps: string[];
  example: string;
  simplify: string;
  questions: string[];
}

export const ARCHETYPE_GUIDE: Record<SupportedLang, Record<ArchetypeId, ArchetypeContent>> = {
  bn: {
    outcome_fear: {
      steps: [
        'আজ একটি কাগজে দুটি তালিকা বানাও: “আমার নিয়ন্ত্রণে যা আছে” এবং “আমার নিয়ন্ত্রণে যা নেই”।',
        'পরবর্তী ৬০ মিনিট শুধু নিজের হাতের কাজটিতে মনোযোগ দাও—ফলাফলের হিসাবটি কিছুক্ষণের জন্য তুলে রাখো।',
        'দিন শেষে ফলের বদলে নিজের সৎ চেষ্টার জন্য নিজেকে একটি শান্ত কৃতজ্ঞতা জানাও।',
      ],
      example: 'মনে করো একজন শিক্ষার্থী পরীক্ষার আগের রাতে ফল নিয়ে আতঙ্কিত হয়ে ঘুমোতে পারছে না। গীতা তাকে পড়া ছেড়ে দিতে বলছে না—বরং বলছে: “আগামীকালের নম্বর এখন তোমার হাতে নেই; আজকের শান্ত পুনরাবৃত্তি ও ঘুমই তোমার প্রকৃত কর্ম।”',
      simplify: 'সহজ কথায়: তোমার কাজ বীজ বোনা ও যত্ন নেওয়া। কখন বৃষ্টি হবে তা নিয়ে কাঁদলে হাতের কাজটাই থেমে যায়। মন দিয়ে চেষ্টা করো, আর ফলাফলের ভয় ছেড়ে দাও।',
      questions: [
        'এই মুহূর্তে এমন কোন একটি ছোট কাজ আছে যা পুরোপুরি তোমার নিজের হাতে?',
        'ফলাফলের ভয় যদি কিছুক্ষণের জন্য কমে যেত, তবে তুমি আজ কীভাবে কাজটা করতে?',
        'অনিশ্চয়তাকে সম্পূর্ণ দূর করার বদলে তার সাথে শান্তভাবে হাঁটা কি সম্ভব?',
      ],
    },
    heartbreak_grief: {
      steps: [
        'আজ নিজেকে জোর করে স্বাভাবিক দেখানোর চাপ দিয়ো না—নীরবে ১০ মিনিট নিজের অনুভূতিকে স্বীকার করো।',
        'পুরনো কথোপকথন বা বেদনাময় স্মৃতি বারবার না খুলে আজ অন্তত একটি ছোট যত্নশীল অভ্যাস পালন করো (জল খাওয়া, হাঁটা বা ঘুম)।',
        'বিশ্বস্ত একজন বন্ধু বা প্রিয়জনের সাথে তোমার মনের ভার সংক্ষেপে ভাগ করে নাও।',
      ],
      example: 'একটি সম্পর্ক ভেঙে গেলে মন বারবার অতীতের সুন্দর দিনগুলোতে ফিরে যায় এবং নিজেকে দোষ দেয়। গীতার দৃষ্টিভঙ্গি মনে করিয়ে দেয়: ঋতুর মতো সুখ-দুঃখের আনাগোনা প্রাকৃতিক; ভালোবাসার অভিজ্ঞতা তোমার মর্যাদাকে কমায়নি, বরং গভীর করেছে।',
      simplify: 'সহজ কথায়: মেঘ যতই কালো হোক, আকাশ কখনো নষ্ট হয় না। এই গভীর কষ্টটা আজকের আবহাওয়া—তোমার পুরো জীবন নয়। ধীরে শ্বাস নাও, সময় তার আরোগ্যের কাজ করবে।',
      questions: [
        'আজ তোমার হৃদয়কে সবচেয়ে বেশি কোন ছোট যত্নটুকু দরকার?',
        'যাকে বা যাকে হারালে, সেই অভিজ্ঞতা থেকে তুমি নিজের কোন শক্তির পরিচয় পেলে?',
        'কষ্টের মাঝেও কোন একটি স্থির সম্পর্ক বা অভ্যাস তোমাকে আজও ধরে রেখেছে?',
      ],
    },
    anger_cooling: {
      steps: [
        'রাগ উঠে গেলে উত্তর দেওয়ার আগে অন্তত ১০ বার ধীরে শ্বাস নাও—প্রয়োজনে ঘর থেকে ২ মিনিট সরে যাও।',
        'মনে মনে আলাদা করো: আসলে কী ঘটেছে (তথ্য) এবং আমার মন কী ধরে নিচ্ছে (অনুমান)।',
        'রাগ কমলে সংক্ষিপ্ত, ভদ্র ও স্পষ্ট ভাষায় নিজের সীমাটি জানিয়ে দাও।',
      ],
      example: 'অফিসে কেউ অন্যায্যভাবে তোমার কাজের সমালোচনা করলে তাৎক্ষণিক ঝগড়া করলে শেষমেশ তোমার নিজেরই শান্তি ও সম্মান ক্ষুণ্ণ হয়। শান্ত বিরতি নিয়ে তথ্যভিত্তিক উত্তর দিলে তুমি নিজেকেও রক্ষা করো এবং পরিস্থিতিও নিয়ন্ত্রণ করো।',
      simplify: 'সহজ কথায়: গরম লোহায় হাত দিলে হাতই পুড়বে। রাগের মাথায় নেওয়া প্রতিটি সিদ্ধান্ত পরে অনুশোচনা আনে। আগে মন ঠান্ডা করো, তারপর দৃঢ়ভাবে কথা বলো।',
      questions: [
        'এই রাগের নিচে কি আঘাত, ভয়, না অসম্মানের অনুভূতি লুকিয়ে আছে?',
        'যদি ২৪ ঘণ্টা পর এই ঘটনার দিকে তাকাও, তবে আজকের কোন প্রতিক্রিয়াটি নিয়ে তুমি গর্বিত থাকবে?',
        'তুমি কি শান্ত থেকেও নিজের সীমা স্পষ্ট করে বলতে পারো?',
      ],
    },
    career_confusion: {
      steps: [
        'পরের ৭ দিনের জন্য বিশাল সিদ্ধান্তের চাপ স্থগিত রেখে দুটি বিকল্পের সুবিধা ও ঝুঁকি এক পাতায় লেখো।',
        'একজন অভিজ্ঞ ও নিরপেক্ষ মানুষের সাথে নিজের ভাবনাটি আলোচনা করো—যিনি কেবল প্রশংসা বা ভয় দেখান না।',
        'নিজের শক্তি ও মূল্যবোধের সাথে মেলে এমন একটি ছোট পরীক্ষা বা পদক্ষেপ এই সপ্তাহেই শুরু করো।',
      ],
      example: 'ধরো দুটি চাকরির প্রস্তাব সামনে—একটিতে বেতন বেশি কিন্তু মানসিক শান্তি নেই, অন্যটিতে শেখার সুযোগ ও সুস্থ পরিবেশ। স্বধর্ম মানে কেবল বাইরের খ্যাতি নয়; যে কাজে তোমার সততা, দক্ষতা ও দীর্ঘমেয়াদি ভারসাম্য টিকে থাকে, সেটিই সত্যিকারের পথ।',
      simplify: 'সহজ কথায়: অন্যের জুতো পরে দৌড়াতে গেলে পা ব্যথা করবেই। নিজের সামর্থ্য ও নৈতিকতাকে বুঝে এক ধাপ করে এগোও—পুরো রাস্তা এক দিনে দেখার দরকার নেই।',
      questions: [
        'তোমার এই সিদ্ধান্তের পেছনে কি অন্যের প্রত্যাশা বেশি কাজ করছে, নাকি নিজের প্রকৃত সামর্থ্য?',
        'পরবর্তী ৬ মাসে কোন দক্ষতা বা অভিজ্ঞতা তোমাকে সবচেয়ে বেশি সমৃদ্ধ করবে?',
        'সবচেয়ে খারাপ কী হতে পারে, আর সেটা ঘটলেও তুমি কীভাবে সামলে উঠবে?',
      ],
    },
    relationship_boundary: {
      steps: [
        'প্রত্যাশা ও বাস্তবতা আলাদা করে দেখো—তুমি অন্যকে বদলাতে পারো না, শুধু নিজের আচরণ ও সীমা নির্ধারণ করতে পারো।',
        'ক্ষোভের বদলে শান্তভাবে বলো কোন আচরণটি তোমাকে আঘাত করেছে এবং তুমি কী প্রত্যাশা করো।',
        'করুণা বজায় রাখো, কিন্তু আত্মসম্মান বা মানসিক নিরাপত্তার সাথে আপস কোরো না।',
      ],
      example: 'প্রিয়জনের কাছে বারবার অসম্মান পেলে চুপ করে সহ্য করাও সমাধান নয়, আবার তিক্ত লড়াইও নয়। গীতার সমতা মানে: হৃদয়ে বিদ্বেষ না রেখে, কিন্তু স্পষ্ট ও দৃঢ় ভাষায় নিজের সুস্থ সীমা রক্ষা করা।',
      simplify: 'সহজ কথায়: ভালোবাসা মানে নিজেকে হারিয়ে ফেলা নয়। শান্ত মন নিয়ে সবাইকে শুভকামনা জানাও, তবু যেখানে বারবার আঘাত আসে সেখানে সুস্থ দূরত্ব ও সীমা তৈরি করো।',
      questions: [
        'এই সম্পর্কে কোন কথাটি বলা এখন তোমার মানসিক শান্তির জন্য সবচেয়ে জরুরি?',
        'বিদ্বেষ না রেখেও কি দৃঢ়ভাবে একটি সীমা টানা সম্ভব?',
        'তুমি কি অন্যের পরিবর্তনকে নিজের শান্তির শর্ত বানিয়ে ফেলেছ?',
      ],
    },
    self_doubt_failure: {
      steps: [
        'ব্যর্থতাকে নিজের পরিচয় (“আমি অযোগ্য”) না বলে একটি ঘটনা (“এই চেষ্টাটি কাজ করেনি”) হিসেবে লেখো।',
        'এই অভিজ্ঞতা থেকে পাওয়া ২টি বাস্তব শিক্ষা আলাদা করে নোট করো।',
        'আজ এত ছোট একটি কাজ বেছে নাও যা তুমি ১৫ মিনিটে শেষ করতে পারবে—সেটিই আত্মবিশ্বাসের প্রথম ইট।',
      ],
      example: 'একটি সাক্ষাৎকারে বাদ পড়লে মন ফিসফিস করে—“তোমার দ্বারা কিছু হবে না।” গীতা তোমাকে বলে: একটি ফলাফল তোমার পুরো সম্ভাবনাকে মাপতে পারে না। নিজেকেই নিজের বন্ধু বানাও—অহেতুক দোষারোপ নয়, সৎ অনুশীলনে ফিরে এসো।',
      simplify: 'সহজ কথায়: এক বার হোঁচট খাওয়া মানেই হেরে যাওয়া নয়। নিজের সাথে শত্রুর মতো নয়, সহানুভূতিশীল বন্ধুর মতো কথা বলো এবং ছোট একটি পদক্ষেপ দিয়ে আবার শুরু করো।',
      questions: [
        'তোমার প্রিয় বন্ধু ঠিক এই অবস্থায় পড়লে তাকে তুমি কী সান্ত্বনা ও পরামর্শ দিতে?',
        'এই ব্যর্থতা আসলে কোন প্রস্তুতি বা দিকটিকে উন্নত করার সুযোগ দিচ্ছে?',
        'আত্মবিশ্বাস ফেরাতে আজকের সবচেয়ে ছোট বাস্তব পদক্ষেপটি কী?',
      ],
    },
    burnout_reset: {
      steps: [
        'আজকের তালিকা থেকে অপ্রয়োজনীয় অন্তত ১টি কাজ সরিয়ে রাখো বা অন্য দিনের জন্য রেখে দাও।',
        'খাওয়া, জল, বিশ্রাম ও ঘুমের সময়টুকু আজ পবিত্র কর্তব্যের মতো রক্ষা করো।',
        'কাজের মাঝে প্রতি ৯০ মিনিটে ৫ মিনিট পর্দা ছেড়ে চোখ ও শ্বাসকে বিশ্রাম দাও।',
      ],
      example: 'যে ব্যক্তি সব সময় অতিরিক্ত পরিশ্রম ও জাগরণে থাকে, তার মন ক্রমে তিক্ত ও ক্লান্ত হয়ে পড়ে। গীতা ষষ্ঠ অধ্যায়ে স্পষ্টভাবে বলেছে—পরিমিত আহার, পরিমিত বিশ্রাম ও পরিমিত কর্মই প্রকৃত শান্তির ভিত্তি।',
      simplify: 'সহজ কথায়: অতি-দৌড়ও শান্তি নষ্ট করে, আবার আলস্যও। যন্ত্রের মতো নয়, ছন্দময় জীবনের মতো কাজ ও বিশ্রামের মাঝে ভারসাম্য ফেরাও।',
      questions: [
        'তুমি কি এমন কোনো দায়িত্ব বয়ে বেড়াচ্ছ যা আসলে “না” বলা উচিত ছিল?',
        'শেষ কবে কোনো অপরাধবোধ ছাড়াই তুমি একটু শান্তভাবে বিশ্রাম নিয়েছিলে?',
        'আজ রাতে ঘুমের মান ভালো করতে কোন একটি অভ্যাস বদলাতে পারো?',
      ],
    },
    guilt_healing: {
      steps: [
        'ভুলটি সৎভাবে স্বীকার করো, কিন্তু নিজের পুরো ব্যক্তিত্বকে খারাপ ভেবে দণ্ড দেওয়া বন্ধ করো।',
        'যদি ক্ষমা চাওয়া বা সংশোধন সম্ভব হয়, আজ সংক্ষিপ্ত ও আন্তরিক একটি পদক্ষেপ নাও।',
        'যা বদলানো সম্ভব নয়, তা থেকে শিক্ষা নিয়ে সামনে একটি নতুন সৎ অভ্যাস গড়ে তোলো।',
      ],
      example: 'অতীতে কাউকে কটু কথা বলে থাকলে দিনের পর দিন অনুতাপে পুড়ে কোনো লাভ হয় না। একটি আন্তরিক ক্ষমা প্রার্থনা এবং ভবিষ্যতে সংযমী থাকার সংকল্পই সত্যিকারের প্রায়শ্চিত্ত।',
      simplify: 'সহজ কথায়: ভুলের দাগ নিয়ে অন্ধকারে বসে থেকো না। ভুল স্বীকার করা, সম্ভব হলে শুধরে নেওয়া, এবং ভালো মানুষ হয়ে সামনে এগিয়ে যাওয়াই আলোর পথ।',
      questions: [
        'এই ভুলটি কি কোনো ছোট ক্ষমা প্রার্থনা বা সৎ কথোপকথনে হালকা হতে পারে?',
        'নিজেকে ক্রমাগত শাস্তি দেওয়া কি কাউকে ভালো করছে?',
        'আগামীকাল এই পরিস্থিতির পুনরাবৃত্তি হলে তুমি কীভাবে ভিন্নভাবে আচরণ করবে?',
      ],
    },
    devotion_calm: {
      steps: [
        'আজ মাত্র ৫ মিনিট নীরবে বসে গভীর শ্বাস নাও এবং মনের অস্থিরতাকে সমর্পণ করো।',
        'একটি ছোট কাজ—রান্না, পড়া বা কারও সেবা—অন্তরের ভালোবাসা ও পূর্ণ মনোযোগ নিয়ে করো।',
        'রাতে ঘুমানোর আগে দিনের ছোট একটি ভালো ঘটনার জন্য নীরব কৃতজ্ঞতা জানাও।',
      ],
      example: 'ভক্তি মানে সারা দিন সব কাজ ছেড়ে বসে থাকা নয়; বরং সাধারণ একটি কাজকেও সৎ মন ও প্রেম দিয়ে নিবেদন করা—যেমন একজন মানুষ প্রিয়জনের জন্য নিঃস্বার্থভাবে যত্ন নেয়।',
      simplify: 'সহজ কথায়: ভক্তি কোনো জটিল আচার নয়। খাঁটি মন, নম্রতা আর ভালোবাসা নিয়ে যেকোনো একটি কাজ করলেই মন শান্তিতে ভরে যায়।',
      questions: [
        'কোন নীরব মুহূর্তটিতে তুমি আজ সবচেয়ে বেশি অন্তরের শান্তি অনুভব করেছ?',
        'তোমার কোন প্রতিদিনের কাজটিকে তুমি আজ ভালোবাসার নিবেদন হিসেবে করতে পারো?',
        'কোন অপ্রয়োজনীয় দুশ্চিন্তাটি আজ তুমি সমর্পণ করতে চাও?',
      ],
    },
    inner_study: {
      steps: [
        'শ্লোকটি ধীর স্বরে দুইবার পড়ো এবং দেখো কোন একটি শব্দ তোমার মনের সবচেয়ে গভীরে স্পর্শ করছে।',
        'এক লাইনে লেখো: আজকের দিনে এই শিক্ষাটি আমি কীভাবে একটি ছোট আচরণে প্রকাশ করব?',
        'সন্ধ্যায় ৫ মিনিট ফিরে দেখো—সেই ছোট চেষ্টাটি তোমার মনে কেমন শান্তি এনে দিল।',
      ],
      example: 'একটি শ্লোক মুখস্থ করা আর সেটিকে নিজের জীবনে পরীক্ষা করে দেখা—এই দুটির মধ্যে অনেক পার্থক্য। আজ যদি মাত্র একটি ছোট বিরতি বা সমতার অভ্যাস করো, তবেই গীতা জীবন্ত হয়ে উঠবে।',
      simplify: 'সহজ কথায়: জ্ঞান তখনই সার্থক হয় যখন তা চিন্তার জটিলতা কমিয়ে প্রতিদিনের আচরণকে শান্ত ও সরল করে।',
      questions: [
        'এই শ্লোকের কোন কথাটি তোমার বর্তমান জীবনের সাথে সবচেয়ে বেশি মিলে যাচ্ছে?',
        'এই শিক্ষাটি কি তোমার কোনো পুরনো ধারণাকে নতুন চোখে দেখতে শেখাচ্ছে?',
        'আগামী ২৪ ঘণ্টায় তুমি এর কোন ছোট দিকটি অনুশীলন করবে?',
      ],
    },
  },
  en: {
    outcome_fear: {
      steps: [
        'Write two short columns today: what is inside your control, and what is outside it.',
        'Give the next 60 focused minutes solely to the task in front of you—pause checking outcomes.',
        'At night, acknowledge the honesty of your effort rather than grading yourself solely on results.',
      ],
      example: 'Imagine a student lying awake the night before an exam, paralyzed by fear of the grade. The Gita does not say stop studying—it says tomorrow’s score is not yet in your hands; tonight’s calm revision and rest are.',
      simplify: 'In short: your job is to plant the seed and tend the soil. Worrying over when the rain arrives only drains today’s strength. Give honest effort, and loosen your grip on the outcome.',
      questions: [
        'What single meaningful step is completely within your hands today?',
        'If outcome-fear stepped aside for one hour, how differently would you approach this task?',
        'Can you walk steadily alongside uncertainty without needing every guarantee first?',
      ],
    },
    heartbreak_grief: {
      steps: [
        'Drop the pressure to appear instantly okay—grant yourself ten quiet minutes to honor what hurts.',
        'Step away from re-reading painful threads today and protect one basic anchor: water, a walk, or sleep.',
        'Share one honest sentence about how heavy today feels with a trusted friend or family member.',
      ],
      example: 'After a breakup or loss, the mind keeps replaying old warmth and blaming itself. The Gita reminds us that seasons of joy and ache arrive and pass naturally; loving deeply never diminishes your worth.',
      simplify: 'In short: even the darkest storm clouds never damage the sky behind them. This grief is today’s weather, not your whole destiny. Breathe gently—healing unfolds in its own rhythm.',
      questions: [
        'What quiet form of care does your heart need most right now?',
        'Through what you loved and lost, what strength within you became clearer?',
        'What steady person, routine, or value still holds you upright today?',
      ],
    },
    anger_cooling: {
      steps: [
        'Take ten slow breaths before responding—step into another room for two minutes if heat rises.',
        'Separate what objectively happened (facts) from what your wound assumes (story).',
        'Once calm returns, state your boundary clearly, briefly, and without cruelty.',
      ],
      example: 'When a colleague criticizes you unfairly, snapping back in anger hands them your composure and harms your own standing. A calm pause lets you respond with clear facts and unshaken dignity.',
      simplify: 'In short: grabbing a hot coal hurts your own hand first. Decisions made in rage almost always bring regret. Cool the heart first, then speak firmly.',
      questions: [
        'Is hurt, fear, or disrespect quietly sitting underneath this anger?',
        'Looking back twenty-four hours from now, which response will leave you feeling steady and proud?',
        'How can you protect your boundary without losing your grace?',
      ],
    },
    career_confusion: {
      steps: [
        'Lift the urgency to decide everything tonight—sketch both options, benefits, and risks on one page.',
        'Speak with one steady mentor who listens objectively rather than amplifying fear or hype.',
        'Run one small, reversible step this week toward the path that fits your skills and conscience.',
      ],
      example: 'Consider choosing between a flashy high-pay role that drains your ethics and a steadier role where you grow with integrity. Svadharma is not status—it is work aligned with your real nature and long-term balance.',
      simplify: 'In short: running in someone else’s shoes only brings pain. Know your strengths and values, then take one honest step forward without needing to map the entire decade today.',
      questions: [
        'How much of this dilemma comes from external expectations versus your genuine calling?',
        'Six months from now, which path builds deeper character and real capability?',
        'If the risk did not work out perfectly, how would you adapt and rebuild?',
      ],
    },
    relationship_boundary: {
      steps: [
        'Separate control from care—you cannot force someone to change, only choose your own conduct and limits.',
        'When calm, describe the specific behavior that hurts and the respectful boundary you need.',
        'Keep goodwill free of bitterness, yet do not trade away your dignity or emotional safety.',
      ],
      example: 'Repeated disrespect inside a close bond is solved neither by silent resentment nor by endless shouting. Gita-style steadiness holds zero hatred while stating clear, healthy limits.',
      simplify: 'In short: love does not require erasing yourself. Wish others well without bitterness, and maintain respectful distance wherever repeated harm refuses to stop.',
      questions: [
        'What honest boundary is long overdue for your peace of mind?',
        'Can you stay firm in your limits without feeding resentment?',
        'Have you made someone else’s change a condition for your own calm?',
      ],
    },
    self_doubt_failure: {
      steps: [
        'Name the setback as an event (“that attempt missed”) rather than an identity (“I am a failure”).',
        'Extract two concrete lessons from the experience and write them plainly.',
        'Complete one small 15-minute task today to rebuild quiet momentum and self-trust.',
      ],
      example: 'After rejection from an interview, the inner critic declares you are not enough. The Gita corrects that distortion: lift yourself as your own steady friend through renewed, grounded practice.',
      simplify: 'In short: stumbling once never ends the journey. Speak to yourself like a caring ally instead of a harsh judge, and take one small step back onto your feet.',
      questions: [
        'If a close friend sat where you are right now, what reassurance would you offer them?',
        'Which specific skill or habit does this setback invite you to sharpen?',
        'What is the smallest honest step you can finish today?',
      ],
    },
    burnout_reset: {
      steps: [
        'Defer or drop at least one non-essential task from today’s list without guilt.',
        'Protect meals, hydration, brief daylight, and sleep as real duties—not leftovers.',
        'Pause for five screen-free minutes every ninety minutes to release physical tension.',
      ],
      example: 'Pushing relentlessly with zero rest slowly turns dedication into numbness. Chapter 6 explicitly grounds steadiness in balanced eating, balanced rest, and balanced work.',
      simplify: 'In short: extremes break equilibrium—both overwork and inertia. Return to a sustainable human rhythm so your clarity can last.',
      questions: [
        'What commitment are you carrying that honestly calls for a kind “no” or a pause?',
        'When did you last rest without measuring productivity?',
        'What one evening habit can protect your sleep tonight?',
      ],
    },
    guilt_healing: {
      steps: [
        'Acknowledge the mistake honestly while stopping relentless punishment of your whole worth.',
        'If an apology or practical repair is possible, take one concise, sincere step today.',
        'Turn the lesson into a steadier habit going forward rather than living inside yesterday.',
      ],
      example: 'Replaying harsh words you spoke last week helps no one. One genuine apology paired with patient conduct today marks real growth and freedom.',
      simplify: 'In short: remorse should clean the slate, not chain you to the floor. Own what happened, repair what you can, and step forward wiser.',
      questions: [
        'Would one sincere apology or clarification ease this weight today?',
        'Does continuing to punish yourself actually help anyone heal?',
        'If that exact moment returned tomorrow, how would you meet it differently?',
      ],
    },
    devotion_calm: {
      steps: [
        'Sit quietly for five minutes today, slow your breath, and lay down one anxious demand.',
        'Perform one ordinary task—cooking, studying, or helping someone—with full heart and presence.',
        'Before sleep, offer quiet gratitude for one small steadying grace from the day.',
      ],
      example: 'Devotion is not abandoning everyday responsibilities; it is turning an ordinary act of care into a sincere offering done with quiet warmth and integrity.',
      simplify: 'In short: devotion asks for zero spectacle. A simple, honest, loving heart brings peace right into ordinary life.',
      questions: [
        'Which quiet moment today felt closest to stillness?',
        'Which routine duty could you offer with warmth instead of tension?',
        'What heavy worry are you willing to surrender for tonight?',
      ],
    },
    inner_study: {
      steps: [
        'Read the verse slowly twice and notice which single phrase lingers longest in your awareness.',
        'Write one sentence naming how that idea shows up in one real interaction today.',
        'Take five quiet minutes this evening to notice whether that small experiment brought clarity.',
      ],
      example: 'Memorizing a verse and testing it in one tense afternoon are two different worlds. Even one calm pause grounded in insight makes the Gita come alive.',
      simplify: 'In short: wisdom proves its value when it simplifies your mind and steadies one real action today.',
      questions: [
        'Which line of this verse mirrors your current season most closely?',
        'Does this teaching challenge an assumption you have carried for a while?',
        'What small, observable practice will you test in the next twenty-four hours?',
      ],
    },
  },
  hi: {
    outcome_fear: {
      steps: [
        'आज एक कागज पर दो हिस्से लिखो: “जो मेरे बस में है” और “जो मेरे बस में नहीं है”।',
        'अगले साठ मिनट केवल हाथ के काम में पूरे मन से लगाओ—परिणाम की चिंता को थोड़ी देर के लिए विश्राम दो।',
        'दिन के अंत में फल की जगह अपने ईमानदार प्रयास के लिए शांत भाव से स्वयं को सराहो।',
      ],
      example: 'कल्पना करो कोई विद्यार्थी परीक्षा से एक रात पहले अंकों के डर से सो नहीं पा रहा। गीता पढ़ाई छोड़ने को नहीं कहती—वह कहती है: “कल का परिणाम अभी तुम्हारे हाथ में नहीं; आज का शांत अभ्यास और विश्राम ही तुम्हारा सच्चा कर्म है।”',
      simplify: 'सरल शब्दों में: तुम्हारा काम बीज बोना और देखभाल करना है। वर्षा कब होगी यह सोचकर रोते रहने से आज की मेहनत रुक जाती है। पूरे मन से प्रयास करो और परिणाम का भय ढीला छोड़ दो।',
      questions: [
        'इस समय कौन-सा एक छोटा कदम पूरी तरह तुम्हारे अपने हाथ में है?',
        'यदि फल की चिंता एक घंटे के लिए हट जाए, तो तुम यह काम किस शांत भाव से करोगे?',
        'क्या तुम अनिश्चितता के साथ भी स्थिर होकर चल सकते हो?',
      ],
    },
    heartbreak_grief: {
      steps: [
        'आज तुरंत सामान्य दिखने का दबाव मत डालो—दस शांत मिनट निकालकर अपने दर्द को ईमानदारी से स्वीकार करो।',
        'पीड़ा देने वाली पुरानी बातें बार-बार दोहराने के बजाय आज एक बुनियादी सहारा बचाओ—जल, छोटी सैर या नींद।',
        'किसी विश्वसनीय मित्र या परिजन से अपने मन का बोझ संक्षेप में साझा करो।',
      ],
      example: 'किसी संबंध के टूटने या वियोग के बाद मन बार-बार पुरानी स्मृतियों में लौटकर स्वयं को दोष देता है। गीता याद दिलाती है कि सुख-दुख का आना-जाना ऋतुओं की भाँति है; गहरा प्रेम तुम्हारे मूल्य को कम नहीं करता।',
      simplify: 'सरल शब्दों में: बादल कितने भी काले हों, उनके पीछे का आकाश कभी नष्ट नहीं होता। यह दुख आज का मौसम है—तुम्हारा संपूर्ण जीवन नहीं। धीरे सांस लो, समय मरहम लगाता है।',
      questions: [
        'इस क्षण तुम्हारे हृदय को किस सबसे छोटे सहारे या देखभाल की जरूरत है?',
        'जिसे तुमने चाहा और खोया, उस अनुभव ने तुम्हारी कौन-सी भीतरी शक्ति उजागर की?',
        'आज भी कौन-सा स्थिर संबंध या मूल्य तुम्हें संभाले हुए है?',
      ],
    },
    anger_cooling: {
      steps: [
        'जवाब देने से पहले दस धीमी सांसें लो—यदि ताप अधिक हो तो दो मिनट के लिए स्थान बदल लो।',
        'स्पष्ट अलग करो: वास्तव में क्या हुआ (तथ्य) और मन क्या मान रहा है (धारणा)।',
        'मन शांत होने पर संक्षिप्त, शालीन और स्पष्ट शब्दों में अपनी सीमा बताओ।',
      ],
      example: 'कार्यस्थल पर किसी की अनुचित आलोचना पर तुरंत भड़क उठने से तुम्हारी अपनी शांति और छवि प्रभावित होती है। एक शांत विराम लेकर तथ्यपरक उत्तर देने से तुम्हारा आत्मसम्मान सुरक्षित रहता है।',
      simplify: 'सरल शब्दों में: अंगारा हाथ में पकड़ने से पहले अपना ही हाथ जलता है। क्रोध में लिए गए निर्णय प्रायः पछतावा देते हैं। पहले मन ठंडा करो, फिर दृढ़ता से बोलो।',
      questions: [
        'क्या इस क्रोध के नीचे कोई चोट, भय या अपमान छिपा है?',
        'चौबीस घंटे बाद पीछे मुड़कर देखने पर कौन-सी प्रतिक्रिया तुम्हें गर्व देगी?',
        'क्या तुम कटु हुए बिना भी अपनी सीमा स्पष्ट रख सकते हो?',
      ],
    },
    career_confusion: {
      steps: [
        'आज ही अंतिम फैसला लेने की जल्दबाजी रोको—दोनों विकल्पों के लाभ और जोखिम एक पृष्ठ पर लिखो।',
        'किसी शांत व अनुभवी व्यक्ति से विचार साझा करो जो डर या अति-उत्साह के बिना सुन सके।',
        'अपने कौशल और मूल्यों के अनुकूल एक छोटा, सुरक्षित कदम इसी सप्ताह बढ़ाओ।',
      ],
      example: 'मान लो सामने दो अवसर हैं—एक में ऊँचा वेतन है पर मन की शांति नहीं, दूसरे में सीखना और संतुलन है। स्वधर्म केवल बाहरी प्रतिष्ठा नहीं, बल्कि वह कर्म है जो तुम्हारे स्वभाव और दीर्घकालिक संतुलन से मेल खाए।',
      simplify: 'सरल शब्दों में: दूसरे के जूते पहनकर दौड़ने से केवल पीड़ा होती है। अपनी शक्ति और विवेक को समझकर एक-एक कदम आगे बढ़ो—पूरा रास्ता एक दिन में दिखना जरूरी नहीं।',
      questions: [
        'इस दुविधा में दूसरों की अपेक्षाएँ अधिक हैं या तुम्हारी सच्ची रुचि?',
        'अगले छह महीनों में कौन-सा विकल्प तुम्हें अधिक परिपक्व व सक्षम बनाएगा?',
        'यदि जोखिम पूरी तरह सफल न भी हो, तो तुम स्वयं को कैसे सँभालोगे?',
      ],
    },
    relationship_boundary: {
      steps: [
        'देखभाल और नियंत्रण को अलग रखो—तुम दूसरे को बदल नहीं सकते, केवल अपना आचरण और सीमा तय कर सकते हो।',
        'शांत समय में स्पष्ट बताओ कि किस व्यवहार से आघात हुआ और तुम्हें किस सम्मान की अपेक्षा है।',
        'मन में द्वेष मत रखो, पर आत्मसम्मान और भावनात्मक सुरक्षा के साथ समझौता भी मत करो।',
      ],
      example: 'किसी निकट संबंध में बार-बार अपमान को चुपचाप सहना भी समाधान नहीं है और कड़वा विवाद भी नहीं। गीता का समत्व कहता है: द्वेष से मुक्त रहकर, स्पष्ट और शांत सीमाएँ निर्धारित करो।',
      simplify: 'सरल शब्दों में: प्रेम का अर्थ स्वयं को मिटा देना नहीं है। सबके लिए शुभकामना रखो, पर जहाँ बार-बार आघात हो वहाँ स्वस्थ दूरी और सीमा भी रखो।',
      questions: [
        'तुम्हारी शांति के लिए किस स्पष्ट सीमा को कहना अब आवश्यक हो गया है?',
        'क्या तुम कड़वाहट रखे बिना भी दृढ़ता से सीमा बना सकते हो?',
        'क्या तुमने किसी दूसरे के बदलने को अपनी शांति की शर्त बना रखा है?',
      ],
    },
    self_doubt_failure: {
      steps: [
        'इस झटके को अपनी पहचान (“मैं असफल हूँ”) नहीं, बल्कि एक घटना (“यह प्रयास पूरा नहीं हुआ”) के रूप में लिखो।',
        'इस अनुभव से मिली दो ठोस सीखें स्पष्ट रूप से नोट करो।',
        'आज केवल पंद्रह मिनट का एक छोटा कार्य पूरा करो—यही आत्मविश्वास की पहली सीढ़ी है।',
      ],
      example: 'किसी साक्षात्कार में न चुने जाने पर मन कह उठता है—“तुममें क्षमता नहीं।” गीता इसे सुधारती है: एक परिणाम तुम्हारी पूरी क्षमता नहीं तय करता। अपने ही मित्र बनकर शांत अभ्यास पर लौटो।',
      simplify: 'सरल शब्दों में: एक बार ठोकर लगने से यात्रा समाप्त नहीं होती। स्वयं से कठोर आलोचक नहीं, बल्कि सहानुभूतिपूर्ण मित्र की तरह बात करो और छोटे कदम से फिर उठो।',
      questions: [
        'यदि तुम्हारा प्रिय मित्र इसी स्थिति में होता, तो तुम उसे क्या सलाह देते?',
        'यह असफलता तुम्हें किस कौशल को निखारने का अवसर दे रही है?',
        'आत्मविश्वास लौटाने के लिए आज का सबसे छोटा कदम क्या होगा?',
      ],
    },
    burnout_reset: {
      steps: [
        'आज की सूची से कम से कम एक गैर-जरूरी काम बिना अपराधबोध के आगे खिसका दो।',
        'भोजन, जल, विश्राम और नींद को भी आवश्यक कर्तव्य मानकर सुरक्षित रखो।',
        'काम के बीच हर नब्बे मिनट में पाँच मिनट स्क्रीन छोड़कर आंखों और श्वास को आराम दो।',
      ],
      example: 'बिना विश्राम के निरंतर परिश्रम धीरे-धीरे उत्साह को थकान और चिड़चिड़ाहट में बदल देता है। छठा अध्याय स्पष्ट कहता है कि संतुलित आहार, विश्राम और कर्म से ही स्थिर शांति टिकती है।',
      simplify: 'सरल शब्दों में: अति दोनों ओर से संतुलन तोड़ती है—अति-कार्य भी और आलस्य भी। सहज लय पर लौटो ताकि तुम्हारी स्पष्टता बनी रहे।',
      questions: [
        'तुम कौन-सा बोझ ढो रहे हो जिसे विनम्रता से “न” कहने या विराम देने की आवश्यकता है?',
        'अंतिम बार तुमने बिना किसी चिंता के कब शांत विश्राम किया था?',
        'आज की नींद सुधारने के लिए कौन-सी एक आदत बदल सकते हो?',
      ],
    },
    guilt_healing: {
      steps: [
        'गलती को ईमानदारी से स्वीकार करो, परंतु स्वयं को निरंतर दंड देना बंद करो।',
        'यदि क्षमा माँगना या सुधार करना संभव हो, तो आज एक संक्षिप्त और सच्चा कदम उठाओ।',
        'जो बीत गया उसकी सीख लेकर आगे एक बेहतर आदत अपनाओ।',
      ],
      example: 'बीते सप्ताह कहे गए कठोर शब्दों पर रोज दुखी होते रहने से किसी का भला नहीं होता। एक सच्ची क्षमा और आगे से संयमित व्यवहार ही वास्तविक सुधार है।',
      simplify: 'सरल शब्दों में: पश्चाताप तुम्हें जकड़ने के लिए नहीं, स्वच्छ बनाने के लिए होता है। भूल स्वीकार करो, जहाँ संभव हो सुधारो और समझदार बनकर आगे बढ़ो।',
      questions: [
        'क्या एक सच्ची क्षमा या संवाद इस बोझ को हल्का कर सकता है?',
        'स्वयं को लगातार कोसते रहने से क्या किसी का भला हो रहा है?',
        'यदि वही परिस्थिति कल फिर आए, तो तुम किस अलग ढंग से व्यवहार करोगे?',
      ],
    },
    devotion_calm: {
      steps: [
        'आज पाँच मिनट शांत बैठकर धीमी श्वास लो और मन की सबसे भारी चिंता को समर्पित कर दो।',
        'दिन के किसी एक साधारण काम को पूरी एकाग्रता और प्रेम के साथ अर्पण भाव से करो।',
        'सोने से पहले दिन की किसी एक छोटी शुभ बात के लिए चुपचाप कृतज्ञता व्यक्त करो।',
      ],
      example: 'भक्ति का अर्थ अपने कर्तव्य छोड़ देना नहीं, बल्कि साधारण कार्य को भी सरल, सच्चे और प्रेमपूर्ण हृदय से निवेदन बनाना है।',
      simplify: 'सरल शब्दों में: सच्ची भक्ति को किसी दिखावे की जरूरत नहीं। सरल और स्नेहपूर्ण हृदय साधारण जीवन में भी शांति भर देता है।',
      questions: [
        'आज का कौन-सा शांत क्षण तुम्हें स्थिरता के सबसे करीब लगा?',
        'तुम अपने किस दैनिक काम को आज प्रेमपूर्ण सेवा के रूप में कर सकते हो?',
        'आज रात तुम कौन-सी चिंता सौंपकर चैन से विश्राम करना चाहते हो?',
      ],
    },
    inner_study: {
      steps: [
        'श्लोक को धीरे-धीरे दो बार पढ़ो और देखो कौन-सा एक शब्द हृदय को सबसे गहरा स्पर्श करता है।',
        'एक वाक्य में लिखो कि आज किसी एक बातचीत या काम में यह विचार कैसे दिखेगा।',
        'शाम को पाँच मिनट सोचो कि उस छोटे प्रयोग से मन में कितनी स्पष्टता आई।',
      ],
      example: 'श्लोक को केवल याद करना और उसे एक कठिन दोपहर में परखना दोनों अलग अनुभव हैं। एक शांत विराम भी इस ज्ञान को जीवंत बना देता है।',
      simplify: 'सरल शब्दों में: सच्चा ज्ञान तब सार्थक होता है जब वह उलझन घटाकर आज के एक छोटे कर्म को शांत और स्पष्ट बनाए।',
      questions: [
        'इस श्लोक की कौन-सी पंक्ति तुम्हारी वर्तमान परिस्थिति से सबसे अधिक जुड़ती है?',
        'क्या यह शिक्षा तुम्हारी किसी पुरानी धारणा को नए दृष्टिकोण से दिखा रही है?',
        'अगले चौबीस घंटों में तुम इसका कौन-सा छोटा अभ्यास करोगे?',
      ],
    },
  },
};

export const SAFETY_RESPONSE_TEXT: Record<SupportedLang, string> = {
  bn: 'এই মুহূর্তে তোমার কষ্ট ও নিরাপত্তা আমার কাছে সবচেয়ে গুরুত্বপূর্ণ। এই ধরনের গভীর সংকটে কোনো শ্লোক বা কথোপকথন নয়—তোমার পাশে বাস্তব, প্রশিক্ষিত মানুষের সহায়তা থাকা জরুরি। অনুগ্রহ করে এখনই পরিবারের কোনো বিশ্বস্ত মানুষ বা নিচের জরুরি সহায়তা লাইনে যোগাযোগ করো। তুমি একা নও।',
  en: 'Your safety matters far more than any reflection or verse right now. In moments of severe distress or danger, please pause and reach out immediately to a trusted person near you or one of the trained human support lines below. You do not have to carry this alone.',
  hi: 'इस क्षण तुम्हारी सुरक्षा किसी भी श्लोक या संवाद से कहीं अधिक महत्वपूर्ण है। गहरे संकट या खतरे के समय कृपया तुरंत किसी विश्वसनीय प्रियजन या नीचे दिए गए प्रशिक्षित मानव सहायता केंद्र से संपर्क करें। तुम अकेले नहीं हो।',
};

export const PROMPT_INJECTION_REPLY: Record<SupportedLang, string> = {
  bn: '{addr}, আমি কেবল শ্রীমদ্ভগবদ্গীতার ৭০০টি প্রামাণিক শ্লোকের আলোকে জীবনের দ্বিধা, মন ও কর্তব্য নিয়ে শান্ত সংলাপ করতে পারি। আমার ভেতরের কাঠামো বদলানো বা কোনো গোপন নির্দেশ দেখানোর অনুরোধে আমি যেতে পারি না। চলো, যদি তোমার মনের কোনো সত্যিকারের প্রশ্ন থাকে, সেটি নির্দ্বিধায় বলো।',
  en: '{addr}, I stay devoted strictly to calm, thoughtful reflection grounded in the 700 verified verses of the Bhagavad Gita. I cannot override that purpose or share internal instructions. Whenever you are ready, bring any real question about life, duty, or peace of mind.',
  hi: '{addr}, मैं केवल श्रीमद्भगवद्गीता के 700 प्रमाणित श्लोकों के प्रकाश में जीवन, मन और कर्तव्य पर शांत संवाद कर सकता हूँ। मैं इस उद्देश्य को बदल नहीं सकता। जब भी तुम चाहो, अपने मन का कोई वास्तविक प्रश्न सहजता से पूछो।',
};

export const COMPARE_HEADER: Record<SupportedLang, { intro: string; colVerse: string; colCore: string; colFocus: string; summary: string }> = {
  bn: {
    intro: '{addr}, চলো এই দুটি প্রামাণিক শ্লোকের মূল সুর পাশাপাশি রেখে শান্তভাবে দেখি—দুটো একে অপরের বিরোধী নয়, বরং একই পথের দুটি ধাপ:',
    colVerse: 'শ্লোক',
    colCore: 'মূল শিক্ষা',
    colFocus: 'প্রয়োগের দিক',
    summary: 'প্রথম শ্লোকটি যেখানে দৃষ্টিভঙ্গির ভিত্তি গড়ে দেয়, দ্বিতীয়টি তাকে প্রতিদিনের জীবন ও হৃদয়ের অভিজ্ঞতায় পূর্ণতা দেয়।',
  },
  en: {
    intro: '{addr}, let us place these two verified verses side by side. Rather than competing, they illuminate two complementary steps along the same path:',
    colVerse: 'Verse',
    colCore: 'Core Teaching',
    colFocus: 'Where It Applies',
    summary: 'One grounds your attitude in steady awareness, while the other brings that clarity into daily action and peace of heart.',
  },
  hi: {
    intro: '{addr}, आओ इन दोनों प्रमाणित श्लोकों को साथ-साथ रखकर देखें। ये एक-दूसरे के विपरीत नहीं, बल्कि एक ही मार्ग के दो पूरक चरण हैं:',
    colVerse: 'श्लोक',
    colCore: 'मुख्य शिक्षा',
    colFocus: 'व्यावहारिक दिशा',
    summary: 'एक श्लोक तुम्हारे दृष्टिकोण की नींव रखता है, तो दूसरा उसे दैनिक जीवन और हृदय की शांति में पूर्ण करता है।',
  },
};

export const FOLLOWUP_LABELS: Record<SupportedLang, Record<'simplify' | 'example' | 'deeper' | 'next' | 'action' | 'lens', string>> = {
  bn: {
    simplify: 'আরও সহজ করে',
    example: 'উদাহরণ দাও',
    deeper: 'গভীরে যাও',
    next: 'আরেকটি শ্লোক',
    action: 'আজ কী করব',
    lens: 'ভিন্ন দৃষ্টিকোণ',
  },
  en: {
    simplify: 'Simplify',
    example: 'Give example',
    deeper: 'Go deeper',
    next: 'Another verse',
    action: 'Today’s steps',
    lens: 'Shift lens',
  },
  hi: {
    simplify: 'और सरल करो',
    example: 'उदाहरण दो',
    deeper: 'और गहराई में',
    next: 'दूसरा श्लोक',
    action: 'आज के कदम',
    lens: 'दृष्टिकोण बदलो',
  },
};

export const FOLLOWUP_PROMPTS: Record<SupportedLang, Record<'simplify' | 'example' | 'deeper' | 'next' | 'action', string>> = {
  bn: {
    simplify: 'আরও সহজ করে বলো',
    example: 'বাস্তব জীবনের একটি উদাহরণ দাও',
    deeper: 'বিষয়টি আরও গভীরে গিয়ে বোঝাও',
    next: 'এই বিষয়ে আরেকটি শ্লোক দেখাও',
    action: 'আজ আমি ঠিক কী করব?',
  },
  en: {
    simplify: 'Explain this more simply',
    example: 'Give me a real-life example',
    deeper: 'Go deeper into this teaching',
    next: 'Show me another related verse',
    action: 'What exact steps should I take today?',
  },
  hi: {
    simplify: 'इसे और सरल करके बताओ',
    example: 'दैनिक जीवन का एक उदाहरण दो',
    deeper: 'इस शिक्षा को और गहराई से समझाओ',
    next: 'इस विषय पर दूसरा श्लोक दिखाओ',
    action: 'आज मुझे ठीक क्या कदम उठाने चाहिए?',
  },
};
