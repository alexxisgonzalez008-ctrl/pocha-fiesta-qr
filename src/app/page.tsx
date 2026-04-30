"use client";

import Link from "next/link";
import { EVENT_CONFIG } from "@/lib/config";

export default function HomePage() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-4 py-12">
      {/* Event emoji decoration */}
      <div className="text-6xl mb-4 animate-slide-up">🎉</div>

      {/* Event name */}
      <h1
        className="text-4xl sm:text-5xl md:text-6xl font-bold text-center mb-4 animate-slide-up animate-delay-1"
        style={{
          background: "linear-gradient(135deg, #c084fc, #f472b6, #fb923c)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        {EVENT_CONFIG.name}
      </h1>

      {/* Tagline */}
      <p className="text-lg sm:text-xl text-center max-w-md text-white/70 mb-10 animate-slide-up animate-delay-2">
        {EVENT_CONFIG.tagline}
      </p>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm sm:max-w-md animate-slide-up animate-delay-3">
        <Link href="/subir" className="btn-primary flex-1 text-center">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Subir fotos
        </Link>

        <Link href="/galeria" className="btn-secondary flex-1 text-center">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          Ver galería
        </Link>
      </div>

      {/* Footer hint */}
      <p className="mt-12 text-sm text-white/30 animate-slide-up animate-delay-4">
        📸 Sin registro · Solo subí y compartí
      </p>
    </main>
  );
}
