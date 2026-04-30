// ============================================
// Event Configuration
// Change these values to customize your event
// ============================================

export const EVENT_CONFIG = {
  // Event name displayed on the main page
  name: process.env.NEXT_PUBLIC_EVENT_NAME || "La Fiesta de Pocha",

  // Tagline shown below the event name
  tagline: "Subí tus fotos de la fiesta y mirá las que compartieron los demás",

  // Public URL of the app (for QR generation)
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

  // Maximum file size in bytes (15MB)
  maxFileSize: 15 * 1024 * 1024,

  // Allowed file types
  allowedTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
  ],

  // Allowed file extensions for the file input accept attribute
  acceptAttribute: "image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif",

  // Firebase Storage path prefix
  storagePath: "evento-fiesta/uploads",

  // Maximum number of files per upload batch
  maxFilesPerUpload: 20,

  // Photos per page in gallery
  photosPerPage: 24,

  // QR poster text
  qrPoster: {
    line1: "Escaneá el QR y subí tus fotos de la fiesta",
    line2: "El álbum queda disponible para todos",
    footer: "¡Que viva la fiesta! 🎉",
  },
};
