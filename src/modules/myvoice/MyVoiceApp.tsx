import { Route, Routes } from 'react-router';
import { BoardScreen } from './BoardScreen';
import { EditorScreen } from './EditorScreen';
import './myvoice.css';

/** MyVoice routes: /myvoice (board) and /myvoice/edit (helper screen). */
export default function MyVoiceApp() {
  return (
    <div className="module module--myvoice">
      <Routes>
        <Route index element={<BoardScreen />} />
        <Route path="edit" element={<EditorScreen />} />
        <Route path="*" element={<BoardScreen />} />
      </Routes>
    </div>
  );
}
