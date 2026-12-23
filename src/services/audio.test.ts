import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AMBIENCE_VOLUME,
  MAX_AMBIENCE_VOLUME,
  AMBIENCE_AUDIO_MANIFEST,
  buildExpectedAmbiencePath,
  clampAmbienceVolume,
  computeEffectiveAmbienceGain,
  getAmbienceAudioUrl,
  registerAmbienceAudio,
} from './ambience';
import {
  SHLOKA_TO_MEANING_PAUSE_MS,
  STUDIO_AUDIO_MANIFEST,
  STUDIO_AUDIO_META,
  buildExpectedStudioPath,
  buildProsodySegments,
  buildVedicQueue,
  getProsodyVoiceParams,
  getStudioAudioUrl,
  initStudioAudioManifest,
  registerStudioAudio,
  registerStudioAudioEntry,
  selectBestVoice,
  splitSpokenWords,
} from './audio';
import { GENERATED_STUDIO_AUDIO } from '../data/studioAudioManifest';
import { parseAudioObjectParams } from '../../worker/src/validation';

test('buildProsodySegments splits Sanskrit shlokas in calm chhanda meter pauses (450ms / 850ms)', () => {
  const shloka = 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥';
  const segments = buildProsodySegments(shloka, 'sa');
  assert.equal(segments.length, 2);
  assert.equal(segments[0].pauseAfterMs, 450);
  assert.equal(segments[1].pauseAfterMs, 0);

  const allWords = splitSpokenWords(shloka);
  assert.equal(segments[0].startWordIndex, 0);
  assert.equal(segments[segments.length - 1].endWordIndex, allWords.length - 1);
  assert.equal(segments[1].startWordIndex, segments[0].endWordIndex + 1);
});

test('buildVedicQueue inserts 700ms contemplative pause between Sanskrit shloka and meaning', () => {
  const sa = 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥';
  const meaning = 'You have a right to action alone, never to its fruits. Stay steady in effort.';
  const q = buildVedicQueue(sa, meaning, 'en');

  assert.equal(q.sanskritSegments.length, 2);
  assert.equal(q.meaningSegments.length, 3);
  assert.equal(q.combined[0].phase, 'sanskrit');
  assert.equal(q.combined[1].phase, 'sanskrit');
  assert.equal(q.combined[1].segment.pauseAfterMs, SHLOKA_TO_MEANING_PAUSE_MS);
  assert.equal(SHLOKA_TO_MEANING_PAUSE_MS, 700);
  assert.equal(q.combined[2].phase, 'meaning');
  assert.equal(q.combined[2].lang, 'en');
});

test('buildProsodySegments splits EN/BN/HI text into thought clauses with complete word alignment', () => {
  const samples: Array<{ lang: 'en' | 'bn' | 'hi'; text: string }> = [
    {
      lang: 'en',
      text: 'You have the right to perform your duty, but never to the fruits of action. Stay steady in effort.',
    },
    {
      lang: 'bn',
      text: 'কর্মের উপরই তোমার অধিকার, কিন্তু ফলের উপর কখনো নয়। শান্ত মনে নিজের কর্তব্য করে যাও।',
    },
    {
      lang: 'hi',
      text: 'कर्म करने में ही तुम्हारा अधिकार है, फल में कभी नहीं। शांत मन से अपना कर्तव्य निभाओ।',
    },
  ];

  for (const sample of samples) {
    const segs = buildProsodySegments(sample.text, sample.lang);
    assert.ok(segs.length >= 2, `Expected multiple prosody segments for ${sample.lang}`);
    const totalWords = splitSpokenWords(sample.text).length;
    assert.equal(segs[0].startWordIndex, 0);
    assert.equal(segs[segs.length - 1].endWordIndex, totalWords - 1);
    for (let i = 1; i < segs.length; i++) {
      assert.equal(segs[i].startWordIndex, segs[i - 1].endWordIndex + 1);
    }
    const sentenceEnd = segs.find((s) => s.isSentenceEnd && s.pauseAfterMs > 0);
    assert.ok(sentenceEnd, `Expected sentence-end pause for ${sample.lang}`);
    assert.ok(sentenceEnd.pauseAfterMs >= 450 && sentenceEnd.pauseAfterMs <= 650);
  }
});

