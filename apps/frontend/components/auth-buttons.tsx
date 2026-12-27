"use client";
import { Button } from "@/components/ui/button";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";

/**
 * A link to sign in or up, which opens the dashboard for people who already
 * have. It works before Clerk has loaded, so the page never waits for it.
 */
export function AccountLink({
    href,
    children,
    ...props
}: { href: "/sign-in" | "/sign-up"; children: React.ReactNode } & Pick<
    React.ComponentProps<typeof Button>,
    "size" | "variant" | "className"
>) {
    const { isSignedIn } = useAuth();
    return (
        <Button asChild {...props}>
            <Link href={isSignedIn ? "/dashboard" : href}>
                {isSignedIn ? "Open dashboard" : children}
            </Link>
        </Button>
    );
}
