import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { EVENT_CONFIG } from "@/lib/config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: `${EVENT_CONFIG.name} — Fotos`,
  description: EVENT_CONFIG.tagline,
  openGraph: {
    title: `${EVENT_CONFIG.name} — Fotos`,
    description: EVENT_CONFIG.tagline,
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0f0a1a",
};

function Particles() {
  const particles = Array.from({ length: 20 }, (_, i) => {
    const size = Math.random() * 4 + 2;
    const colors = [
      "rgba(168,85,247,0.4)",
      "rgba(244,114,182,0.4)",
      "rgba(251,146,60,0.3)",
      "rgba(192,132,252,0.3)",
    ];
    const color = colors[i % colors.length];
    return (
      <div
        key={i}
        className="particle"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          left: `${Math.random() * 100}%`,
          background: color,
          animationDuration: `${Math.random() * 15 + 10}s`,
          animationDelay: `${Math.random() * 10}s`,
        }}
      />
    );
  });
  return <div className="particles">{particles}</div>;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.variable} bg-fiesta antialiased`}>
        <Particles />
        <div className="relative z-10 min-h-dvh">{children}</div>
      </body>
    </html>
  );
}
