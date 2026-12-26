"use client";
import { LoadError, LoadingRows, Page, Panel, Section } from "@/components/page";
import { HistoryBars, Status } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import {
    formatDateTime,
    formatPercent,
    formatSeconds,
    shortUrl,
    timeAgo,
} from "@/lib/format";
import { ExternalLink, Pencil } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

// The chart library is large, so load it after the page is visible.
const ResponseChart = dynamic(() => import("./response-chart"), {
    ssr: false,
    loading: () => <div className="h-60" />,
});

const WebsiteDialog = dynamic(() =>
    import("@/components/website-dialog").then((file) => file.WebsiteDialog),
);

interface WebsiteStatus {
    url: string;
    interval: number;
    totalTicks: number;
    uptimePercentage: number;
    /** Newest first. */
    averagedTicks: {
        windowStart: string;
        avgLatency: number;
        status: "Good" | "Bad";
    }[];
}

type Range = "30m" | "1w" | "1m";

const RANGES = [
    { value: "30m", label: "30 min" },
    { value: "1w", label: "7 days" },
    { value: "1m", label: "30 days" },
] as const;

/** `bars` is how many pieces the API splits the range into. */
const HISTORY: Record<Range, { bars: number; start: string }> = {
    "30m": { bars: 10, start: "30 minutes ago" },
    "1w": { bars: 7, start: "7 days ago" },
    "1m": { bars: 30, start: "30 days ago" },
};

const formatTime = (time: number) =>
    new Date(time).toLocaleTimeString("en", {
        hour: "numeric",
        minute: "2-digit",
    });
const formatDay = (time: number) =>
    new Date(time).toLocaleDateString("en", { day: "numeric", month: "short" });

export default function WebsitePage() {
    const websiteId = String(useParams().websiteId);
    const api = useApi();
    const [range, setRange] = useState<Range>("30m");
    const [editing, setEditing] = useState(false);

    const { data, error, reload } = useLoad(
        async (api) => {
            const status = (duration: Range) =>
                api.get<WebsiteStatus>("/website/status", {
                    websiteId,
                    duration,
                });
            const [recent, selected, errors] = await Promise.all([
                status("30m"),
                range === "30m" ? null : status(range),
                api.get<{ timestamp: string }[]>("/website/error-graph", {
                    websiteId,
                }),
            ]);
            return { recent, selected: selected ?? recent, errors, range };
        },
        { key: `${websiteId} ${range}`, refreshMs: 60_000 },
    );

    const back = { href: "/dashboard", label: "Dashboard" };
    if (!data) {
        return (
            <Page title="Website" back={back}>
                {error ? (
                    <LoadError message={error} onRetry={reload} />
                ) : (
                    <LoadingRows rows={5} />
                )}
            </Page>
        );
    }

    const { recent, selected, errors } = data;
    const format = data.range === "30m" ? formatTime : formatDay;
    const { bars, start } = HISTORY[data.range];
    const windows = selected.averagedTicks.toReversed();
    const latest = recent.averagedTicks.at(0);
    const average =
        windows.reduce((sum, tick) => sum + tick.avgLatency, 0) /
        windows.length;

    return (
        <Page
            back={back}
            title={shortUrl(recent.url)}
            description={
                !latest ? (
                    <Status tone="none">No recent checks</Status>
                ) : latest.status === "Good" ? (
                    <Status tone="good">Up</Status>
                ) : (
                    <Status tone="bad">Down</Status>
                )
            }
            actions={
                <>
                    <Button variant="outline" asChild>
                        <Link href={`/status-page/${websiteId}`} target="_blank">
                            Status page <ExternalLink />
                        </Link>
                    </Button>
                    <Button variant="outline" onClick={() => setEditing(true)}>
                        <Pencil /> Edit
                    </Button>
                </>
            }
        >
            <div className="mb-4">
                <Segmented
                    label="Time range"
                    options={RANGES}
                    value={range}
                    onChange={setRange}
                />
            </div>
            <Panel
                as="dl"
                className="bg-border grid grid-cols-2 gap-px overflow-hidden sm:grid-cols-4"
            >
                <Stat label="Uptime">
                    {windows.length
                        ? formatPercent(selected.uptimePercentage)
                        : "–"}
                </Stat>
                <Stat label="Average response">
                    {windows.length ? `${Math.round(average)} ms` : "–"}
                </Stat>
                <Stat label="Checked every">
                    {formatSeconds(recent.interval)}
                </Stat>
                <Stat label="Checks so far">
                    {selected.totalTicks.toLocaleString("en")}
                </Stat>
            </Panel>

            <Section title="History">
                <Panel className="p-5">
                    <HistoryBars
                        length={bars}
                        bars={windows.slice(-bars).map((tick) => ({
                            good: tick.status === "Good",
                            title: `${tick.status === "Good" ? "Up" : "Down"}, ${format(Date.parse(tick.windowStart))}`,
                        }))}
                    />
                    <div className="text-muted-foreground mt-2 flex justify-between text-xs">
                        <span>{start}</span>
                        <span>Now</span>
                    </div>
                </Panel>
            </Section>

            <Section title="Response time">
                <Panel className="p-5 pl-2">
                    {windows.length ? (
                        <ResponseChart
                            formatTime={format}
                            points={windows.map((tick) => ({
                                time: Date.parse(tick.windowStart),
                                latency: tick.avgLatency,
                            }))}
                        />
                    ) : (
                        <p className="text-muted-foreground flex h-60 items-center justify-center text-sm">
                            No checks in this period.
                        </p>
                    )}
                </Panel>
            </Section>

            <Section title="Failed checks">
                {errors.length ? (
                    <Panel as="ul">
                        {errors.slice(0, 10).map(({ timestamp }) => (
                            <li
                                key={timestamp}
                                className="flex justify-between gap-4 px-5 py-3 text-sm"
                            >
                                <span>{formatDateTime(timestamp)}</span>
                                <span className="text-muted-foreground">
                                    {timeAgo(timestamp)}
                                </span>
                            </li>
                        ))}
                    </Panel>
                ) : (
                    <Panel className="text-muted-foreground px-5 py-4 text-sm">
                        No failed checks.
                    </Panel>
                )}
            </Section>

            {editing && (
                <WebsiteDialog
                    website={recent}
                    onClose={() => setEditing(false)}
                    onSave={async (website) => {
                        await api.put(`/website/${websiteId}`, website);
                        toast.success("Changes saved");
                        await reload();
                    }}
                />
            )}
        </Page>
    );
}

function Stat({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-card px-5 py-4">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">
                {children}
            </dd>
        </div>
    );
}
