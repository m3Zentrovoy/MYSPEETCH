import { useEffect, useRef, useState } from "react";
import { X, Mic } from "lucide-react";
import { useAppStore } from "@/store/app";
import { cn } from "@/lib/utils";

export default function RecordingPill() {
  const { recordingState, interimText, mode, setRecordingState, setInterimText, setMode } = useAppStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number>(0);
  const [elapsed, setElapsed] = useState(0);
  const startTimeRef = useRef<number>(0);

  const isRecording = recordingState === "recording";
  const isVisible = recordingState !== "idle";

  // Waveform animation
  useEffect(() => {
    if (!isRecording || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;

    function draw() {
      animFrameRef.current = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!analyserRef.current) {
        // Draw flat line when no analyser yet
        ctx.strokeStyle = "#c6f560";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
        return;
      }
      const data = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteTimeDomainData(data);
      ctx.strokeStyle = "#c6f560";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const step = canvas.width / data.length;
      data.forEach((v, i) => {
        const y = ((v - 128) / 128) * (canvas.height / 2) + canvas.height / 2;
        i === 0 ? ctx.moveTo(i * step, y) : ctx.lineTo(i * step, y);
      });
      ctx.stroke();
    }
    draw();
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isRecording]);

  // Elapsed timer
  useEffect(() => {
    if (!isRecording) { setElapsed(0); return; }
    startTimeRef.current = Date.now();
    const iv = setInterval(() => setElapsed(Date.now() - startTimeRef.current), 100);
    return () => clearInterval(iv);
  }, [isRecording]);

  if (!isVisible) return null;

  const secs = Math.floor(elapsed / 1000);
  const timeStr = `${Math.floor(secs / 60).toString().padStart(2, "0")}:${(secs % 60).toString().padStart(2, "0")}`;

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <div className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl transition-all",
        isRecording
          ? "bg-[#0f1a0a] border-[var(--lime)]/30"
          : "bg-[var(--surface)] border-[var(--border)]"
      )}>
        {/* Mic indicator */}
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
          isRecording ? "bg-[var(--lime)]/20" : "bg-[var(--surface2)]"
        )}>
          <Mic size={15} className={isRecording ? "text-[var(--lime)]" : "text-[var(--text-muted)]"} />
        </div>

        {/* Waveform or processing */}
        {isRecording ? (
          <canvas ref={canvasRef} width={80} height={28} className="opacity-90" />
        ) : (
          <div className="w-20 flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        )}

        {/* Timer */}
        {isRecording && (
          <span className="text-xs font-mono text-[var(--lime)] min-w-[36px]">{timeStr}</span>
        )}

        {/* Interim text preview */}
        {interimText && (
          <span className="text-xs text-[var(--text-muted)] max-w-[200px] truncate">{interimText}</span>
        )}

        {/* Mode toggle */}
        <div className="flex items-center gap-0.5 bg-[var(--surface2)] rounded-lg p-0.5 ml-1">
          {(["raw", "polished"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "px-2 py-1 rounded text-[10px] font-medium transition-colors capitalize",
                mode === m ? "bg-[var(--lime)] text-black" : "text-[var(--text-muted)] hover:text-[var(--text)]"
              )}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Cancel */}
        <button
          onClick={() => { setRecordingState("idle"); setInterimText(""); }}
          className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
