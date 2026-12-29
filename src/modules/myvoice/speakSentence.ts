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
 * One item: its recording / audio file / device voice.
 * Several items: play the clips in order if every item has one, otherwise
 * the device voice reads the whole sentence (smoother than mixing).
 */
export function speakSentence(items: SentenceItem[], lang: Lang): Promise<SpeakResult> {
  if (items.length === 1) return speak(request(items[0], lang));
  const reqs = items.map((i) => request(i, lang));
  if (reqs.every((r) => r.recording || r.audioFile)) return speakSequence(reqs);
  return speak({ text: sentenceText(items, lang), lang });
}
