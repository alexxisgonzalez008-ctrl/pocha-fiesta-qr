"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";

interface Photo {
  id: string;
  file_name: string;
  file_url: string;
  drive_file_id: string;
  created_at: string;
}

export default function GaleriaPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [lastId, setLastId] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const fetchPhotos = useCallback(
    async (startAfter?: string | null) => {
      try {
        const params = new URLSearchParams({ limit: "24" });
        if (startAfter) params.set("startAfter", startAfter);

        const res = await fetch(`/api/photos?${params.toString()}`);
        const data = await res.json();

        if (startAfter) {
          setPhotos((prev) => [...prev, ...data.photos]);
        } else {
          setPhotos(data.photos);
        }
        setHasMore(data.hasMore);
        setLastId(data.lastId);
      } catch (error) {
        console.error("Error fetching photos:", error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  // Infinite scroll
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          setLoadingMore(true);
          fetchPhotos(lastId);
        }
      },
      { threshold: 0.5 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [hasMore, lastId, loadingMore, fetchPhotos]);

  const handleDownload = async (photo: Photo) => {
    try {
      const res = await fetch(
        `/api/download?fileId=${encodeURIComponent(photo.drive_file_id)}`
      );
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = photo.file_name || "foto.jpg";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setToast("Error al descargar");
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleShare = async (photo: Photo) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Foto de la fiesta",
          url: photo.file_url,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(photo.file_url);
      setToast("¡Link copiado!");
      setTimeout(() => setToast(null), 3000);
    }
  };

  // Close lightbox on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxPhoto(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <main className="min-h-dvh px-4 py-8 max-w-6xl mx-auto">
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
        <Link href="/subir" className="btn-primary btn-small">
          📸 Subir fotos
        </Link>
      </div>

      <h1 className="text-3xl font-bold mb-2 animate-slide-up">
        🖼️ Galería
      </h1>
      <p className="text-white/50 mb-8 animate-slide-up animate-delay-1">
        {photos.length > 0
          ? `${photos.length} foto${photos.length !== 1 ? "s" : ""} compartida${photos.length !== 1 ? "s" : ""}`
          : loading
            ? "Cargando fotos..."
            : "Todavía no hay fotos. ¡Sé el primero en subir!"}
      </p>

      {/* Loading skeletons */}
      {loading && (
        <div className="photo-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="skeleton mb-3"
              style={{ height: `${150 + Math.random() * 150}px` }}
            />
          ))}
        </div>
      )}

      {/* Photo grid */}
      {!loading && photos.length > 0 && (
        <div className="photo-grid animate-fade-in">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="photo-item"
              onClick={() => setLightboxPhoto(photo)}
            >
              <img
                src={photo.file_url}
                alt={photo.file_name}
                loading="lazy"
                className="w-full h-auto"
              />
              <div className="photo-overlay">
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(photo);
                    }}
                    className="bg-white/20 backdrop-blur-sm rounded-full p-2 hover:bg-white/30 transition-colors"
                    title="Descargar"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShare(photo);
                    }}
                    className="bg-white/20 backdrop-blur-sm rounded-full p-2 hover:bg-white/30 transition-colors"
                    title="Compartir"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && photos.length === 0 && (
        <div className="text-center py-20 animate-slide-up">
          <div className="text-6xl mb-4">📷</div>
          <p className="text-xl text-white/50 mb-4">
            La galería está vacía
          </p>
          <Link href="/subir" className="btn-primary">
            Subir las primeras fotos
          </Link>
        </div>
      )}

      {/* Load more sentinel */}
      {hasMore && (
        <div ref={loadMoreRef} className="py-8 text-center">
          {loadingMore && (
            <div className="text-white/40">Cargando más fotos...</div>
          )}
        </div>
      )}

      {/* Lightbox */}
      {lightboxPhoto && (
        <div className="lightbox" onClick={() => setLightboxPhoto(null)}>
          <button
            className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors z-10 p-2"
            onClick={() => setLightboxPhoto(null)}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <div className="flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxPhoto.file_url}
              alt={lightboxPhoto.file_name}
              className="max-w-[95vw] max-h-[80vh] object-contain rounded-lg"
            />
            <div className="flex gap-3">
              <button
                onClick={() => handleDownload(lightboxPhoto)}
                className="btn-primary btn-small"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Descargar
              </button>
              <button
                onClick={() => handleShare(lightboxPhoto)}
                className="btn-secondary btn-small"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                Compartir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className="toast toast-success">{toast}</div>}
    </main>
  );
}
