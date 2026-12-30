import { Route, Routes } from 'react-router';
import { DevicesScreen } from './DevicesScreen';
import { DeviceScreen } from './DeviceScreen';
import { AddDeviceScreen } from './AddDeviceScreen';
import { CheckScreen } from './CheckScreen';
import { HelpScreen } from './HelpScreen';
import { GuideScreen } from './GuideScreen';
import { ServicesScreen } from './ServicesScreen';
import { HistoryScreen } from './HistoryScreen';
import './devicecare.css';

/** DeviceCare routes. Pilot device: manual wheelchair. */
export default function DeviceCareApp() {
  return (
    <div className="module module--devicecare">
      <Routes>
        <Route index element={<DevicesScreen />} />
        <Route path="add" element={<AddDeviceScreen />} />
        <Route path="device/:deviceId" element={<DeviceScreen />} />
        <Route path="check/:deviceId" element={<CheckScreen />} />
        <Route path="help/:deviceId" element={<HelpScreen />} />
        <Route path="guide/:deviceId/:topicId" element={<GuideScreen />} />
        <Route path="services" element={<ServicesScreen />} />
        <Route path="history" element={<HistoryScreen />} />
        <Route path="*" element={<DevicesScreen />} />
      </Routes>
    </div>
  );
}
