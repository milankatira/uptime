import { AccountLink } from "@/components/auth-buttons";
import { Italic } from "@/components/italic";
import { Reveal } from "./reveal";

export function Closing() {
    return (
        <section className="px-6 py-28 sm:py-[170px]">
            <Reveal className="flex flex-col items-center gap-8 text-center">
                <h2 className="text-[clamp(42px,6.6vw,92px)] leading-[1.04] font-semibold tracking-[-0.04em]">
                    Sleep through{" "}
                    <Italic className="text-[1.08em] tracking-[-0.02em]">
                        the good nights
                    </Italic>
                </h2>
                <AccountLink href="/sign-up" size="lg">
                    Start for free
                </AccountLink>
            </Reveal>
        </section>
    );
}
