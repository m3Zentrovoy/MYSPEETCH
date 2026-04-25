import { useEffect } from "react";
import { useAppStore } from "@/store/app";
import { startRecording, stopRecording } from "@/lib/recorder";

export function useHotkey() {
  const { recordingState, setRecordingState, setSettingsOpen } = useAppStore();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Cmd+, → Settings
      if ((e.metaKey || e.ctrlKey) && e.key === ",") {
        e.preventDefault();
        setSettingsOpen(true);
        return;
      }
      // Escape → cancel recording
      if (e.key === "Escape" && recordingState === "recording") {
        stopRecording(true);
        setRecordingState("idle");
        return;
      }
      // Alt+Space or Ctrl+Shift+Space → toggle recording
      if ((e.altKey && e.code === "Space") || (e.ctrlKey && e.shiftKey && e.code === "Space")) {
        e.preventDefault();
        if (recordingState === "idle") {
          setRecordingState("recording");
          startRecording();
        } else if (recordingState === "recording") {
          stopRecording(false);
          setRecordingState("processing");
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [recordingState, setRecordingState, setSettingsOpen]);
}
