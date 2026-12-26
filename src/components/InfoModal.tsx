import { ShieldCheck, X } from 'lucide-react';
import { resolveApiBaseUrl } from '../services/knowledgeSync';
import type { Language } from '../types/gita';
import type { InfoModalId } from './footer/CosmicFooter';

interface InfoModalProps {
  infoId: InfoModalId;
  language: Language;
  publishedCount?: number;
  isOnlineServiceEnabled?: boolean;
  onClose: () => void;
}

export function InfoModal({
  infoId,
  language,
  publishedCount,
  isOnlineServiceEnabled,
  onClose,
}: InfoModalProps) {
  const count = publishedCount ?? 700;
  const onlineEnabled = isOnlineServiceEnabled ?? Boolean(resolveApiBaseUrl());

  const content: Record<Language, Record<InfoModalId, { title: string; paragraphs: string[] }>> = {
    en: {
      about: {
        title: 'About GitaClarity AI',
        paragraphs: [
          'GitaClarity AI is a calm decision-support and Bhagavad Gita reading companion grounded in verified canonical verses, safety-first care, and personal reflection.',
          'Every verse shared here is carefully reviewed and presented with its story context, clear meaning, and practical perspectives—never invented or forced.',
        ],
      },
      privacy: {
        title: 'Privacy First',
        paragraphs: onlineEnabled
          ? [
              'Your journal entries, meditation sessions, mood logs, evening reflections, bookmark notes, action steps, decision records, reading progress, and full conversation history stay strictly on this device.',
              'Only when you choose to interact online—asking a question in Ask Shri Krishna (along with brief recent turns of that chat), sending optional feedback or a verse issue report, playing audio, or using browser voice typing—that request is sent anonymously without any account, ads, or tracking. Acute crisis messages are never saved or sent. Download a personal backup or clear all saved data anytime in Settings.',
            ]
          : [
              'Your journal entries, meditation sessions, mood logs, evening reflections, bookmark notes, action steps, decision records, reading progress, and conversation history stay strictly on this device.',
              'In this offline-only build, your questions, feedback, and reports are not sent to any online service (voice typing, if you tap the microphone, uses your browser’s speech service). Acute crisis messages are never saved. You can export a personal backup or erase all saved data anytime in Settings.',
            ],
      },
      terms: {
        title: 'Terms & Boundaries',
        paragraphs: [
          'GitaClarity AI is a reflective learning companion. It does not offer medical, legal, emergency crisis, or financial advice.',
          'If you are going through severe distress or an urgent situation, the app pauses reflection immediately and displays trusted human support helplines.',
        ],
      },
      sources: {
        title: 'Sources & Verification',
        paragraphs: [
          'Standard 700-Verse Bhagavad Gita structure across 18 chapters.',
          `Currently available and reviewed for this edition: ${count} verified verses. Remaining chapter slots are kept locked rather than filled with unverified text.`,
          'Each published verse includes original Sanskrit, transliteration, Bengali/English/Hindi translations, pre-verse context, three viewpoints (Modern, Advaita, Bhakti), and clear boundaries on what the verse does not mean.',
        ],
      },
      contact: {
        title: 'Contact & Feedback',
        paragraphs: [
          onlineEnabled
            ? 'Notice a translation nuance or note that deserves review? Open any verse in the Wisdom Library and tap Report—your note is saved on this device and, when online, sent anonymously for review (never containing crisis messages or private journals).'
            : 'Notice a translation nuance or note that deserves review? Open any verse in the Wisdom Library and tap Report to keep a review note on this device.',
          'For general questions about editions, translations, or reading collaborations, write to support@gitaclarity.org.',
        ],
      },
    },
    bn: {
      about: {
        title: 'GitaClarity AI পরিচিতি',
        paragraphs: [
          'GitaClarity AI কোনো ধর্মীয় প্রচার প্ল্যাটফর্ম বা সাধারণ চ্যাটবট নয়। এটি যাচাইকৃত ভগবদ্গীতার শ্লোক ও শান্ত ভাবনার মাধ্যমে সিদ্ধান্ত নেওয়ার সহচর।',
          'এখানে প্রদর্শিত প্রতিটি শ্লোক আগে থেকে যাচাইকৃত—কোনো মনগড়া শ্লোক বা জোর করে উত্তর তৈরি করা হয় না।',
        ],
      },
      privacy: {
        title: 'গোপনীয়তা সর্বোচ্চ অগ্রাধিকার',
        paragraphs: onlineEnabled
          ? [
              'আপনার জার্নাল লেখা, ধ্যানের সেশন, মনের অবস্থা, সান্ধ্য ভাবনা, বুকমার্ক নোট, কাজের তালিকা, সিদ্ধান্ত রেকর্ড, পাঠের অগ্রগতি ও সম্পূর্ণ কথোপকথনের ইতিহাস কেবল আপনার এই ডিভাইসেই সংরক্ষিত থাকে।',
              'কেবল আপনি নিজে অনলাইনে ব্যবহার করলে—যেমন “শ্রীকৃষ্ণকে জিজ্ঞাসা” অংশে প্রশ্ন পাঠানো (ওই সংলাপের সাম্প্রতিক কয়েকটি বার্তাসহ), ঐচ্ছিক মতামত বা শ্লোক প্রতিবেদন জমা দেওয়া, অডিও চালানো বা মাইক্রোফোনে কথা বলা—তখন কোনো অ্যাকাউন্ট, বিজ্ঞাপন বা নজরদারি ছাড়াই সেই অনুরোধ গোপনে পাঠানো হয়। তীব্র সংকটপূর্ণ বার্তা কখনোই সংরক্ষণ বা বাইরে পাঠানো হয় না। সেটিংস থেকে যেকোনো সময় ব্যাকআপ নিতে অথবা সব তথ্য মুছে ফেলতে পারবেন।',
            ]
          : [
              'আপনার জার্নাল লেখা, ধ্যানের সেশন, মনের অবস্থা, সান্ধ্য ভাবনা, বুকমার্ক নোট, কাজের তালিকা, সিদ্ধান্ত রেকর্ড, পাঠের অগ্রগতি ও কথোপকথনের ইতিহাস কেবল আপনার এই ডিভাইসেই সংরক্ষিত থাকে।',
              'এই অফলাইন সংস্করণে আপনার প্রশ্ন, মতামত বা প্রতিবেদন কোনো অনলাইন সেবায় পাঠানো হয় না (তবে মাইক্রোফোন চাপলে আপনার ব্রাউজারের ভয়েস সেবা ব্যবহৃত হতে পারে)। তীব্র সংকটপূর্ণ বার্তা কখনোই সংরক্ষণ করা হয় না। সেটিংস থেকে যেকোনো সময় ব্যাকআপ সংরক্ষণ অথবা সব তথ্য মুছে ফেলতে পারবেন।',
            ],
      },
      terms: {
        title: 'শর্তাবলি ও সীমাবদ্ধতা',
        paragraphs: [
          'GitaClarity AI একটি শিক্ষামূলক ও আত্ম-পর্যালোচনামূলক সহচর। এটি চিকিৎসা, আইনি বা জরুরি সংকট ব্যবস্থাপনার বিকল্প নয়।',
          'গুরুতর মানসিক কষ্ট বা জরুরি পরিস্থিতির ইঙ্গিত পেলে সাধারণ শ্লোক দেখানো বন্ধ রেখে তাৎক্ষণিকভাবে মানুষের সহায়তার হেল্পলাইন দেখানো হয়।',
        ],
      },
      sources: {
        title: 'উৎস ও যাচাই তথ্য',
        paragraphs: [
          '১৮টি অধ্যায় জুড়ে প্রামাণ্য ৭০০-শ্লোকের ভগবদ্গীতা কাঠামো অনুসরণ করা হয়েছে।',
          `বর্তমানে ${count}টি যাচাইকৃত শ্লোক উন্মুক্ত আছে। বাকি শ্লোকগুলো যাচাই না হওয়া পর্যন্ত সংরক্ষিত রাখা হয়েছে—কোনো অপ্রমাণিত লেখা দেখানো হয় না।`,
          'প্রতিটি শ্লোকে মূল সংস্কৃত, উচ্চারণ, বাংলা/ইংরেজি/হিন্দি অনুবাদ, পূর্ববর্তী প্রেক্ষাপট, তিনটি দৃষ্টিভঙ্গি এবং “এই শ্লোকটি যা বোঝায় না” অংশ যুক্ত আছে।',
        ],
      },
      contact: {
        title: 'যোগাযোগ ও মতামত',
        paragraphs: [
          onlineEnabled
            ? 'কোনো অনুবাদ বা ব্যাখ্যায় সংশোধনের প্রয়োজন মনে হলে প্রজ্ঞা লাইব্রেরিতে সেই শ্লোক খুলে “মতামত/রিপোর্ট” অংশে নোট লিখতে পারবেন—এটি আপনার ডিভাইসে থাকে এবং অনলাইনে থাকলে পরিচয় গোপন রেখে পর্যালোচনার জন্য পাঠানো হয় (জার্নাল বা সংকটপূর্ণ বার্তা কখনোই পাঠানো হয় না)।'
            : 'কোনো অনুবাদ বা ব্যাখ্যায় সংশোধনের প্রয়োজন মনে হলে প্রজ্ঞা লাইব্রেরিতে সেই শ্লোক খুলে “মতামত/রিপোর্ট” অংশে নোট সংরক্ষণ করতে পারবেন।',
          'সাধারণ যেকোনো প্রয়োজনে যোগাযোগ করুন: support@gitaclarity.org।',
        ],
      },
    },
    hi: {
      about: {
        title: 'GitaClarity AI परिचय',
        paragraphs: [
          'GitaClarity AI कोई धार्मिक प्रचार मंच या साधारण चैटबॉट नहीं है। यह प्रमाणित भगवद्गीता श्लोकों और शांत चिंतन पर आधारित निर्णय-सहायक साथी है।',
          'यहाँ साझा किया गया हर श्लोक पहले से परीक्षित है—कोई मनगढ़ंत श्लोक या जबरदस्ती जोड़ा गया उत्तर नहीं।',
        ],
      },
      privacy: {
        title: 'गोपनीयता सर्वोपरि',
        paragraphs: onlineEnabled
          ? [
              'आपके जर्नल लेख, ध्यान सत्र, मनःस्थिति लॉग, संध्या चिंतन, बुकमार्क नोट्स, कार्य सूची, निर्णय रिकॉर्ड, पढ़ने की प्रगति और पूरा संवाद इतिहास केवल आपके इस डिवाइस पर निजी रूप से सुरक्षित रहते हैं।',
              'केवल आपके द्वारा ऑनलाइन उपयोग करने पर—जैसे “श्रीकृष्ण से पूछें” में प्रश्न भेजना (उस संवाद के हाल के संक्षिप्त संदेशों सहित), वैकल्पिक सुझाव या श्लोक प्रतिवेदन दर्ज करना, ऑडियो सुनना या वॉइस टाइपिंग—बिना किसी खाते, विज्ञापन या ट्रैकिंग के वह अनुरोध गोपनीय रूप से भेजा जाता है। गंभीर संकट वाले संदेश कभी सहेजे या भेजे नहीं जाते। सेटिंग्स से कभी भी बैकअप लें या सारा डेटा हटाएं।',
            ]
          : [
              'आपके जर्नल लेख, ध्यान सत्र, मनःस्थिति लॉग, संध्या चिंतन, बुकमार्क नोट्स, कार्य सूची, निर्णय रिकॉर्ड, पढ़ने की प्रगति और संवाद इतिहास केवल आपके इस डिवाइस पर सुरक्षित रहते हैं।',
              'इस ऑफ़लाइन संस्करण में आपके प्रश्न, सुझाव या प्रतिवेदन किसी ऑनलाइन सेवा पर नहीं भेजे जाते (माइक्रोफ़ोन चुनने पर ब्राउज़र की वाक्-सेवा उपयोग हो सकती है)। गंभीर संकट वाले संदेश कभी सहेजे नहीं जाते। सेटिंग्स से कभी भी बैकअप लें या सारा डेटा हटाएं।',
            ],
      },
      terms: {
        title: 'शर्तें एवं सीमाएँ',
        paragraphs: [
          'GitaClarity AI केवल अध्ययन और आत्म-चिंतन का सहायक है। यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है।',
          'गंभीर संकट या तनाव की स्थिति में सामान्य श्लोक मिलान रोककर सीधे विश्वसनीय सहायता हेल्पलाइन दिखाई जाती है।',
        ],
      },
      sources: {
        title: 'स्रोत एवं प्रमाणन',
        paragraphs: [
          '18 अध्यायों में प्रामाणिक 700-श्लोक भगवद्गीता संरचना का पालन किया गया है।',
          `वर्तमान में ${count} प्रमाणित श्लोक उपलब्ध हैं। शेष श्लोक प्रमाणन पूर्ण होने तक सुरक्षित रूप से बंद रखे गए हैं।`,
          'प्रत्येक प्रकाशित श्लोक में मूल संस्कृत, उच्चारण, हिन्दी/बांग्ला/अंग्रेज़ी अनुवाद, पूर्व-प्रसंग, तीन दृष्टिकोण और सीमाओं का स्पष्ट उल्लेख है।',
        ],
      },
      contact: {
        title: 'संपर्क और सुझाव',
        paragraphs: [
          onlineEnabled
            ? 'यदि किसी अनुवाद या नोट में सुधार की आवश्यकता लगे, तो ज्ञान पुस्तकालय में उस श्लोक को खोलकर सुझाव दर्ज कर सकते हैं—यह डिवाइस पर रहता है और ऑनलाइन होने पर बिना पहचान बताए समीक्षा के लिए भेजा जाता है।'
            : 'यदि किसी अनुवाद या नोट में सुधार की आवश्यकता लगे, तो ज्ञान पुस्तकालय में उस श्लोक को खोलकर सुझाव इस डिवाइस पर दर्ज कर सकते हैं।',
          'अधिक जानकारी या संवाद के लिए संपर्क करें: support@gitaclarity.org।',
        ],
      },
    },
  };

  const active = content[language][infoId];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#0D1438] border border-indigo-300/30 shadow-2xl p-6 sm:p-7 space-y-4 animate-gentle-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#F7CE68]/15 border border-[#F7CE68]/45 flex items-center justify-center text-[#F7CE68] shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2 id="info-modal-title" className="font-serif-display text-2xl font-semibold text-white">
              {active.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'bn' ? 'বন্ধ করুন' : language === 'hi' ? 'बंद करें' : 'Close'}
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full border border-indigo-300/25 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-slate-200/95">
          {active.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-gold-glow px-5 py-2 rounded-full text-xs font-bold cursor-pointer"
          >
            {language === 'bn' ? 'বন্ধ করুন' : language === 'hi' ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
