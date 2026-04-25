const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const LANG_NAMES = { ru: "Russian", en: "English", he: "Hebrew", auto: "auto-detect" };

export async function formatHandler(req, res) {
  try {
    const { text, lang = "ru", rules = [], dictionary = [] } = req.body;
    if (!text?.trim()) return res.json({ formatted: text });

    const langName = LANG_NAMES[lang] ?? "Russian";
    const rulesStr = rules.length ? `\nApply these style rules:\n${rules.map((r, i) => `${i + 1}. ${r}`).join("\n")}` : "";
    const dictStr = dictionary.length ? `\nCustom dictionary replacements: ${dictionary.join(", ")}` : "";

    const systemPrompt = `You are a dictation editor. Convert speech-to-text output into clean, ready-to-use text.
Rules:
- Fix recognition errors based on context
- Add proper punctuation and paragraph breaks
- Remove filler words (uh, um, эээ, ну, короче)
- Keep the original meaning and voice
- Do NOT add anything that wasn't said
- Language: ${langName}${rulesStr}${dictStr}
Respond with ONLY the corrected text, no commentary.`;

    const body = {
      contents: [{ parts: [{ text: `${systemPrompt}\n\nInput: ${text}` }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
    };

    const geminiRes = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!geminiRes.ok) {
      console.error("Gemini error:", await geminiRes.text());
      return res.json({ formatted: text }); // fallback to raw
    }

    const data = await geminiRes.json();
    const formatted = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? text;
    res.json({ formatted });
  } catch (err) {
    console.error("Format error:", err);
    res.json({ formatted: req.body?.text ?? "" });
  }
}
