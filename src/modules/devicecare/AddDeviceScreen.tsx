import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Check } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Pictogram } from '@/shared/ui/Pictogram';
import { EditLock } from '@/shared/components/EditLock';
import { DEVICE_TYPES, guideFor } from './content';
import { addDevice } from './data/repo';
import { dc } from './strings';

/** Choose a device by picture and name, including "not listed" (DC-01). */
export function AddDeviceScreen() {
  const { L, settings } = useSettings();
  const navigate = useNavigate();
  const [typeId, setTypeId] = useState<string | null>(null);
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [name, setName] = useState('');

  return (
    <>
      <TopBar title={L(dc.addDevice)} back="/devicecare" />
      <EditLock>
        <main className="page page--narrow">
          <div>
            <h2 className="h2">{L(dc.chooseType)}</h2>
            <p className="muted">{L(dc.chooseTypeHint)}</p>
          </div>
          <div className="dc-types">
            {DEVICE_TYPES.map((t) => {
              const has = guideFor(t.id).state === 'ok';
              return (
                <button key={t.id} type="button" data-scan className="dc-type" aria-pressed={typeId === t.id} onClick={() => setTypeId(t.id)}>
                  <Pictogram symbol={t.symbol} size="md" />
                  <span className="dc-type__name">{L(t.name)}</span>
                  {t.id !== 'other' && <span className={`badge ${has ? 'badge--success' : ''}`}>{has ? L(dc.hasGuide) : L(dc.noGuideYet)}</span>}
                </button>
              );
            })}
          </div>

          {typeId && (
            <form
              className="card card--lg stack"
              onSubmit={async (e) => {
                e.preventDefault();
                const type = DEVICE_TYPES.find((t) => t.id === typeId)!;
                const id = await addDevice({
                  profileId: settings.activeProfileId,
                  typeId,
                  name: name.trim() || L(type.name),
                  make: make.trim() || undefined,
                  model: model.trim() || undefined,
                });
                navigate(`/devicecare/device/${id}`, { replace: true });
              }}
            >
              <label className="field">
                <span className="field__label">{L(dc.name)}</span>
                <input className="input" value={name} placeholder={L(DEVICE_TYPES.find((t) => t.id === typeId)!.name)} onChange={(e) => setName(e.target.value)} />
              </label>
              <div className="grid-2">
                <label className="field">
                  <span className="field__label">{L(dc.make)}</span>
                  <input className="input" value={make} onChange={(e) => setMake(e.target.value)} />
                </label>
                <label className="field">
                  <span className="field__label">{L(dc.model)}</span>
                  <input className="input" value={model} onChange={(e) => setModel(e.target.value)} />
                </label>
              </div>
              <button type="submit" data-scan className="btn btn--primary btn--lg">
                <Check /> {L(dc.addThis)}
              </button>
            </form>
          )}
        </main>
      </EditLock>
    </>
  );
}
