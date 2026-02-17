import { NextResponse } from 'next/server';
import { adminAuth } from "@/lib/firebaseAdmin";
import { sql } from "@/lib/db";
import { cookies } from "next/headers";


export async function POST(request: Request) {
    const { token } = await request.json();
    const decoded = await adminAuth.verifyIdToken(token); 

    let userId: string;

    const [user] = await sql`
            SELECT * FROM users WHERE firebase_uid = ${decoded.uid}
    `;

    if (user) {
        userId = user.id;
    } else{
        const [created] = await sql`
            INSERT INTO users (firebase_uid, email)
            VALUES (${decoded.uid}, ${decoded.email!})
            RETURNING id
        `;
        userId = created.id;
    }
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const [session] = await sql`
        INSERT INTO sessions (user_id, expires_at)
        VALUES (${userId}, ${expiresAt})
        RETURNING id
    `;

    const cookieStore = await cookies();

    cookieStore.set("session", session.id, {
        httpOnly: true,
        sameSite: "lax",
    });

    console.log("User in DB:", decoded.email);
    return NextResponse.json({ ok: true });
}