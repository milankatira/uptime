import { barsFrom, HistoryBars } from "@/components/status";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { LandingIntro, LandingSection } from "./section";

const STEPS = [
    {
        time: "12:04",
        title: "A check fails",
        text: "One bad check can be a blip, so nothing is sent yet.",
        checks: "uuuuuuuuuud",
        color: "text-muted-foreground",
    },
    {
        time: "12:05",
        title: "The next one fails too",
        text: "Two in a row opens an incident with the cause: HTTP 503.",
        checks: "ddddddddddd",
        color: "text-destructive",
    },
    {
        time: "12:05",
        title: "Everyone hears about it",
        text: "Slack, Discord and email get the message together.",
        checks: "ddddddddddd",
        color: "text-destructive",
    },
    {
        time: "12:09",
        title: "Someone takes it",
        text: "Acknowledge it and add comments as you find the cause.",
        checks: "ddddddddddd",
        color: "text-destructive",
    },
    {
        time: "12:16",
        title: "The site answers again",
        text: "The incident closes itself and sends the all clear.",
        checks: "duuuuuuuuuu",
        color: "text-success",
    },
];

/** One outage from left to right, under a single row of checks. */
export function OutageStory() {
    return (
        <LandingSection>
            <LandingIntro
                title="From the first failed check"
                italic="to the all clear"
            >
                An eleven-minute outage, and what Uptime does at each step.
            </LandingIntro>
            <Reveal>
                <ol className="bg-card grid gap-x-1 gap-y-9 rounded-2xl border px-5 py-8 sm:grid-cols-2 sm:px-8 sm:py-10 lg:grid-cols-5">
                    {STEPS.map(({ time, title, text, checks, color }) => (
                        <li key={title} className="flex flex-col gap-5">
                            <HistoryBars
                                bars={barsFrom(checks)}
                                label=""
                                className="h-20 gap-[5px] sm:h-28"
                            />
                            <div className="flex flex-col gap-2 pr-5">
                                <span
                                    className={cn(
                                        "text-[15px] tabular-nums",
                                        color,
                                    )}
                                >
                                    {time}
                                </span>
                                <h3 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
                                    {title}
                                </h3>
                                <p className="text-muted-foreground text-[15px] leading-normal">
                                    {text}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </Reveal>
        </LandingSection>
    );
}
