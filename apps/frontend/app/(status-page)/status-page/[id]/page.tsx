"use client";
import { Italic } from "@/components/italic";
import { Logo } from "@/components/logo";
import { LoadError, LoadingRows } from "@/components/page";
import { HistoryBars, Status } from "@/components/status";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTime, formatPercent, shortUrl } from "@/lib/format";
import { useParams } from "next/navigation";
import { StatusThemeButton } from "./theme-button";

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

    // Light unless the visitor picks dark here, whatever the app uses.
    return (
        <div className="light status-theme bg-background text-foreground">
            <div className="mx-auto flex min-h-dvh max-w-[908px] flex-col gap-14 px-6 py-8">
                <header className="flex items-center justify-between gap-4">
                    <p className="min-w-0 font-medium break-words">
                        {data && shortUrl(data.url)}
                    </p>
                    <StatusThemeButton />
                </header>
                <main className="my-auto flex flex-col gap-12">
                    <h1 className="text-[clamp(48px,7.4vw,100px)] leading-[0.98] font-semibold tracking-[-0.055em]">
                        {!data ? (
                            "Status"
                        ) : !latest ? (
                            <>
                                No recent <Italic>checks</Italic>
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
                    </h1>
                    {data ? (
                        <div className="flex flex-col gap-4.5">
                            <div className="flex justify-between gap-4 text-[17px]">
                                {!latest ? (
                                    <Status tone="none">Unknown</Status>
                                ) : latest.status === "Good" ? (
                                    <Status tone="good">Up</Status>
                                ) : (
                                    <Status tone="bad">Down</Status>
                                )}
                                {latest && (
                                    <span className="font-medium tabular-nums">
                                        {formatPercent(data.uptimePercentage)}{" "}
                                        uptime
                                    </span>
                                )}
                            </div>
                            <HistoryBars
                                className="h-28 gap-1.5 sm:h-[150px] sm:gap-2.5 [&>span]:rounded-lg"
                                length={BARS}
                                bars={data.averagedTicks
                                    .slice(0, BARS)
                                    .reverse()
                                    .map((tick) => ({
                                        good: tick.status === "Good",
                                        title: `${tick.status === "Good" ? "Up" : "Down"}, ${formatDateTime(tick.windowStart)}`,
                                    }))}
                            />
                            <div className="text-muted-foreground flex justify-between text-[15px]">
                                <span>30 minutes ago</span>
                                <span>Now</span>
                            </div>
                        </div>
                    ) : error ? (
                        <LoadError message={error} onRetry={reload} />
                    ) : (
                        <LoadingRows rows={2} />
                    )}
                </main>
                <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-sm">
                    <span>
                        {data && (
                            <>
                                {error
                                    ? "Couldn't refresh. Showing results from"
                                    : "Updated"}{" "}
                                {formatDateTime(data.loadedAt)}. Refreshes on
                                its own.
                            </>
                        )}
                    </span>
                    <span className="text-foreground inline-flex items-center gap-3">
                        <span className="text-muted-foreground">
                            Monitored by
                        </span>
                        <Logo href="/" />
                    </span>
                </footer>
            </div>
        </div>
    );
}
