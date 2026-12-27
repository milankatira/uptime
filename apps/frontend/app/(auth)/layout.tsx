import { SlackIcon } from "@/components/brand-icons";
import { Italic } from "@/components/italic";
import { Logo, LogoMark } from "@/components/logo";

/** The form on the left, and what an alert looks like on the right. */
export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
            <div className="flex flex-col px-5 py-7 sm:px-16">
                <Logo href="/" />
                <main className="m-auto flex w-full max-w-[400px] flex-col py-12">
                    {children}
                </main>
            </div>
            <aside className="bg-card relative hidden flex-col justify-center gap-11 overflow-hidden border-l p-14 lg:flex">
                <div
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(700px_460px_at_30%_72%,var(--glow),transparent)] opacity-60"
                />
                <div className="relative flex flex-col gap-3.5">
                    <p className="text-[52px] leading-[1.04] font-semibold tracking-[-0.04em]">
                        Two failed checks,
                        <br />
                        <Italic>one clear message</Italic>
                    </p>
                    <p className="text-muted-foreground max-w-[400px] text-[17px] leading-[1.55]">
                        You hear about it once, with the cause, on every channel
                        you connected.
                    </p>
                </div>
                <div className="glass relative max-w-[460px] rounded-[26px] p-2.5">
                    <div className="light bg-card text-foreground flex gap-4 rounded-2xl p-[22px]">
                        <span className="dark bg-background flex size-[42px] shrink-0 items-center justify-center rounded-lg">
                            <LogoMark />
                        </span>
                        <span className="flex flex-1 flex-col gap-1">
                            <span className="flex items-center gap-1.5 text-[15px]">
                                <b className="font-semibold">Uptime</b>
                                <span className="text-muted-foreground flex-1">
                                    in #alerts, now
                                </span>
                                <SlackIcon className="size-4" />
                            </span>
                            <span className="text-[17px] leading-snug">
                                shop.example.com is down: HTTP 503
                            </span>
                        </span>
                    </div>
                </div>
            </aside>
        </div>
    );
}
