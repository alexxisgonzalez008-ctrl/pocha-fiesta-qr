import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const adminDb = getAdminDb();
    const configDoc = await adminDb
      .collection("config")
      .doc("settings")
      .get();

    const uploadsEnabled = configDoc.exists
      ? configDoc.data()?.uploads_enabled !== false
      : true;

    return NextResponse.json({ uploads_enabled: uploadsEnabled });
  } catch (error) {
    console.error("Error getting config:", error);
    return NextResponse.json(
      { error: "Error al obtener configuración" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const adminDb = getAdminDb();

    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { uploads_enabled } = await request.json();

    await adminDb.collection("config").doc("settings").set(
      { uploads_enabled },
      { merge: true }
    );

    return NextResponse.json({ success: true, uploads_enabled });
  } catch (error) {
    console.error("Error updating config:", error);
    return NextResponse.json(
      { error: "Error al actualizar configuración" },
      { status: 500 }
    );
  }
}
