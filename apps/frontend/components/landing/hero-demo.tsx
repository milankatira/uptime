"use client";
import { SlackIcon } from "@/components/brand-icons";
import { Italic } from "@/components/italic";
import { LogoMark } from "@/components/logo";
import { Status } from "@/components/status";
import { useAutoplay } from "@/hooks/useAutoplay";
import { cn } from "@/lib/utils";
import {
    CircleAlert,
    HeartPulse,
    LayoutDashboard,
    Pause,
    Play,
    Plug,
    Plus,
    Radio,
    Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { demoAt } from "./demo-data";

const MENU = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Incidents", icon: CircleAlert },
    { label: "Heartbeats", icon: HeartPulse },
    { label: "Maintenance", icon: Wrench },
    { label: "Status pages", icon: Radio },
    { label: "Integrations", icon: Plug },
];

/** A dashboard that plays through one outage, over and over. */
export function HeroDemo() {
    const { ref, playing, running, toggle } = useAutoplay<HTMLDivElement>();
    // Starts on a calm moment, a few checks before the outage.
    const [count, setCount] = useState(55);
    const { down, sites, delay, alert } = demoAt(count);

    useEffect(() => {
        if (!running) return;
        const timer = setTimeout(() => setCount(count + 1), delay);
        return () => clearTimeout(timer);
    }, [running, count, delay]);

    return (
        <figure
            ref={ref}
            className="animate-in fade-in slide-in-from-bottom-10 fill-mode-backwards relative mx-auto mt-16 max-w-[1200px] px-3 delay-300 duration-1000 ease-out sm:mt-20 sm:px-6"
        >
            <figcaption className="sr-only">
                A sample dashboard with five websites. One goes down, everyone
                gets an alert, and it recovers.
            </figcaption>
            <Glow className={down ? "opacity-0" : undefined} color="--glow" />
            <Glow
                className={down ? undefined : "opacity-0"}
                color="--glow-down"
            />
            <div className="stand-up glass-frame rounded-[24px] p-3 sm:rounded-[36px] sm:p-8">
                <div className="bg-background border-bezel relative overflow-hidden rounded-[18px] border-4 shadow-[0_60px_100px_-50px_rgb(0_0_0/0.55)] sm:rounded-[20px] sm:border-[6px]">
                    <div className="bg-card text-muted-foreground flex h-12 items-center gap-2 border-b pr-1 pl-[18px] text-[13px]">
                        <i className="bg-no-data size-2.5 rounded-full" />
                        <i className="bg-no-data size-2.5 rounded-full" />
                        <i className="bg-no-data size-2.5 rounded-full" />
                        <span className="ml-2.5 flex-1">Sample data</span>
                        <button
                            type="button"
                            onClick={toggle}
                            aria-label={
                                playing ? "Pause the demo" : "Play the demo"
                            }
                            className="hover:text-foreground flex size-11 items-center justify-center transition-colors"
                        >
                            {playing ? (
                                <Pause className="size-[17px]" />
                            ) : (
                                <Play className="size-[17px]" />
                            )}
                        </button>
                    </div>
                    <div aria-hidden className="flex">
                        <Menu down={down} />
                        <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-[26px]">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="text-[27px] font-semibold tracking-[-0.035em]">
                                    {down ? "4 sites up, " : "5 sites, "}
                                    <Italic
                                        className={cn(
                                            "transition-colors duration-500",
                                            down
                                                ? "text-destructive"
                                                : "text-success",
                                        )}
                                    >
                                        {down ? "one down" : "all up"}
                                    </Italic>
                                </span>
                                <span className="bg-primary text-primary-foreground inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                                    <Plus className="size-4" /> Add website
                                </span>
                            </div>
                            <div className="bg-card divide-y overflow-hidden rounded-[14px] border">
                                {sites.map((site) => (
                                    <SiteRow key={site.name} site={site} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <SlackAlert text={alert} />
        </figure>
    );
}

function Glow({ color, className }: { color: string; className?: string }) {
    return (
        <div
            aria-hidden
            className={cn(
                "pointer-events-none absolute -top-[190px] left-1/2 h-[760px] w-[1500px] -translate-x-1/2 transition-opacity duration-1000",
                className,
            )}
            style={{
                background: `radial-gradient(closest-side, var(${color}), transparent)`,
            }}
        />
    );
}

/** Slides in when the site goes down, and again when it is back. */
function SlackAlert({ text }: { text: string | null }) {
    // Keeps its last words while it fades out.
    const [shown, setShown] = useState(text);
    if (text && text !== shown) setShown(text);
    return (
        <div
            aria-hidden
            className={cn(
                "light bg-card text-foreground absolute right-1 -bottom-16 hidden w-96 gap-3.5 rounded-xl border p-[18px] shadow-[0_24px_70px_rgb(0_0_0/0.35)] transition-[opacity,translate] duration-350 ease-[cubic-bezier(0.2,0.8,0.2,1)] lg:flex",
                !text && "translate-y-4 opacity-0",
            )}
        >
            <span className="dark bg-background flex size-[38px] shrink-0 items-center justify-center rounded-[11px]">
                <LogoMark className="size-6" />
            </span>
            <span className="flex flex-1 flex-col gap-1">
                <span className="flex items-center gap-1.5 text-sm">
                    <b className="font-semibold">Uptime</b>
                    <span className="text-muted-foreground flex-1">
                        in #alerts, now
                    </span>
                    <SlackIcon className="size-[15px]" />
                </span>
                <span className="text-[15px] leading-snug">{shown}</span>
            </span>
        </div>
    );
}

function Menu({ down }: { down: boolean }) {
    return (
        <div className="hidden w-[196px] shrink-0 flex-col gap-1 border-r px-3 py-[18px] lg:flex">
            {MENU.map(({ label, icon: Icon }, index) => (
                <span
                    key={label}
                    className={cn(
                        "flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm",
                        index ? "text-muted-foreground" : "bg-muted",
                    )}
                >
                    <Icon className="size-[15px]" />
                    <span className="flex-1">{label}</span>
                    {label === "Incidents" && (
                        <span
                            className={cn(
                                "bg-destructive-soft text-destructive min-w-5 rounded-full px-1.5 text-center text-xs leading-5 transition-opacity duration-300",
                                !down && "opacity-0",
                            )}
                        >
                            1
                        </span>
                    )}
                </span>
            ))}
        </div>
    );
}

type Site = ReturnType<typeof demoAt>["sites"][number];

function SiteRow({ site }: { site: Site }) {
    return (
        <div
            className={cn(
                "flex flex-wrap items-center gap-x-[18px] gap-y-2 px-[18px] py-[13px] transition-colors duration-400",
                site.down && "bg-destructive-soft",
            )}
        >
            <span className="flex min-w-0 flex-[1_1_170px] flex-col gap-1">
                <span className="truncate text-sm font-medium">
                    {site.name}
                </span>
                <span className="text-muted-foreground flex items-center gap-2.5 text-[13px] whitespace-nowrap">
                    <Status tone={site.down ? "bad" : "good"}>
                        {site.down ? "Down" : "Up"}
                    </Status>
                    {site.note}
                </span>
            </span>
            <svg
                viewBox="0 0 480 26"
                preserveAspectRatio="none"
                fill="none"
                strokeLinecap="round"
                className="h-[26px] w-full min-w-0 flex-[3_1_220px] overflow-visible [stroke-width:3.5px] sm:[stroke-width:5.5px]"
            >
                <path
                    d={site.good}
                    className="stroke-success"
                    vectorEffect="non-scaling-stroke"
                />
                <path
                    d={site.failed || undefined}
                    className="stroke-destructive"
                    vectorEffect="non-scaling-stroke"
                />
            </svg>
            <span className="flex gap-3.5 text-right text-[13px] tabular-nums max-sm:w-full max-sm:justify-between">
                <span className="text-muted-foreground sm:w-[52px]">
                    {site.ms}
                </span>
                <span className="w-12 font-medium">{site.uptime}</span>
            </span>
        </div>
    );
}
