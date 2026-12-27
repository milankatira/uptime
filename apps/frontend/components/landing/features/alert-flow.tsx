"use client";
import { DiscordIcon, SlackIcon } from "@/components/brand-icons";
import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useAutoplay } from "@/hooks/useAutoplay";
import { cn } from "@/lib/utils";
import {
    Activity,
    Check,
    HeartPulse,
    Mail,
    Pause,
    Pencil,
    Play,
    type LucideIcon,
} from "lucide-react";
import { useState } from "react";

const CAUSES = [
    { icon: Activity, name: "shop.example.com", text: "A website goes down" },
    {
        icon: HeartPulse,
        name: "Nightly backup",
        text: "A job reports a failure",
    },
    { icon: Pencil, name: "Checkout is slow", text: "Someone reports it" },
];

const CHANNELS = [
    { icon: SlackIcon, name: "Slack" },
    { icon: DiscordIcon, name: "Discord" },
    { icon: Mail, name: "Email" },
];

/** The middle of each row, where its wire starts or ends. */
const ROWS = [34, 122, 210];
const HUB = 122;

/** Three ways an incident starts, one hub and three channels. */
export function AlertFlow() {
    const { ref, playing, running, toggle } = useAutoplay<HTMLDivElement>();
    return (
        <div
            ref={ref}
            className="bg-card flex min-w-0 flex-col gap-9 bg-[radial-gradient(720px_320px_at_50%_62%,var(--success-soft),transparent)] p-6 pb-10 sm:p-8 sm:pb-10 lg:col-span-6"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-2.5">
                    <h3 className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">
                        Whatever breaks, everyone knows
                    </h3>
                    <p className="text-muted-foreground max-w-[480px] leading-[1.55]">
                        Three ways an incident can start, and one message to
                        every channel. Press Send test to try one.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={
                        playing ? "Pause the animation" : "Play the animation"
                    }
                    className="bg-background text-muted-foreground hover:text-foreground hidden size-11 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:rounded-full lg:flex"
                >
                    {playing ? (
                        <Pause className="size-[17px]" />
                    ) : (
                        <Play className="size-[17px]" />
                    )}
                </button>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center">
                <ul className="flex min-w-0 flex-col gap-3 lg:w-[310px] lg:gap-5">
                    {CAUSES.map(({ icon, name, text }) => (
                        <Node
                            key={name}
                            icon={icon}
                            iconClassName="text-destructive"
                            name={name}
                            text={text}
                        />
                    ))}
                </ul>
                <Wires
                    paths={ROWS.map(
                        (y) => `M0 ${y}C110 ${y} 90 ${HUB} 200 ${HUB}`,
                    )}
                    className="stroke-destructive"
                    // One cause at a time.
                    delays={[0, 1.2, 2.4]}
                    running={running}
                />
                <div className="glass my-4 flex size-26 shrink-0 items-center justify-center self-center rounded-[30px] [--shadow:0_0_90px_var(--glow)]">
                    <LogoMark className="size-15" />
                </div>
                <Wires
                    paths={ROWS.map(
                        (y) => `M0 ${HUB}C110 ${HUB} 90 ${y} 200 ${y}`,
                    )}
                    className="stroke-success"
                    // Every channel at once.
                    delays={[1.8, 1.8, 1.8]}
                    running={running}
                />
                <ul className="flex min-w-0 flex-col gap-3 lg:w-[310px] lg:gap-5">
                    {CHANNELS.map(({ icon, name }) => (
                        <Node key={name} icon={icon} name={name}>
                            <TestButton channel={name} />
                        </Node>
                    ))}
                </ul>
            </div>
        </div>
    );
}

function Node({
    icon: Icon,
    iconClassName,
    name,
    text,
    children,
}: {
    icon: LucideIcon | typeof SlackIcon;
    iconClassName?: string;
    name: string;
    text?: string;
    children?: React.ReactNode;
}) {
    return (
        <li className="bg-background flex h-[68px] items-center gap-3.5 rounded-xl border pr-3 pl-4">
            <Icon className={cn("size-5 shrink-0", iconClassName)} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[15px] font-medium">{name}</span>
                {text && (
                    <span className="text-muted-foreground text-[13px]">
                        {text}
                    </span>
                )}
            </span>
            {children}
        </li>
    );
}

/** Pretends to send a test, like the button on the Integrations page. */
function TestButton({ channel }: { channel: string }) {
    const [sent, setSent] = useState(false);
    return (
        <Button
            variant="outline"
            onClick={() => setSent(true)}
            className={cn("px-4 text-[13px]", sent && "text-success")}
        >
            {sent && <Check className="animate-in zoom-in-50" />}
            <span>
                {sent ? "Test sent" : "Send test"}
                <span className="sr-only"> to {channel} (demo)</span>
            </span>
        </Button>
    );
}

function Wires({
    paths,
    delays,
    running,
    className,
}: {
    paths: string[];
    delays: number[];
    running: boolean;
    className: string;
}) {
    return (
        <svg
            aria-hidden
            viewBox="0 0 200 244"
            preserveAspectRatio="none"
            fill="none"
            className="hidden h-[244px] min-w-0 flex-1 lg:block"
        >
            {paths.map((path, index) => (
                <g key={path}>
                    <path d={path} className="stroke-edge" strokeWidth="1.5" />
                    <path
                        d={path}
                        pathLength="100"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray="14 200"
                        strokeDashoffset="14"
                        className={cn("animate-flow", className)}
                        style={{
                            animationDelay: `${delays[index]}s`,
                            animationPlayState: running ? "running" : "paused",
                        }}
                    />
                </g>
            ))}
        </svg>
    );
}
