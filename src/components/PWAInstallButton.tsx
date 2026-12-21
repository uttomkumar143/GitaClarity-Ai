import { useEffect, useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import type { Language } from '../types/gita';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return { isInstallable: Boolean(deferredPrompt), isInstalled, isIOS, install };
}

const PWA_COPY: Record<
  Language,
  {
    installBtn: string;
    installIosBtn: string;
    iosTitle: string;
    iosBodyLead: string;
    iosShareWord: string;
    iosBodyMid: string;
    iosAddWord: string;
    iosBodyEnd: string;
    close: string;
    offline: string;
  }
> = {
  en: {
    installBtn: 'Install App',
    installIosBtn: 'Install on iPhone',
    iosTitle: 'Add to Home Screen',
    iosBodyLead: 'Tap the ',
    iosShareWord: 'Share',
    iosBodyMid: ' icon in your browser, then choose ',
    iosAddWord: 'Add to Home Screen',
    iosBodyEnd: ' for calm offline reading.',
    close: 'Close',
    offline: 'Offline mode · Verified verses available on this device',
  },
  bn: {
    installBtn: 'অ্যাপ সংরক্ষণ করুন',
    installIosBtn: 'আইফোনে সংরক্ষণ করুন',
    iosTitle: 'হোম স্ক্রিনে যোগ করুন',
    iosBodyLead: 'ব্রাউজারের ',
    iosShareWord: 'শেয়ার',
    iosBodyMid: ' আইকনে ট্যাপ করে ',
    iosAddWord: 'হোম স্ক্রিনে যোগ করুন',
    iosBodyEnd: ' নির্বাচন করুন—অফলাইনেও পড়তে পারবেন।',
    close: 'বন্ধ করুন',
    offline: 'অফলাইন অবস্থা · যাচাইকৃত শ্লোক এই ডিভাইসে পড়তে পারবেন',
  },
  hi: {
    installBtn: 'ऐप सहेजें',
    installIosBtn: 'आईफोन पर जोड़ें',
    iosTitle: 'होम स्क्रीन पर जोड़ें',
    iosBodyLead: 'ब्राउज़र में ',
    iosShareWord: 'शेयर',
    iosBodyMid: ' आइकन पर टैप करें, फिर ',
    iosAddWord: 'होम स्क्रीन पर जोड़ें',
    iosBodyEnd: ' चुनें ताकि ऑफ़लाइन भी पढ़ सकें।',
    close: 'बंद करें',
    offline: 'ऑफ़लाइन मोड · प्रमाणित श्लोक इस डिवाइस पर उपलब्ध हैं',
  },
};

export function PWAInstallButton({ language = 'en' }: { language?: Language }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const copy = PWA_COPY[language];

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        {copy.installBtn}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          {copy.installIosBtn}
        </button>
        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-base font-semibold text-[var(--ink)]">{copy.iosTitle}</h3>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {copy.iosBodyLead}
                <strong>{copy.iosShareWord}</strong>
                {copy.iosBodyMid}
                <strong>{copy.iosAddWord}</strong>
                {copy.iosBodyEnd}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-lg bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] cursor-pointer"
              >
                {copy.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineBanner({ language = 'en' }: { language?: Language }) {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] shadow-sm"
    >
      <WifiOff className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
      {PWA_COPY[language].offline}
    </div>
  );
}
