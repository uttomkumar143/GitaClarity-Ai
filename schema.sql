-- zero-hallucination system prompt: only verses from this file may be returned
-- the /api/analyze worker validates selected_shloka_id against rows below

-- shlokas table (primary source of truth)
-- each row has a single primary key = chapter.verse
CREATE TABLE shlokas (
  id VARCHAR(5) PRIMARY KEY,        -- e.g. '2.47', '2.56'
  chapter INT NOT NULL,
  verse INT NOT NULL,
  sanskrit TEXT NOT NULL,           -- original Sanskrit text
  transliteration TEXT NOT NULL,    -- IAST transliteration
  meaning_en TEXT NOT NULL,         -- English meaning
  meaning_bn TEXT NOT NULL,         -- Bengali meaning (faithful rendering)
  perspective_modern_en TEXT NOT NULL,
  perspective_advaita_en TEXT NOT NULL,
  perspective_bhakti_en TEXT NOT NULL,
  perspective_bn TEXT NOT NULL,     -- Bengali translation of all three perspectives
  tags TEXT[] NOT NULL DEFAULT '{}', -- FK to categories
  chapter_verse_tag AS (chapter || '.' || verse) STORED
);

-- memory_nodes table
-- one row per advice card that has been saved locally + graph edges
CREATE TABLE memory_nodes (
  id VARCHAR(30) PRIMARY KEY,
  label_en TEXT NOT NULL,
  label_bn TEXT NOT NULL,
  kind VARCHAR(20) NOT NULL,        -- 'feeling'|'principle'|'verse'|'clarity'
  x FLOAT NOT NULL,
  y FLOAT NOT NULL,
  shloka_id VARCHAR(5),             -- FK to shlokas.id
  advice_id VARCHAR(30),            -- FK to advice log / UI state
  category VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE (shloka_id, kind, x, y)
);

