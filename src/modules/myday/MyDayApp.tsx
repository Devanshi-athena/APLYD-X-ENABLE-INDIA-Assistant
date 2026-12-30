import { Route, Routes } from 'react-router';
import { TodayScreen } from './TodayScreen';
import { PlayerScreen } from './PlayerScreen';
import { FirstThenScreen } from './FirstThenScreen';
import { EditorScreen } from './EditorScreen';
import { RoutineEditScreen } from './RoutineEditScreen';
import './myday.css';

/** MyDay routes: today, step player, First–Then, and the helper editors. */
export default function MyDayApp() {
  return (
    <div className="module module--myday">
      <Routes>
        <Route index element={<TodayScreen />} />
        <Route path="play/:routineId" element={<PlayerScreen />} />
        <Route path="first-then" element={<FirstThenScreen />} />
        <Route path="edit" element={<EditorScreen />} />
        <Route path="routine/:id" element={<RoutineEditScreen />} />
        <Route path="*" element={<TodayScreen />} />
      </Routes>
    </div>
  );
}
