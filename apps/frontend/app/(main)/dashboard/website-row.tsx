import { Row } from "@/components/page";
import { HistoryBars, Status } from "@/components/status";
import {
    formatDateTime,
    formatPercent,
    formatSince,
    shortUrl,
    timeAgo,
} from "@/lib/format";
import { cn } from "@/lib/utils";

export interface Website {
    id: string;
    url: string;
    interval: number;
    uptimePercentage: number;
    /** Newest first. */
    ticks: { createdAt: string; latency: number; status: "Good" | "Bad" }[];
}

const SHOWN_CHECKS = 48;
const SHOWN_ON_PHONES = 30;

export const isDown = ({ ticks }: Website) => ticks[0]?.status === "Bad";

/** When the latest run of failed checks began. */
function downSince({ ticks }: Website) {
    const lastGood = ticks.findIndex(({ status }) => status === "Good");
    return ticks.at(lastGood === -1 ? -1 : lastGood - 1)!.createdAt;
}

export function WebsiteRow({ website }: { website: Website }) {
    const { id, url, ticks, uptimePercentage } = website;
    const latest = ticks.at(0);
    const down = isDown(website);
    const bars = ticks
        .slice(0, SHOWN_CHECKS)
        .reverse()
        .map((tick) => ({
            good: tick.status === "Good",
            title: `${tick.status === "Good" ? "Up" : "Down"}, ${formatDateTime(tick.createdAt)}`,
        }));
    return (
        <Row
            href={`/dashboard/${id}`}
            title={shortUrl(url)}
            down={down}
            below={
                <HistoryBars
                    bars={bars.slice(-SHOWN_ON_PHONES)}
                    length={SHOWN_ON_PHONES}
                    className="mt-3 h-6 sm:hidden"
                />
            }
            meta={
                !latest ? (
                    <>
                        <Status tone="none">Not checked yet</Status>
                        <span>First check soon</span>
                    </>
                ) : down ? (
                    <>
                        <Status tone="bad">Down</Status>
                        <span>{formatSince(downSince(website))}</span>
                    </>
                ) : (
                    <>
                        <Status tone="good">Up</Status>
                        <span>Checked {timeAgo(latest.createdAt)}</span>
                    </>
                )
            }
        >
            <HistoryBars
                bars={bars}
                length={SHOWN_CHECKS}
                className="hidden flex-[2_1_220px] sm:flex"
            />
            <Figure label="Response time" className="hidden lg:block">
                {latest && !down ? `${Math.round(latest.latency)} ms` : "–"}
            </Figure>
            <Figure label="Uptime" className="text-foreground font-medium">
                {latest ? formatPercent(uptimePercentage) : "–"}
            </Figure>
        </Row>
    );
}

function Figure({
    label,
    className,
    children,
}: {
    label: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <span
            title={label}
            className={cn(
                "text-muted-foreground w-15 shrink-0 text-right text-[15px] tabular-nums",
                className,
            )}
        >
            <span className="sr-only">{label} </span>
            {children}
        </span>
    );
}
