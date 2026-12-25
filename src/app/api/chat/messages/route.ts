import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/chat/messages — send a message
export async function POST(req: NextRequest) {
  try {
    const { sessionId, sender, text } = await req.json();

    if (!sessionId || !sender || !text) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Verify session exists
    const session = await db.chatSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const message = await db.chatMessage.create({
      data: {
        sessionId,
        sender,
        text,
      },
    });

    // Update session timestamp
    await db.chatSession.update({
      where: { id: sessionId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error("Chat message error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// GET /api/chat/messages?sessionId=xxx — get messages for a session
export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId required" }, { status: 400 });
    }

    const messages = await db.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: "asc" },
    });

    // Mark visitor messages as read (admin is reading)
    await db.chatMessage.updateMany({
      where: { sessionId, sender: "visitor", read: false },
      data: { read: true },
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Chat messages fetch error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
