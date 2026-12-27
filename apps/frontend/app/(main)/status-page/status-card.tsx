import { Italic } from "@/components/italic";
import { HistoryBars } from "@/components/status";
import { Button } from "@/components/ui/button";
import { formatPercent, shortUrl } from "@/lib/format";
import { Copy, ExternalLink } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import type { Website } from "../dashboard/website-row";

const SHOWN_CHECKS = 10;

/** A small copy of the public page, in its usual light theme, and its link. */
export function StatusCard({ website }: { website: Website }) {
    const { id, ticks, uptimePercentage } = website;
    const name = shortUrl(website.url);
    const latest = ticks.at(0);

    async function copy() {
        try {
            await navigator.clipboard.writeText(
                `${location.origin}/status-page/${id}`,
            );
            toast.success("Link copied");
        } catch {
            toast.error("Couldn't copy the link");
        }
    }

    return (
        <li className="bg-card min-w-0 overflow-hidden rounded-2xl border">
            <div className="light bg-background text-foreground mx-3.5 mt-3.5 flex flex-col gap-3.5 rounded-[10px] p-5.5">
                <p className="text-xl font-semibold tracking-[-0.03em]">
                    {!latest ? (
                        <>
                            Waiting for <Italic>a check</Italic>
                        </>
                    ) : latest.status === "Good" ? (
                        <>
                            Everything <Italic>is working</Italic>
                        </>
                    ) : (
                        <>
                            Not <Italic>responding</Italic>
                        </>
                    )}
                </p>
                <HistoryBars
                    length={SHOWN_CHECKS}
                    className="gap-1"
                    bars={ticks
                        .slice(0, SHOWN_CHECKS)
                        .reverse()
                        .map((tick) => ({ good: tick.status === "Good" }))}
                />
            </div>
            <div className="flex flex-col gap-3.5 px-5 pt-4.5 pb-5">
                <div className="flex justify-between gap-3 text-[15px]">
                    <span className="truncate font-medium">{name}</span>
                    <span className="text-muted-foreground shrink-0 tabular-nums">
                        {latest ? formatPercent(uptimePercentage) : "–"}
                    </span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <Button
                        variant="outline"
                        onClick={copy}
                        aria-label={`Copy link to the status page for ${name}`}
                    >
                        <Copy /> Copy link
                    </Button>
                    <Button variant="outline" asChild>
                        <Link
                            href={`/status-page/${id}`}
                            target="_blank"
                            aria-label={`Open the status page for ${name}`}
                        >
                            Open <ExternalLink />
                        </Link>
                    </Button>
                </div>
            </div>
        </li>
    );
}
