import { Italic } from "@/components/italic";
import { barsFrom, HistoryBars, Status } from "@/components/status";
import { Reveal } from "./reveal";
import { LandingHeading, LandingSection } from "./section";

export function StatusPreview() {
    return (
        <LandingSection
            id="status"
            className="flex flex-wrap items-center gap-x-18 gap-y-14"
        >
            <Reveal className="flex min-w-0 flex-[1_1_300px] flex-col gap-6">
                <LandingHeading title={"Answer “is\u00a0it\u00a0just\u00a0me?” with a link"} />
                <p className="text-muted-foreground max-w-[420px] text-[17px] leading-[1.55] text-pretty">
                    Every website comes with a public status page. Anyone with
                    the link can open it without an account, and it refreshes on
                    its own.
                </p>
            </Reveal>
            <Reveal className="min-w-0 flex-[1_1_320px] sm:flex-[1_1_520px]">
                {/* Status pages are always light, so this one is too. */}
                <figure className="light bg-background text-foreground overflow-hidden rounded-2xl border shadow-[var(--shadow)]">
                    <div
                        aria-hidden
                        className="bg-muted flex h-12 items-center gap-2 px-[18px]"
                    >
                        <i className="size-2.5 rounded-full bg-[#c3c8d0]" />
                        <i className="size-2.5 rounded-full bg-[#c3c8d0]" />
                        <i className="size-2.5 rounded-full bg-[#c3c8d0]" />
                        <span className="text-muted-foreground flex-1 truncate text-center text-[13px]">
                            uptime.milankatira.com/status-page
                        </span>
                    </div>
                    <div className="flex flex-col gap-8 px-6 py-10 sm:px-10 sm:pt-12 sm:pb-11">
                        <div className="flex flex-col gap-3">
                            <span className="text-muted-foreground text-[15px]">
                                www.example.com
                            </span>
                            <p className="text-[clamp(34px,4vw,50px)] leading-[1.04] font-semibold tracking-[-0.04em]">
                                Everything <Italic>is working</Italic>
                            </p>
                        </div>
                        <div className="flex flex-col gap-3.5 text-[15px]">
                            <div className="flex justify-between font-medium">
                                <Status tone="good">Up</Status>
                                100% uptime
                            </div>
                            <HistoryBars
                                bars={barsFrom("uuuuuuuuuu")}
                                className="h-16 gap-1.5"
                            />
                            <div className="text-muted-foreground flex justify-between text-sm">
                                <span>30 minutes ago</span>
                                <span>Now</span>
                            </div>
                        </div>
                    </div>
                </figure>
            </Reveal>
        </LandingSection>
    );
}
