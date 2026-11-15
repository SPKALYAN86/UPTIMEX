import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const window = await prisma.maintenanceWindow.findUnique({
      where: { id: params.id },
    });

    if (!window || window.userId !== session.userId) {
      return NextResponse.json({ error: "Maintenance window not found" }, { status: 404 });
    }

    await prisma.maintenanceWindow.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Maintenance window deleted" });
  } catch (err: any) {
    console.error("DELETE maintenance error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
