import { hashString } from './utils';
import type { DailyDilemma } from './types';

export const DILEMMAS: DailyDilemma[] = [
  {
    id: 'dil_office_credit',
    dateKey: '',
    title: { en: 'The stolen credit', bn: 'কেড়ে নেওয়া কৃতিত্ব' },
    scenario: {
      en: 'Your teammate presents your idea as their own in front of leadership. The room applauds. You have 30 seconds to respond.',
      bn: 'লিডারশিপের সামনে তোমার সহকর্মী তোমার ধারণাটি নিজের বলে উপস্থাপন করল। ঘর হাততালি দিল। তোমার কাছে প্রতিক্রিয়া জানানোর ৩০ সেকেন্ড।',
    },
    choices: [
      {
        id: 'a',
        tone: 'reactive',
        text: { en: 'Correct them sharply in the meeting.', bn: 'মিটিংয়েই তীক্ষ্ণভাবে তাদের ভুল ধরো।' },
        consequence: {
          en: 'You win the fact and lose the room. The conflict becomes about you, not the work — and the team remembers the heat, not the idea.',
          bn: 'তথ্যে জিতলে, ঘর হারালে। বিতর্ক কাজটি নিয়ে নয়, তোমাকে নিয়ে হয়ে যায় — দল তাপ মনে রাখে, ধারণা নয়।',
        },
        shlokaId: '2.63',
      },
      {
        id: 'b',
        tone: 'dharmic',
        text: {
          en: 'Stay silent now, then speak privately with them and document your contribution.',
          bn: 'এখন চুপ থাকো, পরে একান্তে কথা বলো এবং নিজের অবদান লিখিতভাবে রাখো।',
        },
        consequence: {
          en: 'The idea eventually finds your name attached to the written record. Relationships stay workable, and the next presentation is yours.',
          bn: 'ধারণার সঙ্গে শেষে তোমার নাম লিপিবদ্ধ থাকে। সম্পর্ক ব্যবহারযোগ্য থাকে, পরের উপস্থাপনা তোমার।',
        },
        shlokaId: '2.47',
      },
      {
        id: 'c',
        tone: 'neutral',
        text: { en: 'Say nothing at all, ever.', bn: 'কিছুই বলো না, কখনোই নয়।' },
        consequence: {
          en: 'Peace today, resentment tomorrow. Unspoken truth ferments into quiet withdrawal and self-blame.',
          bn: 'আজ শান্তি, কাল অসন্তোষ। না বলা সত্য নীরব প্রত্যাহার ও আত্মগ্লানিতে পরিণত হয়।',
        },
        shlokaId: '6.5',
      },
    ],
  },
  {
    id: 'dil_burnout_offer',
    dateKey: '',
    title: { en: 'The golden cage', bn: 'সোনার খাঁচা' },
    scenario: {
      en: 'You are offered a promotion with double the salary but 70-hour weeks, in a role you find hollow. Your health is already fraying.',
      bn: 'দ্বিগুণ বেতনে পদোন্নতির প্রস্তাব, কিন্তু সপ্তাহে ৭০ ঘণ্টা, আর ভূমিকাটি তোমার কাছে শূন্য মনে হয়। স্বাস্থ্য ইতিমধ্যেই ক্ষয়ে যাচ্ছে।',
    },
    choices: [
      {
        id: 'a',
        tone: 'neutral',
        text: { en: 'Accept immediately — money solves everything.', bn: 'সঙ্গে সঙ্গে গ্রহণ করো — টাকাই সব সমাধান করে।' },
        consequence: {
          en: 'The salary arrives; so does the insomnia. Six months later you are negotiating exit terms from a hospital bed of burnout.',
          bn: 'বেতন আসে; অনিদ্রাও আসে। ছয় মাস পরে অবসাদে ভেঙে পড়ে ছুটি ও চুক্তি নিয়ে দরকষাকষি করছ।',
        },
        shlokaId: '16.21',
      },
      {
        id: 'b',
        tone: 'dharmic',
        text: {
          en: 'Ask for the scope to be restructured, and be willing to decline if health is the hidden price.',
          bn: 'কাজের পরিধি পুনর্গঠনের প্রস্তাব দাও, আর স্বাস্থ্যই যদি লুকানো দাম হয় তবে না বলার জন্য প্রস্তুত থাকো।',
        },
        consequence: {
          en: 'You learn the offer was negotiable. Either a sustainable version appears, or you walk away clearer about what you refuse to trade.',
          bn: 'জানা যায় প্রস্তাবটি আলোচনাযোগ্য ছিল। হয় টেকসই সংস্করণ আসে, নয়তো কী বিনিময় করবে না—তা স্পষ্ট হয়ে ওঠে।',
        },
        shlokaId: '3.35',
      },
      {
        id: 'c',
        tone: 'reactive',
        text: { en: 'Ghost the recruiter and avoid the conversation.', bn: 'রিক্রুটারকে এড়িয়ে যাও এবং কথোপকথন এড়াও।' },
        consequence: {
          en: 'The decision is made for you by avoidance. The offer lapses, and so does the chance to ask for better terms.',
          bn: 'এড়ানোর মাধ্যমেই সিদ্ধান্ত হয়ে যায়। প্রস্তাব শেষ হয়, আর ভালো শর্ত চাওয়ার সুযোগও।',
        },
        shlokaId: '2.62',
      },
    ],
  },
  {
    id: 'dil_family_expectation',
    dateKey: '',
    title: { en: 'The borrowed life', bn: 'ধার করা জীবন' },
    scenario: {
      en: 'Your family has planned your career and marriage. You love them, but the plan is not yours. They will be hurt if you say so.',
      bn: 'পরিবার তোমার ক্যারিয়ার ও বিয়ের পরিকল্পনা করেছে। তুমি তাদের ভালোবাসো, কিন্তু পরিকল্পনাটি তোমার নয়। বললে তারা আঘাত পাবে।',
    },
    choices: [
      {
        id: 'a',
        tone: 'dharmic',
        text: {
          en: 'Speak your truth with respect, and take full responsibility for your own path.',
          bn: 'সম্মানের সঙ্গে নিজের সত্য বলো, আর নিজের পথের সম্পূর্ণ দায়িত্ব নাও।',
        },
        consequence: {
          en: 'There is hurt, then honesty. Over time your family respects you more, because they see you carrying your own life with dignity.',
          bn: 'প্রথমে আঘাত, তারপর সততা। সময়ের সঙ্গে পরিবার আরও সম্মান করে, কারণ তারা দেখে তুমি মর্যাদার সঙ্গে নিজের জীবন বহন করছ।',
        },
        shlokaId: '18.47',
      },
      {
        id: 'b',
        tone: 'reactive',
        text: { en: 'Rebel loudly and cut contact.', bn: 'জোরে বিদ্রোহ করো এবং সম্পর্ক ছিন্ন করো।' },
        consequence: {
          en: 'Freedom at first, then grief. You severed the relationship to win the argument, and both were unnecessary.',
          bn: 'প্রথমে স্বাধীনতা, পরে শোক। তর্ক জিততে সম্পর্ক কেটে ফেললে, অথচ দুটোরই দরকার ছিল না।',
        },
        shlokaId: '12.13',
      },
      {
        id: 'c',
        tone: 'neutral',
        text: { en: 'Comply for now and resent it quietly.', bn: 'এখন মেনে নাও, আর চুপচাপ বিরক্তি পুষে রাখো।' },
        consequence: {
          en: 'The borrowed life is paid for in resentment. Ten years pass; the anger lands on the people you were protecting.',
          bn: 'ধার করা জীবনের দাম অসন্তোষ। দশ বছর কেটে যায়; রাগ গিয়ে পড়ে যাদের বাঁচাতে চেয়েছিলে তাদেরই উপর।',
        },
        shlokaId: '3.35',
      },
    ],
  },
  {
    id: 'dil_gossip_group',
    dateKey: '',
    title: { en: 'The group chat', bn: 'গ্রুপ চ্যাট' },
    scenario: {
      en: 'Friends are mocking a mutual friend in a group chat. You have the perfect comeback ready, and they expect you to use it.',
      bn: 'বন্ধুরা গ্রুপ চ্যাটে একজন সাধারণ বন্ধুকে উপহাস করছে। তোমার কাছে নিখুঁত জবাব তৈরি আছে, আর তারা সেটাই আশা করছে।',
    },
    choices: [
      {
        id: 'a',
        tone: 'reactive',
        text: { en: 'Send the joke — everyone is laughing.', bn: 'ঠাট্টাটি পাঠাও — সবাই হাসছে।' },
        consequence: {
          en: 'You gain a laugh and lose a little of your name. The screenshot outlives the joke.',
          bn: 'একটি হাসি পাও, অল্প নিজের নাম হারাও। স্ক্রিনশট হাসির চেয়ে বেশি দিন থাকে।',
        },
        shlokaId: '12.13',
      },
      {
        id: 'b',
        tone: 'dharmic',
        text: { en: 'Say: “Not this one.” Then change the topic or leave the chat.', bn: 'বলো: “এটা নয়।” তারপর বিষয় বদলাও বা চ্যাট ছাড়ো।' },
        consequence: {
          en: 'The mood cools in ten seconds. One quiet boundary shifts what the whole group thinks is allowed.',
          bn: 'দশ সেকেন্ডেই পরিবেশ ঠান্ডা হয়। একটি নীরব সীমা পুরো দলের অনুমোদিত আচরণ বদলে দেয়।',
        },
        shlokaId: '2.56',
      },
      {
        id: 'c',
        tone: 'neutral',
        text: { en: 'Stay silent and read it all.', bn: 'চুপ থাকো আর সব পড়ো।' },
        consequence: {
          en: 'Neutrality reads as consent. The mocked friend notices you were there and said nothing.',
          bn: 'নিরপেক্ষতা সম্মতি হিসেবে ধরা পড়ে। উপহাসিত বন্ধু খেয়াল করে তুমি ছিলে, অথচ কিছু বলনি।',
        },
        shlokaId: '16.21',
      },
    ],
  },
  {
    id: 'dil_failure_at_work',
    dateKey: '',
    title: { en: 'The failed launch', bn: 'ব্যর্থ উৎক্ষেপণ' },
    scenario: {
      en: 'A project you led failed publicly. You can blame a teammate’s delay, or the market, or yourself — and you must speak before noon.',
      bn: 'তুমি নেতৃত্ব দেওয়া একটি প্রকল্প প্রকাশ্যে ব্যর্থ হয়েছে। তুমি সহকর্মীর দেরি, বাজার বা নিজেকে দোষ দিতে পারো — আর দুপুরের আগেই কথা বলতে হবে।',
    },
    choices: [
      {
        id: 'a',
        tone: 'dharmic',
        text: { en: 'Own your part, name the lesson, and propose the fix.', bn: 'নিজের অংশ স্বীকার করো, শিক্ষাটি নাম দাও, আর সমাধানের প্রস্তাব দাও।' },
        consequence: {
          en: 'Credibility survives failure. The team now trusts you with the next attempt because you did not steal certainty from it.',
          bn: 'ব্যর্থতার পরেও বিশ্বাসযোগ্যতা টিকে যায়। দল পরের চেষ্টা তোমাকে দেয়, কারণ তুমি অনিশ্চয়তা লুকাওনি।',
        },
        shlokaId: '2.47',
      },
      {
        id: 'b',
        tone: 'reactive',
        text: { en: 'Blame the teammate to protect your record.', bn: 'নিজের রেকর্ড বাঁচাতে সহকর্মীকে দোষ দাও।' },
        consequence: {
          en: 'You survive the meeting and lose the team. Every future collaboration comes with a guard up.',
          bn: 'মিটিং পার হও, দল হারাও। প্রতিটি ভবিষ্যৎ সহযোগিতা সতর্কতার প্রাচীর নিয়ে আসে।',
        },
        shlokaId: '2.63',
      },
      {
        id: 'c',
        tone: 'neutral',
        text: { en: 'Collapse into self-blame and apologize for everything.', bn: 'আত্মগ্লানিতে ভেঙে পড়ো আর সব কিছুর জন্য ক্ষমা চাও।' },
        consequence: {
          en: 'The team cannot tell what actually went wrong, so the error repeats. You have confused feeling responsible with being useful.',
          bn: 'দল বুঝতে পারে না আসলে কী ভুল হয়েছে, তাই ভুলটির পুনরাবৃত্তি হয়। দায়িত্ববোধ আর উপকারিতা গুলিয়ে ফেলেছ।',
        },
        shlokaId: '6.5',
      },
    ],
  },
];

/** Deterministic daily pick — same all day, changes at local midnight. */
export function getDilemmaForDate(date = new Date()): DailyDilemma {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  const idx = hashString(key) % DILEMMAS.length;
  const d = DILEMMAS[idx];
  return {
    ...d,
    dateKey: `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, '0')}-${`${date.getDate()}`.padStart(2, '0')}`,
  };
}