test('selectBestVoice prioritizes neural/natural voices over robotic or compact voices', () => {
  const voices = [
    { name: 'espeak Hindi', lang: 'hi-IN', localService: true },
    { name: 'Lekha Compact', lang: 'hi-IN', localService: true },
    { name: 'Microsoft Swara Online (Natural) - Hindi (India)', lang: 'hi-IN', localService: false },
    { name: 'Google US English', lang: 'en-US', localService: false },
    { name: 'Microsoft Neerja Online (Natural) - English (India)', lang: 'en-IN', localService: false },
    { name: 'espeak Bengali', lang: 'bn-BD', localService: true },
    { name: 'Microsoft Nabanita Online (Natural) - Bengali (Bangladesh)', lang: 'bn-BD', localService: false },
  ];

  assert.equal(selectBestVoice(voices, 'hi')?.name, 'Microsoft Swara Online (Natural) - Hindi (India)');
  assert.equal(selectBestVoice(voices, 'en')?.name, 'Microsoft Neerja Online (Natural) - English (India)');
  assert.equal(selectBestVoice(voices, 'bn')?.name, 'Microsoft Nabanita Online (Natural) - Bengali (Bangladesh)');
  assert.equal(selectBestVoice(voices, 'sa')?.name, 'Microsoft Swara Online (Natural) - Hindi (India)');
});

test('selectBestVoice follows complete fallback chain and never returns null when voices exist', () => {
  // Sanskrit: sa-IN -> hi-IN -> en-IN -> Google voice -> default system voice
  assert.equal(
    selectBestVoice(
      [
        { name: 'System Default', lang: 'fr-FR', default: true },
        { name: 'Google Deutsch', lang: 'de-DE' },
      ],
      'sa',
    )?.name,
    'Google Deutsch',
  );
  assert.equal(
    selectBestVoice([{ name: 'System Default', lang: 'fr-FR', default: true }], 'sa')?.name,
    'System Default',
  );
  // Bangla: bn-BD -> bn-IN -> hi-IN -> default system voice
  assert.equal(
    selectBestVoice(
      [
        { name: 'System Default', lang: 'en-US', default: true },
        { name: 'Hindi Voice', lang: 'hi-IN' },
      ],
      'bn',
    )?.name,
    'Hindi Voice',
  );
  // Hindi: hi-IN -> en-IN -> default system voice
  assert.equal(
    selectBestVoice(
      [
        { name: 'System Default', lang: 'de-DE', default: true },
        { name: 'Indian English', lang: 'en-IN' },
      ],
      'hi',
    )?.name,
    'Indian English',
  );
  // English: en-IN -> en-US -> en-GB -> default system voice
  assert.equal(
    selectBestVoice(
      [
        { name: 'UK English', lang: 'en-GB' },
        { name: 'US English', lang: 'en-US' },
      ],
      'en',
    )?.name,
    'US English',
  );
  assert.equal(
    selectBestVoice([{ name: 'Fallback Default', lang: 'ja-JP', default: true }], 'en')?.name,
    'Fallback Default',
  );
  assert.equal(selectBestVoice([], 'en'), null);
});

test('getProsodyVoiceParams enforces grounded Vedic meter defaults for Sanskrit (0.76-0.82 rate, 0.90-0.94 pitch)', () => {
  const sa = getProsodyVoiceParams('sa', 1, 'warm');
  assert.ok(sa.rate >= 0.76 && sa.rate <= 0.82, `Expected Sanskrit rate in 0.76-0.82, got ${sa.rate}`);
  assert.ok(sa.pitch >= 0.9 && sa.pitch <= 0.94, `Expected Sanskrit pitch in 0.90-0.94, got ${sa.pitch}`);

  const slow = getProsodyVoiceParams('bn', 0.75, 'contemplative');
  assert.ok(slow.pauseScale > 1);
});

