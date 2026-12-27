import { Italic } from "@/components/italic";
import { Logo } from "@/components/logo";
import { barsFrom, HistoryBars } from "@/components/status";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
    return (
        <main className="mx-auto flex min-h-dvh max-w-[908px] flex-col justify-center gap-10 px-6 py-24">
            <div className="absolute top-8">
                <Logo href="/" />
            </div>
            <HistoryBars
                bars={barsFrom("uuuuuuuuuuuuuuuuuuuuuuud")}
                label=""
                className="h-24 gap-1 sm:h-32 sm:gap-2"
            />
            <div>
                <h1 className="text-[clamp(40px,6vw,76px)] leading-none font-semibold tracking-[-0.05em]">
                    Nothing <Italic>at this address</Italic>
                </h1>
                <p className="text-muted-foreground mt-5 text-lg">
                    The link may be old, or have a typo in it.
                </p>
            </div>
            <Button asChild className="self-start">
                <Link href="/">Go to the home page</Link>
            </Button>
        </main>
    );
}
