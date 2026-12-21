import type { CategoryId, Localized, PerspectiveId, Shloka } from './types';

/**
 * 20 verified Bhagavad Gita verses (Sanskrit + transliteration + meaning).
 * These are the ONLY verses the app may ever show. The worker validates
 * `selected_shloka_id` against the rows it passes in context, and the local
 * demo engine picks from this same list.
 *
 * Note on Bengali: verse text is classical Sanskrit; the Bengali column is a
 * faithful Bengali rendering of the meaning (not a claim to be a canonical
 * Bengali edition).
 */
export const SHLOKAS: Shloka[] = [
  {
    id: '2.14',
    chapter: 2,
    verse: 14,
    sanskrit:
      'मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः।\nआगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत॥',
    transliteration:
      'mātrā-sparśās tu kaunteya śītoṣṇa-sukha-duḥkha-dāḥ | āgamāpāyino ’nityās tāṁs titikṣasva bhārata ||',
    meaning: {
      en: 'O son of Kunti, the contacts of the senses with the world bring cold and heat, pleasure and pain. They come and go and are impermanent — endure them patiently, O Bharata.',
      bn: 'হে কুন্তীপুত্র, ইন্দ্রিয়ের বিষয়-সংস্পর্শে সুখ-দুঃখ, শীত-উষ্ণ আসে। এরা আসে ও চলে যায়, অনিত্য — হে ভারত, এগুলো ধৈর্য ধরে সহ্য করো।',
    },
    perspectives: {
      modern: {
        en: 'Feelings are weather, not climate. Name the sensation, let it pass, and act on your values rather than the current mood.',
        bn: 'আবেগ আবহাওয়ার মতো, জলবায়ু নয়। অনুভূতির নাম দাও, তাকে যেতে দাও, এবং মেজাজের বদলে নিজের মূল্যবোধ অনুযায়ী কাজ করো।',
      },
      advaita: {
        en: 'The witness within you is untouched by heat or cold. Rest as that awareness, and discomfort loses its claim on your identity.',
        bn: 'তোমার ভেতরের সাক্ষী শীত-উষ্ণে স্পর্শিত হয় না। সেই চেতনায় বিশ্রাম নাও, অস্বস্তি তোমার পরিচয়ের উপর দাবি হারাবে।',
      },
      bhakti: {
        en: 'Offer both the joy and the ache to the Divine. What is given to God no longer has the power to overwhelm you.',
        bn: 'সুখ ও কষ্ট—দুটোই ঈশ্বরকে অর্পণ করো। যা ঈশ্বরকে দেওয়া হয়, তা আর তোমাকে অভিভূত করতে পারে না।',
      },
    },
    tags: ['fear', 'anger', 'indecision'],
  },
  {
    id: '2.20',
    chapter: 2,
    verse: 20,
    sanskrit:
      'न जायते म्रियते वा कदाचिन्\nनायं भूत्वा भविता वा न भूयः।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे॥',
    transliteration:
      'na jāyate mriyate vā kadācin nāyaṁ bhūtvā bhavitā vā na bhūyaḥ | ajo nityaḥ śāśvato ’yaṁ purāṇo na hanyate hanyamāne śarīre ||',
    meaning: {
      en: 'The Self is never born and never dies. Unborn, eternal, everlasting and ancient, it is not slain when the body is slain.',
      bn: 'আত্মার কখনো জন্ম হয় না, মৃত্যুও হয় না। জন্মহীন, নিত্য, শাশ্বত ও পুরাতন—শরীর নিহত হলেও আত্মা নিহত হয় না।',
    },
    perspectives: {
      modern: {
        en: 'The part of you that fears loss is not the whole of you. Anchor in what endures — character, love, integrity — when circumstances shake.',
        bn: 'যে অংশ হারানোর ভয় পায়, সে-ই তোমার সম্পূর্ণ নয়। পরিস্থিতি কাঁপালে যা টিকে থাকে—চরিত্র, প্রেম, সততা—সেখানেই ভর রাখো।',
      },
      advaita: {
        en: 'You are not the body that changes; you are the awareness in which birth and death appear. Enquire: who is afraid?',
        bn: 'তুমি পরিবর্তনশীল দেহ নও; তুমি সেই চেতনা যেখানে জন্ম-মৃত্যু প্রকাশ পায়। জিজ্ঞাসা করো: ভয় কে পাচ্ছে?',
      },
      bhakti: {
        en: 'The Lord who holds the universe also holds you beyond this body. Death becomes a change of garment, not an end.',
        bn: 'যিনি বিশ্বব্রহ্মাণ্ড ধারণ করেন, তিনি এই দেহের বাইরেও তোমাকে ধারণ করেন। মৃত্যু বস্ত্র পরিবর্তন, শেষ নয়।',
      },
    },
    tags: ['fear', 'relationship'],
  },
  {
    id: '2.47',
    chapter: 2,
    verse: 47,
    sanskrit:
      'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    transliteration:
      'karmaṇy evādhikāras te mā phaleṣu kadācana | mā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi ||',
    meaning: {
      en: 'You have a right to your actions alone, never to their fruits. Do not let the fruits be your motive, nor let your attachment be to inaction.',
      bn: 'কর্মেই তোমার অধিকার, ফলের উপর নয়। কর্মফলকে নিজের উদ্দেশ্য করো না, আর অকর্মণ্যতায় আসক্ত হয়ো না।',
    },
    perspectives: {
      modern: {
        en: 'Do the next honest step today; release the outcome. Anxiety collapses when the metric shifts from result to effort.',
        bn: 'আজকের সৎ পদক্ষেপটুকু নাও; ফলাফল ছেড়ে দাও। ফলাফল থেকে চেষ্টায় মাপকাঠি সরালে উদ্বেগ কমে যায়।',
      },
      advaita: {
        en: 'The doer is itself an appearance. See the action without owning it, and the burden of "I must succeed" dissolves.',
        bn: 'কর্তৃত্বও একটি প্রকাশমাত্র। কর্মকে "আমার" না ভেবে দেখো—"আমাকে সফল হতেই হবে" এই বোঝা মিলিয়ে যাবে।',
      },
      bhakti: {
        en: 'Work as an offering; let the Lord hold the result. Karma yoga is worship performed with open hands.',
        bn: 'কর্মকে অর্পণ হিসেবে করো; ফল ঈশ্বরের হাতে থাকুক। কর্মযোগ হলো খোলা হাতে করা পূজা।',
      },
    },
    tags: ['career', 'focus', 'indecision', 'fear'],
  },
  {
    id: '2.48',
    chapter: 2,
    verse: 48,
    sanskrit:
      'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥',
    transliteration:
      'yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya | siddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga ucyate ||',
    meaning: {
      en: 'Established in yoga, perform action, abandoning attachment, O Arjuna. Be even-minded in success and failure — that equanimity is called yoga.',
      bn: 'যোগে প্রতিষ্ঠিত হয়ে আসক্তি ত্যাগ করে কর্ম করো, হে ধনঞ্জয়। সিদ্ধি ও অসিদ্ধিতে সমান হও—এই সমতাই যোগ।',
    },
    perspectives: {
      modern: {
        en: 'Steady self-worth protects performance. Compete with the task, not with your self-image.',
        bn: 'স্থির আত্মমূল্য কর্মক্ষমতা রক্ষা করে। কাজের সঙ্গে প্রতিযোগিতা করো, নিজের ভাবমূর্তির সঙ্গে নয়।',
      },
      advaita: {
        en: 'Success and failure are labels on the same screen of consciousness. Knowing this, action becomes light.',
        bn: 'সিদ্ধি-অসিদ্ধি একই চেতনা-পর্দার লেবেল। এটি জানলে কর্ম হালকা হয়ে যায়।',
      },
      bhakti: {
        en: 'Whatever comes is His prasad. Receive both outcomes with the same folded hands.',
        bn: 'যা আসে তা তাঁর প্রসাদ। দুটো ফলকেই একই বিনয়ী হাতে গ্রহণ করো।',
      },
    },
    tags: ['career', 'focus'],
  },
  {
    id: '2.56',
    chapter: 2,
    verse: 56,
    sanskrit:
      'दुःखेष्वनुद्विग्नमनाः सुखेषु विगतस्पृहः।\nवीतरागभयक्रोधः स्थितधीर्मुनिरुच्यते॥',
    transliteration:
      'duḥkheṣv anudvigna-manāḥ sukheṣu vigata-spṛhaḥ | vīta-rāga-bhaya-krodhaḥ sthita-dhīr munir ucyate ||',
    meaning: {
      en: 'One whose mind is undisturbed in sorrow, free from longing in pleasure, and free from attachment, fear and anger, is called a sage of steady wisdom.',
      bn: 'দুঃখে যার মন উদ্বিগ্ন হয় না, সুখে যার স্পৃহা থাকে না, যিনি রাগ, ভয় ও ক্রোধ থেকে মুক্ত—তিনিই স্থিতধী মুনি বলা হয়।',
    },
    perspectives: {
      modern: {
        en: 'Emotional steadiness is a trainable skill: lower reactivity to pain, lower grasping at pleasure, lower anger.',
        bn: 'আবেগিক স্থিরতা অনুশীলনযোগ্য দক্ষতা: দুঃখে কম প্রতিক্রিয়া, সুখে কম আঁকড়ে ধরা, কম ক্রোধ।',
      },
      advaita: {
        en: 'The steady one knows the Self is neither pained nor pleased. Experiences arise; the knower stays still.',
        bn: 'স্থিতধী জানেন আত্মা দুঃখ বা সুখ পায় না। অভিজ্ঞতা আসে; জ্ঞাতা স্থির থাকে।',
      },
      bhakti: {
        en: 'Steadiness grows when the heart rests in one unchanging refuge rather than in changing events.',
        bn: 'হৃদয় যখন পরিবর্তনশীল ঘটনায় নয়, অপরিবর্তনীয় আশ্রয়ে বিশ্রাম নেয়, তখনই স্থিরতা বাড়ে।',
      },
    },
    tags: ['anger', 'fear', 'focus'],
  },
  {
    id: '2.62',
    chapter: 2,
    verse: 62,
    sanskrit:
      'ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते।\nसङ्गात्सञ्जायते कामः कामात्क्रोधोऽभिजायते॥',
    transliteration:
      'dhyāyato viṣayān puṁsaḥ saṅgas teṣūpajāyate | saṅgāt sañjāyate kāmaḥ kāmāt krodho ’bhijāyate ||',
    meaning: {
      en: 'While dwelling on objects of the senses, a person develops attachment to them; from attachment desire is born, and from desire arises anger.',
      bn: 'বিষয়চিন্তা করতে করতে মানুষের সেই বিষয়ে আসক্তি জন্মে; আসক্তি থেকে কামনা, আর কামনা থেকে ক্রোধের জন্ম হয়।',
    },
    perspectives: {
      modern: {
        en: 'Notice the loop: thought → attachment → craving → anger. Interrupt it at the first thought, not at the explosion.',
        bn: 'চক্রটি লক্ষ করো: চিন্তা → আসক্তি → কামনা → ক্রোধ। বিস্ফোরণের সময় নয়, প্রথম চিন্তাতেই থামাও।',
      },
      advaita: {
        en: 'Who is the one dwelling on the object? Turn the mind back to its source and the chain never starts.',
        bn: 'বিষয়ে যে মগ্ন হচ্ছে, সে কে? মনকে তার উৎসে ফিরিয়ে নাও, শৃঙ্খল শুরুই হবে না।',
      },
      bhakti: {
        en: 'Redirect the mind’s natural longing toward the Divine; the same energy then nourishes instead of burning.',
        bn: 'মনের স্বাভাবিক আকাঙ্ক্ষাকে ঈশ্বরের দিকে ঘুরিয়ে দাও; সেই শক্তি তখন দহনের বদলে পুষ্টি দেয়।',
      },
    },
    tags: ['anger', 'focus', 'relationship'],
  },
  {
    id: '2.63',
    chapter: 2,
    verse: 63,
    sanskrit:
      'क्रोधाद्भवति सम्मोहः सम्मोहात्स्मृतिविभ्रमः।\nस्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति॥',
    transliteration:
      'krodhād bhavati sammohaḥ sammohāt smṛti-vibhramaḥ | smṛti-bhraṁśād buddhi-nāśo buddhi-nāśāt praṇaśyati ||',
    meaning: {
      en: 'From anger comes delusion; from delusion, confusion of memory; from that, loss of reason; and from loss of reason, one perishes.',
      bn: 'ক্রোধ থেকে মোহ, মোহ থেকে স্মৃতিভ্রংশ, স্মৃতিভ্রংশ থেকে বুদ্ধিনাশ, আর বুদ্ধিনাশে মানুষ বিনষ্ট হয়।',
    },
    perspectives: {
      modern: {
        en: 'Anger is a five-second chemical wave before judgment degrades. Breathe, delay the reply, then decide.',
        bn: 'ক্রোধ বিচারশক্তি ক্ষয়ের আগে পাঁচ সেকেন্ডের রাসায়নিক তরঙ্গ। শ্বাস নাও, উত্তর দিতে দেরি করো, তারপর সিদ্ধান্ত নাও।',
      },
      advaita: {
        en: 'Anger is a passing modification of mind, not your self. Watch it as a witness; it cannot rule what it cannot claim.',
        bn: 'ক্রোধ মনের ক্ষণস্থায়ী পরিবর্তন, তোমার আত্মা নয়। সাক্ষীর মতো দেখো; যা তোমাকে দাবি করতে পারে না, তা শাসনও করতে পারে না।',
      },
      bhakti: {
        en: 'Chant, bow, or simply remember: the Lord is patient with you. Let His patience become yours.',
        bn: 'জপ করো, প্রণাম করো, বা শুধু স্মরণ করো: প্রভু তোমার প্রতি ধৈর্যশীল। তাঁর ধৈর্যই তোমার ধৈর্য হোক।',
      },
    },
    tags: ['anger', 'relationship'],
  },
  {
    id: '2.70',
    chapter: 2,
    verse: 70,
    sanskrit:
      'आपूर्यमाणमचलप्रतिष्ठं समुद्रमापः प्रविशन्ति यद्वत्।\nतद्वत्कामा यं प्रविशन्ति सर्वे स शान्तिमाप्नोति न कामकामी॥',
    transliteration:
      'āpūryamāṇam acala-pratiṣṭhaṁ samudram āpaḥ praviśanti yadvat | tadvat kāmā yaṁ praviśanti sarve sa śāntim āpnoti na kāma-kāmī ||',
    meaning: {
      en: 'As waters enter the ocean, which though ever-filled remains unmoved, so all desires enter one who is peaceful — not one who chases desires.',
      bn: 'যেমন নদীর জল পূর্ণ ও অচল সমুদ্রে প্রবেশ করে, তেমনি সব কামনা সেই শান্ত পুরুষে প্রবেশ করে—কামনাকারী নয়; সে-ই শান্তি পায়।',
    },
    perspectives: {
      modern: {
        en: 'Calm is capacity, not emptiness. Expand what you can hold instead of shrinking your world to avoid discomfort.',
        bn: 'শান্তি খালি থাকা নয়, ধারণক্ষমতা। অস্বস্তি এড়াতে জগৎ ছোট করার বদলে ধারণক্ষমতা বাড়াও।',
      },
      advaita: {
        en: 'The ocean does not become the river. You are the container of desires, never a craving itself.',
        bn: 'সমুদ্র নদী হয় না। তুমি কামনার পাত্র, কখনোই কামনা নও।',
      },
      bhakti: {
        en: 'A heart filled with the Name does not need to be filled by the world. Let devotion be the deep sea.',
        bn: 'যে হৃদয় নামে পূর্ণ, তাকে জগৎ দিয়ে ভরাতে হয় না। ভক্তিই গভীর সমুদ্র হোক।',
      },
    },
    tags: ['indecision', 'focus', 'relationship'],
  },
  {
    id: '3.35',
    chapter: 3,
    verse: 35,
    sanskrit:
      'श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात्।\nस्वधर्मे निधनं श्रेयः परधर्मो भयावहः॥',
    transliteration:
      'śreyān sva-dharmo viguṇaḥ para-dharmāt sv-anuṣṭhitāt | sva-dharme nidhanaṁ śreyaḥ para-dharmo bhayāvahaḥ ||',
    meaning: {
      en: 'Better one’s own duty, though imperfectly done, than the duty of another well performed. Death in one’s own dharma is better; the dharma of another brings danger.',
      bn: 'অপরের ধর্ম নিখুঁতভাবে পালনের চেয়ে নিজের ধর্ম অসম্পূর্ণভাবে পালন শ্রেয়। নিজের ধর্মে মরণও ভালো; পরের ধর্ম ভয়াবহ।',
    },
    perspectives: {
      modern: {
        en: 'Stop benchmarking your path against someone else’s highlight reel. Your comparative advantage is your dharma.',
        bn: 'অন্যের সাফল্যের ছবির সঙ্গে নিজের পথ মাপা বন্ধ করো। তোমার তুলনামূলক সুবিধাই তোমার ধর্ম।',
      },
      advaita: {
        en: 'Your dharma is the role consciousness has taken through you. Fulfil it without envy; envy assumes separate selves.',
        bn: 'তোমার ধর্ম হলো চেতনা তোমার মধ্য দিয়ে যে ভূমিকা নিয়েছে। ঈর্ষা ছাড়া তা পালন করো; ঈর্ষা পৃথক সত্তার কল্পনা।',
      },
      bhakti: {
        en: 'Serve in the seat He placed you in. A small lamp in its own niche lights the room better than a distant sun.',
        bn: 'তিনি যে আসনে বসিয়েছেন সেখানেই সেবা করো। নিজের কুলুঙ্গির ছোট প্রদীপ দূরের সূর্যের চেয়ে ঘর ভালো আলোকিত করে।',
      },
    },
    tags: ['career', 'indecision', 'focus'],
  },
  {
    id: '4.7',
    chapter: 4,
    verse: 7,
    sanskrit:
      'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥',
    transliteration:
      'yadā yadā hi dharmasya glānir bhavati bhārata | abhyutthānam adharmasya tadātmānaṁ sṛjāmy aham ||',
    meaning: {
      en: 'Whenever virtue declines and unrighteousness rises, O Bharata, then I manifest Myself.',
      bn: 'হে ভারত, যখনই ধর্মের ক্ষয় ও অধর্মের উত্থান হয়, তখনই আমি নিজেকে প্রকাশ করি।',
    },
    perspectives: {
      modern: {
        en: 'Correction is built into the system. When things degrade, restoration is already on its way — align with the repair, not the decay.',
        bn: 'সংস্কার ব্যবস্থার মধ্যেই আছে। যখন কিছু ভাঙে, পুনর্গঠন ইতিমধ্যেই পথে—ক্ষয়ের বদলে মেরামতের সঙ্গে যুক্ত হও।',
      },
      advaita: {
        en: 'Dharma is order itself. Restoring it inwardly is the same movement as restoring it outwardly.',
        bn: 'ধর্ম নিজেই বিধান। ভেতরে তা পুনঃপ্রতিষ্ঠা করা বাইরের পুনঃস্থাপনেরই অংশ।',
      },
      bhakti: {
        en: 'You are never alone in the fight for what is right. The Divine descends into the very struggle you face.',
        bn: 'ন্যায়ের লড়াইয়ে তুমি কখনো একা নও। তুমি যে সংগ্রামে আছো, ঈশ্বর সেই সংগ্রামেই অবতীর্ণ হন।',
      },
    },
    tags: ['career', 'fear'],
  },
  {
    id: '4.34',
    chapter: 4,
    verse: 34,
    sanskrit:
      'तद्विद्धि प्रणिपातेन परिप्रश्नेन सेवया।\nउपदेक्ष्यन्ति ते ज्ञानं ज्ञानिनस्तत्त्वदर्शिनः॥',
    transliteration:
      'tad viddhi praṇipātena paripraśnena sevayā | upadekṣyanti te jñānaṁ jñāninas tattva-darśinaḥ ||',
    meaning: {
      en: 'Know this by prostrating, by enquiring, and by service. The wise who have seen the truth will instruct you in knowledge.',
      bn: 'প্রণাম, প্রশ্ন ও সেবার মাধ্যমে এটি জানো। সত্যদ্রষ্টা জ্ঞানীগণ তোমাকে জ্ঞান উপদেশ দেবেন।',
    },
    perspectives: {
      modern: {
        en: 'Humility + good questions + service is the fastest learning loop. Find a mentor, then earn their time.',
        bn: 'বিনয় + ভালো প্রশ্ন + সেবা—দ্রুততম শিখনচক্র। একজন গুরু খোঁজো, তারপর তার সময় অর্জন করো।',
      },
      advaita: {
        en: 'The teacher outside points to the teacher within. Enquiry (paripraśnā) is the movement of the same Self.',
        bn: 'বাইরের গুরু ভেতরের গুরুর দিকে দেখান। প্রশ্নই আত্মার স্বীকৃতি।',
      },
      bhakti: {
        en: 'Surrender first, then learn. The ego cannot receive what it insists on judging.',
        bn: 'আগে আত্মসমর্পণ, তারপর শেখা। অহং যাকে বিচার করে, তা গ্রহণ করতে পারে না।',
      },
    },
    tags: ['indecision', 'career'],
  },
  {
    id: '6.5',
    chapter: 6,
    verse: 5,
    sanskrit:
      'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥',
    transliteration:
      'uddhared ātmanātmānaṁ nātmānam avasādayet | ātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ ||',
    meaning: {
      en: 'Elevate yourself through the mind, and not degrade yourself. The mind alone is the friend of the self, and the mind alone is its enemy.',
      bn: 'নিজেকে নিজের দ্বারা উন্নত করো, অবনত করো না। মনই আত্মার বন্ধু, মনই আত্মার শত্রু।',
    },
    perspectives: {
      modern: {
        en: 'Self-talk is either coaching or sabotage. Notice the voice; you are its author, not its victim.',
        bn: 'আত্মসংলাপ হয় অনুশীলন, নয়তো ধ্বংস। কণ্ঠস্বরটি লক্ষ করো; তুমি তার রচয়িতা, শিকার নও।',
      },
      advaita: {
        en: 'The mind is not other than you. Befriend it, and the friend and enemy distinction disappears.',
        bn: 'মন তোমার থেকে পৃথক নয়। তাকে বন্ধু করো, বন্ধু-শত্রুর ভেদ মিলিয়ে যাবে।',
      },
      bhakti: {
        en: 'A mind given to the Lord becomes the truest friend. Let remembrance lift you when you cannot lift yourself.',
        bn: 'ঈশ্বরকে দেওয়া মনই সত্যিকারের বন্ধু। নিজে উঠতে না পারলে স্মরণই তোমাকে তুলুক।',
      },
    },
    tags: ['focus', 'fear', 'anger'],
  },
  {
    id: '6.35',
    chapter: 6,
    verse: 35,
    sanskrit:
      'असंशयं महाबाहो मनो दुर्निग्रहं चलम्।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥',
    transliteration:
      'asaṁśayaṁ mahā-bāho mano durnigrahaṁ calam | abhyāsena tu kaunteya vairāgyeṇa ca gṛhyate ||',
    meaning: {
      en: 'Undoubtedly, O mighty-armed one, the mind is restless and hard to restrain; but it is controlled by practice and detachment, O son of Kunti.',
      bn: 'হে মহাবাহু, নিঃসন্দেহে মন চঞ্চল ও দুর্দম; কিন্তু হে কুন্তীপুত্র, অভ্যাস ও বৈরাগ্য দ্বারা এটি বশ করা যায়।',
    },
    perspectives: {
      modern: {
        en: 'Meditation is a rep, not a revelation. Ten minutes daily beats one heroic hour.',
        bn: 'ধ্যান একটি পুনরাবৃত্তি, কোনো দিব্য প্রকাশ নয়। দৈনিক দশ মিনিট এক বীরত্বপূর্ণ ঘণ্টার চেয়ে ভালো।',
      },
      advaita: {
        en: 'The mind is restless by nature; you are not the mind. Detachment is not rejection — it is seeing clearly.',
        bn: 'মন স্বভাবে চঞ্চল; তুমি মন নও। বৈরাগ্য মানে প্রত্যাখ্যান নয়—স্পষ্ট দেখা।',
      },
      bhakti: {
        en: 'Practice becomes sweeter when offered. Each repetition of the Name is a step home.',
        bn: 'অর্পিত হলে অভ্যাস মধুর হয়। নামের প্রতিটি পুনরাবৃত্তি ঘরে ফেরার একটি পা।',
      },
    },
    tags: ['focus', 'anger', 'fear'],
  },
  {
    id: '9.22',
    chapter: 9,
    verse: 22,
    sanskrit:
      'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥',
    transliteration:
      'ananyāś cintayanto māṁ ye janāḥ paryupāsate | teṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham ||',
    meaning: {
      en: 'To those who worship Me alone, thinking of no other, ever steadfast, I carry what they lack and preserve what they have.',
      bn: 'যারা অন্য কিছু না ভেবে একমাত্র আমাকে ভক্তি করে, আমি তাদের যোগক্ষেম বহন করি—যা নেই তা দিই, যা আছে তা রক্ষা করি।',
    },
    perspectives: {
      modern: {
        en: 'Devotion is commitment. When attention is undivided, support appears from unexpected places.',
        bn: 'ভক্তি মানে প্রতিশ্রুতি। মনোযোগ অখণ্ড হলে অপ্রত্যাশিত জায়গা থেকে সহায়তা আসে।',
      },
      advaita: {
        en: 'The devotee and the Lord are not two. What you carry is carried by the whole.',
        bn: 'ভক্ত ও ভগবান দুজন নন। তুমি যা বহন করো, তা সমগ্রই বহন করছে।',
      },
      bhakti: {
        en: 'Give Him the anxiety as well as the wish. Yoga-kṣema means He takes care of both acquiring and keeping.',
        bn: 'ইচ্ছা ও উদ্বেগ—দুটোই তাঁকে দাও। যোগক্ষেম মানে তিনি অর্জন ও রক্ষা—দুটোরই দায়িত্ব নেন।',
      },
    },
    tags: ['fear', 'relationship', 'career'],
  },
  {
    id: '11.32',
    chapter: 11,
    verse: 32,
    sanskrit:
      'कालोऽस्मि लोकक्षयकृत्प्रवृद्धो\nलोकान्समाहर्तुमिह प्रवृत्तः।\nऋतेऽपि त्वां न भविष्यन्ति सर्वे\nयेऽवस्थिताः प्रत्यनीकेषु योधाः॥',
    transliteration:
      'kālo ’smi loka-kṣaya-kṛt pravṛddho lokān samāhartum iha pravṛttaḥ | ṛte ’pi tvāṁ na bhaviṣyanti sarve ye ’vasthitāḥ pratyanīkeṣu yodhāḥ ||',
    meaning: {
      en: 'I am Time, the great destroyer of worlds, arisen here to destroy all people. Even without you, all the warriors arrayed in opposing armies shall cease to be.',
      bn: 'আমি কাল, লোকক্ষয়কারী মহান, এখানে সবাইকে নষ্ট করতে উদ্যত। তুমি ছাড়াও যোদ্ধারা—যারা প্রতিপক্ষে দাঁড়িয়ে আছে—সবাই লুপ্ত হবে।',
    },
    perspectives: {
      modern: {
        en: 'Time is the true arbiter. Act with urgency but without delusion that you are irreplaceable.',
        bn: 'কালই প্রকৃত বিচারক। দ্রুত কাজ করো, কিন্তু "আমি ছাড়া হবে না" এই ভ্রম ছাড়া।',
      },
      advaita: {
        en: 'The universal form reveals that you are part of a vast process, not its author.',
        bn: 'বিশ্বরূপ দেখায় তুমি এক বিশাল প্রক্রিয়ার অংশ, তার রচয়িতা নও।',
      },
      bhakti: {
        en: 'Seeing the cosmic scale, surrender your need to control. Awe is the beginning of devotion.',
        bn: 'মহাবিশ্ব-মহিমা দেখে নিয়ন্ত্রণ-চাহিদা সমর্পণ করো। বিস্ময়ই ভক্তির শুরু।',
      },
    },
    tags: ['fear', 'career'],
  },
  {
    id: '12.13',
    chapter: 12,
    verse: 13,
    sanskrit:
      'अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च।\nनिर्ममो निरहङ्कारः समदुःखसुखः क्षमी॥',
    transliteration:
      'adveṣṭā sarva-bhūtānāṁ maitraḥ karuṇa eva ca | nirmamo nirahaṅkāraḥ sama-duḥkha-sukhaḥ kṣamī ||',
    meaning: {
      en: 'One who hates no being, is friendly and compassionate, free from possessiveness and ego, even in pain and pleasure, and forgiving…',
      bn: 'যিনি কোনো প্রাণীকে ঘৃণা করেন না, বন্ধু ও করুণাময়, মমতা ও অহংকারমুক্ত, সুখ-দুঃখে সমান, এবং ক্ষমাশীল…',
    },
    perspectives: {
      modern: {
        en: 'Forgiveness is not approval; it is dropping the hot coal you were holding.',
        bn: 'ক্ষমা অনুমোদন নয়; যা হাতে গরম কয়লা ধরে ছিলে, তা ছেড়ে দেওয়া।',
      },
      advaita: {
        en: 'There is no other to hate. Every being is the same Self wearing a different mask.',
        bn: 'ঘৃণা করার মতো "অন্য" নেই। প্রত্যেক প্রাণী একই আত্মা, ভিন্ন মুখোশে।',
      },
      bhakti: {
        en: 'See the Lord in the face of the person who hurt you. That vision is the hardest, highest worship.',
        bn: 'যে আঘাত করেছে তার মুখেও প্রভুকে দেখো। সেই দর্শনই কঠিনতম, শ্রেষ্ঠ উপাসনা।',
      },
    },
    tags: ['relationship', 'anger'],
  },
  {
    id: '14.5',
    chapter: 14,
    verse: 5,
    sanskrit:
      'सत्त्वं रजस्तम इति गुणाः प्रकृतिसम्भवाः।\nनिबध्नन्ति महाबाहो देहे देहिनमव्ययम्॥',
    transliteration:
      'sattvaṁ rajas tama iti guṇāḥ prakṛti-sambhavāḥ | nibadhnanti mahā-bāho dehe dehinam avyayam ||',
    meaning: {
      en: 'Sattva, rajas and tamas — the qualities born of nature — bind the imperishable dweller in the body, O mighty-armed one.',
      bn: 'প্রকৃতি থেকে জন্ম নেওয়া সত্ত্ব, রজঃ ও তমঃ—এই গুণ তিনটি অক্ষয় দেহীর দেহে বন্ধন ঘটায়, হে মহাবাহু।',
    },
    perspectives: {
      modern: {
        en: 'Know your state before you decide. Tamas says sleep; rajas says act; sattva says see clearly. Choose the seat of clarity.',
        bn: 'সিদ্ধান্তের আগে নিজের অবস্থা জানো। তমঃ বলে ঘুমাও; রজঃ বলে কাজ করো; সত্ত্ব বলে স্পষ্ট দেখো। স্পষ্টতার আসন বেছে নাও।',
      },
      advaita: {
        en: 'You are beyond the three gunas. Watching them move is freedom from being moved by them.',
        bn: 'তুমি তিন গুণের অতীত। তাদের চলা দেখাই তাদের দ্বারা চালিত না হওয়ার স্বাধীনতা।',
      },
      bhakti: {
        en: 'Sattva is the clean mirror; devotion is the light that fills it. Seek both.',
        bn: 'সত্ত্ব স্বচ্ছ আয়না; ভক্তি সেই আয়নায় আলো। দুটোই চাও।',
      },
    },
    tags: ['focus', 'indecision'],
  },
  {
    id: '16.21',
    chapter: 16,
    verse: 21,
    sanskrit:
      'त्रिविधं नरकस्येदं द्वारं नाशनमात्मनः।\nकामः क्रोधस्तथा लोभस्तस्मादेतत्त्रयं त्यजेत्॥',
    transliteration:
      'tri-vidhaṁ narakasyedaṁ dvāraṁ nāśanam ātmanaḥ | kāmaḥ krodhas tathā lobhas tasmād etat trayaṁ tyajet ||',
    meaning: {
      en: 'There are three gates leading to the destruction of the self: lust, anger, and greed. Therefore one should abandon these three.',
      bn: 'আত্মবিনাশের তিনটি দ্বার আছে: কাম, ক্রোধ ও লোভ। তাই এই তিনটি ত্যাগ করা উচিত।',
    },
    perspectives: {
      modern: {
        en: 'Name the exact gate you are standing in. Clarity about the vice is half the victory.',
        bn: 'তুমি কোন দ্বারে দাঁড়িয়ে আছো, নাম দাও। দোষ সম্পর্কে স্পষ্টতাই অর্ধেক জয়।',
      },
      advaita: {
        en: 'Lust, anger and greed all presuppose a lack in you. See that you lack nothing; the gates close.',
        bn: 'কাম, ক্রোধ ও লোভ—সবই তোমার অভাব কল্পনা করে। দেখো তোমার কোনো অভাব নেই; দ্বার বন্ধ হয়।',
      },
      bhakti: {
        en: 'Ask for strength rather than for the thing you crave. The Lord’s grace is a more reliable remedy.',
        bn: 'যা চাও তা নয়, শক্তি চাও। প্রভুর কৃপা বেশি নির্ভরযোগ্য প্রতিকার।',
      },
    },
    tags: ['anger', 'relationship', 'focus'],
  },
  {
    id: '18.47',
    chapter: 18,
    verse: 47,
    sanskrit:
      'श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात्।\nस्वभावनियतं कर्म कुर्वन्नाप्नोति किल्बिषम्॥',
    transliteration:
      'śreyān sva-dharmo viguṇaḥ para-dharmāt sv-anuṣṭhitāt | svabhāva-niyataṁ karma kurvan nāpnoti kilbiṣam ||',
    meaning: {
      en: 'Better one’s own dharma, though imperfect, than the dharma of another well performed. Performing the work ordained by one’s own nature, one incurs no sin.',
      bn: 'অপরের ধর্ম সুসম্পন্ন হলেও নিজের ধর্ম অসম্পূর্ণভাবে পালন শ্রেয়। স্বভাব-নির্ধারিত কর্ম করলে পাপ হয় না।',
    },
    perspectives: {
      modern: {
        en: 'Design your life around your actual strengths, not a borrowed ideal. Fit beats prestige.',
        bn: 'জীবন গড়ো নিজের প্রকৃত শক্তির উপর, ধার করা আদর্শের উপর নয়। উপযুক্ততা খ্যাতির চেয়ে বড়।',
      },
      advaita: {
        en: 'Svabhava is how the Self moves through you. Align action with it and effort becomes effortless.',
        bn: 'স্বভাব হলো আত্মা তোমার মধ্য দিয়ে যেভাবে চলে। কর্মকে তার সঙ্গে মিলাও, চেষ্টা অনায়াস হয়ে যায়।',
      },
      bhakti: {
        en: 'Do what your hands find to do, offered to Him. The offering purifies the work.',
        bn: 'যে কাজ তোমার হাতে আসে, তা তাঁকে অর্পণ করে করো। অর্পণই কর্মকে পবিত্র করে।',
      },
    },
    tags: ['career', 'indecision', 'focus'],
  },
  {
    id: '18.66',
    chapter: 18,
    verse: 66,
    sanskrit:
      'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।\nअहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥',
    transliteration:
      'sarva-dharmān parityajya mām ekaṁ śaraṇaṁ vraja | ahaṁ tvāṁ sarva-pāpebhyo mokṣayiṣyāmi mā śucaḥ ||',
    meaning: {
      en: 'Abandon all varieties of dharma and simply surrender unto Me alone. I shall liberate you from all sins; do not grieve.',
      bn: 'সমস্ত ধর্ম ত্যাগ করে একমাত্র আমার শরণাপন্ন হও। আমি তোমাকে সব পাপ থেকে মুক্ত করব; শোক করো না।',
    },
    perspectives: {
      modern: {
        en: 'When over-analysis becomes paralysis, the wisest move is often a single act of trust in a larger order.',
        bn: 'অতিরিক্ত বিশ্লেষণ যখন পক্ষাঘাত হয়, তখন বড় কোনো ব্যবস্থার উপর একটিই ভরসার পদক্ষেপ সবচেয়ে জ্ঞানী।',
      },
      advaita: {
        en: 'Surrender is the dissolution of the separate doer. What remains is peace itself.',
        bn: 'আত্মসমর্পণ পৃথক কর্তার বিলয়। যা অবশিষ্ট থাকে তা শান্তিই।',
      },
      bhakti: {
        en: 'This is the heart of the Gita: let go and be held. Do not grieve.',
        bn: 'এটিই গীতার হৃদয়: ছেড়ে দাও, ধরা পড়ো। শোক করো না।',
      },
    },
    tags: ['fear', 'indecision', 'relationship'],
  },
];

export function getShloka(id: string): Shloka | undefined {
  return SHLOKAS.find((s) => s.id === id);
}

export const SHLOKA_INDEX: Record<string, Shloka> = Object.fromEntries(
  SHLOKAS.map((s) => [s.id, s]),
);

export function shlokasByCategory(category: CategoryId): Shloka[] {
  return SHLOKAS.filter((s) => s.tags.includes(category));
}

export type { Localized, PerspectiveId };