import { speak, speakSequence, type SpeakRequest, type SpeakResult } from '@/core/audio/speech';
import type { Lang } from '@/core/i18n/types';
import { sentenceText, spokenText, type SentenceItem } from './sentence';

function request(item: SentenceItem, lang: Lang): SpeakRequest {
  return {
    text: spokenText(item.symbol, lang),
    lang,
    recording: item.recording?.[lang],
    audioFile: item.symbol.audio?.[lang],
  };
}

/**
 * One item: its recording / phrase audio file / device voice.
 * Several items: play the users' own word recordings in order if every item
 * has one; otherwise the device voice reads exactly sentenceText().
 * (Shipped audio files hold whole phrases, so they are only used alone.)
 */
export function speakSentence(items: SentenceItem[], lang: Lang): Promise<SpeakResult> {
  if (items.length === 1) return speak(request(items[0], lang));
  const recordings = items.map((i) => i.recording?.[lang]);
  if (recordings.every(Boolean))
    return speakSequence(recordings.map((recording) => ({ text: '', lang, recording })));
  return speak({ text: sentenceText(items, lang), lang });
}
