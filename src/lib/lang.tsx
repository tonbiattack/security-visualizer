import { createContext, useContext } from 'react';
import { SHELL_TEXT, type Lang, type ShellText } from './i18n';

export interface LangState {
  lang: Lang;
  text: ShellText;
  setLang: (lang: Lang) => void;
}

export const LangContext = createContext<LangState>({ lang: 'ja', text: SHELL_TEXT.ja, setLang: () => undefined });

export function useShell(): LangState {
  return useContext(LangContext);
}
