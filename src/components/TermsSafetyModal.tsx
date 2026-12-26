import { ShieldCheck, X } from 'lucide-react';
import { resolveApiBaseUrl } from '../services/knowledgeSync';
import type { Language } from '../types/gita';

interface TermsSafetyModalProps {
  language: Language;
  isOnlineServiceEnabled?: boolean;
  onClose: () => void;
}

function getContent(
  onlineEnabled: boolean
): Record<
  Language,
  {
    title: string;
    subtitle: string;
    sections: Array<{ heading: string; body: string }>;
    closeBtn: string;
  }
> {
  return {
    bn: {
      title: 'নিরাপত্তা, সীমাবদ্ধতা ও গোপনীয়তা নির্দেশিকা',
      subtitle: 'শ্রীমদ্ভগবদ্গীতার ৭০০টি প্রামাণিক শ্লোকভিত্তিক শিক্ষামূলক ও আত্মচিন্তন সহচর',
      sections: [
        {
          heading: '১. শিক্ষামূলক ও আত্মচিন্তনমূলক উদ্দেশ্য (পেশাদার পরামর্শ নয়)',
          body: 'এই সংলাপটি প্রামাণিক ভগবদ্গীতার শ্লোক ও দার্শনিক ব্যাখ্যার আলোকে তৈরি একটি শিক্ষামূলক ও আত্মচিন্তনের মাধ্যম। এটি কোনো চিকিৎসা, মনোরোগ চিকিৎসা, মনোবৈজ্ঞানিক পরামর্শ, আইনি, আর্থিক বা জরুরি সংকট ব্যবস্থাপনার বিকল্প নয়—এবং এটি কোনো দৈববাণী বা ঈশ্বরের সঙ্গে প্রত্যক্ষ যোগাযোগ নয়।',
        },
        {
          heading: '২. জরুরি নিরাপত্তা ও পেশাদার সহায়তা',
          body: 'আত্মহানির চিন্তা, সহিংসতা, নির্যাতন, গুরুতর মানসিক বিপর্যয়, আইনি সংকট বা জরুরি শারীরিক সমস্যার ক্ষেত্রে দয়া করে অবিলম্বে একজন স্বীকৃত চিকিৎসক, মনোবিদ, আইনজীবী, বিশ্বস্ত পরিবার-পরিজন অথবা আপনার দেশের জরুরি সেবায় যোগাযোগ করুন (বিশ্বব্যাপী তালিকা: findahelpline.com)।',
        },
        {
          heading: '৩. গোপনীয়তা ও আপনার যন্ত্রের নিয়ন্ত্রণ',
          body: onlineEnabled
            ? 'আপনার জার্নাল, ধ্যানের সেশন, মনের অবস্থা, সান্ধ্য আত্মচিন্তন, বুকমার্ক নোট, কাজের তালিকা, সিদ্ধান্ত রেকর্ড, সংরক্ষিত শ্লোক ও সম্পূর্ণ কথোপকথনের ইতিহাস কেবল আপনার নিজের যন্ত্রেই সংরক্ষিত থাকে। তবে আপনি অনলাইনে প্রশ্ন পাঠালে (ওই সংলাপের সাম্প্রতিক কয়েকটি বার্তাসহ), ঐচ্ছিক মতামত বা শ্লোক প্রতিবেদন জমা দিলে অথবা অডিও চালালে তা পরিচয় গোপন রেখে অনলাইনে পাঠানো হয়। তীব্র সংকটপূর্ণ বার্তা কখনোই সংরক্ষণ বা বাইরে পাঠানো হয় না। সেটিংস থেকে যেকোনো সময় ব্যাকআপ নিতে বা সব তথ্য মুছে ফেলতে পারবেন।'
            : 'আপনার জার্নাল, ধ্যানের সেশন, মনের অবস্থা, সান্ধ্য আত্মচিন্তন, বুকমার্ক নোট, কাজের তালিকা, সিদ্ধান্ত রেকর্ড, সংরক্ষিত শ্লোক ও কথোপকথনের ইতিহাস কেবল আপনার নিজের যন্ত্রেই সংরক্ষিত থাকে। এই অফলাইন সংস্করণে কোনো প্রশ্ন বা প্রতিবেদন বাইরে পাঠানো হয় না। তীব্র সংকটপূর্ণ বার্তা কখনোই সংরক্ষণ করা হয় না। সেটিংস থেকে যেকোনো সময় ব্যাকআপ নিতে বা সব তথ্য মুছে ফেলতে পারবেন।',
        },
        {
          heading: '৪. বয়স নির্দেশিকা ও সঠিকতা প্রতিবেদন',
          body: 'অপ্রাপ্তবয়স্ক পাঠকদের গুরুতর কষ্ট বা জীবনের বড় সিদ্ধান্তে মা-বাবা, অভিভাবক বা বিশ্বস্ত শিক্ষকের সঙ্গে কথা বলার অনুরোধ জানানো হচ্ছে। কোনো শ্লোক, বক্তা বা অনুবাদে অসংগতি চোখে পড়লে “সঠিক নয় — সাজেশন দিন” অথবা প্রজ্ঞা লাইব্রেরির প্রতিবেদন অংশে নির্বিঘ্নে জানাতে পারেন।',
        },
      ],
      closeBtn: 'বুঝেছি, বন্ধ করুন',
    },
    en: {
      title: 'Safety, Boundaries & Privacy Notice',
      subtitle: 'Educational and contemplative guidance grounded in 700 verified Bhagavad Gita verses',
      sections: [
        {
          heading: '1. Educational & Reflective Purpose (Not Professional Advice)',
          body: 'GitaClarity AI is an educational and personal reflection companion grounded in verified public-domain Bhagavad Gita verses. It does not provide medical, psychiatric, psychological, legal, financial, or crisis-intervention advice, and it is neither divine prophecy nor direct personal communication with God.',
        },
        {
          heading: '2. Urgent Safety & Licensed Care',
          body: 'For thoughts of self-harm, abuse, violence, severe distress, medical emergencies, or serious legal and financial matters, please contact trusted family or friends, licensed professionals, or your local emergency services immediately (worldwide directory: findahelpline.com).',
        },
        {
          heading: '3. Privacy & On-Device Control',
          body: onlineEnabled
            ? 'Your journal entries, meditation sessions, mood logs, evening reflections, bookmark notes, action list, decision records, saved verses, and full conversation history stay strictly on your own device. Only when you submit a question online (along with brief recent turns of that chat), send optional feedback or a verse report, or play audio is that request sent anonymously with no account, ads, or tracking. Acute crisis messages are never saved or sent. Export a backup or permanently erase all saved data anytime in Settings.'
            : 'Your journal entries, meditation sessions, mood logs, evening reflections, bookmark notes, action list, decision records, saved verses, and conversation history stay strictly on your own device. In this offline-only build, no questions, feedback, or reports are sent online. Acute crisis messages are never saved. Export a backup or permanently erase all saved data anytime in Settings.',
        },
        {
          heading: '4. Age Guidance & Accuracy Reporting',
          body: 'If you are a minor facing serious distress or major life decisions, please speak with a parent, guardian, or trusted adult. If you spot a translation nuance, speaker attribution issue, or unhelpful match, use the inline suggestion option or report it inside the Wisdom Library.',
        },
      ],
      closeBtn: 'Understood, Close',
    },
    hi: {
      title: 'सुरक्षा, सीमाएँ एवं गोपनीयता सूचना',
      subtitle: '700 प्रमाणित भगवद्गीता श्लोकों पर आधारित शैक्षिक एवं आत्म-चिंतन सहायक',
      sections: [
        {
          heading: '1. शैक्षिक व चिंतनशील उद्देश्य (पेशेवर सलाह नहीं)',
          body: 'यह संवाद प्रमाणित भगवद्गीता श्लोकों पर आधारित एक शैक्षिक और आत्म-चिंतन का माध्यम है। यह किसी चिकित्सा, मानसिक स्वास्थ्य, कानूनी, वित्तीय या आपातकालीन संकट सेवा का विकल्प नहीं है—और न ही यह कोई दैवी भविष्यवाणी या ईश्वर से प्रत्यक्ष संवाद है।',
        },
        {
          heading: '2. तात्कालिक सुरक्षा व योग्य विशेषज्ञ सहायता',
          body: 'आत्म-हानि के विचार, हिंसा, दुर्व्यवहार, गंभीर मानसिक तनाव, चिकित्सीय आपातकाल या कानूनी समस्याओं की स्थिति में कृपया तुरंत किसी भरोसेमंद परिजन, योग्य चिकित्सक, परामर्शदाता या स्थानीय आपातकालीन सेवा से संपर्क करें (विश्वव्यापी सूची: findahelpline.com)।',
        },
        {
          heading: '3. गोपनीयता एवं आपके उपकरण पर नियंत्रण',
          body: onlineEnabled
            ? 'आपके जर्नल, ध्यान सत्र, मनःस्थिति लॉग, संध्या चिंतन, बुकमार्क नोट्स, कार्य सूची, निर्णय रिकॉर्ड, सहेजे गए श्लोक और पूरा संवाद इतिहास केवल आपके उपकरण पर ही सुरक्षित रहते हैं। केवल ऑनलाइन प्रश्न भेजने (उस संवाद के हाल के संक्षिप्त संदेशों सहित), वैकल्पिक सुझाव या श्लोक प्रतिवेदन भेजने या ऑडियो सुनने पर वह अनुरोध बिना किसी खाते, विज्ञापन या ट्रैकिंग के भेजा जाता है। गंभीर संकट वाले संदेश कभी सहेजे या भेजे नहीं जाते। सेटिंग्स से कभी भी बैकअप लें या सारा डेटा हटाएं।'
            : 'आपके जर्नल, ध्यान सत्र, मनःस्थिति लॉग, संध्या चिंतन, बुकमार्क नोट्स, कार्य सूची, निर्णय रिकॉर्ड, सहेजे गए श्लोक और संवाद इतिहास केवल आपके उपकरण पर ही सुरक्षित रहते हैं। इस ऑफ़लाइन संस्करण में कोई प्रश्न या प्रतिवेदन बाहर नहीं भेजा जाता। गंभीर संकट वाले संदेश कभी सहेजे नहीं जाते। सेटिंग्स से कभी भी बैकअप लें या सारा डेटा हटाएं।',
        },
        {
          heading: '4. आयु मार्गदर्शन एवं शुद्धता प्रतिवेदन',
          body: 'नाबालिग पाठकों से अनुरोध है कि गंभीर परेशानी या बड़े निर्णयों में माता-पिता, अभिभावक या विश्वसनीय बड़े व्यक्ति से बात करें। किसी अनुवाद, वक्ता या उत्तर में त्रुटि दिखने पर सुझाव बटन या पुस्तकालय के प्रतिवेदन विकल्प का उपयोग करें।',
        },
      ],
      closeBtn: 'समझ गया, बंद करें',
    },
  };
}

export function TermsSafetyModal({
  language,
  isOnlineServiceEnabled,
  onClose,
}: TermsSafetyModalProps) {
  const onlineEnabled = isOnlineServiceEnabled ?? Boolean(resolveApiBaseUrl());
  const c = getContent(onlineEnabled)[language];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-safety-title"
    >
      <div className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-2xl border border-[#C89B3C]/40 bg-[#0A1020] text-slate-100 shadow-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-[#C89B3C]/20 pb-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#C89B3C]/15 text-[#E9C87A] shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 id="terms-safety-title" className="font-serif-display text-xl sm:text-2xl font-semibold text-[#F6E6BC]">
                {c.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed">{c.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.closeBtn}
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl border border-white/10 text-slate-300 hover:text-white hover:border-[#C89B3C]/50 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4">
          {c.sections.map((sec) => (
            <section
              key={sec.heading}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1.5"
            >
              <h3 className="text-sm font-semibold text-[#E9C87A]">{sec.heading}</h3>
              <p className="text-sm text-slate-200/90 leading-[1.78]">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-xl bg-[#C89B3C] text-[#070B14] text-sm font-semibold hover:bg-[#E9C87A] cursor-pointer transition-colors"
          >
            {c.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
