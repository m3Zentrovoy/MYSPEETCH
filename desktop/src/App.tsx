import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import SettingsModal from "@/components/SettingsModal";
import RecordingPill from "@/components/RecordingPill";
import Home from "@/pages/Home";
import Dictionary from "@/pages/Dictionary";
import Snippets from "@/pages/Snippets";
import Personalization from "@/pages/Personalization";
import { useHotkey } from "@/hooks/useHotkey";
import "./index.css";

export default function App() {
  useHotkey();

  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-[var(--bg)]">
        {/* macOS traffic-light drag region */}
        <div
          className="fixed top-0 left-0 right-0 h-10 z-50"
          data-tauri-drag-region
          style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
        />

        {/* Go Pro button */}
        <button className="fixed top-2 right-3 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--lime)] text-black hover:bg-[var(--lime-hover)] transition-colors">
          ⚡ Go Pro
        </button>

        <Sidebar />

        <main className="flex-1 flex flex-col overflow-hidden relative">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dictionary" element={<Dictionary />} />
            <Route path="/snippets" element={<Snippets />} />
            <Route path="/personalization" element={<Personalization />} />
          </Routes>
        </main>

        <RecordingPill />
        <SettingsModal />
      </div>
    </BrowserRouter>
  );
}
