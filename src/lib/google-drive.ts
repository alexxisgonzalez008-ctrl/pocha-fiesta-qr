import { google } from "googleapis";
import { Readable } from "stream";

let _driveClient: ReturnType<typeof google.drive> | null = null;

function getDriveClient() {
  if (_driveClient) return _driveClient;

  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(
    /\\n/g,
    "\n"
  );

  if (!clientEmail || !privateKey) {
    throw new Error(
      "Google Service Account credentials are not configured. " +
        "Set GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY environment variables."
    );
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/drive"],
  });

  _driveClient = google.drive({ version: "v3", auth });
  return _driveClient;
}

/**
 * Upload a file to Google Drive
 */
export async function uploadToDrive(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): Promise<{ id: string; webViewLink: string; thumbnailLink: string }> {
  const drive = getDriveClient();
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

  if (!folderId) {
    throw new Error("GOOGLE_DRIVE_FOLDER_ID is not configured.");
  }

  const readable = new Readable();
  readable.push(buffer);
  readable.push(null);

  const response = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [folderId],
      mimeType: mimeType,
    },
    media: {
      mimeType: mimeType,
      body: readable,
    },
    fields: "id, webViewLink, thumbnailLink, webContentLink",
  });

  const fileId = response.data.id!;

  // Make the file publicly readable
  await drive.permissions.create({
    fileId: fileId,
    requestBody: {
      role: "reader",
      type: "anyone",
    },
  });

  return {
    id: fileId,
    webViewLink:
      response.data.webViewLink ||
      `https://drive.google.com/file/d/${fileId}/view`,
    thumbnailLink: `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`,
  };
}

/**
 * Delete a file from Google Drive
 */
export async function deleteFromDrive(fileId: string): Promise<void> {
  const drive = getDriveClient();
  await drive.files.delete({ fileId });
}

/**
 * Get a direct download URL for a Google Drive file
 */
export function getDirectUrl(fileId: string, size?: number): string {
  // This URL serves the image directly, usable in <img> tags
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size || 1600}`;
}

/**
 * Get a download URL for a Google Drive file
 */
export function getDownloadUrl(fileId: string): string {
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
}

/**
 * Download a file from Google Drive as a Buffer
 */
export async function downloadFromDrive(fileId: string): Promise<{
  buffer: Buffer;
  mimeType: string;
  fileName: string;
}> {
  const drive = getDriveClient();

  // Get file metadata
  const meta = await drive.files.get({
    fileId,
    fields: "name, mimeType",
  });

  // Download file content
  const response = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "arraybuffer" }
  );

  return {
    buffer: Buffer.from(response.data as ArrayBuffer),
    mimeType: meta.data.mimeType || "image/jpeg",
    fileName: meta.data.name || "foto.jpg",
  };
}
