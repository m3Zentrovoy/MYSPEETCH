import { X, Mic, Keyboard, Settings2, User } from "lucide-react";
import { useAppStore } from "@/store/app";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "transcription" as const, icon: Mic, label: "Transcription" },
  { id: "hotkeys" as const, icon: Keyboard, label: "Hotkeys" },
  { id: "preferences" as const, icon: Settings2, label: "Preferences" },
  { id: "account" as const, icon: User, label: "Account" },
];

const LANGUAGES = [
  { code: "ru", label: "Russian" },
  { code: "en", label: "English" },
  { code: "he", label: "Hebrew" },
  { code: "auto", label: "Auto-detect" },
];

const HOTKEYS = [
  { id: "push", label: "Push to talk", description: "Hold to dictate a short message", key: "⌥" },
  { id: "persist", label: "Persistent recording", description: "Press once to record, press again or Enter to stop. Esc to cancel.", key: "Fn Space" },
  { id: "agent", label: "Agent", description: "Hold to activate agent mode", key: "⌥ =" },
  { id: "persist_agent", label: "Persistent agent", description: "Press once for agent, press again or Enter to stop. Esc to cancel.", key: "⌘ Space" },
  { id: "voice", label: "Voice agent activation", description: "Start a dictation, then say Hey MySpeetch followed by your command", key: "Hey MySpeetch" },
  { id: "settings", label: "Settings", description: "Open the settings panel", key: "⌘ ," },
];

export default function SettingsModal() {
  const { settingsOpen, settingsTab, setSettingsOpen, lang, setLang, copyToClipboard, interactionSounds, launchAtLogin, showInMenuBar, clearHistory } = useAppStore();

  if (!settingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setSettingsOpen(false)}>
      <div
        className="w-[640px] bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h2 className="text-sm font-semibold text-[var(--text)]">Settings</h2>
          <button onClick={() => setSettingsOpen(false)} className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="flex h-[440px]">
          {/* Sidebar */}
          <div className="w-[160px] border-r border-[var(--border)] p-2 space-y-0.5">
            {TABS.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setSettingsOpen(true, id)}
                className={cn(
                  "flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm transition-colors",
                  settingsTab === id
                    ? "bg-[var(--surface2)] text-[var(--text)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface2)]"
                )}
              >
                <Icon size={14} strokeWidth={1.8} />
                {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {settingsTab === "transcription" && (
              <TranscriptionTab lang={lang} setLang={setLang} />
            )}
            {settingsTab === "hotkeys" && <HotkeysTab />}
            {settingsTab === "preferences" && (
              <PreferencesTab copyToClipboard={copyToClipboard} interactionSounds={interactionSounds} launchAtLogin={launchAtLogin} showInMenuBar={showInMenuBar} />
            )}
            {settingsTab === "account" && <AccountTab onClearHistory={clearHistory} />}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-2 border-t border-[var(--border)]">
          <span className="text-[10px] text-[var(--text-muted)]">Version 0.1.0</span>
        </div>
      </div>
    </div>
  );
}

function Row({ label, description, action }: { label: string; description: string; action: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-[var(--border)] last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-[var(--text)]">{label}</p>
        <p className="text-xs text-[var(--text-muted)]">{description}</p>
      </div>
      <div className="flex-shrink-0">{action}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={cn("w-10 h-5.5 rounded-full transition-colors relative", checked ? "bg-[var(--lime)]" : "bg-[var(--surface2)]")}
      style={{ height: "22px", width: "40px" }}
    >
      <span className={cn("absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow transition-all", checked ? "left-[19px]" : "left-0.5")} style={{ width: "18px", height: "18px", top: "2px" }} />
    </button>
  );
}

function SettingsBtn({ label }: { label: string }) {
  return (
    <button className="px-3 py-1.5 rounded-lg text-xs bg-[var(--surface2)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] transition-colors">
      {label}
    </button>
  );
}

