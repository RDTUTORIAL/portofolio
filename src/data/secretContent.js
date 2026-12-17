export const SECRET_IDS = {
  CORRIDOR_COFFEE: 'corridor_coffee',
  CORRIDOR_FRAME: 'corridor_frame',
  CORRIDOR_404: 'corridor_404',
  ABOUT_AIRPLANE: 'about_airplane',
  ABOUT_AVATAR: 'about_avatar',
  ABOUT_IOT: 'about_iot',
  STUDIO_TERMINAL: 'studio_terminal',
};

export const SECRET_UNLOCK_TARGET = 5;

export const SECRET_CONTENT = {
  [SECRET_IDS.CORRIDOR_COFFEE]: {
    id: SECRET_IDS.CORRIDOR_COFFEE,
    title: 'After Hours',
    shortLabel: 'Coffee clue',
    line: 'The habit started early: learning to code in grade 6, then staying curious long enough for it to become real work.',
  },
  [SECRET_IDS.CORRIDOR_FRAME]: {
    id: SECRET_IDS.CORRIDOR_FRAME,
    title: 'Private Drafts',
    shortLabel: 'Hidden frame',
    line: 'Many early projects stayed private: experiments, freelance attempts, and rough systems that still shaped how Danis builds.',
  },
  [SECRET_IDS.CORRIDOR_404]: {
    id: SECRET_IDS.CORRIDOR_404,
    title: 'Unfinished Experiments',
    shortLabel: '404 door',
    line: 'Not every experiment shipped, but the unfinished ones trained the debugging instincts.',
  },
  [SECRET_IDS.ABOUT_AIRPLANE]: {
    id: SECRET_IDS.ABOUT_AIRPLANE,
    title: 'Paper Pilot',
    shortLabel: 'Airplane memory',
    line: 'From Badung to broader technology fields, curiosity kept pulling the story forward.',
  },
  [SECRET_IDS.ABOUT_AVATAR]: {
    id: SECRET_IDS.ABOUT_AVATAR,
    title: 'Window Signal',
    shortLabel: 'Avatar wink',
    line: 'The playful surface hides a serious pattern: build, test, fix, repeat.',
  },
  [SECRET_IDS.ABOUT_IOT]: {
    id: SECRET_IDS.ABOUT_IOT,
    title: 'Beyond the Web',
    shortLabel: 'IoT artifact',
    line: 'Web is the core, but Arduino, ESP, Raspberry Pi, and connected devices keep the learning physical.',
  },
  [SECRET_IDS.STUDIO_TERMINAL]: {
    id: SECRET_IDS.STUDIO_TERMINAL,
    title: 'Builder Mode',
    shortLabel: 'Hidden terminal',
    line: 'SMK turned exploration into delivery: client sites, real systems, brand work, and production-level responsibility.',
  },
};

export function validDiscoveries(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(id => typeof id === 'string' && Object.hasOwn(SECRET_CONTENT, id)))];
}
