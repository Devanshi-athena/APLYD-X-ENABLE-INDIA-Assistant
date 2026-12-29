import { SPEECH_LANG, type Lang } from '../i18n/types';

/**
 * Speech output, in order of preference:
 *  1. Recorded audio the user/caregiver made (Blob from IndexedDB)
 *  2. Pre-generated audio file shipped with the app (natural Tamil/English voice,
 *     made once with AI4Bharat Indic Parler-TTS; see public/audio/README.md)
 *  3. The device's own text-to-speech voice
 * If all fail, the caller must show the sentence in large text (MV-10).
 */
export type SpeakResult = 'recording' | 'file' | 'device-tts' | 'failed';

export interface SpeakRequest {
  text: string;
  lang: Lang;
  /** Path under public/audio, e.g. "ta/water.mp3". */
  audioFile?: string;
  recording?: Blob;
}

let current: HTMLAudioElement | null = null;

// Chrome loads voices asynchronously: ask early so they are ready on first tap.
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => window.speechSynthesis.getVoices());
}

/** Play a URL. Resolves true when playback starts (or ends, if waitForEnd). */
function play(url: string, waitForEnd = false): Promise<boolean> {
  current?.pause();
  const audio = new Audio(url);
  current = audio;
  return new Promise((resolve) => {
    audio.onended = () => resolve(true);
    audio.onerror = () => resolve(false);
    audio.play().then(
      () => !waitForEnd && resolve(true),
      () => resolve(false),
    );
  });
}

function urlFor(req: SpeakRequest): { url: string; revoke: boolean } | null {
  if (req.recording) return { url: URL.createObjectURL(req.recording), revoke: true };
  if (req.audioFile) return { url: `./audio/${req.audioFile}`, revoke: false };
  return null;
}

function deviceVoiceFor(lang: Lang): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const tag = SPEECH_LANG[lang].toLowerCase();
  const base = tag.split('-')[0];
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().replace('_', '-') === tag) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(base))
  );
}

function speakWithDevice(text: string, lang: Lang): boolean {
  if (!('speechSynthesis' in window)) return false;
  const voice = deviceVoiceFor(lang);
  // Without a Tamil voice the English engine would mispronounce Tamil text: treat as failure.
  if (!voice && lang === 'ta') return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = SPEECH_LANG[lang];
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
  return true;
}

export async function speak(req: SpeakRequest): Promise<SpeakResult> {
  stopSpeaking();
  const src = urlFor(req);
  if (src) {
    const ok = await play(src.url);
    if (src.revoke) setTimeout(() => URL.revokeObjectURL(src.url), 60_000);
    if (ok) return req.recording ? 'recording' : 'file';
  }
  if (speakWithDevice(req.text, req.lang)) return 'device-tts';
  return 'failed';
}

/**
 * Play several clips one after another (e.g. a sentence of recorded words).
 * Every request must have a recording or audio file; otherwise use speak().
 */
export async function speakSequence(reqs: SpeakRequest[]): Promise<SpeakResult> {
  stopSpeaking();
  for (const req of reqs) {
    const src = urlFor(req);
    if (!src) return 'failed';
    const ok = await play(src.url, true);
    if (src.revoke) URL.revokeObjectURL(src.url);
    if (!ok) return 'failed';
  }
  return 'file';
}

export function stopSpeaking(): void {
  current?.pause();
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
}

/** Whether the device has a voice for the language (shown in Settings). */
export function hasDeviceVoice(lang: Lang): boolean {
  return !!deviceVoiceFor(lang);
}
