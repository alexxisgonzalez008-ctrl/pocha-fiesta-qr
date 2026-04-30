import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { deleteFromDrive } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const adminDb = getAdminDb();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "24");
    const startAfter = searchParams.get("startAfter");

    let query = adminDb
      .collection("photos")
      .orderBy("created_at", "desc")
      .limit(limit);

    if (startAfter) {
      const startDoc = await adminDb
        .collection("photos")
        .doc(startAfter)
        .get();
      if (startDoc.exists) {
        query = query.startAfter(startDoc);
      }
    }

    const snapshot = await query.get();
    const photos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate?.()?.toISOString() || null,
    }));

    const hasMore = photos.length === limit;
    const lastId = photos.length > 0 ? photos[photos.length - 1].id : null;

    return NextResponse.json({
      photos,
      hasMore,
      lastId,
    });
  } catch (error) {
    console.error("Error listing photos:", error);
    return NextResponse.json(
      { error: "Error al obtener fotos" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const adminDb = getAdminDb();

    // Verify admin auth
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { photoId } = await request.json();

    if (!photoId) {
      return NextResponse.json(
        { error: "ID de foto requerido" },
        { status: 400 }
      );
    }

    // Get photo metadata
    const photoDoc = await adminDb.collection("photos").doc(photoId).get();

    if (!photoDoc.exists) {
      return NextResponse.json(
        { error: "Foto no encontrada" },
        { status: 404 }
      );
    }

    const photoData = photoDoc.data();

    // Delete from Google Drive
    if (photoData?.drive_file_id) {
      try {
        await deleteFromDrive(photoData.drive_file_id);
      } catch (driveError) {
        console.error("Error deleting from Drive:", driveError);
      }
    }

    // Delete from Firestore
    await adminDb.collection("photos").doc(photoId).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting photo:", error);
    return NextResponse.json(
      { error: "Error al eliminar foto" },
      { status: 500 }
    );
  }
}
