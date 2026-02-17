import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { cookies } from "next/headers";

export async function GET() {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("session")?.value;

    if (!sessionId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [session] = await sql`
        SELECT user_id FROM sessions
        WHERE id = ${sessionId} AND expires_at > NOW()
    `;

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user_id;

    const [settings] = await sql`
        SELECT last_reset_at
        FROM shopping_settings
        WHERE user_id = ${userId}
    `;


    const products = await sql`
        SELECT * FROM products
        WHERE user_id = ${userId}
        ORDER BY created_at DESC
    `;

    return NextResponse.json({
        products,
        lastResetAt: settings?.last_reset_at ?? null,
    });

}

export async function POST(request: Request) {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("session")?.value;

    if (!sessionId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [session] = await sql`
        SELECT user_id FROM sessions
        WHERE id = ${sessionId} AND expires_at > NOW()
    `;

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user_id;
    const body = await request.json();

    if (!body.name || !body.category_id) {
        return NextResponse.json({ error: "Product name and category are required" }, { status: 400 });
    }

    await sql`
        INSERT INTO products (user_id, name, category_id, frequency, default_amount)
        VALUES (
            ${userId},
            ${body.name},
            ${body.category_id},
            ${body.frequency},
            ${body.default_amount}
        )
    `;

    return NextResponse.json({ ok: true });

}

