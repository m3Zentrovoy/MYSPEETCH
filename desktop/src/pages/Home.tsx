import { Zap, Clock, Timer, Flame } from "lucide-react";
import { useAppStore, type Transcript } from "@/store/app";

function formatDuration(ms: number) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function funLabel(ms: number) {
  const h = ms / 3600000;
  if (h < 0.1) return "Just getting started!";
  if (h < 0.5) return "Warming up nicely";
  if (h < 1) return "Getting into the groove";
  if (h < 2) return "That's cooking a three-course meal";
  if (h < 5) return "You're on fire 🔥";
  return "Absolute dictation machine";
}

function wpmLabel(wpm: number) {
  if (wpm === 0) return "Start dictating to measure speed";
  const ratio = (wpm / 40).toFixed(1);
  return `${ratio}x faster than typing`;
}

export default function Home() {
  const { transcripts, stats } = useAppStore();

  const totalWords = stats.totalWords;
  const totalRecordingMs = transcripts.reduce((sum, t) => sum + t.durationMs, 0);
  const wpm = totalRecordingMs > 0 ? Math.round((totalWords / totalRecordingMs) * 60000) : 0;

  // Group transcripts by day
  const grouped = transcripts.reduce<Record<string, typeof transcripts>>((acc, t) => {
    const day = new Date(t.createdAt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    if (!acc[day]) acc[day] = [];
    acc[day].push(t);
    return acc;
  }, {});

  return (
    <div className="flex-1 overflow-y-auto p-6">
      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard
          icon={<Clock size={16} className="text-[var(--lime)]" />}
          label="TIME SAVED"
          value={stats.timeSavedMs > 0 ? formatDuration(stats.timeSavedMs) : "0m"}
          sub={funLabel(stats.timeSavedMs / 3600000)}
        />
        <StatCard
          icon={<Zap size={16} className="text-[var(--lime)]" />}
          label="DICTATION SPEED"
          value={wpm > 0 ? `${wpm} wpm` : "—"}
          sub={wpmLabel(wpm)}
        />
        <StatCard
          icon={<Flame size={16} className="text-[var(--lime)]" />}
          label="DAY STREAK"
          value={stats.streakDays > 0 ? `${stats.streakDays} days` : "0 days"}
          sub={stats.streakDays === 0 ? "Dictate today to start!" : stats.streakDays === 1 ? "Great start!" : "Keep it up!"}
        />
      </div>

      {/* Recent transcriptions */}
      {transcripts.length === 0 ? (
        <EmptyState />
      ) : (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-3">
            RECENT TRANSCRIPTIONS
          </p>
          {Object.entries(grouped).map(([day, items]) => (
            <div key={day} className="mb-4">
              <p className="text-xs text-[var(--text-muted)] mb-2">{day}</p>
              <div className="space-y-0.5">
                {items.map((t) => (
                  <TranscriptRow key={t.id} transcript={t} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub: string }) {
  return (
    <div className="bg-[var(--surface)] rounded-xl p-4 border border-[var(--border)]">
      <div className="flex items-center gap-1.5 mb-2">
        {icon}
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">{label}</span>
      </div>
      <p className="text-2xl font-bold text-[var(--text)] mb-1">{value}</p>
      <p className="text-xs text-[var(--text-muted)]">{sub}</p>
    </div>
  );
}

function TranscriptRow({ transcript: t }: { transcript: Transcript }) {
  const time = new Date(t.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--surface)] cursor-pointer group">
      <div className="w-7 h-7 rounded-lg bg-[var(--surface2)] flex items-center justify-center flex-shrink-0 text-base">
        {t.appIcon ?? "🎙️"}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-[var(--text)] truncate">{t.text}</p>
        <p className="text-xs text-[var(--text-muted)]">{t.appName}</p>
      </div>
      <span className="text-xs text-[var(--text-muted)] flex-shrink-0">{time}</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-center">
      <Timer size={32} className="text-[var(--surface2)] mb-3" />
      <p className="text-sm font-medium text-[var(--text-muted)]">No transcriptions yet</p>
      <p className="text-xs text-[var(--text-muted)] mt-1">Press the hotkey and start speaking</p>
    </div>
  );
}
