import { Home, BookOpen, FileText, Sliders, Gift, ChevronDown, Settings, Users, Bug, Mail, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAppStore } from "@/store/app";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/dictionary", icon: BookOpen, label: "Dictionary" },
  { to: "/snippets", icon: FileText, label: "Snippets" },
  { to: "/personalization", icon: Sliders, label: "Personalization" },
];

export default function Sidebar() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);

  return (
    <aside className="w-[200px] flex-shrink-0 flex flex-col h-full border-r border-[var(--border)] bg-[var(--bg)]">
      {/* macOS traffic light spacer */}
      <div className="h-10" />

      {/* Nav */}
      <nav className="flex-1 px-2 space-y-0.5">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-[var(--surface2)] text-[var(--text)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]"
              )
            }
          >
            <Icon size={15} strokeWidth={1.8} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-2 pb-3 space-y-0.5">
        <button
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] w-full"
          onClick={() => {}}
        >
          <Gift size={15} strokeWidth={1.8} />
          Get a free month
        </button>

        {/* User menu */}
        <div className="relative">
          <button
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text)] hover:bg-[var(--surface)] w-full"
            onClick={() => setUserMenuOpen((v) => !v)}
          >
            <div className="w-5 h-5 rounded-full bg-[var(--lime)] flex items-center justify-center text-black font-semibold text-[10px] flex-shrink-0">
              M
            </div>
            <span className="flex-1 text-left">Maksim</span>
            <ChevronDown size={13} className={cn("transition-transform", userMenuOpen && "rotate-180")} />
          </button>

          {userMenuOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1 bg-[var(--surface2)] border border-[var(--border)] rounded-xl overflow-hidden shadow-xl z-50">
              {[
                { icon: Settings, label: "Settings", action: () => { setSettingsOpen(true); setUserMenuOpen(false); } },
                { icon: Users, label: "Community", action: () => {} },
                { icon: Bug, label: "Report a bug", action: () => {} },
                { icon: Mail, label: "Contact", action: () => {} },
                { icon: LogOut, label: "Sign out...", action: () => {} },
              ].map(({ icon: Icon, label, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] w-full"
                >
                  <Icon size={14} strokeWidth={1.8} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
