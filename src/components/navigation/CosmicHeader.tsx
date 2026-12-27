import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  ChevronDown,
  Compass,
  GitBranch,
  Home,
  Layers,
  Menu,
  MessageCircleHeart,
  Settings,
  Sparkles,
  UserCircle2,
  Wind,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { TOPIC_HUBS } from '../../data/starters';
import { UI_STRINGS } from '../../data/translations';
import type { Language, NavRoute, TopicId } from '../../types/gita';

interface CosmicHeaderProps {
  route: NavRoute;
  language: Language;
  onNavigate: (route: NavRoute) => void;
  onSelectLanguage: (lang: Language) => void;
  onSelectTopic: (topicId: TopicId) => void;
  onOpenAbout: () => void;
}

export function CosmicHeader({
  route,
  language,
  onNavigate,
  onSelectLanguage,
  onSelectTopic,
  onOpenAbout,
}: CosmicHeaderProps) {
  const s = UI_STRINGS[language];
  const { user, openAuthModal } = useAuth();
  const [openMenu, setOpenMenu] = useState<'features' | 'topics' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [route]);

  const featureItems: Array<{ id: NavRoute; Icon: typeof Home; desc: string }> = [
    { id: 'decide', Icon: Compass, desc: language === 'bn' ? '৭-ধাপের শান্ত বিশ্লেষণ' : language === 'hi' ? '7-चरणीय शांत चिंतन' : '7-step guided clarity' },
    { id: 'daily', Icon: Sparkles, desc: language === 'bn' ? 'সোয়াইপ ও সেভ করুন' : language === 'hi' ? 'स्वाइप करें व सहेजें' : 'Swipe & save daily' },
    { id: 'library', Icon: BookOpen, desc: language === 'bn' ? '১৮ অধ্যায় ও অডিও' : language === 'hi' ? '18 अध्याय व ऑडियो' : '18 chapters & word sync' },
    { id: 'graph', Icon: GitBranch, desc: language === 'bn' ? 'লোকাল ভাবনার মানচিত্র' : language === 'hi' ? 'स्थानीय स्मृति मानचित्र' : 'Local node connections' },
    { id: 'meditate', Icon: Wind, desc: language === 'bn' ? '৬০ সে. শ্বাস ও জার্নাল' : language === 'hi' ? '60 से. श्वास व जर्नल' : '60s breath & private notes' },
    { id: 'actions', Icon: CheckSquare, desc: language === 'bn' ? '২৪ ঘণ্টার চেকলিস্ট' : language === 'hi' ? '24 घंटे की योजना' : '24-hour action checklist' },
  ];

  const handleNavClick = (target: NavRoute) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-indigo-300/15 bg-[#06091E]/88 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Brand Zone: Glowing Lotus + Wordmark + Tagline */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 cursor-pointer text-left shrink-0 group"
        >
          <div className="w-11 h-8 flex items-center justify-center shrink-0">
            <img
              src="/assets/crops/cta_lotus.jpg"
              alt="GitaClarity AI golden lotus"
              className="w-full h-full object-cover mix-blend-screen scale-115"
              style={{
                maskImage: 'radial-gradient(ellipse 48% 48% at 50% 54%, black 38%, transparent 96%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 48% 48% at 50% 54%, black 38%, transparent 96%)',
              }}
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="leading-tight">
            <span className="font-serif-display text-xl sm:text-2xl font-semibold tracking-tight text-white block whitespace-nowrap">
              Gita<span className="text-[#F7CE68]">Clarity</span> AI
            </span>
            <span className="hidden sm:block text-[10px] tracking-wide text-slate-300/80 whitespace-nowrap">
              {language === 'bn'
                ? 'প্রাচীন প্রজ্ঞা। আধুনিক জীবন।'
                : language === 'hi'
                  ? 'प्राचीन ज्ञान। आधुनिक जीवन।'
                  : 'Ancient Wisdom. Modern Life.'}
            </span>
          </div>
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap relative ${
              route === 'home' ? 'text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            {s.nav.home}
            {route === 'home' && (
              <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-full bg-gradient-to-r from-[#F7CE68] to-[#F59E0B]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('ask')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer whitespace-nowrap relative ${
              route === 'ask'
                ? 'bg-[#F5C563]/18 text-[#F7CE68] border border-[#F5C563]/45'
                : 'text-[#F7CE68] hover:bg-[#F5C563]/10 border border-[#F5C563]/25'
            }`}
          >
            <MessageCircleHeart className="w-3.5 h-3.5" aria-hidden="true" />
            {s.nav.ask}
          </button>

          {/* Features Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'features' ? null : 'features')}
              aria-expanded={openMenu === 'features'}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                ['decide', 'daily', 'library', 'graph', 'meditate', 'actions'].includes(route)
                  ? 'text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'ফিচার' : language === 'hi' ? 'फीचर्स' : 'Features'}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'features' ? 'rotate-180' : ''}`} />
            </button>

            {openMenu === 'features' && (
              <div
                className="absolute left-0 mt-2 w-72 rounded-xl p-2 bg-[#0D1438] border border-indigo-300/25 shadow-2xl z-50"
                role="menu"
              >
                {featureItems.map(({ id, Icon, desc }) => (
                  <button
                    key={id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleNavClick(id)}
                    className="w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-indigo-500/15 transition-colors cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#F7CE68] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-white leading-tight">{s.nav[id]}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Topics Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'topics' ? null : 'topics')}
              aria-expanded={openMenu === 'topics'}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                route === 'topics' ? 'text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {s.nav.topics}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'topics' ? 'rotate-180' : ''}`} />
            </button>

            {openMenu === 'topics' && (
              <div
                className="absolute left-0 mt-2 w-64 rounded-xl p-2 bg-[#0D1438] border border-indigo-300/25 shadow-2xl z-50"
                role="menu"
              >
                {TOPIC_HUBS.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      onSelectTopic(topic.id);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-indigo-500/15 transition-colors cursor-pointer"
                  >
                    <span className="text-sm text-slate-100">{topic.title[language]}</span>
                    <span className="text-xs font-mono-tabular text-[#F7CE68]">{topic.verseIds.length}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('mygita')}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap relative ${
              route === 'mygita' ? 'text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {s.nav.mygita}
            {route === 'mygita' && (
              <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-full bg-gradient-to-r from-[#F7CE68] to-[#F59E0B]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onOpenAbout();
            }}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {language === 'bn' ? 'পরিচিতি' : language === 'hi' ? 'परिचय' : 'About'}
          </button>
        </nav>

        {/* Right Utility Controls: বাংলা | EN | हिन्दी + Settings */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="hidden sm:inline-flex items-center p-0.5 rounded-full bg-[#111942] border border-indigo-300/25"
            role="group"
            aria-label="Language switch"
          >
            {([
              { id: 'bn', label: 'বাংলা' },
              { id: 'en', label: 'EN' },
              { id: 'hi', label: 'हिन्दी' },
            ] as Array<{ id: Language; label: string }>).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLanguage(item.id)}
                aria-pressed={language === item.id}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  language === item.id
                    ? 'bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => openAuthModal('login')}
            aria-label={
              user
                ? user.displayName || user.email
                : language === 'bn'
                  ? 'অ্যাকাউন্ট / লগইন'
                  : language === 'hi'
                    ? 'खाता / लॉगिन'
                    : 'Account / Sign In'
            }
            className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-3 rounded-full border transition-all cursor-pointer whitespace-nowrap ${
              user
                ? 'border-[#E9C87A]/60 bg-[#C89B3C]/18 text-[#E9C87A]'
                : 'border-[#C89B3C]/30 bg-[#0D1430]/85 text-slate-200 hover:border-[#E9C87A]/70 hover:text-[#E9C87A]'
            }`}
          >
            <UserCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline text-xs font-medium">
              {user
                ? (user.displayName || user.email.split('@')[0]).slice(0, 14)
                : language === 'bn'
                  ? 'অ্যাকাউন্ট / লগইন'
                  : language === 'hi'
                    ? 'खाता / लॉगिन'
                    : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            aria-label={s.nav.settings}
            className={`min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-full border transition-colors cursor-pointer ${
              route === 'settings'
                ? 'border-[#F7CE68] bg-[#F7CE68]/15 text-[#F7CE68]'
                : 'border-indigo-300/25 bg-[#111942] text-slate-200 hover:border-[#F7CE68]/60 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
            className="lg:hidden min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-full border border-indigo-300/25 bg-[#111942] text-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-indigo-300/20 bg-[#080D27] px-4 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'home' as const, Icon: Home },
              { id: 'ask' as const, Icon: MessageCircleHeart },
              { id: 'decide' as const, Icon: Compass },
              { id: 'daily' as const, Icon: Sparkles },
              { id: 'library' as const, Icon: BookOpen },
              { id: 'topics' as const, Icon: Layers },
              { id: 'graph' as const, Icon: GitBranch },
              { id: 'meditate' as const, Icon: Wind },
              { id: 'actions' as const, Icon: CheckSquare },
            ]).map(({ id, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleNavClick(id)}
                className={`flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer text-left ${
                  route === id
                    ? 'border-[#F7CE68]/60 bg-[#F7CE68]/12 text-[#F7CE68]'
                    : 'border-indigo-300/20 bg-[#101842] text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{s.nav[id]}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openAuthModal('login');
            }}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#C89B3C]/40 bg-[#C89B3C]/12 text-xs font-semibold text-[#E9C87A] cursor-pointer"
          >
            <UserCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {user
                ? `${user.displayName || user.email}`
                : language === 'bn'
                  ? 'অ্যাকাউন্ট / লগইন (ঐচ্ছিক)'
                  : language === 'hi'
                    ? 'खाता / लॉगिन (वैकल्पिक)'
                    : 'Account / Sign In (Optional)'}
            </span>
          </button>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-indigo-300/15">
            <div className="flex items-center gap-1 p-0.5 rounded-full bg-[#111942] border border-indigo-300/25">
              {(['bn', 'en', 'hi'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSelectLanguage(code)}
                  className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                    language === code ? 'bg-[#7C3AED] text-white' : 'text-slate-300'
                  }`}
                >
                  {code === 'bn' ? 'বাংলা' : code === 'hi' ? 'हिन्दी' : 'EN'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleNavClick('mygita');
              }}
              className="text-xs font-medium text-[#F7CE68] px-3 py-1.5"
            >
              {s.nav.mygita}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
