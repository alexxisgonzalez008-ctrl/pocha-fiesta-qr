"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Photo {
  id: string;
  file_name: string;
  file_url: string;
  drive_file_id: string;
  created_at: string;
  size?: number;
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [loginError, setLoginError] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploadsEnabled, setUploadsEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setLoginError(data.error || "Error de autenticación");
        return;
      }

      setToken(data.token);
      setAuthenticated(true);
    } catch {
      setLoginError("Error de conexión");
    }
  };

  const fetchData = useCallback(async () => {
    if (!authenticated) return;
    setLoading(true);

    try {
      const [photosRes, configRes] = await Promise.all([
        fetch("/api/photos?limit=1000"),
        fetch("/api/admin/config"),
      ]);

      const photosData = await photosRes.json();
      const configData = await configRes.json();

      setPhotos(photosData.photos || []);
      setUploadsEnabled(configData.uploads_enabled !== false);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, [authenticated]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleUploads = async () => {
    try {
      const newState = !uploadsEnabled;
      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ uploads_enabled: newState }),
      });

      if (res.ok) {
        setUploadsEnabled(newState);
        showToast(
          newState ? "Subidas activadas" : "Subidas desactivadas",
          "success"
        );
      }
    } catch {
      showToast("Error al cambiar configuración", "error");
    }
  };

  const deletePhoto = async (photoId: string) => {
    if (!confirm("¿Estás seguro de que querés eliminar esta foto?")) return;

    try {
      const res = await fetch("/api/photos", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ photoId }),
      });

      if (res.ok) {
        setPhotos((prev) => prev.filter((p) => p.id !== photoId));
        showToast("Foto eliminada", "success");
      } else {
        showToast("Error al eliminar", "error");
      }
    } catch {
      showToast("Error de conexión", "error");
    }
  };

  const downloadCSV = () => {
    const csv = [
      "id,file_name,file_url,created_at",
      ...photos.map(
        (p) =>
          `${p.id},"${p.file_name}",${p.file_url},${p.created_at}`
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fotos_evento.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Login form
  if (!authenticated) {
    return (
      <main className="min-h-dvh flex items-center justify-center px-4">
        <div className="glass-card p-8 w-full max-w-sm animate-scale-in">
          <h1 className="text-2xl font-bold mb-6 text-center">
            🔒 Admin
          </h1>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-purple-500 transition-colors mb-4"
              autoFocus
            />
            {loginError && (
              <p className="text-red-400 text-sm mb-4">{loginError}</p>
            )}
            <button type="submit" className="btn-primary w-full">
              Entrar
            </button>
          </form>
          <Link
            href="/"
            className="block text-center text-sm text-white/40 mt-4 hover:text-white/60 transition-colors"
          >
            ← Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh px-4 py-8 max-w-4xl mx-auto">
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
        <button
          onClick={() => {
            setAuthenticated(false);
            setToken("");
            setPassword("");
          }}
          className="text-sm text-white/40 hover:text-white/60 transition-colors"
        >
          Cerrar sesión
        </button>
      </div>

      <h1 className="text-3xl font-bold mb-8 animate-slide-up">
        ⚙️ Panel de Admin
      </h1>

      {/* Stats & Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 animate-slide-up animate-delay-1">
        {/* Photo count */}
        <div className="glass-card p-6 text-center">
          <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            {photos.length}
          </div>
          <p className="text-white/50 text-sm mt-1">Fotos subidas</p>
        </div>

        {/* Upload toggle */}
        <div className="glass-card p-6 flex flex-col items-center justify-center">
          <div
            className={`toggle ${uploadsEnabled ? "active" : ""}`}
            onClick={toggleUploads}
          >
            <div className="toggle-knob" />
          </div>
          <p className="text-white/50 text-sm mt-2">
            Subidas {uploadsEnabled ? "activas" : "pausadas"}
          </p>
        </div>

        {/* Download CSV */}
        <div className="glass-card p-6 flex flex-col items-center justify-center">
          <button
            onClick={downloadCSV}
            className="btn-secondary btn-small"
            disabled={photos.length === 0}
          >
            📋 Exportar URLs
          </button>
          <p className="text-white/50 text-sm mt-2">Descargar CSV</p>
        </div>
      </div>

      {/* Photos list */}
      <div className="glass-card overflow-hidden animate-slide-up animate-delay-2">
        <div className="p-4 border-b border-white/5">
          <h2 className="font-semibold">Fotos</h2>
        </div>
        {loading ? (
          <div className="p-8 text-center text-white/40">Cargando...</div>
        ) : photos.length === 0 ? (
          <div className="p-8 text-center text-white/40">No hay fotos</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Nombre</th>
                  <th>Fecha</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {photos.map((photo) => (
                  <tr key={photo.id}>
                    <td>
                      <img
                        src={photo.file_url}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    </td>
                    <td className="max-w-[200px] truncate">
                      {photo.file_name}
                    </td>
                    <td className="text-white/40 whitespace-nowrap">
                      {photo.created_at
                        ? new Date(photo.created_at).toLocaleDateString("es-AR", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </td>
                    <td>
                      <button
                        onClick={() => deletePhoto(photo.id)}
                        className="btn-danger"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </main>
  );
}
