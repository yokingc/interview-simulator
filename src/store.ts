import { create } from 'zustand';
import type { InterviewSession, InterviewMessage, InterviewReport } from './types';

interface AppState {
  sessions: InterviewSession[];
  activeSession: InterviewSession | null;
  isGeneratingReport: boolean;
  error: string | null;
  setSessions: (sessions: InterviewSession[]) => void;
  setActiveSession: (session: InterviewSession | null) => void;
  appendMessage: (msg: InterviewMessage) => void;
  updateLastAssistantMessage: (text: string) => void;
  finalizeLastAssistantMessage: () => void;
  setReport: (report: InterviewReport) => void;
  setGeneratingReport: (v: boolean) => void;
  setError: (e: string | null) => void;
  removeLastMessage: () => void;
}

export const useStore = create<AppState>((set) => ({
  sessions: [],
  activeSession: null,
  isGeneratingReport: false,
  error: null,

  setSessions: (sessions) => set({ sessions }),

  setActiveSession: (session) => set({ activeSession: session }),

  appendMessage: (msg) =>
    set((state) => {
      if (!state.activeSession) return state;
      return {
        activeSession: {
          ...state.activeSession,
          messages: [...state.activeSession.messages, msg],
        },
      };
    }),

  updateLastAssistantMessage: (text) =>
    set((state) => {
      if (!state.activeSession) return state;
      const msgs = [...state.activeSession.messages];
      const last = msgs[msgs.length - 1];
      if (last?.role === 'assistant') {
        msgs[msgs.length - 1] = { ...last, content: last.content + text };
      }
      return { activeSession: { ...state.activeSession, messages: msgs } };
    }),

  finalizeLastAssistantMessage: () =>
    set((state) => {
      if (!state.activeSession) return state;
      const msgs = [...state.activeSession.messages];
      const last = msgs[msgs.length - 1];
      if (last) msgs[msgs.length - 1] = { ...last, isStreaming: false } as InterviewMessage;
      return { activeSession: { ...state.activeSession, messages: msgs } };
    }),

  setReport: (report) =>
    set((state) => {
      if (!state.activeSession) return state;
      return {
        activeSession: {
          ...state.activeSession,
          report,
          status: 'completed',
          completedAt: Date.now(),
        },
      };
    }),

  setGeneratingReport: (v) => set({ isGeneratingReport: v }),

  setError: (e) => set({ error: e }),

  removeLastMessage: () =>
    set((state) => {
      if (!state.activeSession) return state;
      const msgs = state.activeSession.messages.slice(0, -1);
      return { activeSession: { ...state.activeSession, messages: msgs } };
    }),
}));
