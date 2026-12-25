import { verifyAdminAuth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const isAuth = await verifyAdminAuth();
    return NextResponse.json({ authenticated: isAuth });
  } catch (error) {
    console.error("Error verifying auth:", error);
    return NextResponse.json(
      { authenticated: false },
      { status: 500 }
    );
  }
}