test('studio audio manifest returns null when unregistered and exact path when registered', () => {
  assert.equal(getStudioAudioUrl('BG-99.99', 'en'), null);
  assert.equal(buildExpectedStudioPath(2, 47, 'sa'), '/audio/sa/2-47.mp3');

  registerStudioAudio('BG-2.47', 'sa', '/audio/sa/2-47.mp3');
  assert.equal(getStudioAudioUrl('BG-2.47', 'sa'), '/audio/sa/2-47.mp3');
  delete STUDIO_AUDIO_MANIFEST['sa:BG-2.47'];
});

test('ambience engine keeps safe soft default volume and auto-ducks smoothly under recitation', () => {
  assert.ok(DEFAULT_AMBIENCE_VOLUME >= 0.18 && DEFAULT_AMBIENCE_VOLUME <= 0.25);
  assert.equal(clampAmbienceVolume(1.5), MAX_AMBIENCE_VOLUME);
  assert.equal(clampAmbienceVolume(-0.2), 0);

  const full = computeEffectiveAmbienceGain(0.22, false);
  const ducked = computeEffectiveAmbienceGain(0.22, true);
  assert.equal(full, 0.22);
  assert.ok(ducked > 0 && ducked < full);

  assert.equal(getAmbienceAudioUrl('silent'), null);
  assert.equal(buildExpectedAmbiencePath('tanpura'), '/audio/ambience/tanpura.mp3');
  registerAmbienceAudio('tanpura', '/audio/ambience/tanpura.mp3');
  assert.equal(getAmbienceAudioUrl('tanpura'), '/audio/ambience/tanpura.mp3');
  delete AMBIENCE_AUDIO_MANIFEST.tanpura;
});

test('studio audio manifest entries resolve R2 API URLs when configured and null when offline', () => {
  registerStudioAudioEntry({
    key: 'bn:BG-2.47',
    verseId: 'BG-2.47',
    lang: 'bn',
    path: '/audio/bn/2-47.mp3',
    durationMs: 12400,
    saEndRatio: 0.42,
    hasCombinedShloka: true,
  });

  assert.equal(getStudioAudioUrl('BG-2.47', 'bn', null), null);
  assert.equal(
    getStudioAudioUrl('BG-2.47', 'bn', 'https://gitaclarity-api.uttombarmon45.workers.dev'),
    'https://gitaclarity-api.uttombarmon45.workers.dev/api/v1/audio/bn/2-47.mp3',
  );
  assert.equal(STUDIO_AUDIO_META['bn:BG-2.47'].hasCombinedShloka, true);

  delete STUDIO_AUDIO_MANIFEST['bn:BG-2.47'];
  delete STUDIO_AUDIO_META['bn:BG-2.47'];
  initStudioAudioManifest(GENERATED_STUDIO_AUDIO);
  assert.equal(GENERATED_STUDIO_AUDIO.length, 120);
});

test('worker parseAudioObjectParams strictly validates language and canonical chapter/verse bounds', () => {
  assert.deepEqual(parseAudioObjectParams('bn', '2-47.mp3'), {
    lang: 'bn',
    chapter: 2,
    verse: 47,
    filename: '2-47.mp3',
    key: 'audio/bn/2-47.mp3',
  });
  assert.deepEqual(parseAudioObjectParams('sa', '18-66.mp3')?.key, 'audio/sa/18-66.mp3');
  assert.deepEqual(parseAudioObjectParams('bn', 'BG-2.47.mp3')?.key, 'audio/bn/2-47.mp3');
  assert.equal(parseAudioObjectParams('bn', 'BG-19.1.mp3'), null);
  assert.equal(parseAudioObjectParams('fr', '2-47.mp3'), null);
  assert.equal(parseAudioObjectParams('en', '19-1.mp3'), null);
  assert.equal(parseAudioObjectParams('hi', '2-99.mp3'), null);
  assert.equal(parseAudioObjectParams('bn', '../2-47.mp3'), null);
  assert.equal(parseAudioObjectParams('bn', '2-47.wav'), null);
});
