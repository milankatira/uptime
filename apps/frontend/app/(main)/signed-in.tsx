"use client";
import { RedirectToSignIn, useAuth } from "@clerk/nextjs";

/**
 * Sends signed-out visitors to sign in. Clerk brings them back afterwards.
 * This runs in the browser because the server check needs Clerk's middleware.
 */
export function SignedIn({ children }: { children: React.ReactNode }) {
    const { isLoaded, isSignedIn } = useAuth();
    return isLoaded && !isSignedIn ? <RedirectToSignIn /> : children;
}
