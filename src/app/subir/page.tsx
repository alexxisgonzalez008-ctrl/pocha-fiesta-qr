"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { EVENT_CONFIG } from "@/lib/config";

interface FileWithProgress {
  file: File;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
  preview?: string;
}

export default function SubirPage() {
  const [files, setFiles] = useState<FileWithProgress[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const validateFile = (file: File): string | null => {
    if (file.size > EVENT_CONFIG.maxFileSize) {
      return `Supera el límite de ${Math.round(EVENT_CONFIG.maxFileSize / 1024 / 1024)}MB`;
    }
    const validTypes = EVENT_CONFIG.allowedTypes;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (
      !validTypes.includes(file.type) &&
      !["jpg", "jpeg", "png", "webp", "heic", "heif"].includes(ext || "")
    ) {
      return "Formato no permitido";
    }
    return null;
  };

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const fileArray = Array.from(newFiles);
      const totalFiles = files.length + fileArray.length;

      if (totalFiles > EVENT_CONFIG.maxFilesPerUpload) {
        showToast(
          `Máximo ${EVENT_CONFIG.maxFilesPerUpload} fotos por subida`,
          "error"
        );
        return;
      }

      const newEntries: FileWithProgress[] = fileArray.map((file) => {
        const error = validateFile(file);
        const preview = file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : undefined;
        return {
          file,
          progress: 0,
          status: error ? "error" : "pending",
          error: error || undefined,
          preview,
        };
      });

      setFiles((prev) => [...prev, ...newEntries]);
    },
    [files.length]
  );

  const removeFile = (index: number) => {
    setFiles((prev) => {
      if (prev[index].preview) URL.revokeObjectURL(prev[index].preview!);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files) {
        addFiles(e.dataTransfer.files);
      }
    },
    [addFiles]
  );

  const handleUpload = async () => {
    const validFiles = files.filter((f) => f.status !== "error");
    if (validFiles.length === 0) {
      showToast("No hay archivos válidos para subir", "error");
      return;
    }

    setUploading(true);

    // Update all pending to uploading
    setFiles((prev) =>
      prev.map((f) =>
        f.status === "pending" ? { ...f, status: "uploading" as const, progress: 0 } : f
      )
    );

    try {
      const formData = new FormData();
      validFiles.forEach((f) => formData.append("files", f.file));

      // Simulate progress
      const progressInterval = setInterval(() => {
        setFiles((prev) =>
          prev.map((f) =>
            f.status === "uploading"
              ? { ...f, progress: Math.min(f.progress + Math.random() * 15, 90) }
              : f
          )
        );
      }, 300);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al subir");
      }

      // Mark all as done
      setFiles((prev) =>
        prev.map((f) =>
          f.status === "uploading" ? { ...f, status: "done" as const, progress: 100 } : f
        )
      );

      showToast(
        `¡${data.uploaded} foto${data.uploaded !== 1 ? "s" : ""} subida${data.uploaded !== 1 ? "s" : ""} con éxito! 🎉`,
        "success"
      );

      // Clear after a moment
      setTimeout(() => {
        setFiles((prev) => {
          prev.forEach((f) => {
            if (f.preview) URL.revokeObjectURL(f.preview);
          });
          return [];
        });
      }, 2000);
    } catch (error) {
      setFiles((prev) =>
        prev.map((f) =>
          f.status === "uploading"
            ? {
                ...f,
                status: "error" as const,
                error: error instanceof Error ? error.message : "Error al subir",
              }
            : f
        )
      );
      showToast(
        error instanceof Error ? error.message : "Error al subir las fotos",
        "error"
      );
    } finally {
      setUploading(false);
    }
  };

  const pendingCount = files.filter((f) => f.status === "pending").length;

  return (
    <main className="min-h-dvh px-4 py-8 max-w-2xl mx-auto">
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
        <Link
          href="/galeria"
          className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
        >
          Ver galería →
        </Link>
      </div>

      {/* Title */}
      <h1 className="text-3xl font-bold mb-2 animate-slide-up">
        📸 Subir fotos
      </h1>
      <p className="text-white/50 mb-8 animate-slide-up animate-delay-1">
        Seleccioná las fotos desde tu cámara o galería
      </p>

      {/* Dropzone */}
      <div
        className={`dropzone mb-6 animate-slide-up animate-delay-2 ${dragActive ? "active" : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={EVENT_CONFIG.acceptAttribute}
          className="hidden"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
          disabled={uploading}
        />
        <div className="text-5xl mb-4">
          {dragActive ? "📥" : "📷"}
        </div>
        <p className="text-lg font-medium mb-1">
          {dragActive ? "Soltá las fotos acá" : "Tocá para seleccionar fotos"}
        </p>
        <p className="text-sm text-white/40">
          JPG, PNG, WEBP, HEIC · Máx{" "}
          {Math.round(EVENT_CONFIG.maxFileSize / 1024 / 1024)}MB por foto · Hasta{" "}
          {EVENT_CONFIG.maxFilesPerUpload} fotos
        </p>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-3 mb-6 animate-fade-in">
          {files.map((f, index) => (
            <div key={index} className="glass-card p-3 flex items-center gap-3">
              {/* Thumbnail */}
              {f.preview ? (
                <img
                  src={f.preview}
                  alt=""
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                  📷
                </div>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{f.file.name}</p>
                <p className="text-xs text-white/40">
                  {(f.file.size / 1024 / 1024).toFixed(1)}MB
                </p>

                {/* Progress bar */}
                {f.status === "uploading" && (
                  <div className="progress-bar mt-1">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${f.progress}%` }}
                    />
                  </div>
                )}

                {/* Error */}
                {f.status === "error" && (
                  <p className="text-xs text-red-400 mt-1">{f.error}</p>
                )}
              </div>

              {/* Status / Actions */}
              <div className="flex-shrink-0">
                {f.status === "done" && (
                  <span className="text-green-400 text-xl">✓</span>
                )}
                {f.status === "error" && (
                  <span className="text-red-400 text-xl">✕</span>
                )}
                {(f.status === "pending" || f.status === "error") && !uploading && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                    className="text-white/30 hover:text-white/60 transition-colors p-1"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload button */}
      {pendingCount > 0 && (
        <button
          className="btn-primary w-full animate-fade-in"
          onClick={handleUpload}
          disabled={uploading}
        >
          {uploading ? (
            <>
              <span className="animate-spin inline-block">⏳</span>
              Subiendo...
            </>
          ) : (
            <>
              Subir {pendingCount} foto{pendingCount !== 1 ? "s" : ""}
            </>
          )}
        </button>
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </main>
  );
}
