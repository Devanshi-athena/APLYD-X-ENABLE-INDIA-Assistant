import type { Routine } from '../types';

/**
 * DEMO ROUTINES (from the project deck: handwashing, brushing teeth, getting
 * ready for work, plus common daily ones). To be redrafted with educators and
 * job coaches. Timers are optional and can be switched off.
 */
const step = (id: string, en: string, symbol: string, timerSeconds?: number) => ({
  id,
  text: { en },
  symbol,
  ...(timerSeconds ? { timerSeconds } : {}),
});

const routine = (id: string, en: string, symbol: string, steps: ReturnType<typeof step>[]): Routine => ({
  id,
  title: { en },
  symbol,
  source: 'template',
  updatedAt: 0,
  steps,
});

export const routineTemplates: Routine[] = [
  routine('wash-hands', 'Wash hands', 'wash-hands', [
    step('wet', 'Wet your hands with water', 'water'),
    step('soap', 'Put soap on your hands', 'soap'),
    step('rub', 'Rub your hands together', 'wash-hands', 20),
    step('rinse', 'Rinse off the soap', 'rinse'),
    step('dry', 'Dry your hands with a towel', 'dry-hands'),
  ]),
  routine('brush-teeth', 'Brush teeth', 'brush-teeth', [
    step('wet-brush', 'Wet the toothbrush', 'toothbrush'),
    step('paste', 'Put toothpaste on the brush', 'toothpaste'),
    step('top', 'Brush the top teeth', 'brush-teeth', 30),
    step('bottom', 'Brush the bottom teeth', 'tooth', 30),
    step('spit', 'Spit and rinse your mouth', 'rinse'),
    step('clean', 'Rinse the brush and put it away', 'toothbrush'),
  ]),
  routine('ready-for-work', 'Get ready for work', 'work', [
    step('dress', 'Put on your work clothes', 'get-dressed'),
    step('hair', 'Comb your hair', 'brush-hair'),
    step('id-card', 'Take your ID card', 'id-card'),
    step('lunch', 'Pack your lunch box', 'lunch-box'),
    step('phone', 'Take your phone', 'phone'),
    step('bag', 'Pick up your bag', 'bag'),
    step('bus', 'Go to the bus stop', 'bus'),
  ]),
  routine('take-medicine', 'Take medicine', 'medicine', [
    step('get', 'Get your medicine box', 'medicine'),
    step('water', 'Pour a glass of water', 'water'),
    step('tablet', 'Take the tablets for now', 'tablets'),
    step('drink', 'Drink the water', 'drink'),
    step('away', 'Put the box back in its place', 'tidy'),
  ]),
  routine('lunch', 'Lunch time', 'lunch', [
    step('wash', 'Wash your hands', 'wash-hands'),
    step('sit', 'Sit at the table', 'sit'),
    step('eat', 'Eat your lunch', 'eat'),
    step('plate', 'Take your plate to the sink', 'plate'),
    step('wash-up', 'Wash your plate', 'wash-up'),
  ]),
  routine('bedtime', 'Get ready for bed', 'bed-time', [
    step('clothes', 'Change into night clothes', 'change-clothes'),
    step('teeth', 'Brush your teeth', 'brush-teeth'),
    step('toilet', 'Use the toilet', 'toilet'),
    step('phone', 'Put your phone on charge', 'phone'),
    step('bed', 'Get into bed', 'bed'),
  ]),
  routine('water-plants', 'Water the plants', 'water-plants', [
    step('can', 'Fill the watering can', 'water'),
    step('water', 'Water each plant', 'water-plants'),
    step('away', 'Put the can away', 'tidy'),
  ]),
];
