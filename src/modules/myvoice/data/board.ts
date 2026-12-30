import type { AacBoard, AacCategory, AacSymbol, WordKind } from '../types';

/**
 * DEMO VOCABULARY, not yet co-designed with users or speech therapists.
 * Single words build sentences; fringe words carry a natural phrase that is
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
  // core (fixed positions)
  w('i', 'I', 'person'),
  w('you', 'you', 'person'),
  w('want', 'want', 'action'),
  w('like', 'like', 'action'),
  w('go', 'go', 'action'),
  w('help-core', 'help', 'action', 'help'),
  w('more', 'more', 'describe'),
  w('finished', 'finished', 'describe'),
  w('not', 'not', 'negation'),
  w('yes', 'yes', 'social'),
  w('no', 'no', 'negation'),
  w('stop-core', 'stop', 'negation', 'stop'),

  // urgent (MV-07)
  w('pain', 'Pain', 'urgent', 'pain', 'It hurts'),
  w('stop', 'Stop', 'urgent', 'stop', 'Please stop'),
  w('help', 'Help', 'urgent', 'help', 'I need help'),
  w('toilet', 'Toilet', 'urgent', 'toilet', 'I need the toilet'),

  // chat
  w('hello', 'Hello', 'social', 'hello', 'Hello'),
  w('please', 'Please', 'social'),
  w('thank-you', 'Thank you', 'social', 'thank-you', 'Thank you'),
  w('sorry', 'Sorry', 'social', 'sorry', 'I am sorry'),
  w('good', 'Good', 'describe'),
  w('bad', 'Bad', 'describe'),
  w('wait', 'Wait', 'action', 'wait', 'Please wait'),
  w('what', 'What?', 'question'),
  w('where', 'Where?', 'question'),
  w('who', 'Who?', 'question'),
  w('when', 'When?', 'question'),
  w('why', 'Why?', 'question'),

  // food
  w('idli', 'Idli', 'thing', 'idli', 'I want idli'),
  w('dosa', 'Dosa', 'thing', 'dosa', 'I want dosa'),
  w('rice', 'Rice', 'thing', 'rice', 'I want rice'),
  w('chapati', 'Chapati', 'thing', 'chapati', 'I want chapati'),
  w('curry', 'Curry', 'thing', 'curry', 'I want curry'),
  w('egg', 'Egg', 'thing', 'egg', 'I want an egg'),
  w('bread', 'Bread', 'thing', 'bread', 'I want bread'),
  w('banana', 'Banana', 'thing', 'banana', 'I want a banana'),
  w('apple', 'Apple', 'thing', 'apple', 'I want an apple'),
  w('biscuits', 'Biscuits', 'thing', 'biscuits', 'I want biscuits'),
  w('eat', 'eat', 'action', 'eat', 'I want to eat'),
  w('hungry', 'Hungry', 'describe', 'food', 'I am hungry'),

  // drinks
  w('water', 'Water', 'thing', 'water', 'I want water'),
  w('tea', 'Tea', 'thing', 'tea', 'I want tea'),
  w('coffee', 'Coffee', 'thing', 'coffee', 'I want coffee'),
  w('milk', 'Milk', 'thing', 'milk', 'I want milk'),
  w('juice', 'Juice', 'thing', 'juice', 'I want juice'),
  w('cold-drink', 'Cold drink', 'thing', 'drink-cold', 'I want a cold drink'),
  w('drink', 'drink', 'action', 'drink', 'I want to drink'),
  w('thirsty', 'Thirsty', 'describe', 'glass', 'I am thirsty'),

  // feelings
  w('happy', 'Happy', 'describe', 'happy', 'I am happy'),
  w('sad', 'Sad', 'describe', 'sad', 'I am sad'),
  w('angry', 'Angry', 'describe', 'angry', 'I am angry'),
  w('scared', 'Scared', 'describe', 'scared', 'I am scared'),
  w('tired', 'Tired', 'describe', 'tired', 'I am tired'),
  w('confused', 'Confused', 'describe', 'confused', 'I am confused'),
  w('excited', 'Excited', 'describe', 'excited', 'I am excited'),
  w('sick', 'Unwell', 'describe', 'sick', 'I feel unwell'),
  w('hot', 'Hot', 'describe', 'hot', 'I feel hot'),

  // body and pain
  w('head', 'Head', 'thing', 'head', 'My head hurts'),
  w('stomach', 'Stomach', 'thing', 'stomach', 'My stomach hurts'),
  w('back', 'Back', 'thing', 'back', 'My back hurts'),
  w('tooth', 'Tooth', 'thing', 'tooth', 'My tooth hurts'),
  w('throat', 'Throat', 'thing', 'throat', 'My throat hurts'),
  w('arm', 'Arm', 'thing', 'arm', 'My arm hurts'),
  w('leg', 'Leg', 'thing', 'leg', 'My leg hurts'),
  w('foot', 'Foot', 'thing', 'foot', 'My foot hurts'),
  w('a-little', 'A little', 'describe'),
  w('a-lot', 'A lot', 'describe'),
  w('medicine', 'Medicine', 'thing', 'medicine', 'I need my medicine'),
  w('doctor', 'Doctor', 'person', 'doctor', 'I need a doctor'),

  // people
  w('mum', 'Amma', 'person', 'mum'),
  w('dad', 'Appa', 'person', 'dad'),
  w('brother', 'Brother', 'person'),
  w('sister', 'Sister', 'person'),
  w('grandmother', 'Paati', 'person', 'grandmother'),
  w('grandfather', 'Thatha', 'person', 'grandfather'),
  w('friends', 'Friends', 'person'),
  w('teacher', 'Teacher', 'person'),
  w('nurse', 'Nurse', 'person'),

  // activities
  w('music', 'Music', 'thing', 'music', 'I want to listen to music'),
  w('tv', 'TV', 'thing', 'tv', 'I want to watch TV'),
  w('phone', 'Phone', 'thing', 'phone', 'I want my phone'),
  w('go-outside', 'Go outside', 'action', 'go-outside', 'I want to go outside'),
  w('walk', 'Walk', 'action', 'walk', 'I want to go for a walk'),
  w('read', 'Read', 'action', 'read', 'I want to read'),
  w('computer', 'Computer', 'thing', 'computer', 'I want to use the computer'),
  w('play', 'Play', 'action', 'play', 'I want to play'),
  w('rest', 'Rest', 'action', 'rest', 'I want to rest'),
  w('sleep', 'Sleep', 'action', 'sleep', 'I want to sleep'),

  // places
  w('home', 'Home', 'thing', 'home', 'I want to go home'),
  w('shop', 'Shop', 'thing', 'shop', 'I want to go to the shop'),
  w('park', 'Park', 'thing', 'park', 'I want to go to the park'),
  w('school', 'School', 'thing', 'school', 'I want to go to school'),
  w('work', 'Work', 'thing', 'work', 'I want to go to work'),
  w('toilet-room', 'Bathroom', 'thing', 'toilet-room', 'Where is the bathroom?'),

  // personal care
  w('wash-hands', 'Wash hands', 'action', 'wash-hands', 'I want to wash my hands'),
  w('brush-teeth', 'Brush teeth', 'action', 'brush-teeth', 'I want to brush my teeth'),
  w('shower', 'Bath', 'action', 'shower', 'I want to take a bath'),
  w('get-dressed', 'Get dressed', 'action', 'get-dressed', 'I want to get dressed'),
  w('brush-hair', 'Comb hair', 'action', 'brush-hair', 'I want to comb my hair'),
  w('wheelchair', 'Wheelchair', 'thing', 'wheelchair', 'I need my wheelchair'),
  w('sit', 'Sit', 'action', 'sit', 'I want to sit down'),
];

const cat = (id: string, en: string, symbol: string, ids: string[]): AacCategory => ({ id, label: { en }, symbol, symbolIds: ids });

export const demoBoard: AacBoard = {
  coreWordIds: ['i', 'you', 'want', 'like', 'go', 'help-core', 'more', 'finished', 'not', 'yes', 'no', 'stop-core'],
  urgentIds: ['pain', 'stop', 'help', 'toilet'],
  categories: [
    cat('chat', 'Chat', 'hello', ['hello', 'please', 'thank-you', 'sorry', 'good', 'bad', 'wait', 'what', 'where', 'who', 'when', 'why']),
    cat('food', 'Food', 'food', ['idli', 'dosa', 'rice', 'chapati', 'curry', 'egg', 'bread', 'banana', 'apple', 'biscuits', 'eat', 'hungry']),
    cat('drink', 'Drinks', 'drink', ['water', 'tea', 'coffee', 'milk', 'juice', 'cold-drink', 'drink', 'thirsty']),
    cat('feelings', 'Feelings', 'happy', ['happy', 'sad', 'angry', 'scared', 'tired', 'confused', 'excited', 'sick', 'hot']),
    cat('pain', 'Body', 'head', ['head', 'stomach', 'back', 'tooth', 'throat', 'arm', 'leg', 'foot', 'a-little', 'a-lot', 'medicine', 'doctor']),
    cat('family', 'People', 'friends', ['mum', 'dad', 'brother', 'sister', 'grandmother', 'grandfather', 'friends', 'teacher', 'nurse', 'doctor']),
    cat('play', 'Activities', 'play', ['music', 'tv', 'phone', 'go-outside', 'walk', 'read', 'computer', 'play', 'rest', 'sleep']),
    cat('places', 'Places', 'home', ['home', 'shop', 'park', 'school', 'work', 'toilet-room']),
    cat('care', 'Care', 'wash-hands', ['wash-hands', 'brush-teeth', 'shower', 'get-dressed', 'brush-hair', 'toilet', 'wheelchair', 'sit', 'medicine']),
  ],
  symbols: Object.fromEntries(symbols.map((x) => [x.id, x])),
};

/** Custom words added on the device live in this extra tab. */
export const MY_WORDS_ID = 'mine';
