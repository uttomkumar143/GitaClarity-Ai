import { FEELING_STARTERS } from '../data/starters';
import type { FeelingStarter, Language } from '../types/gita';

interface FeelingChipsProps {
  language: Language;
  selectedId?: string;
  onSelect: (starter: FeelingStarter) => void;
  compact?: boolean;
}

export function FeelingChips({ language, selectedId, onSelect, compact = false }: FeelingChipsProps) {
  return (
    <div
      className={`flex flex-wrap ${compact ? 'gap-2' : 'gap-2.5'}`}
      role="group"
      aria-label={
        language === 'bn'
          ? 'অনুভূতি ও বিষয়ের শুরু'
          : language === 'hi'
            ? 'भावना और विषय के विकल्प'
            : 'Feeling and topic starters'
      }
    >
      {FEELING_STARTERS.map((starter) => {
        const isActive = selectedId === starter.id;
        return (
          <button
            key={starter.id}
            type="button"
            onClick={() => onSelect(starter)}
            aria-pressed={isActive}
            className={`min-h-[40px] px-3.5 py-2 text-sm rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isActive
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] font-medium'
                : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50'
            }`}
          >
            {starter.label[language]}
          </button>
        );
      })}
    </div>
  );
}
