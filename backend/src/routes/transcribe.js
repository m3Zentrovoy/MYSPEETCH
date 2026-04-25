import { SpeechClient } from "@google-cloud/speech";

// On Cloud Run: ADC is used automatically (no keyFilename needed).
// Locally: set GOOGLE_APPLICATION_CREDENTIALS to the JSON path.
const speechClient = process.env.GOOGLE_APPLICATION_CREDENTIALS
  ? new SpeechClient({ keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS })
  : new SpeechClient();

const LANG_MAP = {
  ru: "ru-RU",
  en: "en-US",
  he: "iw-IL",
  "": "ru-RU", // default
};

export async function transcribeHandler(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: "No audio file" });

    const lang = req.body.lang ?? "";
    const languageCode = LANG_MAP[lang] ?? "ru-RU";
    const audioBytes = req.file.buffer.toString("base64");

    const [response] = await speechClient.recognize({
      config: {
        encoding: "WEBM_OPUS",
        sampleRateHertz: 16000,
        languageCode,
        model: "latest_long",
        enableAutomaticPunctuation: true,
        useEnhanced: true,
      },
      audio: { content: audioBytes },
    });

    const transcript = response.results
      ?.map((r) => r.alternatives?.[0]?.transcript ?? "")
      .join(" ")
      .trim() ?? "";

    res.json({ transcript, language: languageCode });
  } catch (err) {
    console.error("STT error:", err);
    res.status(500).json({ error: err.message });
  }
}
