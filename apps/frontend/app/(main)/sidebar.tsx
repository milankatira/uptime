"use client";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import {
    CircleAlert,
    HeartPulse,
    LayoutDashboard,
    Menu,
    Plug,
    Radio,
    Settings,
    Users,
    Wrench,
    X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const GROUPS = [
    {
        label: "Monitoring",
        links: [
            { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
            { label: "Incidents", href: "/incidents", icon: CircleAlert },
            { label: "Heartbeats", href: "/heartbeats", icon: HeartPulse },
            { label: "Maintenance", href: "/maintenance", icon: Wrench },
        ],
    },
    {
        label: "Sharing",
        links: [
            { label: "Status pages", href: "/status-page", icon: Radio },
            { label: "Integrations", href: "/integrations-api", icon: Plug },
        ],
    },
    {
        label: "Workspace",
        links: [
            { label: "Team", href: "/team-members", icon: Users },
            { label: "Settings", href: "/settings", icon: Settings },
        ],
    },
];

/** Navigation beside the page, or in a menu on phones. */
export function Sidebar() {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    return (
        <>
            <header className="bg-background sticky top-0 z-20 flex h-14 items-center justify-between border-b px-4 md:hidden">
                <Logo href="/dashboard" />
                <button
                    type="button"
                    className="-mr-2 p-2"
                    aria-label={open ? "Close menu" : "Open menu"}
                    aria-expanded={open}
                    aria-controls="navigation"
                    onClick={() => setOpen(!open)}
                >
                    {open ? <X /> : <Menu />}
                </button>
            </header>

            <aside
                id="navigation"
                onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
                className={cn(
                    "bg-background md:bg-secondary/50 fixed inset-x-0 top-14 bottom-0 z-20 flex-col justify-between gap-8 overflow-y-auto p-4 md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:shrink-0 md:border-r",
                    open ? "flex" : "hidden",
                )}
            >
                <div>
                    <div className="mb-6 hidden px-2 pt-2 md:block">
                        <Logo href="/dashboard" />
                    </div>
                    <div className="mb-4 min-h-9">
                        <OrganizationSwitcher
                            appearance={{
                                elements: {
                                    rootBox: "w-full",
                                    organizationSwitcherTrigger:
                                        "w-full justify-between",
                                },
                            }}
                        />
                    </div>
                    <nav aria-label="Main" className="space-y-5">
                        {GROUPS.map((group) => (
                            <div key={group.label} className="space-y-0.5">
                                <p className="text-muted-foreground mb-1.5 px-3 text-xs">
                                    {group.label}
                                </p>
                                {group.links.map(
                                    ({ label, href, icon: Icon }) => {
                                        const active =
                                            pathname.startsWith(href);
                                        return (
                                            <Link
                                                key={href}
                                                href={href}
                                                aria-current={
                                                    active ? "page" : undefined
                                                }
                                                onClick={() => setOpen(false)}
                                                className={cn(
                                                    "text-muted-foreground hover:bg-accent hover:text-foreground flex h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors md:h-9",
                                                    active &&
                                                        "bg-accent text-foreground font-medium",
                                                )}
                                            >
                                                <Icon className="size-4 shrink-0" />
                                                {label}
                                            </Link>
                                        );
                                    },
                                )}
                            </div>
                        ))}
                    </nav>
                </div>
                <div className="px-2 pb-2">
                    <UserButton />
                </div>
            </aside>
        </>
    );
}
