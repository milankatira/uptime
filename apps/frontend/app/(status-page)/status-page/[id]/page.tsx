"use client";
import { Logo } from "@/components/logo";
import { LoadError, LoadingRows, Panel } from "@/components/page";
import { HistoryBars, Status } from "@/components/status";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTime, formatPercent, shortUrl } from "@/lib/format";
import { useParams } from "next/navigation";

interface WebsiteStatus {
    url: string;
    uptimePercentage: number;
    /** Newest first, one for every 3 minutes. */
    averagedTicks: { windowStart: string; status: "Good" | "Bad" }[];
}

const BARS = 10;

export default function StatusPage() {
    const websiteId = String(useParams().id);
    const { data, error, reload } = useLoad(
        `status ${websiteId}`,
        async (api) => ({
            ...(await api.get<WebsiteStatus>("/website/status", {
                websiteId,
                duration: "30m",
            })),
            loadedAt: new Date(),
        }),
        { refreshMs: 50_000 },
    );
    const latest = data?.averagedTicks.at(0);

    return (
        <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 py-12 sm:px-8 sm:py-20">
            <main className="flex-1">
                {data ? (
                    <>
                        <p className="text-muted-foreground text-sm break-words">
                            {shortUrl(data.url)}
                        </p>
                        <h1 className="mt-2 mb-8 text-4xl font-medium tracking-tight">
                            {!latest
                                ? "No recent checks"
                                : latest.status === "Good"
                                  ? "Everything is working"
                                  : "Not responding"}
                        </h1>
                        <Panel className="p-6">
                            <div className="mb-5 flex items-center justify-between text-sm">
                                {!latest ? (
                                    <Status tone="none">Unknown</Status>
                                ) : latest.status === "Good" ? (
                                    <Status tone="good">Up</Status>
                                ) : (
                                    <Status tone="bad">Down</Status>
                                )}
                                {latest && (
                                    <span className="tabular-nums">
                                        {formatPercent(data.uptimePercentage)}{" "}
                                        uptime
                                    </span>
                                )}
                            </div>
                            <HistoryBars
                                className="h-10"
                                length={BARS}
                                bars={data.averagedTicks
                                    .slice(0, BARS)
                                    .reverse()
                                    .map((tick) => ({
                                        good: tick.status === "Good",
                                        title: `${tick.status === "Good" ? "Up" : "Down"}, ${formatDateTime(tick.windowStart)}`,
                                    }))}
                            />
                            <div className="text-muted-foreground mt-2 flex justify-between text-xs">
                                <span>30 minutes ago</span>
                                <span>Now</span>
                            </div>
                        </Panel>
                        <p className="text-muted-foreground mt-4 text-xs">
                            {error
                                ? "Couldn't refresh. Showing results from"
                                : "Updated"}{" "}
                            {formatDateTime(data.loadedAt)}. Refreshes on its
                            own.
                        </p>
                    </>
                ) : (
                    <>
                        <h1 className="mb-8 text-4xl font-medium tracking-tight">
                            Status
                        </h1>
                        {error ? (
                            <LoadError message={error} onRetry={reload} />
                        ) : (
                            <LoadingRows rows={2} />
                        )}
                    </>
                )}
            </main>
            <footer className="text-muted-foreground mt-16 flex items-center gap-2 text-sm">
                Monitored by <Logo href="/" />
            </footer>
        </div>
    );
}
