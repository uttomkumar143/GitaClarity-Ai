import { useRef, useState, type ChangeEvent } from 'react';
import { CheckCircle2, Download, Moon, ShieldCheck, Sun, Trash2, Upload, UserCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PWAInstallButton } from './PWAInstallButton';
import { TermsSafetyModal } from './TermsSafetyModal';
import { EDITION_TOTAL_VERSES } from '../data/chapters';
import { UI_STRINGS } from '../data/translations';
import { validateImportedBackup, verifyCorpusIntegrity } from '../utils/matcher';
import { clearAppCachesAsync } from '../utils/storage';
import type { AppPersistedState, AppSettings, InterpretationLens, Language, ThemeMode } from '../types/gita';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportJson: () => void;
  onImportBackup: (restored: AppPersistedState) => void;
  onDeleteAllData: () => void;
  contentReportCount: number;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onExportJson,
  onImportBackup,
  onDeleteAllData,
  contentReportCount,
}: SettingsViewProps) {
  const s = UI_STRINGS[settings.language].settings;
  const { user, openAuthModal, logout } = useAuth();
  const integrity = verifyCorpusIntegrity();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletedBanner, setDeletedBanner] = useState(false);
  const [importStatus, setImportStatus] = useState<'ok' | 'error' | null>(null);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      if (text.length > 2_000_000) {
        setImportStatus('error');
        return;
      }
      const parsed: unknown = JSON.parse(text);
      const validated = validateImportedBackup(parsed);
      if (!validated) {
        setImportStatus('error');
        return;
      }
      onImportBackup(validated);
      setImportStatus('ok');
      window.setTimeout(() => setImportStatus(null), 4000);
    } catch {
      setImportStatus('error');
      window.setTimeout(() => setImportStatus(null), 4000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-gentle-rise">
      <header className="space-y-1.5">
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {s.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)]">{s.subtitle}</p>
      </header>

      {/* Optional Account (100% Guest-First) */}
      <section className="gc-glass rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <UserCircle2 className="w-6 h-6 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[var(--ink)]">
              {settings.language === 'bn'
                ? user
                  ? 'আপনার অ্যাকাউন্ট'
                  : 'ঐচ্ছিক অ্যাকাউন্ট (অতিথি হিসেবে সক্রিয়)'
                : settings.language === 'hi'
                  ? user
                    ? 'आपका खाता'
                    : 'वैकल्पिक खाता (अतिथि मोड सक्रिय)'
                  : user
                    ? 'Your Account'
                    : 'Optional Account (Guest Mode Active)'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
              {user
                ? user.email
                : settings.language === 'bn'
                  ? 'অ্যাকাউন্ট ছাড়াই সব ৭০০ শ্লোক, প্রশ্নোত্তর, ধ্যান ও জার্নাল সম্পূর্ণভাবে ব্যবহার করতে পারবেন।'
                  : settings.language === 'hi'
                    ? 'बिना खाता बनाए भी सभी 700 श्लोक, संवाद, ध्यान और जर्नल पूरी तरह उपलब्ध हैं।'
                    : 'Every verse, dialogue, meditation, and journal feature stays fully available without signing in.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                {settings.language === 'bn' ? 'অ্যাকাউন্ট পরিচালনা' : settings.language === 'hi' ? 'खाता प्रबंधित करें' : 'Manage Account'}
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                {settings.language === 'bn' ? 'লগআউট' : settings.language === 'hi' ? 'लॉगआउट' : 'Sign Out'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="gc-glow-btn min-h-[44px] px-5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              {settings.language === 'bn' ? 'অ্যাকাউন্ট / লগইন' : settings.language === 'hi' ? 'खाता / लॉगिन' : 'Account / Sign In'}
            </button>
          )}
        </div>
      </section>

      {/* Preferences */}
      <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm font-medium text-[var(--ink)]">{s.language}</span>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--line)]">
            {([
              { id: 'bn', label: 'বাংলা' },
              { id: 'en', label: 'English' },
              { id: 'hi', label: 'हिन्दी' },
            ] as Array<{ id: Language; label: string }>).map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onUpdateSettings({ language: lang.id })}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  settings.language === lang.id
                    ? 'bg-[var(--surface)] text-[var(--ink)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
          <span className="text-sm font-medium text-[var(--ink)]">{s.theme}</span>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--line)]">
            {([
              { id: 'light', label: s.light, Icon: Sun },
              { id: 'dark', label: s.dark, Icon: Moon },
            ] as Array<{ id: ThemeMode; label: string; Icon: typeof Sun }>).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ theme: id })}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  settings.theme === id
                    ? 'bg-[var(--surface)] text-[var(--ink)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
          <span className="text-sm font-medium text-[var(--ink)]">{s.defaultLens}</span>
          <select
            value={settings.defaultLens}
            aria-label={s.defaultLens}
            onChange={(e) => onUpdateSettings({ defaultLens: e.target.value as InterpretationLens })}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
          >
            <option value="modern">{UI_STRINGS[settings.language].result.lensLabels.modern}</option>
            <option value="advaita">{UI_STRINGS[settings.language].result.lensLabels.advaita}</option>
            <option value="bhakti">{UI_STRINGS[settings.language].result.lensLabels.bhakti}</option>
          </select>
        </div>
      </section>

      {/* Corpus Verification Metadata */}
      <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[var(--sage)]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[var(--ink)]">{s.corpusTitle}</h2>
        </div>
        <dl className="divide-y divide-[var(--line)] text-sm">
          <div className="py-2.5 flex items-center justify-between">
            <dt className="text-[var(--ink-muted)]">{s.editionLabel}</dt>
            <dd className="font-mono-tabular text-[var(--ink)]">
              {settings.language === 'bn'
                ? `৭০০-শ্লোকের সংস্করণ (${EDITION_TOTAL_VERSES})`
                : settings.language === 'hi'
                  ? `700-श्लोक संस्करण (${EDITION_TOTAL_VERSES})`
                  : `Standard ${EDITION_TOTAL_VERSES}-Verse Edition`}
            </dd>
          </div>
          <div className="py-2.5 flex items-center justify-between">
            <dt className="text-[var(--ink-muted)]">{s.verifiedLabel}</dt>
            <dd className="font-mono-tabular text-[var(--ink)]">{integrity.totalPublished}</dd>
          </div>
          <div className="py-2.5 flex items-center justify-between">
            <dt className="text-[var(--ink-muted)]">
              {settings.language === 'bn'
                ? 'যাচাই অবস্থা'
                : settings.language === 'hi'
                  ? 'प्रमाणन स्थिति'
                  : 'Verification status'}
            </dt>
            <dd className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sage)]">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {s.integrityOk}
            </dd>
          </div>
          {contentReportCount > 0 && (
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[var(--ink-muted)]">
                {settings.language === 'bn'
                  ? 'সংরক্ষিত মতামত'
                  : settings.language === 'hi'
                    ? 'सहेजे गए सुझाव'
                    : 'Saved review notes'}
              </dt>
              <dd className="font-mono-tabular text-[var(--ink)]">{contentReportCount}</dd>
            </div>
          )}
        </dl>
      </section>

      {/* Local Data & PWA Install */}
      <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[var(--ink)]">{s.dataTitle}</h2>
          <span className="text-xs text-[var(--sage)]">{s.offlineReady}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            {s.exportBtn}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportChange}
            className="hidden"
            aria-label={s.importBtn}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            {s.importBtn}
          </button>

          <PWAInstallButton language={settings.language} />

          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] text-sm font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              {s.deleteAllBtn}
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onDeleteAllData();
                  void clearAppCachesAsync();
                  setConfirmingDelete(false);
                  setDeletedBanner(true);
                  window.setTimeout(() => setDeletedBanner(false), 4500);
                }}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium cursor-pointer"
              >
                {s.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--line)] text-sm text-[var(--ink)] cursor-pointer"
              >
                {s.cancel}
              </button>
            </div>
          )}
        </div>

        {importStatus === 'ok' && (
          <p role="status" className="text-xs text-[var(--sage)]">
            {s.importSuccess}
          </p>
        )}
        {importStatus === 'error' && (
          <p role="alert" className="text-xs text-[var(--accent)]">
            {s.importError}
          </p>
        )}
        {deletedBanner && (
          <p role="status" className="text-xs text-[var(--sage)]">
            {s.deletedMsg}{' '}
            {settings.language === 'bn'
              ? '(আগে পাঠানো কোনো বেনামি মতামত এর বাইরে আলাদা থাকে।)'
              : settings.language === 'hi'
                ? '(पहले भेजे गए किसी गुमनाम सुझाव को इससे अलग रखा जाता है।)'
                : '(Any anonymous feedback sent earlier is stored separately from this device.)'}
          </p>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-xs leading-relaxed text-[var(--ink-faint)]">{s.disclaimer}</p>
        <button
          type="button"
          onClick={() => setShowTermsModal(true)}
          className="text-xs font-medium text-[var(--accent)] underline underline-offset-4 cursor-pointer shrink-0"
        >
          {settings.language === 'bn'
            ? 'নিরাপত্তা ও সীমাবদ্ধতা'
            : settings.language === 'hi'
              ? 'सुरक्षा व सीमाएँ'
              : 'Safety & Boundaries'}
        </button>
      </div>
      {showTermsModal && (
        <TermsSafetyModal language={settings.language} onClose={() => setShowTermsModal(false)} />
      )}
    </div>
  );
}
