"use client";

import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { error } from "console";

export default function LoginPage() {
    async function handleLogin() {
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const token = await result.user.getIdToken();

            const res = await fetch("/api/auth/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token }),
            });

            if (!res.ok) {
                throw new Error("Session creation failed");
            }
        } catch (err) {
            console.error(err);
            alert("Login failed. Please try again.");
        }
    }
    return (
        <div>
            <button onClick={handleLogin}>Login with Google</button>
        </div>
    );
}

