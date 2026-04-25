import { FileText, Plus, Trash2, Search } from "lucide-react";
import { useState } from "react";
import { useAppStore } from "@/store/app";

export default function Snippets() {
  const { snippets, addSnippet, removeSnippet } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [trigger, setTrigger] = useState("");

  function handleAdd() {
    if (!name.trim() || !content.trim()) return;
    addSnippet({ id: crypto.randomUUID(), name: name.trim(), content: content.trim(), trigger: trigger.trim() });
    setName(""); setContent(""); setTrigger(""); setShowAdd(false);
  }

  const filtered = snippets.filter(
    (s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[var(--border)]">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mr-auto">SNIPPETS</span>
        <div className="flex items-center gap-1.5 bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5">
          <Search size={12} className="text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search snippets..."
            className="bg-transparent text-xs text-[var(--text)] outline-none w-36 placeholder:text-[var(--text-muted)]"
          />
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--surface2)] hover:bg-[var(--border)] text-[var(--text)] transition-colors"
        >
          <Plus size={13} /> Add snippet
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="mx-6 mt-4 p-4 bg-[var(--surface)] rounded-xl border border-[var(--border)] space-y-3">
          <div className="space-y-2">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Snippet name (e.g. My Signature)"
              className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--lime)] transition-colors"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Content — text that will be inserted"
              rows={3}
              className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--lime)] resize-none transition-colors"
            />
            <input
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              placeholder="Voice trigger (optional, e.g. insert signature)"
              className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--lime)] transition-colors"
            />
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
        {filtered.length === 0 && snippets.length === 0 ? (
          <EmptySnippets onAdd={() => setShowAdd(true)} />
        ) : filtered.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] text-center mt-16">No snippets match "{search}"</p>
        ) : (
          <div className="space-y-1">
            {filtered.map((s) => (
              <div key={s.id} className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--surface)] group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text)]">{s.name}</p>
                  <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{s.content}</p>
                </div>
                <button
                  onClick={() => removeSnippet(s.id)}
                  className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-red-400 transition-all mt-0.5"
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

function EmptySnippets({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center">
      <div className="w-12 h-12 rounded-xl bg-[var(--surface)] flex items-center justify-center mb-4">
        <FileText size={22} className="text-[var(--text-muted)]" />
      </div>
      <p className="text-sm font-medium text-[var(--text)] mb-1">No snippets yet</p>
      <p className="text-xs text-[var(--text-muted)] mb-4 max-w-[260px]">
        Create text snippets that you can insert with a voice trigger or hotkey.
      </p>
      <button
        onClick={onAdd}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--lime)] text-black hover:bg-[var(--lime-hover)] transition-colors"
      >
        <Plus size={14} /> Add snippet
      </button>
    </div>
  );
}
