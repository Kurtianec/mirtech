import { checkPassword, createAdminSession, getSessionCookieName, getSessionDuration } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password || !checkPassword(password)) {
      return NextResponse.json(
        { error: "Невірний пароль" },
        { status: 401 }
      );
    }

    const token = await createAdminSession();

    const response = NextResponse.json({ success: true });
    response.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: getSessionDuration() / 1000,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Error during login:", error);
    return NextResponse.json(
      { error: "Помилка авторизації" },
      { status: 500 }
    );
  }
}
