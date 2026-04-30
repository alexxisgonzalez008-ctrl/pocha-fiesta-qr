"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { EVENT_CONFIG } from "@/lib/config";

export default function QRPage() {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [appUrl, setAppUrl] = useState(EVENT_CONFIG.appUrl);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Dynamically import qrcode to avoid SSR issues
    import("qrcode").then((QRCode) => {
      QRCode.toDataURL(appUrl, {
        width: 600,
        margin: 2,
        color: {
          dark: "#1a1025",
          light: "#ffffff",
        },
        errorCorrectionLevel: "H",
      }).then((url: string) => {
        setQrDataUrl(url);
      });
    });
  }, [appUrl]);

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = "fiesta-qr.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Screen version */}
      <main className="min-h-dvh px-4 py-8 max-w-2xl mx-auto no-print">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <Link
            href="/"
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Inicio
          </Link>
        </div>

        <h1 className="text-3xl font-bold mb-2 animate-slide-up">
          📱 Código QR
        </h1>
        <p className="text-white/50 mb-8 animate-slide-up animate-delay-1">
          Imprimí el cartel o descargá el QR para compartir
        </p>

        {/* URL input */}
        <div className="glass-card p-4 mb-6 animate-slide-up animate-delay-2">
          <label className="text-sm text-white/50 mb-2 block">
            URL de la app (cambiala antes de generar)
          </label>
          <input
            type="url"
            value={appUrl}
            onChange={(e) => setAppUrl(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-purple-500 transition-colors text-sm"
            placeholder="https://tu-app.vercel.app"
          />
        </div>

        {/* QR Preview */}
        {qrDataUrl && (
          <div className="glass-card p-8 text-center mb-6 animate-slide-up animate-delay-3">
            <img
              src={qrDataUrl}
              alt="QR Code"
              className="mx-auto rounded-2xl mb-4"
              style={{ maxWidth: "280px" }}
            />
            <p className="text-sm text-white/40">{appUrl}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 animate-slide-up animate-delay-4">
          <button onClick={downloadQR} className="btn-primary flex-1">
            ⬇️ Descargar QR
          </button>
          <button onClick={handlePrint} className="btn-secondary flex-1">
            🖨️ Imprimir cartel A4
          </button>
        </div>

        {/* Poster preview */}
        <div className="mt-8 glass-card p-6 animate-fade-in">
          <h2 className="text-lg font-semibold mb-4">Vista previa del cartel</h2>
          <div className="bg-white rounded-2xl p-8 text-center text-gray-800">
            <p className="text-2xl mb-2">🎉</p>
            <h3 className="text-2xl font-bold mb-4 text-gray-900">
              {EVENT_CONFIG.name}
            </h3>
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt="QR"
                className="mx-auto mb-4"
                style={{ maxWidth: "200px" }}
              />
            )}
            <p className="text-lg font-medium text-gray-700 mb-1">
              {EVENT_CONFIG.qrPoster.line1}
            </p>
            <p className="text-sm text-gray-500 mb-3">
              {EVENT_CONFIG.qrPoster.line2}
            </p>
            <p className="text-xl">{EVENT_CONFIG.qrPoster.footer}</p>
          </div>
        </div>
      </main>

      {/* Print version - A4 poster */}
      <div
        className="qr-poster print-only"
        style={{ display: "none" }}
      >
        <div className="text-center">
          <p style={{ fontSize: "48px", marginBottom: "20px" }}>🎉</p>
          <h1
            style={{
              fontSize: "42px",
              fontWeight: "bold",
              marginBottom: "40px",
              color: "#1a1025",
            }}
          >
            {EVENT_CONFIG.name}
          </h1>

          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt="QR Code"
              style={{
                width: "300px",
                height: "300px",
                margin: "0 auto 40px",
                display: "block",
              }}
            />
          )}

          <p
            style={{
              fontSize: "24px",
              fontWeight: "600",
              marginBottom: "12px",
              color: "#333",
            }}
          >
            {EVENT_CONFIG.qrPoster.line1}
          </p>

          <p
            style={{
              fontSize: "18px",
              color: "#666",
              marginBottom: "40px",
            }}
          >
            {EVENT_CONFIG.qrPoster.line2}
          </p>

          <p style={{ fontSize: "32px" }}>
            {EVENT_CONFIG.qrPoster.footer}
          </p>
        </div>
      </div>

      {/* Hidden canvas for QR generation */}
      <canvas ref={canvasRef} className="hidden" />
    </>
  );
}
