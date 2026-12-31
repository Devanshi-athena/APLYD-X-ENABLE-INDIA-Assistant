import { createContext, useContext, useReducer, useRef, type ActionDispatch, type ReactNode, type RefObject } from 'react';
import { emptySentence, sentenceReducer, type SentenceAction, type SentenceState } from './sentence';

interface SentenceCtx {
  sentence: SentenceState;
  dispatch: ActionDispatch<[SentenceAction]>;
  /** When the current message was started (usability measure). */
  composeStart: RefObject<number | null>;
}

const Ctx = createContext<SentenceCtx | null>(null);

/** Holds the message being built, so it stays while moving between home and topic screens. */
export function SentenceProvider({ children }: { children: ReactNode }) {
  const [sentence, dispatch] = useReducer(sentenceReducer, emptySentence);
  const composeStart = useRef<number | null>(null);
  return <Ctx.Provider value={{ sentence, dispatch, composeStart }}>{children}</Ctx.Provider>;
}

export function useSentence(): SentenceCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSentence must be used inside SentenceProvider');
  return c;
}
