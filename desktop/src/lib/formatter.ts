const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8080";

interface FormatOpts {
  lang: string;
  rules: string[];
  dictionary: string[];
}

export async function formatText(rawText: string, opts: FormatOpts): Promise<string> {
  const res = await fetch(`${BACKEND_URL}/format`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: rawText, lang: opts.lang, rules: opts.rules, dictionary: opts.dictionary }),
  });

  if (!res.ok) return rawText; // fallback to raw on error

  const data = await res.json() as { formatted: string };
  return data.formatted ?? rawText;
}
