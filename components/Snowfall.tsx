"use client";
import { useEffect, useState } from "react";

const END = new Date("2027-01-15T23:59:59+05:30").getTime();

function Flake({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"
      style={{ display: "block", filter: "drop-shadow(0 0 1.5px rgba(71,85,105,.8))" }}>
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5" />
    </svg>
  );
}

export default function Snowfall() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(Date.now() <= END), []);
  if (!show) return null;

  return (
    <div className="snow" aria-hidden="true">
      <style>{`
        .snow { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 60; }
        .snow i { position: absolute; top: -30px; font-style: normal; animation: snowfall linear infinite; }
        .pile { position: absolute; left: 0; right: 0; bottom: 0; height: 56px; transform-origin: bottom; animation: pile 45s ease-out both; filter: drop-shadow(0 -2px 3px rgba(100,116,139,.35)); }
        .pile svg { display: block; width: 100%; height: 100%; }
        .pile span { position: absolute; }
        @keyframes snowfall { to { transform: translate(30px, 105vh) rotate(360deg); } }
        @keyframes pile { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @media (prefers-reduced-motion: reduce), print { .snow { display: none; } }
      `}</style>
      {Array.from({ length: 30 }, (_, n) => (
        <i key={n} style={{
          left: `${(n * 37) % 100}%`,
          animationDuration: `${8 + (n % 7)}s`,
          animationDelay: `-${(n * 13) % 15}s`,
        }}><Flake size={10 + (n % 4) * 4} /></i>
      ))}
      <div className="pile">
        <svg viewBox="0 0 400 56" preserveAspectRatio="none">
          <path fill="#FFFFFF" d="M0 34 Q25 12 55 28 T115 26 Q145 8 180 30 T250 24 Q285 10 315 32 T400 22 V56 H0 Z" />
        </svg>
        {Array.from({ length: 12 }, (_, n) => (
          <span key={n} style={{ left: `${n * 8.5 + 1}%`, bottom: 4 + ((n * 7) % 18) }}><Flake size={14} /></span>
        ))}
      </div>
    </div>
  );
}
