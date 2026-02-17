import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { cookies } from "next/headers";

export async function POST() {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("session")?.value;

    if (!sessionId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [session] = await sql`
        SELECT user_id FROM sessions
        WHERE id = ${sessionId} AND expires_at > now()
    `;

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user_id;

    const now = new Date();

    await sql`
        INSERT INTO shopping_settings (user_id, last_reset_at)
        VALUES (${userId}, ${now})
        ON CONFLICT (user_id)
        DO UPDATE SET last_reset_at = ${now}
    `;

    return NextResponse.json({ ok: true });
}
