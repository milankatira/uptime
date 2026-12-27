import { Panel } from "@/components/page";
import { Status } from "@/components/status";

/** Explains the two links, below the list. */
export function HowItWorks() {
    return (
        <Panel className="flex flex-wrap items-center gap-x-12 gap-y-6 p-6 sm:p-8">
            <div className="flex-[1_1_280px]">
                <h2 className="text-[21px] font-semibold tracking-[-0.025em]">
                    How a heartbeat works
                </h2>
                <p className="text-muted-foreground mt-2.5 max-w-md text-[15px] leading-relaxed">
                    Your job calls the first link when it finishes and the
                    second when it fails. You get an alert when it fails, or
                    when it goes quiet for longer than its schedule allows.
                </p>
            </div>
            <ul className="flex min-w-0 flex-[1_1_280px] flex-col gap-2.5 font-mono text-[13px]">
                <li className="bg-background flex flex-wrap justify-between gap-2 rounded-lg border px-4 py-3.5">
                    /heartbeat/up/… <Status tone="good">It worked</Status>
                </li>
                <li className="bg-background flex flex-wrap justify-between gap-2 rounded-lg border px-4 py-3.5">
                    /heartbeat/down/… <Status tone="bad">It failed</Status>
                </li>
            </ul>
        </Panel>
    );
}
