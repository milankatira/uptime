"use client";
import { cn } from "@/lib/utils";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import {
    CircleAlert,
    HeartPulse,
    LayoutDashboard,
    Menu,
    Plug,
    Radio,
    Settings,
    ShieldCheck,
    Users,
    X,
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Incidents", href: "/incidents", icon: CircleAlert },
    { label: "Status Page", href: "/status-page", icon: Radio },
    { label: "Team Members", href: "/team-members", icon: Users },
    { label: "Integrations & API", href: "/integrations-api", icon: Plug },
    { label: "Heartbeats", href: "/heartbeats", icon: HeartPulse },
    { label: "Settings", href: "/settings", icon: Settings },
];

/** The signed-in layout: navigation beside the page, or in a menu on phones. */
export function Sidebar({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();
    const { resolvedTheme } = useTheme();
    const theme = resolvedTheme === "dark" ? dark : undefined;

    return (
        <div className="bg-accent flex h-screen w-full flex-col overflow-hidden md:flex-row">
            <header className="flex items-center justify-between bg-white px-4 py-2 md:hidden dark:bg-gray-900">
                <Logo />
                <button
                    type="button"
                    className="p-2"
                    aria-label={open ? "Close menu" : "Open menu"}
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                >
                    {open ? <X /> : <Menu />}
                </button>
            </header>

            <aside
                className={cn(
                    "w-full shrink-0 flex-col justify-between gap-10 overflow-y-auto border-r bg-white p-4 md:flex md:w-[300px] dark:bg-gray-900",
                    open ? "flex flex-1" : "hidden",
                )}
            >
                <div>
                    <div className="mb-8 hidden md:block">
                        <Logo />
                    </div>
                    <OrganizationSwitcher
                        appearance={{
                            theme,
                            elements: {
                                rootBox: "w-full",
                                organizationSwitcherTrigger:
                                    "w-full justify-between",
                            },
                        }}
                    />
                    <nav className="mt-2 flex flex-col gap-1">
                        {LINKS.map(({ label, href, icon: Icon }) => {
                            const active = pathname.startsWith(href);
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    onClick={() => setOpen(false)}
                                    className={cn(
                                        "hover:bg-accent flex items-center gap-2 rounded-md px-2 py-2 text-sm text-neutral-700 transition-colors dark:text-neutral-200",
                                        active && "bg-accent font-medium",
                                    )}
                                >
                                    <Icon className="size-5 shrink-0" />
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
                <UserButton appearance={{ theme }} />
            </aside>

            <main
                className={cn(
                    "min-w-0 flex-1 overflow-y-auto",
                    open && "hidden md:block",
                )}
            >
                {children}
            </main>
        </div>
    );
}

function Logo() {
    return (
        <Link href="/dashboard" className="flex items-center gap-2 text-sm">
            <ShieldCheck className="text-primary" />
            <span className="font-medium">Uptime</span>
        </Link>
    );
}
