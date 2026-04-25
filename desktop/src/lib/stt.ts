const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8080";

export async function transcribeAudio(audio: Blob, lang: string): Promise<string> {
  const form = new FormData();
  form.append("audio", audio, "recording.webm");
  form.append("lang", lang === "auto" ? "" : lang);

  const res = await fetch(`${BACKEND_URL}/transcribe`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`STT error ${res.status}: ${err}`);
  }

  const data = await res.json() as { transcript: string };
  return data.transcript;
}
