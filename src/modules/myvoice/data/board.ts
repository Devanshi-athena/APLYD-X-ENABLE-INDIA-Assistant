import type { AacBoard, AacCategory, AacSymbol, WordKind } from '../types';

/**
 * DEMO VOCABULARY, not yet co-designed with users or speech therapists.
 * About 50 everyday words: 4 quick messages, 12 core words and 6 small topics.
 * Single words build sentences; topic words carry a natural phrase that is
 * spoken when the picture is used on its own ("Water" -> "I want water").
 */
const w = (id: string, en: string, kind: WordKind, symbol = id, speech?: string): AacSymbol => ({
  id,
  label: { en },
  symbol,
  kind,
  ...(speech ? { speech: { en: speech } } : {}),
});

const symbols: AacSymbol[] = [
  // quick messages (MV-07)
  w('pain', 'Pain', 'urgent', 'pain', 'It hurts'),
  w('stop', 'Stop', 'urgent', 'stop', 'Please stop'),
  w('help', 'Help', 'urgent', 'help', 'I need help'),
  w('toilet', 'Toilet', 'urgent', 'toilet', 'I need the toilet'),

  // core words (fixed positions)
  w('i', 'I', 'person'),
  w('you', 'you', 'person'),
  w('want', 'want', 'action'),
  w('like', 'like', 'action'),
  w('go', 'go', 'action'),
  w('eat', 'eat', 'action'),
  w('drink', 'drink', 'action'),
  w('more', 'more', 'describe'),
  w('finished', 'finished', 'describe'),
  w('not', 'not', 'negation'),
  w('yes', 'yes', 'social'),
  w('no', 'no', 'negation'),

  // chat
  w('hello', 'Hello', 'social', 'hello', 'Hello'),
  w('please', 'Please', 'social'),
  w('thank-you', 'Thank you', 'social', 'thank-you', 'Thank you'),
  w('sorry', 'Sorry', 'social', 'sorry', 'I am sorry'),
  w('wait', 'Wait', 'action', 'wait', 'Please wait'),
  w('what', 'What?', 'question'),

  // food and drink
  w('water', 'Water', 'thing', 'water', 'I want water'),
  w('tea', 'Tea', 'thing', 'tea', 'I want tea'),
  w('milk', 'Milk', 'thing', 'milk', 'I want milk'),
  w('idli', 'Idli', 'thing', 'idli', 'I want idli'),
  w('dosa', 'Dosa', 'thing', 'dosa', 'I want dosa'),
  w('rice', 'Rice', 'thing', 'rice', 'I want rice'),

  // feelings
  w('happy', 'Happy', 'describe', 'happy', 'I am happy'),
  w('sad', 'Sad', 'describe', 'sad', 'I am sad'),
  w('angry', 'Angry', 'describe', 'angry', 'I am angry'),
  w('scared', 'Scared', 'describe', 'scared', 'I am scared'),
  w('tired', 'Tired', 'describe', 'tired', 'I am tired'),
  w('sick', 'Unwell', 'describe', 'sick', 'I feel unwell'),

  // body
  w('head', 'Head', 'thing', 'head', 'My head hurts'),
  w('stomach', 'Stomach', 'thing', 'stomach', 'My stomach hurts'),
  w('back', 'Back', 'thing', 'back', 'My back hurts'),
  w('tooth', 'Tooth', 'thing', 'tooth', 'My tooth hurts'),
  w('medicine', 'Medicine', 'thing', 'medicine', 'I need my medicine'),
  w('doctor', 'Doctor', 'person', 'doctor', 'I need a doctor'),

  // people
  w('mum', 'Mother', 'person', 'mum'),
  w('dad', 'Father', 'person', 'dad'),
  w('brother', 'Brother', 'person'),
  w('sister', 'Sister', 'person'),
  w('friends', 'Friends', 'person'),

  // activities
  w('tv', 'TV', 'thing', 'tv', 'I want to watch TV'),
  w('music', 'Music', 'thing', 'music', 'I want to listen to music'),
  w('go-outside', 'Go outside', 'action', 'go-outside', 'I want to go outside'),
  w('sleep', 'Sleep', 'action', 'sleep', 'I want to sleep'),
  w('wash-hands', 'Wash hands', 'action', 'wash-hands', 'I want to wash my hands'),
];

const cat = (id: string, en: string, symbol: string, ids: string[]): AacCategory => ({ id, label: { en }, symbol, symbolIds: ids });

export const demoBoard: AacBoard = {
  coreWordIds: ['i', 'you', 'want', 'like', 'go', 'eat', 'drink', 'more', 'finished', 'not', 'yes', 'no'],
  urgentIds: ['pain', 'stop', 'help', 'toilet'],
  categories: [
    cat('chat', 'Chat', 'hello', ['hello', 'please', 'thank-you', 'sorry', 'wait', 'what']),
    cat('food', 'Food and drink', 'food', ['water', 'tea', 'milk', 'idli', 'dosa', 'rice']),
    cat('feelings', 'Feelings', 'happy', ['happy', 'sad', 'angry', 'scared', 'tired', 'sick']),
    cat('pain', 'Body', 'head', ['head', 'stomach', 'back', 'tooth', 'medicine', 'doctor']),
    cat('family', 'People', 'friends', ['mum', 'dad', 'brother', 'sister', 'friends']),
    cat('play', 'Activities', 'play', ['tv', 'music', 'go-outside', 'sleep', 'wash-hands']),
  ],
  symbols: Object.fromEntries(symbols.map((x) => [x.id, x])),
};

/** Words added on the device appear in their topic and in this extra topic. */
export const MY_WORDS_ID = 'mine';

export const topicById = (id: string | undefined) => demoBoard.categories.find((c) => c.id === id);
