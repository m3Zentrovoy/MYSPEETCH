import { BookOpen, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAppStore } from "@/store/app";

export default function Dictionary() {
  const { dictionary, addDictionaryEntry, removeDictionaryEntry } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [term, setTerm] = useState("");
  const [replacement, setReplacement] = useState("");

  function handleAdd() {
    if (!term.trim()) return;
    addDictionaryEntry({ id: crypto.randomUUID(), term: term.trim(), replacement: replacement.trim() });
    setTerm(""); setReplacement(""); setShowAdd(false);
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">DICTIONARY</span>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--surface2)] hover:bg-[var(--border)] text-[var(--text)] transition-colors"
        >
          <Plus size={13} /> Add word
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="mx-6 mt-4 p-4 bg-[var(--surface)] rounded-xl border border-[var(--border)] space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Term (spoken)</label>
              <input
                autoFocus
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="e.g. MySpeetch"
                className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--lime)] transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Replacement (optional)</label>
              <input
                value={replacement}
                onChange={(e) => setReplacement(e.target.value)}
                placeholder="e.g. MYSPEETCH"
                className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--lime)] transition-colors"
              />
            </div>
          </div>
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

      {/* List */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {dictionary.length === 0 ? (
          <EmptyDictionary onAdd={() => setShowAdd(true)} />
        ) : (
          <div className="space-y-1">
            {dictionary.map((entry) => (
              <div key={entry.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--surface)] group">
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-[var(--text)]">{entry.term}</span>
                  {entry.replacement && (
                    <span className="text-sm text-[var(--text-muted)]"> → {entry.replacement}</span>
                  )}
                </div>
                <button
                  onClick={() => removeDictionaryEntry(entry.id)}
                  className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-red-400 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyDictionary({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center">
      <div className="w-12 h-12 rounded-xl bg-[var(--surface)] flex items-center justify-center mb-4">
        <BookOpen size={22} className="text-[var(--text-muted)]" />
      </div>
      <p className="text-sm font-medium text-[var(--text)] mb-1">No words added</p>
      <p className="text-xs text-[var(--text-muted)] mb-4 max-w-[260px]">
        Add your first word to the dictionary and enable auto-correction for names and custom terms.
      </p>
      <button
        onClick={onAdd}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--lime)] text-black hover:bg-[var(--lime-hover)] transition-colors"
      >
        <Plus size={14} /> Add word
      </button>
    </div>
  );
}
