import { Logo } from "@/components/logo";
import Link from "next/link";

const LINKS = [
    { label: "Features", href: "/#features" },
    { label: "Questions", href: "/#questions" },
    { label: "Cron job monitoring", href: "/cron-job-monitoring" },
    { label: "Sign in", href: "/sign-in" },
];

export function LandingFooter() {
    return (
        <footer className="bg-card text-muted-foreground border-t text-sm">
            <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-7">
                <span className="text-foreground">
                    <Logo href="/" />
                </span>
                <span>Website monitoring and alerts</span>
                <nav aria-label="Footer" className="flex flex-wrap gap-6">
                    {LINKS.map(({ label, href }) => (
                        <Link
                            key={href}
                            href={href}
                            className="hover:text-foreground py-3 transition-colors"
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
            </div>
        </footer>
    );
}
