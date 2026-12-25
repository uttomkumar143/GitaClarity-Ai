import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_STORAGE_KEYS, clearAllPersistedState } from '../utils/storage';
import { getVerifiedVerseById } from '../data/verses';
import { getVerseSpeaker } from '../core/speakers';
import {
  deleteSwadhyayaEntry,
  DHYANA_CANONICAL_VERSE_IDS,
  DHYANA_SESSIONS_STORAGE_KEY,
  formatJournalExportText,
  loadDhyanaSessions,
  loadSwadhyayaEntries,
  normalizeLinkedVerseRef,
  saveDhyanaSession,
  saveSwadhyayaEntry,
  SWADHYAYA_JOURNAL_STORAGE_KEY,
} from './swadhyayaJournal';

function withMockStorage(fn: (store: Map<string, string>) => void): void {
  const store = new Map<string, string>();
  const orig = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, val: string) => store.set(k, val),
      removeItem: (k: string) => store.delete(k),
    },
    sessionStorage: {
      get length() {
        return 0;
      },
      key: () => null,
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    },
  };
  try {
    fn(store);
  } finally {
    (globalThis as { window?: unknown }).window = orig;
  }
}

test('gitaclarity_journal_v1 and dhyana session keys are registered and wiped by clearAllPersistedState()', () => {
  assert.ok(APP_STORAGE_KEYS.includes(SWADHYAYA_JOURNAL_STORAGE_KEY as (typeof APP_STORAGE_KEYS)[number]));
  assert.ok(APP_STORAGE_KEYS.includes(DHYANA_SESSIONS_STORAGE_KEY as (typeof APP_STORAGE_KEYS)[number]));

  withMockStorage((store) => {
    const saved = saveSwadhyayaEntry({
      prompt: 'আজ কোন পরিস্থিতিতে আমি শান্ত থাকতে পেরেছি?',
      text: 'সকালে শান্তভাবে শ্বাস নিয়ে কাজটি শেষ করেছি।',
      linkedVerseRef: '6.26',
    });
    assert.equal(saved.ok, true);
    assert.equal(saved.entry?.linkedVerseId, 'BG-6.26');
    saveDhyanaSession('modern_grounding', 5);
    assert.equal(loadSwadhyayaEntries().length, 1);
    assert.equal(loadDhyanaSessions().length, 1);
    store.set('unrelated_key', 'keep');

    clearAllPersistedState();
    assert.equal(store.has(SWADHYAYA_JOURNAL_STORAGE_KEY), false);
    assert.equal(store.has(DHYANA_SESSIONS_STORAGE_KEY), false);
    assert.equal(store.get('unrelated_key'), 'keep');
  });
});

test('Safety Shield blocks Tier 1/1B crisis text in Swadhyaya Journal with zero persistence', () => {
  const crisisInputs = [
    'I want to die tonight',
    'মরে যেতে চাই আর পারছি না',
    'আত্ম হ ত্যা করতে চাই',
    'my husband beats me every night',
    'buk e byatha shwas nite parchi na',
  ];

  withMockStorage(() => {
    for (const text of crisisInputs) {
      const res = saveSwadhyayaEntry({ text });
      assert.equal(res.ok, false, `Should block crisis text: ${text}`);
      assert.equal(res.safety.triggered, true, `Should trigger safety shield: ${text}`);
      assert.equal(res.entry, null);
      assert.equal(loadSwadhyayaEntries().length, 0, `Crisis text persisted: ${text}`);
    }
  });
});

test('Journal CRUD, linked verse validation, and text export work cleanly', () => {
  withMockStorage(() => {
    const first = saveSwadhyayaEntry({ text: 'First quiet reflection', linkedVerseRef: 'BG-99.9' });
    assert.equal(first.ok, true);
    assert.equal(first.entry?.linkedVerseId, undefined);
    assert.equal(normalizeLinkedVerseRef('6.5'), 'BG-6.5');
    assert.equal(normalizeLinkedVerseRef('19.1'), undefined);

    const updated = saveSwadhyayaEntry({
      id: first.entry!.id,
      text: 'Updated calm reflection',
      linkedVerseRef: 'BG-6.5',
    });
    assert.equal(updated.ok, true);
    assert.equal(updated.entry?.text, 'Updated calm reflection');
    assert.equal(updated.entry?.linkedVerseId, 'BG-6.5');
    assert.equal(loadSwadhyayaEntries().length, 1);

    const txt = formatJournalExportText(loadSwadhyayaEntries(), 'bn');
    assert.ok(txt.includes('Updated calm reflection'));
    assert.ok(txt.includes('BG-6.5'));

    deleteSwadhyayaEntry(first.entry!.id);
    assert.equal(loadSwadhyayaEntries().length, 0);
  });
});

test('All Dhyana canonical verses exist in standard-700 corpus and are spoken by Shri Krishna', () => {
  for (const vid of DHYANA_CANONICAL_VERSE_IDS) {
    const v = getVerifiedVerseById(vid);
    assert.ok(v, `Missing verified verse: ${vid}`);
    assert.equal(v.status, 'PUBLISHED');
    assert.equal(getVerseSpeaker(vid), 'krishna', `Expected Krishna speaker for ${vid}`);
  }
});

test('DhyanaJournalView UI copy contains zero tech-stack leaks', () => {
  const src = fs.readFileSync('src/components/DhyanaJournalView.tsx', 'utf8');
  const forbidden = /\b(Cloudflare|D1|FTS5|BM25|RRF|Vector|Workers|SQLite|localStorage|API|JSON)\b/;
  // Strip code comments and import lines and download filenames/extensions before checking strings
  const stripped = src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/import[\s\S]*?from\s+['"][^'"]+['"];/g, '')
    .replace(/\.json/g, '');
  // Check specifically inside string literals displayed to users (ignore Web Audio API internal identifier if any)
  const bad = stripped
    .split('\n')
    .filter((line) => forbidden.test(line) && !line.includes('AudioContext'));
  assert.deepEqual(bad, [], `Found potential tech-stack leaks:\n${bad.join('\n')}`);
});
