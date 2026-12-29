import type { Localized } from './types';

/**
 * UI strings. Tamil is a first draft and MUST be reviewed by a native speaker
 * before any user testing (see README "Content status").
 */
export const strings = {
  appName: { en: 'Assist', ta: 'Assist' },
  home: { en: 'Home', ta: 'முகப்பு' },
  back: { en: 'Back', ta: 'பின் செல்' },
  settings: { en: 'Settings', ta: 'அமைப்புகள்' },
  language: { en: 'Language', ta: 'மொழி' },
  textSize: { en: 'Text size', ta: 'எழுத்து அளவு' },
  highContrast: { en: 'High contrast', ta: 'அதிக மாறுபாடு' },
  reduceMotion: { en: 'Reduce motion', ta: 'அசைவைக் குறை' },
  sound: { en: 'Sound', ta: 'ஒலி' },
  switchAccess: { en: 'Switch access', ta: 'சுவிட்ச் அணுகல்' },
  scanOff: { en: 'Off (touch)', ta: 'இல்லை (தொடுதல்)' },
  scanOne: { en: 'One switch (auto-scan)', ta: 'ஒரு சுவிட்ச்' },
  scanTwo: { en: 'Two switches (move + select)', ta: 'இரண்டு சுவிட்ச்' },
  scanSpeed: { en: 'Scan speed', ta: 'ஸ்கேன் வேகம்' },
  gridSize: { en: 'Picture grid columns', ta: 'பட வரிசை நெடுவரிசைகள்' },
  holdTime: { en: 'Hold to select', ta: 'தேர்ந்தெடுக்க அழுத்திப் பிடி' },
  repeatGuard: { en: 'Ignore repeated taps', ta: 'மீண்டும் தொடுவதைப் புறக்கணி' },
  off: { en: 'Off', ta: 'இல்லை' },
  on: { en: 'On', ta: 'ஆம்' },
  voiceCheck: { en: 'Device voice available', ta: 'சாதனக் குரல் உள்ளது' },
  testLog: { en: 'Test log (CSV)', ta: 'சோதனைப் பதிவு (CSV)' },
  backup: { en: 'Backup', ta: 'காப்புப் பிரதி' },
  exportData: { en: 'Save backup file', ta: 'காப்புப் பிரதி சேமி' },
  importData: { en: 'Restore from file', ta: 'கோப்பிலிருந்து மீட்டமை' },
  resetDemo: { en: 'Reset demo data', ta: 'டெமோ தரவை மீட்டமை' },
  confirmReset: { en: 'Delete all data on this device and reload the demo?', ta: 'இந்தச் சாதனத்தில் உள்ள எல்லா தரவையும் நீக்கவா?' },
  demoBanner: {
    en: 'Prototype with demo content. Not professionally approved.',
    ta: 'டெமோ உள்ளடக்கத்துடன் முன்மாதிரி. தொழில்முறை ஒப்புதல் இல்லை.',
  },
  offline: { en: 'Offline: everything still works', ta: 'இணையம் இல்லை: அனைத்தும் செயல்படும்' },
  comingNext: { en: 'This module is being built next.', ta: 'இந்தப் பகுதி அடுத்து உருவாக்கப்படும்.' },
  myvoiceTag: { en: 'Say what you need, want or feel', ta: 'உங்கள் தேவையைச் சொல்லுங்கள்' },
  mydayTag: { en: 'Follow everyday routines', ta: 'அன்றாட செயல்களைப் பின்பற்றுங்கள்' },
  devicecareTag: { en: 'Use and look after your device', ta: 'உங்கள் சாதனத்தைப் பராமரியுங்கள்' },
} satisfies Record<string, Localized>;

export type StringKey = keyof typeof strings;
