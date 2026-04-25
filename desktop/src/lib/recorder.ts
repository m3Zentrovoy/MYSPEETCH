import { useAppStore } from "@/store/app";
import { transcribeAudio } from "./stt";
import { formatText } from "./formatter";
import { pasteText } from "./paste";

let mediaRecorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];
let stream: MediaStream | null = null;
let startMs = 0;
let cancelled = false;

export async function startRecording() {
  cancelled = false;
  audioChunks = [];
  startMs = Date.now();

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true, noiseSuppression: true },
    });

    mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm;codecs=opus" });
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunks.push(e.data);
    };
    mediaRecorder.start(500);

    useAppStore.getState().setRecordingState("recording");
  } catch (err) {
    console.error("Mic error:", err);
    useAppStore.getState().setRecordingState("error");
  }
}

export async function stopRecording(cancel: boolean) {
  cancelled = cancel;
  if (!mediaRecorder || mediaRecorder.state === "inactive") return;

  return new Promise<void>((resolve) => {
    mediaRecorder!.onstop = async () => {
      stream?.getTracks().forEach((t) => t.stop());
      if (cancelled) {
        useAppStore.getState().setRecordingState("idle");
        useAppStore.getState().setInterimText("");
        resolve();
        return;
      }

      const durationMs = Date.now() - startMs;
      const blob = new Blob(audioChunks, { type: "audio/webm;codecs=opus" });
      const store = useAppStore.getState();
      store.setRecordingState("processing");

      try {
        const raw = await transcribeAudio(blob, store.lang);
        store.setInterimText(raw);

        let finalText = raw;
        if (store.mode === "polished" && raw.trim()) {
          const activeRules = store.rules.filter((r) => r.enabled).map((r) => r.prompt);
          const dict = store.dictionary.map((d) => `${d.term}→${d.replacement || d.term}`);
          finalText = await formatText(raw, { lang: store.lang, rules: activeRules, dictionary: dict });
        }

        // Dictionary replace (lightning / raw modes still apply)
        finalText = applyDictionary(finalText, store.dictionary);

        // Snippet expand
        finalText = expandSnippets(finalText, store.snippets);

        store.addTranscript({
          id: crypto.randomUUID(),
          text: finalText,
          raw,
          lang: store.lang,
          mode: store.mode,
          appName: "MYSPEETCH",
          appIcon: "🎙️",
          createdAt: Date.now(),
          durationMs,
        });

        await pasteText(finalText);
        store.setInterimText("");
        store.setRecordingState("idle");
      } catch (err) {
        console.error("STT/format error:", err);
        store.setRecordingState("error");
        setTimeout(() => store.setRecordingState("idle"), 2000);
      }
      resolve();
    };
    mediaRecorder!.stop();
  });
}

function applyDictionary(text: string, dict: { term: string; replacement: string }[]) {
  let out = text;
  for (const entry of dict) {
    if (!entry.replacement) continue;
    const re = new RegExp(`\\b${entry.term}\\b`, "gi");
    out = out.replace(re, entry.replacement);
  }
  return out;
}

function expandSnippets(text: string, snippets: { trigger?: string; content: string }[]) {
  let out = text;
  for (const s of snippets) {
    if (!s.trigger) continue;
    const re = new RegExp(s.trigger.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    out = out.replace(re, s.content);
  }
  return out;
}
