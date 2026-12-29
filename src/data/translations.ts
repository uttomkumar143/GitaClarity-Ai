import type { Language, NavRoute } from '../types/gita';

export interface UIStrings {
  brandName: string;
  tagline: string;
  nav: Record<NavRoute, string>;
  mobileNav: {
    home: string;
    decide: string;
    daily: string;
    library: string;
    more: string;
  };
  home: {
    eyebrow: string;
    headline: string;
    subhead: string;
    primaryCta: string;
    secondaryCta: string;
    feelingsTitle: string;
    feelingsSub: string;
    continueTitle: string;
    continueAction: string;
    dailyPreviewTitle: string;
    dailyPreviewAction: string;
    dilemmaTitle: string;
    dilemmaCta: string;
    principles: string[];
  };
  decide: {
    title: string;
    subtitle: string;
    stepLabels: string[];
    situationLabel: string;
    situationPlaceholder: string;
    voiceStart: string;
    voiceStop: string;
    voiceUnsupported: string;
    next: string;
    back: string;
    startOver: string;
    q1Title: string;
    q1Placeholder: string;
    q2Title: string;
    q2Placeholder: string;
    q3Title: string;
    q3Placeholder: string;
    findGuidance: string;
    noMatchTitle: string;
    noMatchBody: string;
    optionsTitle: string;
    optionsSub: string;
    optionBenefit: string;
    optionRisk: string;
    actionsTitle: string;
    actionsSub: string;
    addActionsBtn: string;
    actionsSaved: string;
    checkInTitle: string;
    checkInNote: string;
    saveDecision: string;
    decisionSaved: string;
  };
  result: {
    whyLabel: string;
    notMeanLabel: string;
    contextLabel: string;
    lensLabels: { modern: string; advaita: string; bhakti: string };
    shareBtn: string;
    readFullBtn: string;
    citationNote: string;
  };
  daily: {
    title: string;
    subtitle: string;
    cardOf: string;
    prev: string;
    next: string;
    save: string;
    saved: string;
    readFull: string;
    askAbout: string;
    share: string;
  };
  library: {
    title: string;
    subtitle: string;
    chapterLabel: string;
    versesWord: string;
    gridTitle: string;
    verifiedNote: string;
    pendingSlot: string;
    pendingHint: string;
    contextTitle: string;
    listen: string;
    stopAudio: string;
    audioLang: string;
    markRead: string;
    markedRead: string;
    bookmark: string;
    bookmarked: string;
    askAbout: string;
    share: string;
    reportIssue: string;
    prevVerse: string;
    nextVerse: string;
  };
  topics: {
    title: string;
    subtitle: string;
    versesCount: string;
    explore: string;
  };
  graph: {
    title: string;
    subtitle: string;
    legendTopics: string;
    legendSaved: string;
    legendDecisions: string;
    emptyHint: string;
    openVerse: string;
  };
  meditate: {
    title: string;
    subtitle: string;
    breathTitle: string;
    breathSub: string;
    startBreath: string;
    pauseBreath: string;
    resetBreath: string;
    inhale: string;
    hold: string;
    exhale: string;
    complete: string;
    journalTitle: string;
    journalSub: string;
    entryTitlePh: string;
    entryBodyPh: string;
    saveEntry: string;
    emptyJournal: string;
    deleteEntry: string;
    localPrivacy: string;
  };
  actions: {
    title: string;
    subtitle: string;
    completedLabel: string;
    addPh: string;
    addBtn: string;
    all: string;
    open: string;
    done: string;
    empty: string;
    checkInPlaceholder: string;
    saveNote: string;
  };
  mygita: {
    title: string;
    subtitle: string;
    progressLabel: string;
    verifiedCountLabel: string;
    daysLabel: string;
    daysToggle: string;
    daysGuiltFree: string;
    resumeTitle: string;
    resumeBtn: string;
    savedTitle: string;
    savedEmpty: string;
    recentDecisionsTitle: string;
    recentDecisionsEmpty: string;
  };
  settings: {
    title: string;
    subtitle: string;
    language: string;
    theme: string;
    light: string;
    dark: string;
    defaultLens: string;
    corpusTitle: string;
    editionLabel: string;
    versionLabel: string;
    verifiedLabel: string;
    integrityOk: string;
    dataTitle: string;
    exportBtn: string;
    importBtn: string;
    importSuccess: string;
    importError: string;
    deleteAllBtn: string;
    confirmDelete: string;
    cancel: string;
    deletedMsg: string;
    offlineReady: string;
    disclaimer: string;
  };
  safety: {
    title: string;
    subtitle: string;
    body: string;
    resourcesTitle: string;
    returnBtn: string;
  };
  share: {
    title: string;
    copyText: string;
    copied: string;
    downloadCard: string;
    close: string;
  };
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  en: {
    brandName: 'GitaClarity',
    tagline: 'Ancient Wisdom. Modern Life. Clearer Decisions.',
    nav: {
      home: 'Home',
      ask: 'Ask Krishna',
      decide: 'Decision Engine',
      daily: 'Daily 5 Verses',
      library: 'Wisdom Library',
      topics: 'Topics',
      graph: 'Memory Graph',
      meditate: 'Meditate & Journal',
      actions: 'Action Log',
      mygita: 'My Gita',
      settings: 'Settings',
    },
    mobileNav: {
      home: 'Home',
      decide: 'Decide',
      daily: 'Daily 5',
      library: 'Library',
      more: 'More',
    },
    home: {
      eyebrow: 'Verified Scripture Companion',
      headline: 'Clearer thinking when life feels heavy.',
      subhead: 'Reflect through verified Bhagavad Gita verses with story context, structured options, and small 24-hour actions—calmly, privately, and at your own pace.',
      primaryCta: 'Start a Decision',
      secondaryCta: "Today's 5 Verses",
      feelingsTitle: 'How are you feeling?',
      feelingsSub: 'Start with a single tap or describe your own situation.',
      continueTitle: 'Continue reading',
      continueAction: 'Open verse',
      dailyPreviewTitle: "Today's curated verse",
      dailyPreviewAction: 'Open Daily 5',
      dilemmaTitle: 'Daily Dilemma',
      dilemmaCta: 'Reflect on this',
      principles: [
        'Verified 700-verse structure',
        'No fabricated verses or advice',
        'Stored privately on your device',
      ],
    },
    decide: {
      title: 'Decision Clarity Engine',
      subtitle: 'A sharp, Gita-grounded 6-stage Devil’s Advocate reflection. The final choice always remains yours.',
      stepLabels: ['Situation', 'Reflect', '6-Stage Clarity', 'Plan'],
      situationLabel: 'What is weighing on your mind?',
      situationPlaceholder: 'Write what happened in plain words, or pick a feeling starter above...',
      voiceStart: 'Voice input',
      voiceStop: 'Stop listening',
      voiceUnsupported: 'Voice input is not available in this browser.',
      next: 'Continue',
      back: 'Back',
      startOver: 'New reflection',
      q1Title: '1. Facts vs. assumptions',
      q1Placeholder: 'What do you know for sure, and what are you fearing or assuming?',
      q2Title: '2. What is within your control?',
      q2Placeholder: 'What small part depends strictly on your own next action?',
      q3Title: '3. Duty & possible impact',
      q3Placeholder: 'How could your choice affect you and others around you?',
      findGuidance: 'View verified guidance',
      noMatchTitle: 'No exact verified verse matched',
      noMatchBody: 'Rather than forcing an unrelated verse, GitaClarity leaves this open. Try selecting a closer feeling starter or browse the Topics library directly.',
      optionsTitle: 'Option comparison',
      optionsSub: 'Compare up to three realistic choices calmly before acting.',
      optionBenefit: 'Potential benefit',
      optionRisk: 'Possible risk',
      actionsTitle: '24-hour action plan',
      actionsSub: 'Up to three small, concrete steps you can actually complete today.',
      addActionsBtn: 'Add to Action Log',
      actionsSaved: 'Added to Action Log',
      checkInTitle: 'Follow-up reflection',
      checkInNote: 'Return tomorrow in your Action Log for a gentle check-in—no streaks, no guilt.',
      saveDecision: 'Save reflection locally',
      decisionSaved: 'Reflection saved to My Gita',
    },
    result: {
      whyLabel: 'Why this verse',
      notMeanLabel: 'What it does not mean',
      contextLabel: 'What happened before this verse?',
      lensLabels: { modern: 'Modern', advaita: 'Advaita', bhakti: 'Bhakti' },
      shareBtn: 'Share card',
      readFullBtn: 'Read full verse',
      citationNote: 'Every citation opens the verified Sanskrit verse, translation, and story context.',
    },
    daily: {
      title: "Today's 5 Verses",
      subtitle: 'Swipe left or right, or use the arrows below to move calmly through today’s verified selection.',
      cardOf: 'Verse',
      prev: 'Previous',
      next: 'Next',
      save: 'Save verse',
      saved: 'Saved',
      readFull: 'Read Full Verse',
      askAbout: 'Ask About This Verse',
      share: 'Share',
    },
    library: {
      title: 'Wisdom Library',
      subtitle: 'All 18 chapters mapped to the standard 700-verse edition with verified published passages highlighted.',
      chapterLabel: 'Chapter',
      versesWord: 'verses',
      gridTitle: 'Numbered verse grid',
      verifiedNote: 'Highlighted numbers are verified & published. Other slots remain locked pending reviewer verification.',
      pendingSlot: 'Locked pending verification',
      pendingHint: 'To maintain zero hallucinations, GitaClarity only displays verses that have passed verification.',
      contextTitle: 'What happened before this verse?',
      listen: 'Listen with word sync',
      stopAudio: 'Stop reading',
      audioLang: 'Audio language',
      markRead: 'Mark as read',
      markedRead: 'Read',
      bookmark: 'Bookmark',
      bookmarked: 'Bookmarked',
      askAbout: 'Reflect on this verse',
      share: 'Share card',
      reportIssue: 'Report issue',
      prevVerse: 'Previous verified',
      nextVerse: 'Next verified',
    },
    topics: {
      title: 'Gita by Topic',
      subtitle: 'Curated collections of verified verses organized around everyday human questions.',
      versesCount: 'verified verses',
      explore: 'Open verse',
    },
    graph: {
      title: 'Memory Graph',
      subtitle: 'A local visual map linking life topics, your saved verses, and past reflections.',
      legendTopics: 'Topics',
      legendSaved: 'Saved verses',
      legendDecisions: 'Reflections',
      emptyHint: 'Bookmark verses or save reflections to see your personal map grow locally.',
      openVerse: 'Open in Library',
    },
    meditate: {
      title: 'Meditate & Journal',
      subtitle: 'A quiet 60-second breathing pause before hard choices, plus a strictly local private journal.',
      breathTitle: '60-second pause',
      breathSub: 'Inhale 4s · Hold 4s · Exhale 6s — calm the body before deciding.',
      startBreath: 'Start pause',
      pauseBreath: 'Pause',
      resetBreath: 'Reset',
      inhale: 'Breathe in',
      hold: 'Hold gently',
      exhale: 'Breathe out',
      complete: 'Pause complete. You are ready to decide calmly.',
      journalTitle: 'Private reflection journal',
      journalSub: 'Stored exclusively on this device. Nothing is uploaded.',
      entryTitlePh: 'Short title (optional)',
      entryBodyPh: 'Write honestly about what you notice right now...',
      saveEntry: 'Save entry',
      emptyJournal: 'No journal entries yet. Your private notes stay only on this device.',
      deleteEntry: 'Delete',
      localPrivacy: 'Saved locally in your browser',
    },
    actions: {
      title: 'Action Log',
      subtitle: 'Small 24-hour steps and gentle next-day check-ins stored locally.',
      completedLabel: 'completed',
      addPh: 'Add a small, realistic 24-hour step...',
      addBtn: 'Add task',
      all: 'All',
      open: 'Open',
      done: 'Done',
      empty: 'No action steps yet. Add one above or complete a Decision Engine reflection.',
      checkInPlaceholder: 'How did this feel? (optional next-day note)',
      saveNote: 'Save note',
    },
    mygita: {
      title: 'My Gita',
      subtitle: 'Quiet local progress tracking without pressure or guilt streaks.',
      progressLabel: 'verses read (standard 700-verse edition)',
      verifiedCountLabel: 'verified & published in this build',
      daysLabel: 'Days with the Gita',
      daysToggle: 'Show days active',
      daysGuiltFree: 'Optional and gentle—never resets or shames you for taking a break.',
      resumeTitle: 'Continue where you left off',
      resumeBtn: 'Continue reading',
      savedTitle: 'Saved verses',
      savedEmpty: 'You have not bookmarked any verses yet. Save one from Daily 5 or the Library.',
      recentDecisionsTitle: 'Saved reflections',
      recentDecisionsEmpty: 'Complete a Decision Engine session to keep a record here.',
    },
    settings: {
      title: 'Settings & Privacy',
      subtitle: 'Manage language, appearance, verification notes, and data saved privately on this device.',
      language: 'Language',
      theme: 'Appearance',
      light: 'Light (Archival)',
      dark: 'Dark (Cosmic Night)',
      defaultLens: 'Default interpretation lens',
      corpusTitle: 'Verified edition details',
      editionLabel: 'Active edition',
      versionLabel: 'Revision',
      verifiedLabel: 'Available verified verses',
      integrityOk: 'All available verses verified',
      dataTitle: 'Your privacy & saved data',
      exportBtn: 'Save a backup copy',
      importBtn: 'Restore backup',
      importSuccess: 'Backup restored safely on this device.',
      importError: 'Could not read that backup file. Please choose a valid GitaClarity backup.',
      deleteAllBtn: 'Clear all my data',
      confirmDelete: 'Confirm clear all',
      cancel: 'Cancel',
      deletedMsg: 'All saved progress, journal notes, and action items have been cleared from this device.',
      offlineReady: 'Available offline on this device',
      disclaimer: 'GitaClarity AI is not a guru, fortune teller, therapist, or medical advisor. Ancient wisdom. Verified sources. Clearer thinking. Your decision.',
    },
    safety: {
      title: 'Please pause and reach out for real support',
      subtitle: 'Your safety matters far more than any app or verse reflection.',
      body: 'GitaClarity detected words suggesting you may be experiencing severe distress, danger, or a medical emergency. Normal verse matching is paused so you can connect directly with trained human help.',
      resourcesTitle: 'Immediate support lines',
      returnBtn: 'Return to safe view',
    },
    share: {
      title: 'Verified Verse Card',
      copyText: 'Copy quote & citation',
      copied: 'Copied',
      downloadCard: 'Download PNG',
      close: 'Close',
    },
  },
  bn: {
    brandName: 'GitaClarity',
    tagline: 'প্রাচীন প্রজ্ঞা। আধুনিক জীবন। স্বচ্ছ সিদ্ধান্ত।',
    nav: {
      home: 'হোম',
      ask: 'শ্রীকৃষ্ণকে জিজ্ঞাসা করুন',
      decide: 'ডিসিশন ইঞ্জিন',
      daily: 'আজকের ৫টি শ্লোক',
      library: 'গীতা লাইব্রেরি',
      topics: 'জীবনের বিষয়',
      graph: 'মেমোরি গ্রাফ',
      meditate: 'ধ্যান ও জার্নাল',
      actions: 'অ্যাকশন লগ',
      mygita: 'আমার গীতা',
      settings: 'সেটিংস',
    },
    mobileNav: {
      home: 'হোম',
      decide: 'সিদ্ধান্ত',
      daily: 'আজকের ৫',
      library: 'লাইব্রেরি',
      more: 'আরও',
    },
    home: {
      eyebrow: 'যাচাইকৃত শাস্ত্রীয় সহচর',
      headline: 'মন যখন ভারী, তখন স্বচ্ছ চিন্তার পথ।',
      subhead: 'শ্লোকের প্রেক্ষাপট, যাচাইকৃত অনুবাদ, বিকল্প তুলনা ও ২৪ ঘণ্টার ছোট বাস্তব পদক্ষেপের মাধ্যমে শান্তভাবে নিজের সিদ্ধান্ত নিন।',
      primaryCta: 'সিদ্ধান্ত শুরু করুন',
      secondaryCta: 'আজকের ৫টি শ্লোক',
      feelingsTitle: 'এখন কেমন লাগছে?',
      feelingsSub: 'এক ট্যাপে শুরু করুন অথবা নিজের ভাষায় লিখুন।',
      continueTitle: 'পড়া চালিয়ে যান',
      continueAction: 'শ্লোক খুলুন',
      dailyPreviewTitle: 'আজকের নির্বাচিত শ্লোক',
      dailyPreviewAction: '৫টি শ্লোক দেখুন',
      dilemmaTitle: 'আজকের দ্বিধা',
      dilemmaCta: 'এটি নিয়ে ভাবুন',
      principles: [
        'যাচাইকৃত ৭০০-শ্লোকের কাঠামো',
        'কোনো কাল্পনিক শ্লোক বা জোর করে ম্যাচ নয়',
        'সব ব্যক্তিগত নোট কেবল আপনার ডিভাইসে',
      ],
    },
    decide: {
      title: 'সিদ্ধান্ত ইঞ্জিন',
      subtitle: 'যাচাইকৃত গীতা-জ্ঞানভিত্তিক ৬-ধাপের সৎ বিশ্লেষণ ও Devil’s Advocate যাচাই। চূড়ান্ত সিদ্ধান্ত সর্বদা আপনারই।',
      stepLabels: ['পরিস্থিতি', 'আত্মযাচাই', '৬-ধাপ বিশ্লেষণ', 'পরিকল্পনা'],
      situationLabel: 'কোন বিষয়টি মনে চাপ দিচ্ছে?',
      situationPlaceholder: 'সহজ ভাষায় লিখুন কী ঘটেছে, অথবা ওপরে থেকে একটি অনুভূতি বেছে নিন...',
      voiceStart: 'ভয়েস ইনপুট',
      voiceStop: 'শোনা বন্ধ করুন',
      voiceUnsupported: 'এই ব্রাউজারে ভয়েস ইনপুট চালু নেই।',
      next: 'এগিয়ে যান',
      back: 'পেছনে',
      startOver: 'নতুন ভাবনা',
      q1Title: '১. ঘটনা বনাম অনুমান',
      q1Placeholder: 'কোন বিষয়টি নিশ্চিত সত্য, আর কোনটি আপনার আশঙ্কা বা অনুমান?',
      q2Title: '২. আপনার নিয়ন্ত্রণাধীন বিষয়',
      q2Placeholder: 'কোন ছোট অংশটি সরাসরি আপনার নিজের পরের কাজের ওপর নির্ভর করে?',
      q3Title: '৩. দায়িত্ব ও সম্ভাব্য প্রভাব',
      q3Placeholder: 'আপনার সিদ্ধান্ত নিজের ও অন্যের ওপর কী প্রভাব ফেলবে?',
      findGuidance: 'যাচাইকৃত দিকনির্দেশনা দেখুন',
      noMatchTitle: 'কোনো সরাসরি যাচাইকৃত শ্লোক মেলেনি',
      noMatchBody: 'জোর করে অপ্রাসঙ্গিক শ্লোক দেখানোর বদলে GitaClarity এটি খোলা রাখে। অন্য একটি অনুভূতি বেছে নিন অথবা জীবনের বিষয়সমূহ দেখুন।',
      optionsTitle: 'বিকল্প তুলনা',
      optionsSub: 'কাজ করার আগে সর্বোচ্চ তিনটি বাস্তব বিকল্প শান্তভাবে তুলনা করুন।',
      optionBenefit: 'সম্ভাব্য সুবিধা',
      optionRisk: 'সম্ভাব্য ঝুঁকি',
      actionsTitle: '২৪ ঘণ্টার অ্যাকশন প্ল্যান',
      actionsSub: 'আজ বাস্তবে শেষ করা যায় এমন তিনটি ছোট কাজ।',
      addActionsBtn: 'অ্যাকশন লগে যোগ করুন',
      actionsSaved: 'অ্যাকশন লগে যোগ হয়েছে',
      checkInTitle: 'পরের দিনের রিফ্লেকশন',
      checkInNote: 'আগামীকাল অ্যাকশন লগে ফিরে এসে শান্তভাবে লিখে রাখুন—কোনো চাপ বা অপরাধবোধ নেই।',
      saveDecision: 'রিফ্লেকশন সেভ করুন',
      decisionSaved: 'আমার গীতা-তে সংরক্ষিত হয়েছে',
    },
    result: {
      whyLabel: 'কেন এই শ্লোক',
      notMeanLabel: 'এর অর্থ যা নয়',
      contextLabel: 'এই শ্লোকের আগে কী ঘটেছিল?',
      lensLabels: { modern: 'আধুনিক', advaita: 'অদ্বৈত', bhakti: 'ভক্তি' },
      shareBtn: 'শেয়ার কার্ড',
      readFullBtn: 'পুরো শ্লোক পড়ুন',
      citationNote: 'প্রতিটি শ্লোক নম্বরে ট্যাপ করলেই মূল সংস্কৃত, অনুবাদ ও প্রেক্ষাপট খুলবে।',
    },
    daily: {
      title: 'আজকের ৫টি শ্লোক',
      subtitle: 'বামে বা ডানে সোয়াইপ করুন, অথবা তীর চিহ্ন ব্যবহার করে আজকের ৫টি যাচাইকৃত শ্লোক পড়ুন।',
      cardOf: 'শ্লোক',
      prev: 'আগেরটি',
      next: 'পরেরটি',
      save: 'সেভ করুন',
      saved: 'সেভ করা',
      readFull: 'পুরো শ্লোক পড়ুন',
      askAbout: 'এই শ্লোক নিয়ে ভাবুন',
      share: 'শেয়ার',
    },
    library: {
      title: 'গীতা লাইব্রেরি (১৮ অধ্যায়)',
      subtitle: 'স্ট্যান্ডার্ড ৭০০-শ্লোক সংস্করণের ১৮টি অধ্যায়; যাচাইকৃত ও প্রকাশিত শ্লোকগুলো চিহ্নিত আছে।',
      chapterLabel: 'অধ্যায়',
      versesWord: 'টি শ্লোক',
      gridTitle: 'শ্লোক নম্বর গ্রিড',
      verifiedNote: 'হাইলাইট করা নম্বরগুলো যাচাইকৃত ও প্রকাশিত। বাকিগুলো যাচাইয়ের অপেক্ষায় লক করা আছে।',
      pendingSlot: 'যাচাইয়ের অপেক্ষায় লক করা',
      pendingHint: 'ভুল তথ্য এড়াতে GitaClarity কেবল যাচাইকৃত শ্লোকই দেখায়।',
      contextTitle: 'এই শ্লোকের আগে কী ঘটেছিল?',
      listen: 'শব্দ-সিংক অডিও শুনুন',
      stopAudio: 'পড়া বন্ধ করুন',
      audioLang: 'অডিও ভাষা',
      markRead: 'পড়া সম্পন্ন',
      markedRead: 'পড়া হয়েছে',
      bookmark: 'বুকমার্ক',
      bookmarked: 'বুকমার্ক করা',
      askAbout: 'এই শ্লোক ধরে সিদ্ধান্ত',
      share: 'শেয়ার কার্ড',
      reportIssue: 'ত্রুটি জানান',
      prevVerse: 'আগের যাচাইকৃত',
      nextVerse: 'পরের যাচাইকৃত',
    },
    topics: {
      title: 'জীবনের বিষয়সমূহ',
      subtitle: 'বাস্তব জীবনের প্রশ্নের আলোকে সাজানো যাচাইকৃত শ্লোকের সংগ্রহ।',
      versesCount: 'টি যাচাইকৃত শ্লোক',
      explore: 'শ্লোক খুলুন',
    },
    graph: {
      title: 'মেমোরি গ্রাফ',
      subtitle: 'জীবনের বিষয়, আপনার সেভ করা শ্লোক এবং সংরক্ষিত ভাবনাগুলোর লোকাল মানচিত্র।',
      legendTopics: 'বিষয়',
      legendSaved: 'সেভ করা শ্লোক',
      legendDecisions: 'রিফ্লেকশন',
      emptyHint: 'শ্লোক বুকমার্ক বা রিফ্লেকশন সেভ করলে আপনার নিজস্ব গ্রাফ এখানে বড় হবে।',
      openVerse: 'লাইব্রেরিতে খুলুন',
    },
    meditate: {
      title: 'ধ্যান ও ব্যক্তিগত জার্নাল',
      subtitle: 'কঠিন সিদ্ধান্তের আগে ৬০ সেকেন্ডের শান্ত শ্বাস-প্রশ্বাস ও কেবল ডিভাইসে সংরক্ষিত জার্নাল।',
      breathTitle: '৬০-সেকেন্ড বিরতি',
      breathSub: 'শ্বাস নিন ৪ সে. · ধরে রাখুন ৪ সে. · ছাড়ুন ৬ সে.',
      startBreath: 'শুরু করুন',
      pauseBreath: 'বিরতি',
      resetBreath: 'রিসেট',
      inhale: 'ধীরে শ্বাস নিন',
      hold: 'শান্তভাবে ধরে রাখুন',
      exhale: 'ধীরে শ্বাস ছাড়ুন',
      complete: 'বিরতি সম্পন্ন। এবার শান্তভাবে সিদ্ধান্ত নিতে পারেন।',
      journalTitle: 'ব্যক্তিগত জার্নাল',
      journalSub: 'কেবল আপনার এই ডিভাইসেই সংরক্ষিত থাকে। কোথাও আপলোড হয় না।',
      entryTitlePh: 'সংক্ষিপ্ত শিরোনাম (ঐচ্ছিক)',
      entryBodyPh: 'মনের ভাবনাগুলো অকপটে লিখুন...',
      saveEntry: 'নোট সেভ করুন',
      emptyJournal: 'এখনো কোনো জার্নাল নোট নেই। আপনার সব লেখা কেবল এই ডিভাইসেই থাকবে।',
      deleteEntry: 'মুছুন',
      localPrivacy: 'আপনার ব্রাউজারে লোকালি সংরক্ষিত',
    },
    actions: {
      title: 'অ্যাকশন লগ',
      subtitle: '২৪ ঘণ্টার ছোট বাস্তব কাজ ও পরের দিনের শান্ত চেক-ইন।',
      completedLabel: 'সম্পন্ন',
      addPh: 'একটি ছোট, বাস্তবসম্মত কাজ লিখুন...',
      addBtn: 'যোগ করুন',
      all: 'সব',
      open: 'বাকি',
      done: 'সম্পন্ন',
      empty: 'কোনো কাজ এখনো নেই। ওপর থেকে যোগ করুন বা ডিসিশন ইঞ্জিন ব্যবহার করুন।',
      checkInPlaceholder: 'কেমন অনুভব হলো? (ঐচ্ছিক নোট)',
      saveNote: 'নোট সেভ করুন',
    },
    mygita: {
      title: 'আমার গীতা',
      subtitle: 'চাপ বা অপরাধবোধের স্ট্রিক ছাড়াই শান্ত লোকাল অগ্রগতি।',
      progressLabel: 'শ্লোক পড়া হয়েছে (৭০০-শ্লোক সংস্করণ)',
      verifiedCountLabel: 'এই বিল্ডে যাচাইকৃত ও প্রকাশিত',
      daysLabel: 'গীতার সাথে কাটানো দিন',
      daysToggle: 'দিন সংখ্যা দেখান',
      daysGuiltFree: 'সম্পূর্ণ ঐচ্ছিক—বিরতি নিলে কখনো রিসেট বা লজ্জা দেয় না।',
      resumeTitle: 'যেখান থেকে শেষ করেছিলেন',
      resumeBtn: 'পড়া চালিয়ে যান',
      savedTitle: 'সেভ করা শ্লোক',
      savedEmpty: 'এখনো কোনো শ্লোক বুকমার্ক করা হয়নি।',
      recentDecisionsTitle: 'সংরক্ষিত রিফ্লেকশন',
      recentDecisionsEmpty: 'ডিসিশন ইঞ্জিনে একটি সেশন শেষ করলে তা এখানে দেখা যাবে।',
    },
    settings: {
      title: 'সেটিংস ও গোপনীয়তা',
      subtitle: 'ভাষা, থিম, যাচাইকৃত সংস্করণ তথ্য এবং লোকাল ডেটা নিয়ন্ত্রণ।',
      language: 'ভাষা',
      theme: 'থিম',
      light: 'হালকা (আর্কাইভ)',
      dark: 'গাঢ় (সন্ধ্যার পাঠ)',
      defaultLens: 'ডিফল্ট ব্যাখ্যার দৃষ্টিভঙ্গি',
      corpusTitle: 'শ্লোক লক ও যাচাইকরণ তথ্য',
      editionLabel: 'সক্রিয় সংস্করণ',
      versionLabel: 'সংস্করণ',
      verifiedLabel: 'প্রকাশিত যাচাইকৃত শ্লোক',
      integrityOk: 'সব উপলব্ধ শ্লোক যাচাইকৃত',
      dataTitle: 'আপনার লোকাল ডেটা নিয়ন্ত্রণ',
      exportBtn: 'ব্যাকআপ সংরক্ষণ করুন',
      importBtn: 'ব্যাকআপ পুনরুদ্ধার',
      importSuccess: 'আপনার ব্যাকআপ নিরাপদে এই ডিভাইসে ফিরিয়ে আনা হয়েছে।',
      importError: 'ফাইলটি পড়া যায়নি। অনুগ্রহ করে একটি সঠিক ব্যাকআপ ফাইল নির্বাচন করুন।',
      deleteAllBtn: 'সব লোকাল ডেটা মুছুন',
      confirmDelete: 'নিশ্চিত করে সব মুছুন',
      cancel: 'বাতিল',
      deletedMsg: 'সব লোকাল অগ্রগতি, জার্নাল ও অ্যাকশন লগ মুছে ফেলা হয়েছে।',
      offlineReady: 'অফলাইন কোর সক্রিয়',
      disclaimer: 'GitaClarity AI কোনো গুরু, জ্যোতিষী বা চিকিৎসক নয়। প্রাচীন প্রজ্ঞা। যাচাইকৃত উৎস। স্বচ্ছ চিন্তা। আপনার সিদ্ধান্ত।',
    },
    safety: {
      title: 'একটু থামুন এবং বাস্তব সহায়তা নিন',
      subtitle: 'যেকোনো অ্যাপ বা শ্লোকের চেয়ে আপনার নিরাপত্তা অনেক বেশি গুরুত্বপূর্ণ।',
      body: 'আপনার লেখায় তীব্র কষ্ট, বিপদ বা জরুরি পরিস্থিতির ইঙ্গিত পাওয়া গেছে। সাধারণ শ্লোক ম্যাচিং বন্ধ রাখা হয়েছে যাতে আপনি সরাসরি মানুষের সহায়তা নিতে পারেন।',
      resourcesTitle: 'জরুরি সহায়তা নম্বর',
      returnBtn: 'নিরাপদ ভিউতে ফিরুন',
    },
    share: {
      title: 'যাচাইকৃত শ্লোক কার্ড',
      copyText: 'উদ্ধৃতি ও উৎস কপি করুন',
      copied: 'কপি হয়েছে',
      downloadCard: 'PNG ডাউনলোড',
      close: 'বন্ধ করুন',
    },
  },
  hi: {
    brandName: 'GitaClarity',
    tagline: 'प्राचीन ज्ञान। आधुनिक जीवन। स्पष्ट निर्णय।',
    nav: {
      home: 'होम',
      ask: 'श्रीकृष्ण से पूछें',
      decide: 'डिसीजन इंजन',
      daily: 'आज के 5 श्लोक',
      library: 'गीता लाइब्रेरी',
      topics: 'जीवन के विषय',
      graph: 'मेमोरी ग्राफ',
      meditate: 'ध्यान और जर्नल',
      actions: 'एक्शन लॉग',
      mygita: 'मेरी गीता',
      settings: 'सेटिंग्स',
    },
    mobileNav: {
      home: 'होम',
      decide: 'निर्णय',
      daily: 'आज के 5',
      library: 'लाइब्रेरी',
      more: 'और',
    },
    home: {
      eyebrow: 'प्रमाणित शास्त्र सहचर',
      headline: 'जब मन भारी हो, तब स्पष्ट सोच की राह।',
      subhead: 'श्लोक के प्रसंग, प्रमाणित अनुवाद, विकल्प तुलना और 24 घंटे के छोटे व्यावहारिक कदमों के साथ शांत होकर स्वयं निर्णय लें।',
      primaryCta: 'निर्णय शुरू करें',
      secondaryCta: 'आज के 5 श्लोक',
      feelingsTitle: 'अभी कैसा महसूस हो रहा है?',
      feelingsSub: 'एक टैप से शुरू करें या अपने शब्दों में लिखें।',
      continueTitle: 'पढ़ना जारी रखें',
      continueAction: 'श्लोक खोलें',
      dailyPreviewTitle: 'आज का चयनित श्लोक',
      dailyPreviewAction: '5 श्लोक देखें',
      dilemmaTitle: 'आज की दुविधा',
      dilemmaCta: 'इस पर विचार करें',
      principles: [
        'प्रमाणित 700-श्लोक संस्करण संरचना',
        'कोई काल्पनिक श्लोक या जबरदस्ती मिलान नहीं',
        'सभी निजी नोट केवल आपके डिवाइस पर',
      ],
    },
    decide: {
      title: 'निर्णय स्पष्टता इंजन',
      subtitle: 'प्रमाणित गीता-ज्ञान पर आधारित 6-चरणीय स्पष्ट व निष्पक्ष विश्लेषण। अंतिम निर्णय सदैव आपका ही है।',
      stepLabels: ['स्थिति', 'आत्मपरीक्षण', '6-चरण विश्लेषण', 'योजना'],
      situationLabel: 'अभी मन पर क्या बोझ है?',
      situationPlaceholder: 'साधारण शब्दों में लिखें क्या हुआ, या ऊपर से कोई भावना चुनें...',
      voiceStart: 'वॉइस इनपुट',
      voiceStop: 'सुनना रोकें',
      voiceUnsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है।',
      next: 'आगे बढ़ें',
      back: 'पीछे',
      startOver: 'नया चिंतन',
      q1Title: '1. तथ्य बनाम अनुमान',
      q1Placeholder: 'कौन सी बात निश्चित तथ्य है, और क्या आपका डर या अनुमान है?',
      q2Title: '2. आपके नियंत्रण में क्या है?',
      q2Placeholder: 'कौन सा छोटा हिस्सा सीधे आपके अगले कदम पर निर्भर करता है?',
      q3Title: '3. कर्तव्य और संभावित प्रभाव',
      q3Placeholder: 'आपका निर्णय आप पर और दूसरों पर क्या असर डालेगा?',
      findGuidance: 'प्रमाणित मार्गदर्शन देखें',
      noMatchTitle: 'कोई सीधा प्रमाणित श्लोक नहीं मिला',
      noMatchBody: 'असंबंधित श्लोक थोपने के बजाय GitaClarity इसे खुला रखता है। कृपया दूसरी भावना चुनें या विषय संग्रह देखें।',
      optionsTitle: 'विकल्पों की तुलना',
      optionsSub: 'कदम उठाने से पहले अधिकतम तीन व्यावहारिक विकल्प शांत होकर तौलें।',
      optionBenefit: 'संभावित लाभ',
      optionRisk: 'संभावित जोखिम',
      actionsTitle: '24 घंटे की कार्य योजना',
      actionsSub: 'आज वास्तव में पूरे हो सकने वाले तीन छोटे कदम।',
      addActionsBtn: 'एक्शन लॉग में जोड़ें',
      actionsSaved: 'एक्शन लॉग में जोड़ा गया',
      checkInTitle: 'अगले दिन का चिंतन',
      checkInNote: 'कल एक्शन लॉग में लौटकर शांत समीक्षा करें—कोई दबाव या ग्लानि नहीं।',
      saveDecision: 'चिंतन सहेजें',
      decisionSaved: 'मेरी गीता में सहेजा गया',
    },
    result: {
      whyLabel: 'यह श्लोक क्यों',
      notMeanLabel: 'इसका अर्थ क्या नहीं है',
      contextLabel: 'इस श्लोक से पहले क्या हुआ था?',
      lensLabels: { modern: 'आधुनिक', advaita: 'अद्वैत', bhakti: 'भक्ति' },
      shareBtn: 'शेयर कार्ड',
      readFullBtn: 'पूरा श्लोक पढ़ें',
      citationNote: 'हर श्लोक संख्या पर टैप करने से मूल संस्कृत, अनुवाद और प्रसंग खुलता है।',
    },
    daily: {
      title: 'आज के 5 श्लोक',
      subtitle: 'बाएँ या दाएँ स्वाइप करें, या नीचे के तीरों से आज के 5 प्रमाणित श्लोक पढ़ें।',
      cardOf: 'श्लोक',
      prev: 'पिछला',
      next: 'अगला',
      save: 'सहेजें',
      saved: 'सहेजा गया',
      readFull: 'पूरा श्लोक पढ़ें',
      askAbout: 'इस श्लोक पर विचार करें',
      share: 'शेयर',
    },
    library: {
      title: 'गीता लाइब्रेरी (18 अध्याय)',
      subtitle: 'मानक 700-श्लोक संस्करण के सभी 18 अध्याय; प्रमाणित व प्रकाशित श्लोक स्पष्ट रूप से चिह्नित हैं।',
      chapterLabel: 'अध्याय',
      versesWord: 'श्लोक',
      gridTitle: 'श्लोक संख्या ग्रिड',
      verifiedNote: 'चिह्नित संख्याएँ प्रमाणित व प्रकाशित हैं। शेष स्लॉट समीक्षा के लिए लॉक हैं।',
      pendingSlot: 'समीक्षा के लिए लॉक',
      pendingHint: 'भ्रांति से बचने के लिए GitaClarity केवल प्रमाणित श्लोक ही दिखाता है।',
      contextTitle: 'इस श्लोक से पहले क्या हुआ था?',
      listen: 'शब्द-सिंक ऑडियो सुनें',
      stopAudio: 'पढ़ना रोकें',
      audioLang: 'ऑडियो भाषा',
      markRead: 'पढ़ा हुआ चिह्नित करें',
      markedRead: 'पढ़ा गया',
      bookmark: 'बुकमार्क',
      bookmarked: 'बुकमार्क किया गया',
      askAbout: 'इस श्लोक से निर्णय',
      share: 'शेयर कार्ड',
      reportIssue: 'त्रुटि बताएँ',
      prevVerse: 'पिछला प्रमाणित',
      nextVerse: 'अगला प्रमाणित',
    },
    topics: {
      title: 'जीवन के विषय',
      subtitle: 'रोज़मर्रा के प्रश्नों के अनुसार सजाए गए प्रमाणित श्लोक।',
      versesCount: 'प्रमाणित श्लोक',
      explore: 'श्लोक खोलें',
    },
    graph: {
      title: 'मेमोरी ग्राफ',
      subtitle: 'जीवन के विषयों, सहेजे गए श्लोकों और आपके चिंतन का स्थानीय मानचित्र।',
      legendTopics: 'विषय',
      legendSaved: 'सहेजे श्लोक',
      legendDecisions: 'चिंतन',
      emptyHint: 'श्लोक सहेजने या चिंतन पूरा करने पर आपका व्यक्तिगत ग्राफ यहाँ विकसित होगा।',
      openVerse: 'लाइब्रेरी में खोलें',
    },
    meditate: {
      title: 'ध्यान और निजी जर्नल',
      subtitle: 'कठिन निर्णय से पहले 60 सेकंड का शांत श्वास विराम और केवल डिवाइस में सुरक्षित जर्नल।',
      breathTitle: '60-सेकंड विराम',
      breathSub: 'श्वास लें 4 से. · रोकें 4 से. · छोड़ें 6 से.',
      startBreath: 'शुरू करें',
      pauseBreath: 'रोकें',
      resetBreath: 'रीसेट',
      inhale: 'धीरे श्वास लें',
      hold: 'शांत रोकें',
      exhale: 'धीरे श्वास छोड़ें',
      complete: 'विराम पूरा हुआ। अब शांत होकर निर्णय ले सकते हैं।',
      journalTitle: 'निजी जर्नल',
      journalSub: 'केवल इस डिवाइस पर सहेजा जाता है। कहीं अपलोड नहीं होता।',
      entryTitlePh: 'संक्षिप्त शीर्षक (वैकल्पिक)',
      entryBodyPh: 'अभी जो महसूस हो रहा है उसे ईमानदारी से लिखें...',
      saveEntry: 'नोट सहेजें',
      emptyJournal: 'अभी कोई जर्नल प्रविष्टि नहीं है। आपके निजी नोट केवल इसी डिवाइस पर रहेंगे।',
      deleteEntry: 'हटाएँ',
      localPrivacy: 'ब्राउज़र में स्थानीय रूप से सहेजा गया',
    },
    actions: {
      title: 'एक्शन लॉग',
      subtitle: '24 घंटे के छोटे कदम और अगले दिन की शांत समीक्षा।',
      completedLabel: 'पूर्ण',
      addPh: 'एक छोटा और व्यावहारिक कदम लिखें...',
      addBtn: 'जोड़ें',
      all: 'सभी',
      open: 'बाकी',
      done: 'पूर्ण',
      empty: 'अभी कोई कार्य नहीं है। ऊपर से जोड़ें या डिसीजन इंजन से चिंतन पूरा करें।',
      checkInPlaceholder: 'कैसा अनुभव रहा? (वैकल्पिक नोट)',
      saveNote: 'नोट सहेजें',
    },
    mygita: {
      title: 'मेरी गीता',
      subtitle: 'बिना किसी दबाव या अपराधबोध के शांत स्थानीय प्रगति।',
      progressLabel: 'श्लोक पढ़े गए (700-श्लोक संस्करण)',
      verifiedCountLabel: 'इस संस्करण में प्रमाणित व प्रकाशित',
      daysLabel: 'गीता के साथ बिताए दिन',
      daysToggle: 'दिन संख्या दिखाएँ',
      daysGuiltFree: 'पूरी तरह वैकल्पिक—विराम लेने पर कभी रीसेट नहीं होता।',
      resumeTitle: 'जहाँ छोड़ा था वहाँ से आगे बढ़ें',
      resumeBtn: 'पढ़ना जारी रखें',
      savedTitle: 'सहेजे गए श्लोक',
      savedEmpty: 'अभी कोई श्लोक बुकमार्क नहीं किया गया है।',
      recentDecisionsTitle: 'सहेजे गए चिंतन',
      recentDecisionsEmpty: 'डिसीजन इंजन का सत्र पूरा करने पर यहाँ दिखाई देगा।',
    },
    settings: {
      title: 'सेटिंग्स और गोपनीयता',
      subtitle: 'भाषा, थीम, प्रमाणित संस्करण जानकारी और स्थानीय डेटा नियंत्रण।',
      language: 'भाषा',
      theme: 'थीम',
      light: 'लाइट (आर्काइव)',
      dark: 'डार्क (संध्या अध्ययन)',
      defaultLens: 'डिफ़ॉल्ट व्याख्या दृष्टि',
      corpusTitle: 'श्लोक लॉक और सत्यापन जानकारी',
      editionLabel: 'सक्रिय संस्करण',
      versionLabel: 'संस्करण',
      verifiedLabel: 'प्रकाशित प्रमाणित श्लोक',
      integrityOk: 'सभी उपलब्ध श्लोक प्रमाणित',
      dataTitle: 'आपके स्थानीय डेटा नियंत्रण',
      exportBtn: 'बैकअप सहेजें',
      importBtn: 'बैकअप पुनर्स्थापित करें',
      importSuccess: 'आपका बैकअप सुरक्षित रूप से इस डिवाइस पर लौट आया है।',
      importError: 'फ़ाइल पढ़ी नहीं जा सकी। कृपया सही बैकअप फ़ाइल चुनें।',
      deleteAllBtn: 'सारा स्थानीय डेटा हटाएँ',
      confirmDelete: 'सभी डेटा हटाने की पुष्टि करें',
      cancel: 'रद्द करें',
      deletedMsg: 'सभी स्थानीय प्रगति, जर्नल और लॉग हटा दिए गए हैं।',
      offlineReady: 'ऑफ़लाइन कोर सक्रिय',
      disclaimer: 'GitaClarity AI कोई गुरु, ज्योतिषी या चिकित्सक नहीं है। प्राचीन ज्ञान। प्रमाणित स्रोत। स्पष्ट विचार। आपका निर्णय।',
    },
    safety: {
      title: 'कृपया रुकें और वास्तविक सहायता लें',
      subtitle: 'किसी भी ऐप या श्लोक से अधिक महत्वपूर्ण आपकी सुरक्षा है।',
      body: 'आपके शब्दों में गंभीर संकट, जोखिम या आपातकाल का संकेत मिला है। सामान्य श्लोक मिलान रोक दिया गया है ताकि आप तुरंत मानव सहायता से जुड़ सकें।',
      resourcesTitle: 'आपातकालीन सहायता नंबर',
      returnBtn: 'सुरक्षित दृश्य पर लौटें',
    },
    share: {
      title: 'प्रमाणित श्लोक कार्ड',
      copyText: 'उद्धरण व स्रोत कॉपी करें',
      copied: 'कॉपी हुआ',
      downloadCard: 'PNG डाउनलोड',
      close: 'बंद करें',
    },
  },
};
