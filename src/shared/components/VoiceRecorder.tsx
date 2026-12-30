import { useRef, useState } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { startRecording, type Recorder } from '@/core/audio/recorder';
import { speak } from '@/core/audio/speech';
import { isMultilingual } from '@/config';
import type { Lang } from '@/core/i18n/types';

const LANG_NAME: Record<Lang, string> = { en: 'English', ta: 'தமிழ்' };

/** Record, play back or remove a helper's own voice prompt. */
export function VoiceRecorder({ lang, value, onChange }: { lang: Lang; value?: Blob; onChange: (b: Blob | undefined) => void }) {
  const { t } = useSettings();
  const recorder = useRef<Recorder | null>(null);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState(false);
  const suffix = isMultilingual ? ` (${LANG_NAME[lang]})` : '';

  const toggle = async () => {
    if (recording && recorder.current) {
      onChange(await recorder.current.stop());
      recorder.current = null;
      setRecording(false);
      return;
    }
    try {
      recorder.current = await startRecording();
      setRecording(true);
      setError(false);
    } catch {
      setError(true);
    }
  };

  return (
    <div className="choice-row">
      <button type="button" data-scan className={`bar-btn ${recording ? 'bar-btn--recording' : ''}`} onClick={toggle}>
        {recording ? `⏹ ${t('stopRecording')}` : `🎙 ${t('recordVoice')}${suffix}`}
      </button>
      {value && !recording && (
        <>
          <button type="button" data-scan className="bar-btn" onClick={() => speak({ text: '', lang, recording: value })}>
            ▶ {t('playRecording')}
          </button>
          <button type="button" data-scan className="bar-btn" onClick={() => onChange(undefined)}>
            ✕ {t('removeRecording')}
          </button>
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {t('micError')}
        </p>
      )}
    </div>
  );
}
