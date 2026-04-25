import { invoke } from "@tauri-apps/api/core";

export async function pasteText(text: string): Promise<void> {
  try {
    // Write to clipboard, then invoke Rust command to simulate Cmd+V
    await navigator.clipboard.writeText(text);
    await invoke("paste_text", { text });
  } catch (err) {
    // Fallback: at least clipboard is set, user can paste manually
    console.warn("Auto-paste failed, text is in clipboard:", err);
  }
}
