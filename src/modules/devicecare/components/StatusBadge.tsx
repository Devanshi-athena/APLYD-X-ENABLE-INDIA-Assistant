import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { dc } from '../strings';
import type { CheckStatus } from '../logic';

export function StatusBadge({ status, open }: { status: CheckStatus; open?: boolean }) {
  const { L } = useSettings();
  if (open)
    return (
      <span className="badge badge--danger">
        <AlertTriangle /> {L(dc.openProblem)}
      </span>
    );
  if (status.kind === 'ok')
    return (
      <span className="badge badge--success">
        <CheckCircle2 /> {L(dc.checkedOk)}
      </span>
    );
  if (status.kind === 'problem')
    return (
      <span className="badge badge--danger">
        <AlertTriangle /> {L(dc.checkedProblems)}
      </span>
    );
  return (
    <span className="badge badge--warning">
      <Clock /> {L(dc.checkDue)}
    </span>
  );
}
