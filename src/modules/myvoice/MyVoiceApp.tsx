import { Route, Routes } from 'react-router';
import { BoardScreen } from './BoardScreen';
import { EditorScreen } from './EditorScreen';
import { SentenceProvider } from './SentenceContext';
import './myvoice.css';

/** MyVoice routes: /myvoice (home: core words and topics), /myvoice/topic/:topicId, /myvoice/edit. */
export default function MyVoiceApp() {
  return (
    <SentenceProvider>
      <div className="module module--myvoice">
        <Routes>
          <Route index element={<BoardScreen />} />
          <Route path="topic/:topicId" element={<BoardScreen />} />
          <Route path="edit" element={<EditorScreen />} />
          <Route path="*" element={<BoardScreen />} />
        </Routes>
      </div>
    </SentenceProvider>
  );
}
