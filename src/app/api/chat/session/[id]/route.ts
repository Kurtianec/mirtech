import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.chatMessage.deleteMany({
      where: { sessionId: id },
    });

    await db.chatSession.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Chat session delete error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
