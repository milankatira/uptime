import { cn } from "@/lib/utils";
import Link from "next/link";

/** Three checks: one failed, then the site came back. */
export function LogoMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="8 8 48 48"
            fill="none"
            strokeWidth="8.5"
            strokeLinecap="round"
            aria-hidden
            className={cn("size-7 shrink-0", className)}
        >
            <path d="M16 26V38" className="stroke-destructive" />
            <path d="M32 13V51M48 26V38" className="stroke-success" />
        </svg>
    );
}

export function Logo({
    href,
    nameClassName,
}: {
    href: string;
    nameClassName?: string;
}) {
    return (
        <Link
            href={href}
            className="inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tracking-tight"
        >
            <LogoMark />
            <span className={nameClassName}>Uptime</span>
        </Link>
    );
}
