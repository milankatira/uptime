import { AccountLink } from "@/components/auth-buttons";
import { Italic } from "@/components/italic";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

/** Elements rise into place one after another when the page opens. */
const RISE =
    "animate-in fade-in slide-in-from-bottom-4 fill-mode-backwards duration-700 ease-out";

export function Hero({ children }: { children?: React.ReactNode }) {
    return (
        <section className="relative overflow-x-clip pb-30">
            <div className="relative z-10 mx-auto flex max-w-[1200px] flex-col items-center gap-7 px-6 pt-16 text-center sm:pt-22">
                <h1
                    className={`${RISE} text-[clamp(46px,8.2vw,116px)] leading-[1.04] font-semibold tracking-[-0.04em]`}
                >
                    Know it’s down
                    <br />
                    <Italic className="text-[1.08em] tracking-[-0.02em]">
                        before they do
                    </Italic>
                </h1>
                <p
                    className={`${RISE} text-muted-foreground max-w-[560px] text-[19px] leading-[1.55] text-pretty delay-100`}
                >
                    Uptime checks your websites and scheduled jobs, then tells
                    you on Slack, Discord or email the moment something breaks.
                </p>
                <div
                    className={`${RISE} flex flex-wrap justify-center gap-3 delay-200`}
                >
                    <AccountLink href="/sign-up" size="lg">
                        Start for free
                    </AccountLink>
                    <Button variant="outline" size="lg" asChild>
                        <a href="#features">
                            See what it does <ArrowRight />
                        </a>
                    </Button>
                </div>
            </div>
            {children}
        </section>
    );
}
