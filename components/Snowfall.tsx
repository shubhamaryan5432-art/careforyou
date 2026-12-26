"use client";
import { useEffect, useState } from "react";

const END = new Date("2027-01-15T23:59:59+05:30").getTime();

export default function Snowfall() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(Date.now() <= END), []);
  if (!show) return null;

  return (
    <div className="snow" aria-hidden="true">
      <style>{`
        .snow { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 60; }
        .snow i { position: absolute; top: -12px; border-radius: 50%; background: #fff; box-shadow: 0 0 3px 1px rgba(100,116,139,.45); animation: snowfall linear infinite; }
        @keyframes snowfall { to { transform: translate(30px, 105vh); } }
        @media (prefers-reduced-motion: reduce), print { .snow { display: none; } }
      `}</style>
      {Array.from({ length: 40 }, (_, n) => (
        <i key={n} style={{
          left: `${(n * 37) % 100}%`,
          width: 3 + (n % 4) * 2,
          height: 3 + (n % 4) * 2,
          animationDuration: `${8 + (n % 7)}s`,
          animationDelay: `-${(n * 13) % 15}s`,
        }} />
      ))}
    </div>
  );
}
