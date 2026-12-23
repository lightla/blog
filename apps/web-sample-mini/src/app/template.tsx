"use client";

import type { ReactNode } from "react";

const FLAKES = [
  { left: "10%", delay: "0s", duration: "2.4s" },
  { left: "28%", delay: "0.2s", duration: "2.8s" },
  { left: "48%", delay: "0.1s", duration: "2.2s" },
  { left: "68%", delay: "0.35s", duration: "2.6s" },
  { left: "86%", delay: "0.15s", duration: "2.5s" },
];

export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="page-enter">
      {/* Hiệu ứng tuyết rơi nhẹ — chỉ chạy lại khi template remount */}
      <div aria-hidden="true">
        {FLAKES.map((flake) => (
          <span
            key={flake.left}
            className="snowflake"
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          >
            *
          </span>
        ))}
      </div>

      {children}
    </div>
  );
}