import { deviceType, guideFor } from '../content';
import { useDevice } from './repo';

/** A device with its type and the guide that may be shown for it. */
export function useDeviceContext(id: string) {
  const device = useDevice(id);
  if (!device) return { device };
  const type = deviceType(device.typeId);
  const { guide, state } = guideFor(device.typeId);
  return { device, type, guide, guideState: state };
}
