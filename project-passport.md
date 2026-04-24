# MYSPEECH — Voice Typing Assistant — Project Passport

## 1. Overview

MYSPEECH — голосовой ассистент для ввода текста: нажал хоткей, проговорил, получил отформатированный текст в активное поле (Gmail, Slack, ChatGPT, редакторы кода, собственное web-app). Функциональный аналог Glaido, оригинальная реализация.

**Целевые пользователи**: founders, разработчики, knowledge workers, пишущие много текста и желающие ускорить ввод в 4–5 раз.

**Основные сценарии**:
- Быстрые ответы в Gmail/Slack через диктовку
- Написание промптов для ChatGPT/Claude без клавиатуры
- Создание заметок, писем, документов голосом
- Работа с мультиязычным контентом (RU/EN/HE в одном тексте)

## 2. Goals & Non-Goals

> **Reference**: функциональный паритет с Glaido macOS app (скриншоты в `/renders`).

**v1 должен** (desktop-first, на основе референса Glaido):
- **macOS desktop app** (Tauri 2) — primary platform, как у Glaido
- Global hotkeys (Push to talk, Persistent recording, Settings)
- System-wide insert через Accessibility API (в любое фокусное поле OS)
- Menu bar + Dock integration, Launch at login
- Streaming ASR (Deepgram), latency < 2s end-to-end
- Raw / Polished режимы
- RU, EN, HE (автодетект + manual override)
- **Home dashboard**: Time Saved, Dictation Speed (WPM), Day Streak, Recent Transcriptions (с иконкой source app)
- **Dictionary** (custom terms)
- **Snippets** (named, с URL/context биндингом)
- **Personalization**: preset rules (All lowercase, Sound excited, Talk like Yoda) + custom rules
- **Settings**: Transcription (mic, BT, language) / Hotkeys / Preferences (theme, menu bar, Dock, clipboard, sounds) / Account
- Auth (Clerk), free + Pro tier («Go Pro» pill)
- Dark theme (чёрный + lime-green `#C6F560` акцент)

**Вне scope v1**:
- Windows / Linux desktop — v2 (Tauri позволяет добавить позже)
- Browser extension — v2 (для кейсов без native insert)
- iOS / Android — не планируется
- Voice Agent Mode («Hey MySpeech») — v2
- Self-hosted Whisper — v3
- Offline mode — v3
- Real-time collaboration — не планируется

## 3. Functional Requirements (Glaido parity)

### Core capture
- **Push to talk**: hold hotkey → dictate → release. Default: `Fn` или `right Option`
- **Persistent recording**: tap hotkey → record, tap again or `Enter` to stop, `Esc` to cancel. Default: `Fn+Space`
- **Settings hotkey**: `Cmd+,` открывает settings panel
- Microphone selection (incl. Bluetooth opt-in auto-detect)
- Запись через native macOS AVFoundation (Tauri plugin) — низкая latency, нет permission quirks как в browser

### Insert layer (system-wide, macOS)
- Native: `NSPasteboard` + CGEventPost (simulate Cmd+V) в фокусное поле любого приложения
- Toggle «Copy to clipboard» — дополнительно кладёт текст в clipboard после paste
- Undo работает native в каждом target app

### Форматирование
- **Raw**: Deepgram output as-is
- **Polished** (default): Claude Sonnet 4.6 — пунктуация, абзацы, чистка слов-паразитов
- **Lightning mode** (Pro): минимальная latency, dictionary + heuristic, без LLM
- Custom system prompt через Personalization rules (preset + user-defined)

