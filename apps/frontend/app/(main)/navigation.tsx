"use client";
import { cn } from "@/lib/utils";
import {
    CircleAlert,
    HeartPulse,
    LayoutDashboard,
    Plug,
    Radio,
    Settings,
    Users,
    Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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

export function SideNavigation({ openIncidents }: { openIncidents: number }) {
    const pathname = usePathname();
    return (
        <nav aria-label="Main" className="flex flex-col gap-4.5">
            {GROUPS.map((group) => (
                <div key={group.label} className="flex flex-col gap-0.5">
                    <p className="text-faint mb-1.5 px-3 text-[13px]">
                        {group.label}
                    </p>
                    {group.links.map(({ label, href, icon: Icon }) => {
                        const active = pathname.startsWith(href);
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "text-muted-foreground hover:bg-accent/60 hover:text-foreground flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] transition-colors",
                                    active &&
                                        "bg-accent text-foreground font-medium",
                                )}
                            >
                                <Icon className="size-[17px] shrink-0" />
                                <span className="flex-1">{label}</span>
                                {href === "/incidents" && (
                                    <OpenCount count={openIncidents} />
                                )}
                            </Link>
                        );
                    })}
                </div>
            ))}
        </nav>
    );
}

/** The same links as one large list, for the menu on phones. */
export function PhoneNavigation({ openIncidents }: { openIncidents: number }) {
    const pathname = usePathname();
    return (
        <nav aria-label="Main" className="px-6 pt-2">
            {GROUPS.flatMap((group) => group.links).map(
                ({ label, href, icon: Icon }) => (
                    <Link
                        key={href}
                        href={href}
                        aria-current={
                            pathname.startsWith(href) ? "page" : undefined
                        }
                        className="flex min-h-[clamp(52px,8dvh,66px)] items-center gap-4 border-b text-[25px] font-medium tracking-[-0.03em]"
                    >
                        <Icon className="text-muted-foreground size-[21px] shrink-0" />
                        <span className="flex-1">{label}</span>
                        {href === "/incidents" && (
                            <OpenCount count={openIncidents} />
                        )}
                    </Link>
                ),
            )}
        </nav>
    );
}

function OpenCount({ count }: { count: number }) {
    if (!count) return null;
    return (
        <span className="bg-destructive-soft text-destructive min-w-[22px] rounded-full px-1.5 text-center text-[13px] leading-[22px] font-medium tabular-nums">
            {count}
            <span className="sr-only"> open</span>
        </span>
    );
}
