import { DiscordIcon, SlackIcon } from "@/components/brand-icons";
import { Status } from "@/components/status";
import { Check, Copy, Mail } from "lucide-react";
import { Reveal } from "./reveal";
import { LandingIntro, LandingSection } from "./section";

const STEPS = [
    {
        title: "Add an address",
        text: "Paste a URL and choose how often to check it, from every minute.",
        picture: (
            <>
                <Field>
                    https://example.com
                    <Check className="text-success size-[17px]" />
                </Field>
                <Field>
                    <span className="text-muted-foreground">Check every</span>1
                    minute
                </Field>
            </>
        ),
    },
    {
        title: "Connect a channel",
        text: "Pick Slack, Discord or email, then send yourself a test.",
        picture: (
            <div className="flex justify-center gap-3.5">
                <Tile>
                    <SlackIcon className="size-[30px]" />
                </Tile>
                <Tile>
                    <DiscordIcon className="size-8" />
                </Tile>
                <Tile>
                    <Mail className="size-7" strokeWidth={1.75} />
                </Tile>
            </div>
        ),
    },
    {
        title: "Share the page",
        text: "Each website gets a public status page. Copy its link.",
        picture: (
            <>
                <span className="flex items-center justify-between px-1 text-lg font-semibold tracking-tight">
                    Everything is working
                    <Status tone="good" className="text-sm">
                        Up
                    </Status>
                </span>
                <Field>
                    <span className="text-muted-foreground truncate">
                        uptime.milankatira.com/status-page
                    </span>
                    <Copy className="size-[17px] shrink-0" />
                </Field>
            </>
        ),
    },
];

function Field({ children }: { children: React.ReactNode }) {
    return (
        <span className="bg-background flex h-12 items-center justify-between gap-2.5 rounded-lg border px-4 text-[15px]">
            {children}
        </span>
    );
}

function Tile({ children }: { children: React.ReactNode }) {
    return (
        <span className="bg-background flex size-17 items-center justify-center rounded-[18px] border">
            {children}
        </span>
    );
}

export function Steps() {
    return (
        <LandingSection id="start">
            <LandingIntro title="Set up in three steps" />
            <ol className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
                {STEPS.map(({ title, text, picture }, index) => (
                    <li key={title}>
                        <Reveal
                            delay={index * 90}
                            className="flex flex-col gap-3"
                        >
                            <div
                                aria-hidden
                                className="bg-card mb-3.5 flex h-[190px] flex-col justify-center gap-3 rounded-[18px] border p-5 lg:p-6"
                            >
                                {picture}
                            </div>
                            <h3 className="text-2xl font-semibold tracking-[-0.03em]">
                                {title}
                            </h3>
                            <p className="text-muted-foreground max-w-80 leading-[1.55]">
                                {text}
                            </p>
                        </Reveal>
                    </li>
                ))}
            </ol>
        </LandingSection>
    );
}