function TranscriptionTab({ lang, setLang }: { lang: string; setLang: (l: string) => void }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-[var(--text)] mb-3">Transcription</h3>
      <Row
        label="Microphone"
        description="Select your input device"
        action={
          <select className="bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text)] outline-none">
            <option>Auto-detect (MacBook Air Microphone)</option>
          </select>
        }
      />
      <Row
        label="Include Bluetooth devices"
        description="Allow auto-detect to pick Bluetooth microphones"
        action={<Toggle checked={false} onChange={() => {}} />}
      />
      <Row
        label="Language"
        description="Set your transcription language"
        action={
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text)] outline-none"
          >
            {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        }
      />
    </div>
  );
}

function HotkeysTab() {
  return (
    <div>
      <h3 className="text-sm font-semibold text-[var(--text)] mb-3">Hotkeys</h3>
      {HOTKEYS.map((hk) => (
        <div key={hk.id} className="flex items-center gap-3 py-3 border-b border-[var(--border)] last:border-0">
          <div className="w-7 h-7 rounded-lg bg-[var(--surface2)] flex items-center justify-center flex-shrink-0">
            🎙️
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-[var(--text)]">{hk.label}</p>
            <p className="text-xs text-[var(--text-muted)] leading-tight">{hk.description}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="text-[var(--text-muted)] hover:text-[var(--text)]">✏️</button>
            <kbd className="px-2 py-0.5 text-xs bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text-muted)]">{hk.key}</kbd>
          </div>
        </div>
      ))}
    </div>
  );
}

function PreferencesTab({ copyToClipboard, interactionSounds, launchAtLogin, showInMenuBar }: {
  copyToClipboard: boolean; interactionSounds: boolean; launchAtLogin: boolean; showInMenuBar: boolean;
}) {
  const store = useAppStore();
  return (
    <div>
      <h3 className="text-sm font-semibold text-[var(--text)] mb-3">Preferences</h3>
      <Row label="Appearance" description="Choose between dark, light, or system theme"
        action={
          <select className="bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text)] outline-none">
            <option>Dark</option><option>Light</option><option>System</option>
          </select>
        }
      />
      <Row label="Launch app at login" description="Start MYSPEETCH automatically when you log in"
        action={<Toggle checked={launchAtLogin} onChange={() => store.setSettingsOpen(true)} />}
      />
      <Row label="Show in Menu bar" description="Display MYSPEETCH icon in the menu bar"
        action={<Toggle checked={showInMenuBar} onChange={() => store.setSettingsOpen(true)} />}
      />
      <Row label="Copy to clipboard" description="Also copy transcribed text to the clipboard after pasting"
        action={<Toggle checked={copyToClipboard} onChange={() => store.setSettingsOpen(true)} />}
      />
      <Row label="Interaction sounds" description="Play audio feedback when recording starts and stops"
        action={<Toggle checked={interactionSounds} onChange={() => store.setSettingsOpen(true)} />}
      />
    </div>
  );
}

function AccountTab({ onClearHistory }: { onClearHistory: () => void }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-[var(--text)] mb-3">Account</h3>
      <Row label="bokerowl69@gmail.com" description="Manage your MYSPEETCH account" action={<SettingsBtn label="Manage account" />} />
      <Row label="Subscription" description="View and manage your current plan" action={<SettingsBtn label="Manage plan" />} />
      <Row label="Setup wizard" description="Re-run the initial setup process" action={<SettingsBtn label="Restart wizard" />} />
      <Row label="App updates" description="Check for the latest version now" action={<SettingsBtn label="Check for updates" />} />
      <Row label="Permissions" description="Check and request app permissions" action={<SettingsBtn label="Check permissions" />} />
      <Row
        label="Clear history"
        description="Permanently delete all transcriptions"
        action={
          <button
            onClick={onClearHistory}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500 hover:bg-red-600 text-white transition-colors"
          >
            Clear history
          </button>
        }
      />
    </div>
  );
}