### Home dashboard
- **Time Saved** (например, «1h 38m») + мотивационный подзаголовок («That's cooking a three-course meal»)
- **Dictation Speed** (WPM, рассчитывается по всем сессиям) + сравнение с typing baseline («2.9x faster than typing»)
- **Day Streak** — счётчик дней подряд с хотя бы одной диктовкой
- **Recent Transcriptions** — список с preview, source app icon (Claude/Chrome/etc через `NSRunningApplication`), timestamp

### Dictionary
- CRUD: term + (optional) replacement + language
- Применяется pre-LLM (regex word boundary match)

### Snippets
- Named snippets с optional URL/context scope (snippet применяется только на `glaido.com`, например)
- Search через sidebar
- Триггер: voice phrase или hotkey

### Personalization
- **Preset rules** (встроенные): All lowercase, Sound excited!, Talk like Yoda
- **Custom rules** (Pro): «Your Rules 0/8» — до 8 rules
- Импорт formatting prompt из предыдущих версий / Glaido Classic (если миграция)
- Rules объединяются в system prompt для Claude

### Settings modal (4 tabs)
1. **Transcription**: microphone picker, Include Bluetooth devices toggle, Language (change button)
2. **Hotkeys**: Push to talk, Persistent recording, Agent (v2), Persistent agent (v2), Voice agent activation (v2), Settings shortcut
3. **Preferences**: Appearance (dark/light/system), Launch at login, Show in menu bar, Show in Dock, Copy to clipboard, Interaction sounds, Mute background
4. **Account**: email, Subscription (Manage plan), Setup wizard (restart), App updates, Permissions (mic/accessibility), Clear history

### Advanced (v2)
- Voice Agent Mode («Hey MySpeech» → агент-команды)
- Browser extension (для кейсов без accessibility permission)
- Per-app system prompts (Gmail→email tone, Slack→chat tone) на основе `NSRunningApplication`
- Windows/Linux ports

## 4. Non-Functional Requirements

| Метрика | Target |
|---------|--------|
| End-to-end latency (raw) | < 800ms p95 |
| End-to-end latency (polished) | < 2s p95 |
| ASR accuracy (RU/EN clean audio) | WER < 8% |
| Uptime | 99.5% |
| Audio retention | 0 по умолчанию, opt-in 7 дней |
| Transcript retention | 30d free / unlimited pro |
| Privacy | TLS, at-rest encryption, no third-party audio sharing |

## 5. System Architecture

### Stack
- **Desktop shell**: Tauri 2 (Rust core + WebView2/WKWebView) — ~10MB bundle vs Electron 150MB
- **UI**: React 19 + TypeScript + Tailwind + shadcn/ui (тёмная тема, lime-green accent)
- **Native bridges** (Tauri plugins / custom Rust commands):
  - `audio-capture` — AVFoundation on macOS, WASAPI on Windows
  - `global-hotkey` — `tauri-plugin-global-shortcut`
  - `accessibility-paste` — CGEventPost (macOS) через `objc2`/`core-graphics`
  - `menu-bar` — `tauri-plugin-tray`
  - `autostart` — `tauri-plugin-autostart`
  - `focused-app` — `NSWorkspace.frontmostApplication` для Recent Transcriptions icon
- **Backend**: Next.js 16 на Vercel (API only, UI внутри desktop app)
- **ASR**: Deepgram Nova-3 streaming (WebSocket direct из Tauri — auth через наш backend-issued token)
- **Formatter**: Claude Sonnet 4.6 через Vercel AI Gateway
- **Storage**: Neon Postgres (metadata, history, settings sync) + local SQLite (offline cache)
- **Auth**: Clerk (Tauri-friendly OAuth flow via deep-link)
- **Observability**: Sentry + PostHog

### Layers
1. **Capture** — Tauri Rust plugin: AVFoundation mic → WebSocket stream
2. **Transport** — direct WSS к Deepgram с ephemeral token (получен от backend)
3. **Formatter** — POST `/api/format` → Vercel Function → Claude via AI Gateway
4. **Insert** — Rust side: `NSPasteboard` write + synthetic Cmd+V via CGEventPost
5. **Storage sync** — local SQLite first, async sync to Neon через backend API
6. **Backend** — stateless Vercel Functions: token issuance, LLM proxy, sync endpoints

### Diagram

```
Web Client ──┐                           ┌── Deepgram (primary)
             ├─ WSS /api/stream ─ Backend ┤
Extension ───┘                           └── OpenAI (fallback via AI Gateway)
                        │
                        ├── AI Gateway → Claude Sonnet 4.6 (formatter)
                        ├── Neon Postgres (metadata)
                        ├── Vercel Blob (audio)
                        └── Clerk (auth)
```

## 6. API Surface

| Method | Path | Description |
|--------|------|-------------|
| WS | `/api/stream` | Прокси к Deepgram, stream transcripts |
| POST | `/api/transcribe` | Batch multipart audio → text (fallback) |
| POST | `/api/format` | `{text, mode, lang, templateId?}` → formatted text |
| GET | `/api/config` | Languages, modes, user quotas |
| CRUD | `/api/dictionary` | Custom vocabulary |
| CRUD | `/api/snippets` | Templates |
| GET | `/api/history` | Paginated transcript list |
| GET/PATCH | `/api/settings` | User preferences |

**Error model**: RFC 7807 (`{type, title, status, detail, instance}`).

### Example: POST /api/format

```json
// request
{ "text": "привет эээ хотел спросить про встречу", "mode": "polished", "lang": "ru" }

// response
{ "formatted": "Привет. Хотел спросить про встречу.", "tokensUsed": 47, "model": "anthropic/claude-sonnet-4.6" }
```

## 7. Data Model

```
users          (id, clerk_id, plan, created_at)
user_settings  (user_id PK, default_lang, default_mode, hotkey, system_prompt, save_audio)
transcripts    (id, user_id, raw_text, formatted_text, lang, mode, duration_ms,
                audio_blob_url?, created_at)
                INDEX(user_id, created_at DESC)
dictionaries   (id, user_id, term, replacement, lang)
snippets       (id, user_id, trigger, content, lang)
quotas         (user_id PK, words_used_week, reset_at, plan_limit)
sessions       (id, user_id, started_at, ended_at, words_count)
```

Storage: Neon Postgres + Drizzle ORM.

## 8. UX Flows

### Flow 1: Диктовка в Gmail (через extension)
1. Юзер в Gmail compose, фокус в body
2. `Ctrl+Shift+Space` → pill появляется в правом нижнем углу
3. Юзер говорит, видит live preview в pill
4. `Ctrl+Shift+Space` → финал, polished через ~1s, вставка в body
5. Built-in Gmail undo работает корректно

### Flow 2: Смена языка
1. Клик на pill → popup с language picker
2. Выбор HE → persist в `user_settings.default_lang`
3. Следующая диктовка — на HE

### Flow 3: Snippet
1. Settings → Snippets → add: `trigger="точка сиг"`, `content=<полная подпись>`
2. Диктовка: «спасибо, точка сиг» → «спасибо, \<подпись\>»

### Flow 4: History
1. Web-app → History tab
2. Список последних 50 транскриптов
3. Клик → re-copy / re-insert / delete

## 9. Rollout Plan

| Phase | Scope | Duration | Acceptance |
|-------|-------|----------|------------|
| 1. Web MVP | Record → batch transcribe → display | 2 нед | 30s RU/EN → текст за <3s |
| 2. Insert + Polished | Controlled insert, Claude formatter | 1 нед | Polished заметно чище raw |
| 3. Extension | MV3, hotkey, insert на любом сайте | 2-3 нед | Works on Gmail/Slack/ChatGPT |
| 4. Advanced | Snippets, dictionary, history, i18n | 2 нед | End-to-end user journey |
| 5. SaaS hardening | Billing, quotas, telemetry, onboarding | 1-2 нед | Paywall на free limit |

**Risk register**:
- MV3 offscreen quirks → mitigation: ранний прототип в Phase 3
- Insert в Google Docs/Monaco → mitigation: Clipboard API fallback, опциональный manual paste
- Latency на polished mode → mitigation: Claude Haiku 4.5 для fast mode + streaming

## 10. Open Questions

- Deepgram vs AssemblyAI — benchmark на RU/HE перед финальным выбором
- WS proxy vs direct Deepgram из offscreen (сложнее auth, но -1 hop latency)
- Desktop: Tauri vs native Swift/Win32 — отложено до user demand
- Monetization: Stripe через Clerk или Lemon Squeezy?
- Self-hosted Whisper для enterprise-tier (privacy) — когда?

## 11. Security & Secrets Management

> ⚠️ **КРИТИЧЕСКИ ВАЖНО**: Ни один секрет, ключ, токен или credential НЕ ДОЛЖЕН попасть в git-репозиторий. Нарушение = немедленная ротация всех ключей.

### 11.1 Что считается секретом

| Тип | Примеры | Где хранить |
|-----|---------|-------------|
| Service Account Keys | `*.json` (GCP), `*.pem` | Secret Manager / env vars |
| API Keys | Deepgram, Anthropic, Clerk, Stripe | `.env.local` (локально), Vercel/Railway env vars (prod) |
| Private Keys | RSA, SSL/TLS certificates | Secret Manager |
| Database URLs | `DATABASE_URL`, connection strings | `.env.local` + prod env vars |
| OAuth secrets | Client secrets, JWT signing keys | Secret Manager |
| Webhook secrets | Stripe webhook secret, Clerk signing | Prod env vars |

### 11.2 Правила работы с секретами

1. **Все ключи — через переменные окружения**
   ```bash
   # .env.local (НИКОГДА не коммитится)
   DEEPGRAM_API_KEY=dg_xxx
   ANTHROPIC_API_KEY=sk-ant-xxx
   CLERK_SECRET_KEY=sk_live_xxx
   DATABASE_URL=postgresql://...
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/local/sa.json
   ```

2. **Service Account JSON хранится ТОЛЬКО локально**
   - Файл `myspeetch-*.json` — это Google Cloud Service Account
   - В `.gitignore` заблокированы ВСЕ `.json` файлы
   - В production: используй Workload Identity Federation (без файлов)

3. **Файл `.env.example` — ЕДИНСТВЕННЫЙ коммитится**
   ```bash
   # .env.example (safe to commit — только имена, без значений)
   DEEPGRAM_API_KEY=
   ANTHROPIC_API_KEY=
   CLERK_SECRET_KEY=
   CLERK_PUBLISHABLE_KEY=
   DATABASE_URL=
   ```

4. **Pre-commit проверки**
   - Включён GitHub Push Protection (уже заблокировал утечку)
   - Рекомендуется: `gitleaks` или `trufflehog` в CI pipeline
   - Рекомендуется: `pre-commit` hook с `detect-secrets`

### 11.3 Ротация ключей (Incident Response)

Если секрет **случайно попал** в git:

1. **Немедленно** ротировать ключ в соответствующем сервисе
2. Удалить из git history: `git filter-branch` или `BFG Repo-Cleaner`
3. Force push с очищенной историей
4. Проверить логи сервиса на несанкционированный доступ
5. Документировать инцидент

### 11.4 Среды и хранение

| Среда | Хранение секретов |
|-------|-------------------|
| **Local dev** | `.env.local` (в `.gitignore`) |
| **CI/CD** | GitHub Actions Secrets / Vercel env vars |
| **Staging** | Vercel environment variables (Preview) |
| **Production** | Vercel environment variables (Production) + GCP Secret Manager |

### 11.5 Checklist безопасности для каждого PR

- [ ] Нет hardcoded ключей, токенов, паролей в коде
- [ ] Нет `.env` файлов в коммите
- [ ] Нет JSON credentials в коммите
- [ ] Нет скриншотов с видимыми ключами/URLs
- [ ] API ключи читаются из `process.env.*`
- [ ] Новые секреты добавлены в `.env.example` (только имена)
- [ ] Логирование НЕ содержит секретов (masked)

### 11.6 .gitignore покрытие

Файл `.gitignore` блокирует:
- ✅ Все JSON файлы (credentials, service accounts)
- ✅ Все PEM/KEY/P12 файлы (приватные ключи)
- ✅ Все .env файлы (переменные окружения)
- ✅ Все изображения (скриншоты, рендеры — могут содержать чувствительные данные)
- ✅ OS-файлы (.DS_Store и т.д.)
- ✅ IDE-файлы (.vscode, .idea)
- ✅ Build артефакты (node_modules, dist, target)
- ✅ Логи и temp файлы
