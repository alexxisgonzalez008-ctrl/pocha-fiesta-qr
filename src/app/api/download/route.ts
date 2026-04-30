import { NextRequest, NextResponse } from "next/server";
import { downloadFromDrive } from "@/lib/google-drive";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get("fileId");

    if (!fileId) {
      return NextResponse.json(
        { error: "fileId requerido" },
        { status: 400 }
      );
    }

    // Download from Google Drive
    const { buffer, mimeType, fileName } = await downloadFromDrive(fileId);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "public, max-age=31536000",
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Error al descargar" },
      { status: 500 }
    );
  }
}
