"use client";
import { AccountLink } from "@/components/auth-buttons";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";

const LINKS = [
    { label: "Features", href: "#features" },
    { label: "Status pages", href: "#status" },
    { label: "How it works", href: "#start" },
    { label: "Questions", href: "#questions" },
];

/** Flat at the top of the page, and a floating glass pill once it scrolls. */
export function LandingHeader() {
    const [floating, setFloating] = useState(false);
    const { isSignedIn } = useAuth();

    useEffect(() => {
        const update = () => setFloating(scrollY > 24);
        update();
        addEventListener("scroll", update, { passive: true });
        return () => removeEventListener("scroll", update);
    }, []);

    return (
        <header className="sticky top-0 z-40 px-3 pt-3">
            <div
                className={cn(
                    "mx-auto flex h-16 items-center justify-between gap-5 rounded-full border px-4 transition-[max-width,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] sm:pr-3 sm:pl-5",
                    floating
                        ? "bg-background/75 border-border max-w-[940px] shadow-lg shadow-black/10 backdrop-blur-xl backdrop-saturate-150"
                        : "max-w-[1200px] border-transparent",
                )}
            >
                <Logo href="/" />
                <nav
                    aria-label="Main"
                    className="hidden gap-7 text-[15px] lg:flex"
                >
                    {LINKS.map(({ label, href }) => (
                        <a
                            key={href}
                            href={href}
                            className="text-muted-foreground hover:text-foreground py-3 transition-colors"
                        >
                            {label}
                        </a>
                    ))}
                </nav>
                <div className="flex items-center gap-1 sm:gap-2">
                    <ThemeToggle />
                    {!isSignedIn && (
                        <AccountLink
                            href="/sign-in"
                            variant="ghost"
                            className="hidden sm:inline-flex"
                        >
                            Sign in
                        </AccountLink>
                    )}
                    <AccountLink href="/sign-up">Start for free</AccountLink>
                </div>
            </div>
        </header>
    );
}
