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

    const categories = await sql`
        SELECT * FROM categories
        WHERE user_id = ${userId}
        ORDER BY name ASC
    `;

    return NextResponse.json(categories);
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
    const { name } = await request.json();
    const trimmed = name?.trim();

    if (!trimmed) {
        return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }

    let [category] = await sql`
        INSERT INTO categories (user_id, name)
        VALUES (${userId}, ${trimmed})
        ON CONFLICT (user_id, LOWER(name)) DO NOTHING
        RETURNING id, name
    `;

    if (!category) {
        [category] = await sql`
            SELECT id, name
            FROM categories
            WHERE user_id = ${userId} 
                AND LOWER(name) = LOWER(${trimmed})
        `;
    }

    return NextResponse.json(category);
}
