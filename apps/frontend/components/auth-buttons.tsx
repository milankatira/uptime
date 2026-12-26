"use client";
import { Button } from "@/components/ui/button";
import { Show, SignInButton } from "@clerk/nextjs";
import Link from "next/link";

/** Opens the dashboard, or asks people to sign in first. */
export function DashboardButton({
    signedOutLabel,
    ...props
}: { signedOutLabel: string } & Pick<
    React.ComponentProps<typeof Button>,
    "size" | "variant"
>) {
    return (
        <>
            <Show when="signed-in">
                <Button {...props} asChild>
                    <Link href="/dashboard">Open dashboard</Link>
                </Button>
            </Show>
            <Show when="signed-out">
                <SignInButton fallbackRedirectUrl="/dashboard">
                    <Button {...props}>{signedOutLabel}</Button>
                </SignInButton>
            </Show>
        </>
    );
}
