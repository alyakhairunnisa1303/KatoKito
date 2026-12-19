"use client";

export default function ScoreRing({ score, size = 104 }: { score: number; size?: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, score)) / 100) * c;
  const color = score >= 80 ? "#2E7D5B" : score >= 60 ? "#D4A017" : "#B23A32";
  const label = score >= 80 ? "Santun" : score >= 60 ? "Cukup" : "Perbaiki";

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-label={`Skor Raso jo Pareso ${score} dari 100`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#EDE4D8" strokeWidth="9" />
        <circle
          className="score-ring"
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold leading-none" style={{ color }}>{score}</span>
        <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8a7a6d]">{label}</span>
      </div>
    </div>
  );
}
