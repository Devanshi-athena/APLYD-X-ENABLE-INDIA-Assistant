import type { Routine } from '../types';

/**
 * DEMO ROUTINES (from the project deck: handwashing, brushing teeth,
 * getting ready for work). To be redrafted with educators and job coaches.
 * Tamil needs native-speaker review.
 */
const step = (id: string, en: string, ta: string, emoji: string, timerSeconds?: number) => ({
  id,
  text: { en, ta },
  emoji,
  ...(timerSeconds ? { timerSeconds } : {}),
});

export const routineTemplates: Routine[] = [
  {
    id: 'wash-hands',
    title: { en: 'Wash hands', ta: 'கை கழுவுதல்' },
    emoji: '🧼',
    source: 'template',
    updatedAt: 0,
    steps: [
      step('wet', 'Wet your hands', 'கைகளை நனைக்கவும்', '💧'),
      step('soap', 'Put soap on your hands', 'கைகளில் சோப்பு போடவும்', '🧴'),
      step('rub', 'Rub hands with soap', 'சோப்புடன் கைகளைத் தேய்க்கவும்', '👐', 20),
      step('rinse', 'Rinse with water', 'தண்ணீரில் கழுவவும்', '🚰'),
      step('dry', 'Dry your hands', 'கைகளைத் துடைக்கவும்', '🧻'),
    ],
  },
  {
    id: 'brush-teeth',
    title: { en: 'Brush teeth', ta: 'பல் துலக்குதல்' },
    emoji: '🪥',
    source: 'template',
    updatedAt: 0,
    steps: [
      step('wet-brush', 'Wet the brush', 'பிரஷை நனைக்கவும்', '💧'),
      step('paste', 'Put toothpaste on the brush', 'பிரஷில் பற்பசை வைக்கவும்', '🪥'),
      step('top', 'Brush the top teeth', 'மேல் பற்களைத் துலக்கவும்', '😁', 30),
      step('bottom', 'Brush the bottom teeth', 'கீழ் பற்களைத் துலக்கவும்', '😬', 30),
      step('spit', 'Spit and rinse your mouth', 'துப்பி வாயைக் கொப்பளிக்கவும்', '🚰'),
      step('clean', 'Rinse the brush', 'பிரஷைக் கழுவவும்', '✨'),
    ],
  },
  {
    id: 'ready-for-work',
    title: { en: 'Get ready for work', ta: 'வேலைக்குத் தயாராகுதல்' },
    emoji: '🎒',
    source: 'template',
    updatedAt: 0,
    steps: [
      step('dress', 'Put on work clothes', 'வேலை உடை அணியவும்', '👕'),
      step('id-card', 'Take your ID card', 'அடையாள அட்டையை எடுக்கவும்', '🪪'),
      step('lunch', 'Pack your lunch box', 'மதிய உணவுப் பெட்டியை வைக்கவும்', '🍱'),
      step('bag', 'Pack your bag', 'பையைத் தயார் செய்யவும்', '🎒'),
      step('bus', 'Go to the bus stop', 'பேருந்து நிறுத்தத்திற்குச் செல்லவும்', '🚌'),
    ],
  },
];
