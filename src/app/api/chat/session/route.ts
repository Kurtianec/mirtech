import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/chat/session — create or get visitor session
export async function POST(req: NextRequest) {
  try {
    const { visitorId, visitorName } = await req.json();

    if (!visitorId) {
      return NextResponse.json({ error: "visitorId required" }, { status: 400 });
    }

    // Check if session already exists
    let session = await db.chatSession.findUnique({
      where: { visitorId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    if (!session) {
      session = await db.chatSession.create({
        data: {
          visitorId,
          visitorName: visitorName || "Гість",
        },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error("Chat session error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// GET /api/chat/session — list all sessions (admin)
export async function GET() {
  try {
    const sessions = await db.chatSession.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
        _count: { select: { messages: { where: { sender: "visitor", read: false } } } },
      },
    });

    return NextResponse.json(sessions);
  } catch (error) {
    console.error("Chat sessions list error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
