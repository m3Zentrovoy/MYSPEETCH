import { create } from "zustand";
import { persist } from "zustand/middleware";

export type RecordingMode = "raw" | "polished";
export type RecordingState = "idle" | "recording" | "processing" | "error";

export interface DictionaryEntry { id: string; term: string; replacement: string; }
export interface Snippet { id: string; name: string; content: string; trigger?: string; }
export interface PersonalizationRule { id: string; name: string; prompt: string; enabled: boolean; }
export interface Transcript {
  id: string;
  text: string;
  raw: string;
  lang: string;
  mode: RecordingMode;
  appName: string;
  appIcon?: string;
  createdAt: number;
  durationMs: number;
}

interface AppState {
  recordingState: RecordingState;
  mode: RecordingMode;
  lang: string;
  interimText: string;
  transcripts: Transcript[];
  dictionary: DictionaryEntry[];
  snippets: Snippet[];
  rules: PersonalizationRule[];
  stats: { timeSavedMs: number; totalWords: number; streakDays: number; lastDictationDate: string };
  settingsOpen: boolean;
  settingsTab: "transcription" | "hotkeys" | "preferences" | "account";
  theme: "dark" | "light" | "system";
  copyToClipboard: boolean;
  interactionSounds: boolean;
  launchAtLogin: boolean;
  showInMenuBar: boolean;
  // actions
  setRecordingState: (s: RecordingState) => void;
  setMode: (m: RecordingMode) => void;
  setLang: (l: string) => void;
  setInterimText: (t: string) => void;
  addTranscript: (t: Transcript) => void;
  addDictionaryEntry: (e: DictionaryEntry) => void;
  removeDictionaryEntry: (id: string) => void;
  addSnippet: (s: Snippet) => void;
  removeSnippet: (id: string) => void;
  addRule: (r: PersonalizationRule) => void;
  removeRule: (id: string) => void;
  toggleRule: (id: string) => void;
  setSettingsOpen: (v: boolean, tab?: AppState["settingsTab"]) => void;
  clearHistory: () => void;
}

const PRESET_RULES: PersonalizationRule[] = [
  { id: "p1", name: "All lowercase", prompt: "Convert all text to lowercase.", enabled: false },
  { id: "p2", name: "Sound excited!", prompt: "Add lots of exclamation marks and energetic tone.", enabled: false },
  { id: "p3", name: "Talk like Yoda", prompt: "Rearrange sentences in Yoda's speech pattern.", enabled: false },
];

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      recordingState: "idle",
      mode: "polished",
      lang: "ru",
      interimText: "",
      transcripts: [],
      dictionary: [],
      snippets: [{ id: "demo", name: "MYSPEETCH Website", content: "https://myspeetch.app", trigger: "" }],
      rules: PRESET_RULES,
      stats: { timeSavedMs: 0, totalWords: 0, streakDays: 0, lastDictationDate: "" },
      settingsOpen: false,
      settingsTab: "transcription",
      theme: "dark",
      copyToClipboard: false,
      interactionSounds: true,
      launchAtLogin: false,
      showInMenuBar: true,
      setRecordingState: (s) => set({ recordingState: s }),
      setMode: (m) => set({ mode: m }),
      setLang: (l) => set({ lang: l }),
      setInterimText: (t) => set({ interimText: t }),
      addTranscript: (t) =>
        set((s) => {
          const today = new Date().toDateString();
          const lastDate = s.stats.lastDictationDate;
          const streakDays = lastDate === today
            ? s.stats.streakDays
            : lastDate === new Date(Date.now() - 86400000).toDateString()
              ? s.stats.streakDays + 1
              : 1;
          const wordCount = t.text.split(/\s+/).filter(Boolean).length;
          const typingMs = (wordCount / 40) * 60000; // 40 wpm baseline
          return {
            transcripts: [t, ...s.transcripts].slice(0, 200),
            stats: {
              timeSavedMs: s.stats.timeSavedMs + Math.max(0, typingMs - t.durationMs),
              totalWords: s.stats.totalWords + wordCount,
              streakDays,
              lastDictationDate: today,
            },
          };
        }),
      addDictionaryEntry: (e) => set((s) => ({ dictionary: [...s.dictionary, e] })),
      removeDictionaryEntry: (id) => set((s) => ({ dictionary: s.dictionary.filter((x) => x.id !== id) })),
      addSnippet: (sn) => set((s) => ({ snippets: [...s.snippets, sn] })),
      removeSnippet: (id) => set((s) => ({ snippets: s.snippets.filter((x) => x.id !== id) })),
      addRule: (r) => set((s) => ({ rules: [...s.rules, r] })),
      removeRule: (id) => set((s) => ({ rules: s.rules.filter((x) => x.id !== id) })),
      toggleRule: (id) =>
        set((s) => ({ rules: s.rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)) })),
      setSettingsOpen: (v, tab) =>
        set((s) => ({ settingsOpen: v, settingsTab: tab ?? s.settingsTab })),
      clearHistory: () => set({ transcripts: [] }),
    }),
    { name: "myspeetch-store" }
  )
);
