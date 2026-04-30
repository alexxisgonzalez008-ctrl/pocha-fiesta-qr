import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { uploadToDrive, getDirectUrl } from "@/lib/google-drive";
import { EVENT_CONFIG } from "@/lib/config";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const adminDb = getAdminDb();

    // Check if uploads are enabled
    const configDoc = await adminDb
      .collection("config")
      .doc("settings")
      .get();

    if (configDoc.exists && configDoc.data()?.uploads_enabled === false) {
      return NextResponse.json(
        { error: "Las subidas están desactivadas temporalmente" },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "No se recibieron archivos" },
        { status: 400 }
      );
    }

    if (files.length > EVENT_CONFIG.maxFilesPerUpload) {
      return NextResponse.json(
        {
          error: `Máximo ${EVENT_CONFIG.maxFilesPerUpload} archivos por subida`,
        },
        { status: 400 }
      );
    }

    const results = [];
    const errors = [];

    for (const file of files) {
      try {
        // Validate file type
        if (
          !EVENT_CONFIG.allowedTypes.includes(file.type) &&
          !file.name.match(/\.(jpg|jpeg|png|webp|heic|heif)$/i)
        ) {
          errors.push({
            file: file.name,
            error: "Tipo de archivo no permitido",
          });
          continue;
        }

        // Validate file size
        if (file.size > EVENT_CONFIG.maxFileSize) {
          errors.push({
            file: file.name,
            error: `El archivo supera el límite de ${Math.round(EVENT_CONFIG.maxFileSize / 1024 / 1024)}MB`,
          });
          continue;
        }

        // Sanitize filename
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const sanitizedName = `${uuidv4()}.${ext}`;

        // Upload to Google Drive
        const buffer = Buffer.from(await file.arrayBuffer());
        const driveResult = await uploadToDrive(
          sanitizedName,
          file.type || "image/jpeg",
          buffer
        );

        // Get the direct image URL
        const imageUrl = getDirectUrl(driveResult.id);

        // Save metadata to Firestore
        const docRef = await adminDb.collection("photos").add({
          file_name: file.name,
          sanitized_name: sanitizedName,
          file_url: imageUrl,
          drive_file_id: driveResult.id,
          content_type: file.type,
          size: file.size,
          created_at: new Date(),
        });

        results.push({
          id: docRef.id,
          file_name: file.name,
          file_url: imageUrl,
        });
      } catch (fileError) {
        console.error(`Error uploading ${file.name}:`, fileError);
        errors.push({
          file: file.name,
          error: "Error al subir el archivo",
        });
      }
    }

    return NextResponse.json({
      success: true,
      uploaded: results.length,
      failed: errors.length,
      results,
      errors,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
