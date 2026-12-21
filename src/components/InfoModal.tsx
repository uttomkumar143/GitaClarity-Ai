import { ShieldCheck, X } from 'lucide-react';
import { VERIFIED_VERSES } from '../data/verses';
import type { Language } from '../types/gita';
import type { InfoModalId } from './footer/CosmicFooter';

interface InfoModalProps {
  infoId: InfoModalId;
  language: Language;
  onClose: () => void;
}

export function InfoModal({ infoId, language, onClose }: InfoModalProps) {
  const count = VERIFIED_VERSES.length;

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
        paragraphs: [
          'All your personal reflections, journal notes, saved verses, reading progress, and action steps stay saved privately on this device.',
          'Nothing you write is sent to an external server or tracking service. You can download a personal backup copy or clear all your saved data anytime in Settings.',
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
          'Notice a translation nuance or note that deserves review? Open any verse in the Wisdom Library and tap the Report option to keep a review note on this device.',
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
        paragraphs: [
          'আপনার ব্যক্তিগত ভাবনা, জার্নাল নোট, সংরক্ষিত শ্লোক, পাঠের অগ্রগতি ও কাজের তালিকা কেবল আপনার এই ডিভাইসেই গোপনে সংরক্ষিত থাকে।',
          'আপনার লেখা কোনো তথ্য বাইরে পাঠানো হয় না। সেটিংস থেকে যেকোনো সময় ব্যাকআপ সংরক্ষণ অথবা সব তথ্য মুছে ফেলতে পারবেন।',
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
          'কোনো অনুবাদ বা ব্যাখ্যায় সংশোধনের প্রয়োজন মনে হলে প্রজ্ঞা লাইব্রেরিতে সেই শ্লোক খুলে “মতামত/রিপোর্ট” অংশে নোট সংরক্ষণ করতে পারবেন।',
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
        paragraphs: [
          'आपके निजी चिंतन, जर्नल नोट्स, सहेजे गए श्लोक, पढ़ने की प्रगति और कार्य सूची केवल आपके इस डिवाइस पर निजी रूप से सुरक्षित रहती है।',
          'आपकी कोई भी निजी जानकारी किसी बाहरी सर्वर पर नहीं भेजी जाती। आप सेटिंग्स से कभी भी बैकअप सहेज या सारा डेटा हटा सकते हैं।',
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
          'यदि किसी अनुवाद या नोट में सुधार की आवश्यकता लगे, तो ज्ञान पुस्तकालय में उस श्लोक को खोलकर सुझाव दर्ज कर सकते हैं।',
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
