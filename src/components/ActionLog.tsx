import { useState } from 'react';
import { CheckCircle2, Circle, Download, Plus, Trash2 } from 'lucide-react';
import { getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import { sanitizeUserText } from '../utils/matcher';
import { evaluateSafetyGate } from '../utils/safetyGate';
import { SafetyGate } from './SafetyGate';
import type { ActionTask, Language, SafetyResult } from '../types/gita';

interface ActionLogProps {
  language: Language;
  tasks: ActionTask[];
  onAddTask: (task: ActionTask) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onSaveCheckIn: (id: string, note: string) => void;
  onOpenVerse: (verseId: string) => void;
}

export function ActionLog({
  language,
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSaveCheckIn,
  onOpenVerse,
}: ActionLogProps) {
  const s = UI_STRINGS[language].actions;
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all');
  const [draftTitle, setDraftTitle] = useState('');
  const defaultDuration = language === 'bn' ? '১০ মি.' : language === 'hi' ? '10 मि.' : '10 min';
  const [draftDuration, setDraftDuration] = useState('');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [safetyResult, setSafetyResult] = useState<SafetyResult | null>(null);

  const completedCount = tasks.filter((t) => t.completed).length;
  const percent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filtered = tasks.filter((t) => {
    if (filter === 'open') return !t.completed;
    if (filter === 'done') return t.completed;
    return true;
  });

  const priorityLabel = (p: ActionTask['priority']) => {
    if (language === 'bn') return p === 'high' ? 'উচ্চ' : p === 'medium' ? 'মাঝারি' : 'হালকা';
    if (language === 'hi') return p === 'high' ? 'उच्च' : p === 'medium' ? 'मध्यम' : 'सरल';
    return p;
  };

  const noteBtnLabel = language === 'bn' ? 'নোট' : language === 'hi' ? 'नोट' : 'Note';
  const exportLabel =
    language === 'bn' ? 'তালিকা সংরক্ষণ' : language === 'hi' ? 'सूची सहेजें' : 'Save list';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeUserText(draftTitle, 200);
    if (!clean) return;
    const gate = evaluateSafetyGate(clean);
    if (gate.triggered) {
      setSafetyResult(gate);
      setDraftTitle('');
      return;
    }
    onAddTask({
      id: `task-${Date.now()}`,
      title: clean,
      duration: sanitizeUserText(draftDuration, 24) || defaultDuration,
      priority: 'medium',
      completed: false,
      createdAt: new Date().toISOString(),
    });
    setDraftTitle('');
  };

  if (safetyResult?.triggered) {
    return (
      <SafetyGate
        language={language}
        safetyResult={safetyResult}
        onReturn={() => setSafetyResult(null)}
      />
    );
  }

  const handleExportText = () => {
    const lines = tasks.map(
      (t) => `[${t.completed ? 'x' : ' '}] ${t.title} (${t.duration})${t.checkInNote ? ` — ${t.checkInNote}` : ''}`
    );
    const blob = new Blob([lines.join('\n') || s.empty], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gitaclarity-actions.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const ringR = 32;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - percent / 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-gentle-rise">
      <header className="glass-cosmic rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
            {s.title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)]">{s.subtitle}</p>
        </div>

        {/* Animated Circular Completion Ring */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="relative w-20 h-20 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx={40}
                cy={40}
                r={ringR}
                fill="none"
                stroke="rgba(148,163,255,0.2)"
                strokeWidth={6}
              />
              <circle
                cx={40}
                cy={40}
                r={ringR}
                fill="none"
                stroke="#4ADE80"
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            </svg>
            <span className="absolute text-base font-mono-tabular font-bold text-[var(--ink)]">
              {percent}%
            </span>
          </div>
          <div className="text-xs font-mono-tabular text-[var(--ink-muted)] space-y-1">
            <p className="text-sm font-semibold text-[var(--ink)]">
              {completedCount} / {tasks.length}
            </p>
            <p>{s.completedLabel}</p>
          </div>
        </div>
      </header>

      {/* Add Task Form */}
      <form
        onSubmit={handleAdd}
        className="glass-cosmic rounded-2xl p-4 flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder={s.addPh}
          aria-label={s.addPh}
          className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
        />
        <input
          type="text"
          value={draftDuration}
          onChange={(e) => setDraftDuration(e.target.value)}
          placeholder={defaultDuration}
          aria-label={language === 'bn' ? 'সময়' : language === 'hi' ? 'अवधि' : 'Duration'}
          className="sm:w-28 min-h-[44px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm font-mono-tabular text-[var(--ink)]"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          {s.addBtn}
        </button>
      </form>

      {/* Filter Bar & Save List */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--line)]"
          role="tablist"
        >
          {(['all', 'open', 'done'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                filter === tab
                  ? 'bg-[var(--surface-solid)] text-[var(--ink)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {s[tab]}
            </button>
          ))}
        </div>

        {tasks.length > 0 && (
          <button
            type="button"
            onClick={handleExportText}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg border border-[var(--line)] text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {exportLabel}
          </button>
        )}
      </div>

      {/* Tasks List */}
      <section className="glass-cosmic rounded-2xl p-4 sm:p-6">
        {filtered.length === 0 ? (
          <p className="text-sm text-[var(--ink-faint)] py-6 text-center">{s.empty}</p>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {filtered.map((task) => {
              const verse = task.sourceVerseId ? getVerifiedVerseById(task.sourceVerseId) : undefined;
              return (
                <li key={task.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={task.title}
                      aria-pressed={task.completed}
                      className="mt-0.5 shrink-0 text-[var(--ink-muted)] hover:text-[var(--sage)] cursor-pointer min-w-[28px] min-h-[28px] flex items-center justify-center"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-[var(--sage)]" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p
                        className={`text-sm sm:text-base ${
                          task.completed ? 'line-through text-[var(--ink-faint)]' : 'text-[var(--ink)]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-faint)] font-mono-tabular">
                        <span>{task.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span>{priorityLabel(task.priority)}</span>
                        {verse && (
                          <>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => onOpenVerse(verse.id)}
                              className="text-[var(--accent)] hover:underline cursor-pointer"
                            >
                              {language === 'bn'
                                ? `গীতা ${verse.chapter}.${verse.verse}`
                                : language === 'hi'
                                  ? `गीता ${verse.chapter}.${verse.verse}`
                                  : `BG ${verse.chapter}.${verse.verse}`}
                            </button>
                          </>
                        )}
                      </div>
                      {task.checkInNote && (
                        <p className="text-xs italic text-[var(--ink-muted)] pt-1">
                          “{task.checkInNote}”
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveNoteId(activeNoteId === task.id ? null : task.id);
                          setNoteDraft(task.checkInNote || '');
                        }}
                        className="min-h-[34px] px-2.5 py-1 rounded-md text-xs text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                      >
                        {noteBtnLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`${language === 'bn' ? 'মুছুন' : language === 'hi' ? 'हटाएँ' : 'Delete'} ${task.title}`}
                        className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md text-[var(--ink-faint)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {activeNoteId === task.id && (
                    <div className="pl-10 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder={s.checkInPlaceholder}
                        className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-xs text-[var(--ink)]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const cleanNote = sanitizeUserText(noteDraft, 300);
                          if (cleanNote) {
                            const gate = evaluateSafetyGate(cleanNote);
                            if (gate.triggered) {
                              setSafetyResult(gate);
                              setNoteDraft('');
                              setActiveNoteId(null);
                              return;
                            }
                          }
                          onSaveCheckIn(task.id, cleanNote);
                          setActiveNoteId(null);
                        }}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        {s.saveNote}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
