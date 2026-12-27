"use client";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useFolded } from "@/hooks/useFolded";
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

/** Text that fades out as the menu folds. Screen readers still read it. */
export const fades =
    "transition-opacity duration-150 folded:opacity-0 motion-reduce:transition-none";

/** Names an icon while the menu is folded. */
function FoldedTooltip({
    label,
    open,
    onOpenChange,
    children,
}: {
    label: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: React.ReactNode;
}) {
    return (
        <Tooltip open={open} onOpenChange={onOpenChange}>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            {open && <TooltipContent side="right">{label}</TooltipContent>}
        </Tooltip>
    );
}

export function SideNavigation({ openIncidents }: { openIncidents: number }) {
    const pathname = usePathname();
    const folded = useFolded();
    // One value for the whole menu, so two labels can never show at once.
    const [named, setNamed] = useState<string | null>(null);
    return (
        <nav aria-label="Main" className="flex flex-col gap-4.5">
            {GROUPS.map((group) => (
                <div key={group.label} className="flex flex-col gap-0.5">
                    <p className="text-faint after:bg-border relative mb-1.5 px-3 text-[13px] whitespace-nowrap after:absolute after:inset-x-3 after:top-1/2 after:h-px after:opacity-0 after:transition-opacity folded:after:opacity-100">
                        <span className={fades}>{group.label}</span>
                    </p>
                    {group.links.map(({ label, href, icon: Icon }) => {
                        const active = pathname.startsWith(href);
                        return (
                            <FoldedTooltip
                                key={href}
                                label={label}
                                open={folded && named === href}
                                onOpenChange={(open) =>
                                    setNamed((current) =>
                                        open
                                            ? href
                                            : current === href
                                              ? null
                                              : current,
                                    )
                                }
                            >
                                <Link
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    className={cn(
                                        "text-muted-foreground hover:bg-accent/60 hover:text-foreground relative flex min-h-11 items-center gap-3 rounded-[10px] px-[13.5px] text-[15px] transition-colors",
                                        active &&
                                            "bg-accent text-foreground font-medium",
                                    )}
                                >
                                    <Icon className="size-[17px] shrink-0" />
                                    <span
                                        className={cn(
                                            "flex-1 whitespace-nowrap",
                                            fades,
                                        )}
                                    >
                                        {label}
                                    </span>
                                    {href === "/incidents" && (
                                        <OpenCount count={openIncidents} />
                                    )}
                                </Link>
                            </FoldedTooltip>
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
        <span className="bg-destructive-soft text-destructive folded:absolute folded:top-0.5 folded:right-0.5 folded:min-w-[18px] folded:px-1 folded:text-[11px] folded:leading-[18px] min-w-[22px] rounded-full px-1.5 text-center text-[13px] leading-[22px] font-medium tabular-nums">
            {count}
            <span className="sr-only"> open</span>
        </span>
    );
}
