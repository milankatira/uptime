import { Activity } from "lucide-react";
import Link from "next/link";

export function Logo({ href }: { href: string }) {
    return (
        <Link
            href={href}
            className="inline-flex items-center gap-2 font-serif text-lg font-medium"
        >
            <Activity className="text-primary size-5" />
            Uptime
        </Link>
    );
}
