import { NextResponse } from "next/server";

import { createSessionId, setSessionCookie } from "@/lib/auth/session";
import { getAdminAuth } from "@/lib/firebase/admin";
import { getUserById, upsertUserSession } from "@/lib/data/users";
import { isAdminEmail } from "@/lib/auth/roles";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { idToken?: string };

    if (!body.idToken) {
      return NextResponse.json({ error: "Thieu ID token." }, { status: 400 });
    }

    const decoded = await getAdminAuth().verifyIdToken(body.idToken, true);

    if (!decoded.email) {
      return NextResponse.json({ error: "Token khong hop le." }, { status: 400 });
    }

    const email = decoded.email.toLowerCase();
    const existingUser = await getUserById(decoded.uid);

    if (!existingUser) {
      return NextResponse.json({ error: "Tai khoan chua duoc admin cap trong Firestore." }, { status: 403 });
    }

    if (existingUser.status === "suspended") {
      return NextResponse.json({ error: "Tai khoan da bi tam khoa. Vui long lien he admin." }, { status: 403 });
    }

    if (existingUser.email?.toLowerCase() !== email) {
      return NextResponse.json({ error: "Email trong Firestore khong trung voi Firebase Auth." }, { status: 403 });
    }

    const sessionId = createSessionId();

    await upsertUserSession({
      uid: existingUser.id,
      email,
      sessionId
    });

    await setSessionCookie({
      uid: existingUser.id,
      email,
      sessionId
    });

    return NextResponse.json({
      ok: true,
      redirectTo: isAdminEmail(email) ? "/admin" : "/profile"
    });
  } catch {
    return NextResponse.json({ error: "Khong the xac thuc phien dang nhap." }, { status: 401 });
  }
}
