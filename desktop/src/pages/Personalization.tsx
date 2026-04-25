import { Sliders, Plus, Trash2, Zap, Type, Star } from "lucide-react";
import { useState } from "react";
import { useAppStore } from "@/store/app";
import { cn } from "@/lib/utils";

const PRESET_ICONS: Record<string, React.ReactNode> = {
  p1: <Type size={16} />,
  p2: <Zap size={16} />,
  p3: <Star size={16} />,
};

export default function Personalization() {
  const { rules, toggleRule, addRule, removeRule } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");

  const presets = rules.filter((r) => r.id.startsWith("p"));
  const custom = rules.filter((r) => !r.id.startsWith("p"));

  function handleAdd() {
    if (!name.trim() || !prompt.trim()) return;
    addRule({ id: crypto.randomUUID(), name: name.trim(), prompt: prompt.trim(), enabled: true });
    setName(""); setPrompt(""); setShowAdd(false);
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center px-6 py-4 border-b border-[var(--border)]">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">PERSONALIZATION</span>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {/* Preset cards */}
        <div className="grid grid-cols-3 gap-3">
          {presets.map((rule) => (
            <PresetCard
              key={rule.id}
              rule={rule}
              icon={PRESET_ICONS[rule.id] ?? <Zap size={16} />}
              onToggle={() => toggleRule(rule.id)}
            />
          ))}
        </div>

        {/* Custom rules section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest">
              YOUR RULES {custom.length}/8
            </span>
            {custom.length < 8 && (
              <button
                onClick={() => setShowAdd(true)}
                className="flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              >
                <Plus size={12} /> Add rule
              </button>
            )}
          </div>

          {/* Add form */}
          {showAdd && (
            <div className="mb-3 p-4 bg-[var(--surface)] rounded-xl border border-[var(--border)] space-y-3">
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rule name (e.g. Always formal)"
                className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--lime)] transition-colors"
              />
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Instruction for the AI (e.g. Always use formal tone and avoid contractions)"
                rows={2}
                className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--lime)] resize-none transition-colors"
              />
              <div className="flex gap-2 justify-end">
                <button onClick={() => setShowAdd(false)} className="px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text)]">Cancel</button>
                <button
                  onClick={handleAdd}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[var(--lime)] text-black hover:bg-[var(--lime-hover)] transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {custom.length === 0 && !showAdd ? (
            <EmptyRules onAdd={() => setShowAdd(true)} />
          ) : (
            <div className="space-y-1">
              {custom.map((rule) => (
                <div key={rule.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--surface)] group">
                  <Toggle checked={rule.enabled} onChange={() => toggleRule(rule.id)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--text)]">{rule.name}</p>
                    <p className="text-xs text-[var(--text-muted)] truncate">{rule.prompt}</p>
                  </div>
                  <button
                    onClick={() => removeRule(rule.id)}
                    className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-red-400 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Import prompt hint */}
        <div className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface)] rounded-xl border border-[var(--border)] text-xs text-[var(--text-muted)]">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
          Imported formatting prompt from MYSPEETCH Classic
          <span className="ml-auto">∧</span>
        </div>
      </div>
    </div>
  );
}

function PresetCard({ rule, icon, onToggle }: { rule: { id: string; name: string; prompt: string; enabled: boolean }; icon: React.ReactNode; onToggle: () => void }) {
  return (
    <div
      className={cn(
        "relative p-3.5 rounded-xl border cursor-pointer transition-all select-none",
        rule.enabled
          ? "border-[var(--lime)] bg-[var(--surface)]"
          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--text-muted)]"
      )}
      onClick={onToggle}
    >
      <div className="text-[var(--text-muted)] mb-2">{icon}</div>
      <p className="text-sm font-medium text-[var(--text)] leading-tight mb-1">{rule.name}</p>
      <p className="text-[11px] text-[var(--text-muted)] leading-tight">{rule.prompt}</p>
      <div
        className={cn(
          "absolute top-2.5 right-2.5 w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold transition-colors",
          rule.enabled
            ? "border-[var(--lime)] bg-[var(--lime)] text-black"
            : "border-[var(--border)] text-[var(--text-muted)]"
        )}
      >
        {rule.enabled ? "✓" : "+"}
      </div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={cn(
        "w-9 h-5 rounded-full transition-colors flex-shrink-0 relative",
        checked ? "bg-[var(--lime)]" : "bg-[var(--surface2)]"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all",
          checked ? "left-[18px]" : "left-0.5"
        )}
      />
    </button>
  );
}

function EmptyRules({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-xl bg-[var(--surface)] flex items-center justify-center mb-4">
        <Sliders size={22} className="text-[var(--text-muted)]" />
      </div>
      <p className="text-sm font-medium text-[var(--text)] mb-1">No rules added</p>
      <p className="text-xs text-[var(--text-muted)] mb-4 max-w-[260px]">
        Add a rule and customize the tone, style and format of your transcriptions.
      </p>
      <button
        onClick={onAdd}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--lime)] text-black hover:bg-[var(--lime-hover)] transition-colors"
      >
        <Plus size={14} /> Add rule
      </button>
    </div>
  );
}
