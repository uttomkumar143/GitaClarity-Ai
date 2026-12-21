import React from 'react';
import { useLocalStorage } from './lib/storage';
import type { Lang, View } from './lib/types';

export default function App() {
  const [lang, setLang] = useLocalStorage<Lang>('lang', 'en');
  const [view, setView] = useLocalStorage<View>('view', 'home');

  return (
    <div className="min-h-screen bg-obsidian text-slate-200 font-sans">
      <div className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-display font-bold gold-text">GitaClarity AI v2.0</span>
        <button
          onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
          className="px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] text-xs"
        >
          {lang === 'en' ? 'বাংলা' : 'English'}
        </button>
      </div>
      <div className="pt-20 px-4">
        <p className="text-center text-slate-400">
          {view === 'home' ? 'Home' : view}
        </p>
      </div>
    </div>
  );
}