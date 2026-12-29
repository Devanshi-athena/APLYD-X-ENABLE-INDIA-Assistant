import type { AacBoard, AacSymbol } from '../types';

/**
 * DEMO VOCABULARY. Fictional, small and not yet co-designed.
 * Tamil needs native-speaker and SLP review before user testing.
 * Emoji are placeholders until Mulberry Symbols (CC BY-SA) are added.
 */
const s = (id: string, en: string, ta: string, emoji: string, speech?: [string, string]): AacSymbol => ({
  id,
  label: { en, ta },
  emoji,
  ...(speech ? { speech: { en: speech[0], ta: speech[1] } } : {}),
});

const symbols: AacSymbol[] = [
  // core words (fixed positions)
  s('i', 'I', 'நான்', '🙋'),
  s('want', 'want', 'வேண்டும்', '🤲'),
  s('more', 'more', 'இன்னும்', '➕'),
  s('yes', 'yes', 'ஆம்', '👍'),
  s('no', 'no', 'இல்லை', '👎'),
  s('finished', 'finished', 'முடிந்தது', '✅'),
  // urgent (MV-07)
  s('pain', 'Pain', 'வலி', '🤕', ['It hurts', 'வலிக்கிறது']),
  s('stop', 'Stop', 'நிறுத்து', '✋', ['Please stop', 'தயவுசெய்து நிறுத்துங்கள்']),
  s('help', 'Help', 'உதவி', '🆘', ['I need help', 'எனக்கு உதவி வேண்டும்']),
  s('toilet', 'Toilet', 'கழிப்பறை', '🚻', ['I need the toilet', 'நான் கழிப்பறை செல்ல வேண்டும்']),
  // drink (phrase symbols: natural Tamil without word-order problems)
  s('water', 'Water', 'தண்ணீர்', '💧', ['I want water', 'எனக்கு தண்ணீர் வேண்டும்']),
  s('milk', 'Milk', 'பால்', '🥛', ['I want milk', 'எனக்கு பால் வேண்டும்']),
  s('juice', 'Juice', 'பழச்சாறு', '🧃', ['I want juice', 'எனக்கு பழச்சாறு வேண்டும்']),
  s('tea', 'Tea', 'டீ', '🍵', ['I want tea', 'எனக்கு டீ வேண்டும்']),
  // food
  s('rice', 'Rice', 'சாதம்', '🍚', ['I want rice', 'எனக்கு சாதம் வேண்டும்']),
  s('idli', 'Idli', 'இட்லி', '🫓', ['I want idli', 'எனக்கு இட்லி வேண்டும்']),
  s('banana', 'Banana', 'வாழைப்பழம்', '🍌', ['I want a banana', 'எனக்கு வாழைப்பழம் வேண்டும்']),
  // feelings
  s('happy', 'Happy', 'மகிழ்ச்சி', '😊', ['I am happy', 'நான் மகிழ்ச்சியாக இருக்கிறேன்']),
  s('sad', 'Sad', 'சோகம்', '😢', ['I am sad', 'நான் சோகமாக இருக்கிறேன்']),
  s('tired', 'Tired', 'சோர்வு', '😴', ['I am tired', 'நான் சோர்வாக இருக்கிறேன்']),
  s('angry', 'Angry', 'கோபம்', '😠', ['I am angry', 'எனக்கு கோபமாக இருக்கிறது']),
  // body (pain location)
  s('head', 'Head', 'தலை', '🧠', ['My head hurts', 'என் தலை வலிக்கிறது']),
  s('stomach', 'Stomach', 'வயிறு', '🫄', ['My stomach hurts', 'என் வயிறு வலிக்கிறது']),
  s('leg', 'Leg', 'கால்', '🦵', ['My leg hurts', 'என் கால் வலிக்கிறது']),
  s('a-little', 'A little', 'கொஞ்சம்', '🤏'),
  s('a-lot', 'A lot', 'நிறைய', '🔥'),
  // family
  s('amma', 'Amma', 'அம்மா', '👩'),
  s('appa', 'Appa', 'அப்பா', '👨'),
  s('friend', 'Friend', 'நண்பர்', '🧑‍🤝‍🧑'),
  // play
  s('music', 'Music', 'இசை', '🎵', ['I want music', 'எனக்கு இசை வேண்டும்']),
  s('outside', 'Go outside', 'வெளியே', '🌳', ['I want to go outside', 'நான் வெளியே செல்ல வேண்டும்']),
  s('tv', 'TV', 'டிவி', '📺', ['I want to watch TV', 'நான் டிவி பார்க்க வேண்டும்']),
];

export const demoBoard: AacBoard = {
  coreWordIds: ['i', 'want', 'more', 'yes', 'no', 'finished'],
  urgentIds: ['pain', 'stop', 'help', 'toilet'],
  categories: [
    { id: 'food', label: { en: 'Food', ta: 'உணவு' }, emoji: '🍛', symbolIds: ['rice', 'idli', 'banana'] },
    { id: 'drink', label: { en: 'Drink', ta: 'பானம்' }, emoji: '🥤', symbolIds: ['water', 'milk', 'juice', 'tea'] },
    { id: 'feelings', label: { en: 'Feelings', ta: 'உணர்வுகள்' }, emoji: '🙂', symbolIds: ['happy', 'sad', 'tired', 'angry'] },
    { id: 'pain', label: { en: 'Pain', ta: 'வலி' }, emoji: '🤕', symbolIds: ['head', 'stomach', 'leg', 'a-little', 'a-lot'] },
    { id: 'family', label: { en: 'Family', ta: 'குடும்பம்' }, emoji: '👪', symbolIds: ['amma', 'appa', 'friend'] },
    { id: 'play', label: { en: 'Play', ta: 'விளையாட்டு' }, emoji: '⚽', symbolIds: ['music', 'outside', 'tv'] },
  ],
  symbols: Object.fromEntries(symbols.map((x) => [x.id, x])),
};
