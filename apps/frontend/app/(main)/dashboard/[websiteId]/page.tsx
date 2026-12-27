"use client";
import {
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
    Stat,
    Stats,
} from "@/components/page";
import { HistoryBars, Status } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import type { WebsiteInput } from "@/components/website-fields";
import { forgetLoaded, useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import {
    formatDateTime,
    formatPercent,
    formatSeconds,
    formatSince,
    shortUrl,
    timeAgo,
} from "@/lib/format";
import { CertificateStatus } from "./certificate-status";
import { ChevronRight, ExternalLink, Pencil } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { IncidentList, isOpen, type Incident } from "../../incidents/incident";

// The chart library is large, so load it after the page is visible.
const ResponseChart = dynamic(() => import("./response-chart"), {
    ssr: false,
    loading: () => <div className="h-60" />,
});

const ConfirmDialog = dynamic(() =>
    import("@/components/confirm-dialog").then((file) => file.ConfirmDialog),
);
const WebsiteDialog = dynamic(() =>
    import("@/components/website-dialog").then((file) => file.WebsiteDialog),
);

interface WebsiteSettings extends WebsiteInput {
    certificateExpiresAt: string | null;
}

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
    const router = useRouter();
    const [range, setRange] = useState<Range>("30m");
    const [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const { data, error, reload } = useLoad(
        `website ${websiteId} ${range}`,
        async (api) => {
            const status = (duration: Range) =>
                api.get<WebsiteStatus>("/website/status", {
                    websiteId,
                    duration,
                });
            const [settings, recent, selected, errors, { incidents }] =
                await Promise.all([
                    api.get<WebsiteSettings>(`/website/${websiteId}`),
                    status("30m"),
                    range === "30m" ? null : status(range),
                    api.get<{ timestamp: string }[]>("/website/error-graph", {
                        websiteId,
                    }),
                    api.get<{ incidents: Incident[] }>("/incidents"),
                ]);
            return {
                settings,
                recent,
                selected: selected ?? recent,
                errors,
                range,
                incidents: incidents.filter(
                    (incident) => incident.websiteId === websiteId,
                ),
            };
        },
        { refreshMs: 60_000 },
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

    const { settings, recent, selected, errors, incidents } = data;
    const secure = settings.url.startsWith("https:");
    const open = incidents.filter(isOpen);
    const outage = open.find(({ errorCode }) => errorCode === "WEBSITE_DOWN");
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
                    <span className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                        <Status tone="bad">
                            Down{outage && ` ${formatSince(outage.date)}`}
                        </Status>
                        {outage?.cause}
                    </span>
                )
            }
            actions={
                <>
                    <Button variant="outline" asChild>
                        <Link
                            href={`/status-page/${websiteId}`}
                            target="_blank"
                        >
                            Status page <ExternalLink />
                        </Link>
                    </Button>
                    <Button variant="outline" onClick={() => setEditing(true)}>
                        <Pencil /> Edit
                    </Button>
                </>
            }
        >
            {open.length > 0 && <IncidentList incidents={open} />}
            <Segmented
                label="Time range"
                options={RANGES}
                value={range}
                onChange={setRange}
            />
            <Stats>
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
                <Stat label="Checks">
                    {selected.totalTicks.toLocaleString("en")}
                </Stat>
            </Stats>

            <Panel className="flex flex-col gap-4.5 p-4 sm:p-6">
                <h2 className="text-sm font-medium">Response time</h2>
                {windows.length ? (
                    <ResponseChart
                        formatTime={format}
                        points={windows.map((tick) => ({
                            time: Date.parse(tick.windowStart),
                            latency: tick.avgLatency,
                            down: tick.status === "Bad",
                        }))}
                    />
                ) : (
                    <p className="text-muted-foreground flex h-60 items-center justify-center text-[15px]">
                        No checks in this period.
                    </p>
                )}
                <div className="flex flex-col gap-2.5">
                    <HistoryBars
                        key={data.range}
                        length={bars}
                        className="h-11 gap-1 sm:gap-[5px]"
                        bars={windows.slice(-bars).map((tick) => ({
                            good: tick.status === "Good",
                            title: `${tick.status === "Good" ? "Up" : "Down"}, ${format(Date.parse(tick.windowStart))}`,
                        }))}
                    />
                    <div className="text-muted-foreground flex justify-between text-sm">
                        <span>{start}</span>
                        <span>Now</span>
                    </div>
                </div>
            </Panel>

            {(secure || settings.keyword) && (
                <Panel as="ul" className="text-[15px]">
                    {secure && (
                        <Watched label="SSL certificate">
                            <CertificateStatus
                                expiresAt={settings.certificateExpiresAt}
                            />
                        </Watched>
                    )}
                    {settings.keyword && (
                        <Watched label="Page must contain">
                            “{settings.keyword}”
                        </Watched>
                    )}
                </Panel>
            )}

            <Section title="Past incidents">
                {incidents.length > open.length ? (
                    <IncidentList
                        incidents={incidents
                            .filter((incident) => !isOpen(incident))
                            .slice(0, 5)}
                    />
                ) : (
                    <Panel className="text-muted-foreground px-6 py-5 text-[15px]">
                        None so far.
                    </Panel>
                )}
                {errors.length > 0 && (
                    <details className="group mt-1 text-sm">
                        <summary className="text-muted-foreground hover:text-foreground flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 transition-colors [&::-webkit-details-marker]:hidden">
                            <ChevronRight className="size-4 transition-transform group-open:rotate-90" />
                            Latest failed checks
                        </summary>
                        <Panel as="ul" className="mt-2">
                            {errors.slice(0, 10).map(({ timestamp }) => (
                                <li
                                    key={timestamp}
                                    className="flex justify-between gap-4 px-6 py-3.5"
                                >
                                    <span>{formatDateTime(timestamp)}</span>
                                    <span className="text-muted-foreground">
                                        {timeAgo(timestamp)}
                                    </span>
                                </li>
                            ))}
                        </Panel>
                    </details>
                )}
            </Section>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-6">
                <p className="text-muted-foreground text-[15px]">
                    Stop checks and alerts, and remove it from your dashboard.
                </p>
                <Button
                    variant="destructive-outline"
                    onClick={() => setDeleting(true)}
                >
                    Stop monitoring
                </Button>
            </div>

            {deleting && (
                <ConfirmDialog
                    title={`Stop monitoring ${shortUrl(recent.url)}?`}
                    description="Checks and alerts for this website stop, and it leaves your dashboard."
                    action="Stop monitoring"
                    onClose={() => setDeleting(false)}
                    onConfirm={async () => {
                        await api.delete("/website", { websiteId });
                        forgetLoaded();
                        router.push("/dashboard");
                    }}
                />
            )}

            {editing && (
                <WebsiteDialog
                    website={settings}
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

function Watched({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-[18px] sm:px-6">
            <span className="text-muted-foreground">{label}</span>
            <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
        </li>
    );
}
