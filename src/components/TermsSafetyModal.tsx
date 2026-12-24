import { ShieldCheck, X } from 'lucide-react';
import type { Language } from '../types/gita';

interface TermsSafetyModalProps {
  language: Language;
  onClose: () => void;
}

const CONTENT: Record<
  Language,
  {
    title: string;
    subtitle: string;
    sections: Array<{ heading: string; body: string }>;
    closeBtn: string;
  }
> = {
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
        body: 'আপনার কথোপকথনের ইতিহাস, সংরক্ষিত শ্লোক, ব্যক্তিগত নোট, মনের অবস্থা ও সান্ধ্য আত্মচিন্তন আপনার নিজের যন্ত্রেই সংরক্ষিত থাকে। তীব্র সংকটপূর্ণ বার্তা কখনোই সংরক্ষণ করা হয় না। আপনি সেটিংস থেকে যেকোনো সময় ব্যাকআপ নিতে অথবা সব তথ্য সম্পূর্ণভাবে মুছে ফেলতে পারবেন।',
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
        body: 'Your conversation history, saved verses, personal notes, mood logs, and daily reflections stay strictly on your own device. Acute crisis messages are never saved into history or feedback logs. You can export a personal copy or permanently erase all saved data anytime in Settings.',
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
        body: 'आपका संवाद इतिहास, सहेजे गए श्लोक, निजी नोट्स, मनःस्थिति लॉग और दैनिक चिंतन केवल आपके उपकरण पर ही सुरक्षित रहते हैं। गंभीर संकट वाले संदेश कभी सहेजे नहीं जाते। आप सेटिंग्स से किसी भी समय बैकअप ले सकते हैं या सारा डेटा स्थायी रूप से हटा सकते हैं।',
      },
      {
        heading: '4. आयु मार्गदर्शन एवं शुद्धता प्रतिवेदन',
        body: 'नाबालिग पाठकों से अनुरोध है कि गंभीर परेशानी या बड़े निर्णयों में माता-पिता, अभिभावक या विश्वसनीय बड़े व्यक्ति से बात करें। किसी अनुवाद, वक्ता या उत्तर में त्रुटि दिखने पर सुझाव बटन या पुस्तकालय के प्रतिवेदन विकल्प का उपयोग करें।',
      },
    ],
    closeBtn: 'समझ गया, बंद करें',
  },
};

export function TermsSafetyModal({ language, onClose }: TermsSafetyModalProps) {
  const c = CONTENT[language];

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