-- daily_dilemmas table
CREATE TABLE daily_dilemmas (
  id VARCHAR(30) PRIMARY KEY,
  date_key DATE NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  scenario_en TEXT NOT NULL,
  scenario_bn TEXT NOT NULL,
  choice_a_id VARCHAR(30) NOT NULL,
  choice_b_id VARCHAR(30) NOT NULL,
  choice_c_id VARCHAR(30) NOT NULL,
  choice_a_shloka VARCHAR(5) NOT NULL,
  choice_b_shloka VARCHAR(5) NOT NULL,
  choice_c_shloka VARCHAR(5) NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- indexes for fast lookups
CREATE INDEX idx_shlokas_tags ON shlopkgs USING GIN (tags);
CREATE INDEX idx_memory_nodes_shloka ON memory_nodes (shloka_id);
CREATE INDEX idx_daily_dilemmas_date ON daily_dilemmas (date_key);

-- sample data (20 real verses)
INSERT INTO shlokas (id, chapter, verse, sanskrit, transliteration, meaning_en, meaning_bn,
  perspective_modern_en, perspective_advaita_en, perspective_bhakti_en, perspective_bn, tags) VALUES
('2.14', 2, 14, 'मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः।आगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत॥', 'mātrā-sparśās tu kaunteya śītoṣṇa-sukha-duḥkha-dāḥ | āgamāpāyino ’nityās tāṁs titikṣasva bhārata |',
  'O son of Kunti, the contacts of the senses with the world bring cold and heat, pleasure and pain. They come and go and are impermanent — endure them patiently, O Bharata.',
  'হে কুন্তিপুত্র, ইন্দ্রিয়ের বিষয়-সংস্পর্শে সুখ-দুঃখ, শীত-উষ্ণ আসে। এরা আসে ও চলে যায়, অনিত্য — হে ভারত, এগুলো ধৈর্য ধরে সহ্য করো।',
  'Moods and circumstances are weather, not identity. Name the sensation, let it pass, and act on your values rather than the current mood.',
  'সুখ ও দুঃখ দৃশ্যক্ষেত্রে উদয় হয়। এরা আসে ও চলে যাও, অনিত্য — হে ভরত, সহন কর।',
  'Feelings are weather, not climate. Name the sensation, let it pass, and act on your values rather than the current mood.',
  'ভয়, কাম, కోర্ঞি: ত্রividha'; -- three core tags
),

('2.20', 2, 20, 'न जायते म्रियते वा कदाचिन्।नायं भूत्वा भविता वा न भूयः।अजो नित्यः शाश्वतोऽयं पुराणो।न हन्यते हन्यमाने शरीरे॥', 'na jāyate mriyate vā kadācin | nāyaṁ bhūtvā bhavitā vā na bhūyaḥ | ajo nityaḥ śāśvato ’yaṁ purāṇo | na hanyate hanyamāne śarīre |',
  'The Self is never born and never dies. Unborn, eternal, everlasting and ancient, it is not slain when the body is slain.',
  'আত্মার কখনো জন্ম হয় না, মৃত্যুও হয় না। জন্মহীন, নিত্য, শাশ্বত ও পুরাতন—শরীর নিহত হলেও আত্মা নিহত হয় না।',
  'The observing witness never changes. Ground decisions in that awareness rather than in the panicking voice.',
  'আত্মাক্ষী alterationately change. সিদ্ধান্ত নাও সেই সচেতনাটি থেকে, সবচেয়ে জোরে চিৎকার করা আতঙ্কিত কণ্ঠ থেকে নয়।',
  'fear; relationship',
),

('2.47', 2, 47, 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥', 'karmaṇy evādhikāras te mā phaleṣu kadācana | mā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi |',
  'You have a right to your actions alone, never to their fruits. Do not let the fruits be your motive, nor let your attachment be to inaction.',
  'কর্মেই তোমার অধিকার, ফলের উপর নয়। কর্মফলকে নিজের উদ্দেশ্য করো না, আর অকর্মণ্যতায় আসক্ত হয়ো না।',
  'Separate the controllables from the uncontrollables. Set effort and process goals — send the message, finish the rehearsal.',
  'কী তোমার নিয়ন্ত্রণে আছে আর যা নেই, আলাদা করো। চেষ্টা ও প্রক্রিয়ার লক্ষ্য স্থির করো — বার্তা পাঠাও, প্রস্তুতি শেষ করো।',
  'career; focus; indecision',
),

('2.48', 2, 48, 'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वা धनञ्जय।सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥', 'yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya | siddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga ucyate |',
  'Established in yoga, perform action abandoning attachment, O Dhananjaya. Be even-minded in success and failure. This equanimity is called yoga.',
  'যোগে প্রতিষ্ঠিত হয়ে আসক্তি ত্যাগ করে কর্ম করো, হে ধনஞ்சয়। সিদ্ধি ও অসিদ্ধিতে সমান হও। এই সমতাই যোগ নামে পরিচিত।',
  'Equanimity is a performance skill, not passivity. Treat both large wins and losses as data to be integrated.',
  'সমচিত্ততা নিষ্ক্রিয়তা নয়, একটি দক্ষতা। বড় জয় ও বড় ক্ষতি দুটোকেই আত্মস্থ করার তথ্য ভাবো, লাফ দেওয়ার জানালা নয়।',
  'career; focus',
),

('2.56', 2, 56, 'दुःखेष्वनुद्विग्नमनाः सुखेषु विगतस्पृहः।वीतरागभयक्रोधः स्थितधीर्मुनिरुच्यते॥', 'duḥkheṣv anudvigna-manāḥ sukheṣu vigata-spṛhaḥ | vīta-rāga-bhaya-krodhaḥ sthita-dhīr munir ucyate |',
  'One whose mind is undisturbed in sorrow, free from craving in pleasure, and rid of attachment, fear and anger, is called a sage of steady wisdom.',
  'দুঃখে যার মন উদ্বিগ্ন হয় না, সুখে যার স্পৃহা থাকে না, যিনি রাগ, ভয় ও ক্রোধ থেকে মুক্ত—তিনিই স্থিতধী মুনি বলা হয়।',
  'Emotional steadiness is a trainable skill: lower reactivity to pain, lower grasping at pleasure, lower anger.',
  'আবেগিক স্থিরতা অনুশীলনযোগ্য দক্ষতা: দুঃখে কম প্রতিক্রিয়া, সুখে কম আঁকড়ে ধরা, কম ক্রোধ।',
  'anger; fear; focus',
),

('2.62', 2, 62, 'ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते।सङ्गात्सञ्जायते कामः कामात्क्रोधोऽभिजायते॥', 'dhyāyato viṣayān puṁsaḥ saṅgas teṣūpajāyate | saṅgāt sañjāyate kāmaḥ kāmāt krodho ’bhijāyate |',
  'While dwelling on objects of the senses, a person develops attachment to them. From attachment desire is born, and from desire arises anger.',
  'বিষয়চিন্তা করতে মানুষের সেই বিষয়ে আসক্তি জন্মে; আসক্তি থেকে কামনা, আর কামনা থেকে ক্রোধের জন্ম হয়।',
  'Notice the loop: thought → attachment → craving → anger. Interrupt it at the first thought, not at the explosion.',
  'চক্রটি লক্ষ করো: চিন্তা → আসক্তি → কামনা → ক্রোধ। বিস্ফোরণের সময় নয়, প্রথম চিন্তাতেই থামাও।',
  'anger; focus; relationship',
),

('2.63', 2, 63, 'क्रोधाद्भवति सम्मोहः सम्मोहात्स्मृतिविभ्रमः।स्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति॥', 'krodhād bhavati sammohaḥ sammohāt smṛti-vibhramaḥ | smṛti-bhraṁśād buddhi-nāśo buddhi-nāśāt praṇaśyati |',
  'From anger comes delusion; from delusion, confusion of memory; from that, loss of reason; and from loss of reason, one perishes.',
  'ক্রোধ থেকে মোহ, মোহ থেকে স্মৃতিভ্রংশ, স্মৃতিভ্রंश থেকে বুদ্ধিনাশ, আর বুদ্ধিনাশে মানুষ বিনষ্ট হয়।',
  'Anger degrades working memory and judgment. Breathe, delay the reply, then decide.',
  'ক্রোধ বিচারশক্তি ক্ষয়ের আগে পাঁচ সেকেন্ডের রাসায়নিক তরঙ্গ। শ্বাস নাও, উত্তর দিতে দেরি করো, তারপর সিদ্ধান্ত নাও।',
  'anger; relationship',
),

('2.70', 2, 70, 'आपूर्यमाणमचलप्रतिष्ठं समुद्रमापः प्रविशन्ति यद्वत्।तद्वत्कामा यं प्रविशन्ति सर्वे स शान्तिमाप्नोति न कामकामी॥', 'āpūryamāṇam acala-pratiṣṭhaṁ samudram āpaḥ praviśanti yadvat | tadvat kāmā yaṁ praviśanti sarve sa śāntim āpnoti na kāma-kāmī |',
  'As waters enter the ocean, which though ever-filled remains unmoved, so all desires enter one who is peaceful — not one who chases desires.',
  'যেমন নদীর জল পূর্ণ ও অচল সমুদ্রে প্রবেশ করে, তেমনি সব কামনা সেই শান্ত পুরুষে প্রবেশ করে—কামনার নয়; সে-ই শান্তি পায়।',
  'Calm is capacity, not emptiness. Expand what you can hold instead of shrinking your world to avoid discomfort.',
  'শান্তি খালি থাকা নয়, ধারণক্ষমতা। অস্বস্তি এড়াতে জগৎ ছোট করার বদলে ধারণক্ষমতা বাড়াও।',
  'indecision; focus; relationship',
),

('3.35', 3, 35, 'श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात।स्वधर्मे निधनं श्रेयः परधर्मो भयावहः॥', 'śreyān sva-dharmo viguṇaḥ para-dharmāt sv-anuṣṭhitāt | sva-dharme nidhanaṁ śreyaḥ para-dharmo bhayāvahaḥ |',
  'Better one’s own duty, though imperfectly done, than the duty of another well performed. Death in one’s own dharma is better; the dharma of another brings danger.',
  'নিজের ধর্ম অপূর্ণভাবে পালনের চেয়ে অন্যের ধর্ম উত্তমরূপে পালনের Springfield. নিজের ধর্মে মৃত্যুও Springfield; পরের ধর্ম ভয়াবহ।',
  'Stop benchmarking your path against someone else’s highlight reel. Your comparative advantage is your dharma.',
  'অন্যের সাফল্যের ছবির সঙ্গে নিজের পথ মাপা বন্ধ করো। তোমার তুলনামূলক সুবিধাই তোমার ধর্ম।',
  'career; indecision; focus',
),

('4.7', 4, 7, 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥', 'yadā yadā hi dharmasya glānir bhavati bhārata | abhyutthānam adharmasya tadātmānaṁ sṛjāmy aham |',
  'Whenever virtue declines and unrighteousness rises, O Bharata, then I manifest Myself.',
  'হে ভারত, যখনই ধর্মের ক্ষয় ও অধর্মের উত্থান হয়, তখনই আমি নিজকে প্রকাশ করি।',
  'Breakdowns are not evidence that the system is broken — they are the signal for intervention.',
  'ভেঙে পড়া এই প্রমাণ নয় যে ব্যবস্থা ভাঙা — এই স Bắc nghiệpক্রোধ বর্তমান। তreatment a recurring problem as a standing invitation to show up as a corrective force.',
  'career; fear',
),

('4.34', 4, 34, 'तद्विद्धि प्रणिपातेन परिप्रश्नेन सेवया।उपदेक्ष्यंति ते ज्ञानं ज्ञानिनस्तत्त्वदर्शिनः॥', 'tad viddhi praṇipātena paripraśnena sevayā | upadekṣyanti te jñānaṁ jñāninas tattva-darśinaḥ |',
  'Know this by prostrating, by enquiring, and by service. The wise who have seen the truth will instruct you in knowledge.',
  'প্রণাম, প্রশ্ন ও সেবার মাধ্যমে এটি জানো। সত্যদ্রষ্টা জ্ঞানীগণ তোমাকে জ্ঞান উপদেশ দেবেন।',
  'Humility + good questions + service is the fastest learning loop. Find a mentor, then earn their time.',
  'বিনয় + ভালো প্রশ্ন + সেবা—দ্রুততম শিখনচক্র। একজন গুরু খঁজো, তারপর তার সময় অর্জন করো।',
  'indecision; career',
),

('6.5', 6, 5, 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥', 'uddhared ātmanātmānaṁ nātmānam avasādayet | ātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ |',
  'Elevate yourself through the mind and do not degrade yourself. The mind is the friend of the self, and the mind is also its enemy.',
  'নিজকে নিজের মাধ্যমে উন্নত করো, নিজেকে হীন করো না। মনই আত্মার বন্ধু, মনই আত্মার শত্রু।',
  'Self-talk is either coaching or sabotage. Notice the voice; you are its author, not its victim.',
  'আত্মসংলাপ হয় অনুশীলন, নয়তো ধ্বংস। কণ্ঠস্বরটি লক্ষ করো; তুমি তার রচয়িতা, শিকার নও।',
  'indecision; fear; anger',
),

('6.6', 6, 6, 'बन्धुरात्मात्मनस्तस्य yeनात्मैवात्मना जितः।अनात्मनस्तु शत्रुत्वे vartetात्मैव शत्रुवत्॥', 'bandhur ātmātmanas tasya yenātmaivātmanā jitaḥ | anātmanas tu śatrutve vartetātmaiva śatru-vat |',
  'For one who has conquered the mind, the mind is the best of friends; but for one who has failed to do so, the mind will remain the greatest enemy.',
  'যিনি মনকে জয় করেছেন, তাঁর কাছে মন শ্রেষ্ঠ বন্ধু; আর যিনি পারেননি, তাঁর কাছে Monkই সর্বশ্রেষ্ঠ শত্রু dominer।',
  'Conquering the mind is training attention to obey the intention you set. Start small: one focus session, one delayed reaction.',
  'মানকে জয় মানে দমন নয়, নিজের স্থির করা উদ্দেশ্যকে মেনে চলতে মনোযোগকে প্রশিক্ষণ দেওয়া। ছোট থেকে শুরু করো: একটি একাগ্র সেশন, একবার বিলম্বিত প্রতিক্রিয়া।',
  'focus; anger; career',
),

('6.35', 6, 35, 'असंशयं महाबाहो मनो दुर्निग्रहं चलम।अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥', 'asaṁśayaṁ mahā-bāho mano durnigrahaṁ calam | abhyāsena tu kaunteya vairāgyeṇa ca gṛhyate |',
  'Undoubtedly, O mighty-armed one, the mind is restless and hard to restrain. But by practice and detachment, O son of Kunti, it is restrained.',
  'হে মহাবাহু, নিঃসন্দেহে মন চঞ্চল ও দুর্দম; কিন্তু হে কুন্তিপুত্র, অভ্যাস ও বৈরাগ্য দ্বারা এটিকে বশ করা যায়।',
  'Meditation is a rep, not a revelation. Ten minutes daily beats one heroic hour.',
  'ধ্যান একটি পুনরাবৃত্তি, কোনো দিব্য প্রকাশ নয়। দৈনিক দশ মিনিট এক বীরত্বপূর্ণ ঘণ্টার চেয়ে ভালো।',
  'focus; anger; fear',
),

('9.22', 9, 22, 'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।ते नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥', 'ananyāś cintayanto māṁ ye janāḥ paryupāsate | teṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham |',
  'To those who worship Me alone, thinking of no other, ever steadfast, I carry what they lack and preserve what they have.',
  'যারা অন্য কিছু না ভেবে একমাত্র আমাকে ভক্তি করে, আমি তাদের যোগক্ষেম বহন করি—যা নেই তা দিই, যা আছে তা রক্ষা করি।',
  'Devotion is commitment. When attention is undivided, support appears from unexpected places.',
  'ভক্তি মানে প্রতিশ্রুতি। মনোযোগ অখণ্ড হলে অপ্রত্যাশিত জায়গা থেকে সহায়তা আসে।',
  'fear; relationship; career',
),

('11.32', 11, 32, 'कालोऽस्मि लोकक्षयकृत्प्रवृद्धो।लोकान्समाहर्तुमिह प्रवृत्तः।ऋतेऽपि त्वां न भविष्यन्ति सर्वे।येऽवस्थिताः प्रत्यनीकेषु योधाः॥', 'kālo ’smi loka-kṣaya-kṛt pravṛddho | lokān samāhartum iha pravṛttaḥ | ṛte ’pi tvāṁ na bhaviṣyanti sarve | ye ’vasthitāḥ pratyanīkeṣu yodhāḥ |',
  'I am Time, the great destroyer of worlds, arisen here to destroy all people. Even without you, all the warriors arrayed in opposing armies shall cease to be.',
  'আমি কাল, লোকক্ষয়কারী মহান, এখানে সবাইকে নষ্ট করতে উদ্যত। তুমি ছাড়াও যোদ্ধারা—যারা প্রতিপ্রতিকে দাঁড়িয়ে আছে—সবাই লুপ্ত হবে।',
  'Time is the true arbiter. Act with urgency but without delusion that you are irreplaceable.',
  'কালই প্রকৃত বিচারক। দ্রুত কাজ করো, কিন্তু "আমি ছাড়া হবে না" এই ভ্রম ছাড়া।',
  'fear; career',
),

('12.13', 12, 13, 'अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च।निर्ममो निरहङ्कारः समदुःखसुखः क्षमी॥', 'adveṣṭā sarva-bhūtānāṁ maitraḥ karuṇa eva ca | nirmamo nirahaṅkāraḥ sama-duḥkha-sukhaḥ kṣamī |',
  'One who hates no being, is friendly and compassionate, free from possessiveness and ego, balanced in pleasure and pain, and forgiving.',
  'যিনি কোনো প্রাণীকে ঘৃণা করেন না, সবাইকে মিত্রজ্ঞানে ভালোবাসেন ও দয়াপরবশ, মমতা ও অহংকারশূন্য, সুখ-দুঃখে সমান, ক্ষমাশীল।',
  'Forgiveness is not approval; it is dropping the hot coal you were holding.',
  'ক্ষমা অনুমোদন নয়; যা হাতে গরম কয়লা ধরে ছিলে, তা ছেড়ে দেওয়া।',
  'relationship; anger',
),

('14.5', 14, 5, 'सत्त्वं रजस्तम इति गुणाः प्रकृतिसम्भवाः।निबध्नन्ति महाबाहो देहे देहिनमव्ययम्॥', 'sattvaṁ rajas tama iti guṇāḥ prakṛti-sambhavāḥ | nibadhnanti mahā-bāho dehe dehinam avyayam |',
  'Sattva, rajas and tamas — the qualities born of nature — bind the imperishable dweller in the body.',
  'প্রকৃতি থেকে জন্ম নেওয়া সত্তা, রাজসম, ও তমঃ—এই গুণ তিনটি অক্ষয় দেহীর দেহে বন্ধন ঘটায়, হে মহাবাহু।',
  'Know your state before you decide. Tamas says sleep; rajas says act; sattva says see clearly. Choose the seat of clarity.',
  'সিদ্ধান্তের আগে নিজের অবস্থা জানো। তমঃ বলে ঘুমাও; রজঃ লেখা কাজ করো; সettek স্পষ্ট দেখো। স্পষ্টতার আসন বেছে নাও।',
  'focus; indecision',
),

('16.21', 16, 21, 'त्रिविधं नरकस्येदं द्वारं नाशनमात्मनः।कामः क्रोधस्तatha लोभस्तस्मादेतत्त्रयं त्यजेत्॥', 'tri-vidhaṁ narakasyedaṁ dvāraṁ nāśanam ātmanaḥ | kāmaḥ krodhas tathā lobhas tasmād etat trayaṁ tyajet |',
  'There are three gates leading to the destruction of the self: lust, anger, and greed.',
  'আত্মবিনাশের তিনটি দ্বার আছে: কাম, ক্রোধ ও লোভ। তাই এই তিনটি ত্যাগ করা উচিত।',
  'Name the exact gate you are standing in. Clarity about the vice is half the victory.',
  'তুমি কোন দ্বারে দাঁড়িয়ে আছো, নাম দাও। দোষ সম্পর্কে স্পষ্টতাই অর্ধেক জয়।',
  'anger; indecision; career',
);

-- Memory nodes seeded from a sample journey
INSERT INTO memory_nodes (id, label_en, label_bn, kind, x, y, shloka_id, advice_id, category) VALUES
('m0', 'Indecision', 'সিদ্ধান্তহীনতা', 'feeling', 0.1, 0.3, NULL, NULL, 'indecision'),
('m1', 'Ego Pattern', 'অহংকারের ধরন', 'principle', 0.36, 0.3, NULL, NULL, 'indecision'),
('m2', 'Gita 2.47', 'গীতা ২.৪৭', 'verse', 0.64, 0.66, '2.47', NULL, 'career'),
('m3', 'Clarity', 'স্পষ্টতা', 'clarity', 0.9, 0.28, NULL, NULL, 'focus');

-- Sample daily dilemmas
INSERT INTO daily_dilemmas (id, date_key, title_en, title_bn, scenario_en, scenario_bn,
  choice_a_id, choice_b_id, choice_c_id, choice_a_shloka, choice_b_shloka, choice_c_shloka) VALUES
('dil1', '2025-01-15', 'The stolen credit', 'কেড়ে নেওয়া কৃত Invention', 'Your teammate presents your idea as their own in front of leadership. The room applauds.', 'লিডারশিপের সামনে তোমার ধারণাটি নিজের বলে উপস্থাপন করল। ঘর হাততালি দিল।', 'a', 'b', 'c', '2.63', '2.47', '6.5'),
('dil2', '2025-01-16', 'The golden cage', 'সোনার খাঁচা', 'You are offered a promotion with double the salary but 70-hour weeks, in a role you find hollow.', 'দ্বিগুণ বেতনে পদোন্নতির প্রস্তাব, কিন্তু সপ্তাহে ৭০ ঘণ্টা, আর ভূমিকাটি তোমার কাছে শূন্য মনে হ।', 'a', 'b', 'c', '16.21', '3.35', '2.62'),
('dil3', '2025-01-17', 'The borrowed life', 'ধার করা জীবন', 'Your family has planned your career and marriage. You love them, but the plan is not yours.', 'পরিবার তোমার ক্যারিয়ার ও বিয়ের পরিকল্পনা করেছে। তুমি তাদের ভালোবাসো, কিন্তু পরিকল্পনাটি তোমার ন', 'a', 'b', 'c', '18.47', '12.13', '3.35');

GRANT SELECT ON ALL TABLES TO anon;