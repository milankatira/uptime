"use client";
import { Panel } from "@/components/page";
import { HistoryBars } from "@/components/status";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTime } from "@/lib/format";
import type { Website } from "../../dashboard/website-row";
import type { Incident } from "../incident";

const SHOWN = 48;

/** The checks around an open incident, up to the latest one. */
export function RecentChecks({ incident }: { incident: Incident }) {
    const { data } = useLoad(
        "websites",
        (api) => api.get<{ websites: Website[] }>("/websites"),
        { refreshMs: 60_000 },
    );
    const website = data?.websites.find(({ id }) => id === incident.websiteId);
    if (!website?.ticks.length) return null;

    const bars = website.ticks
        .slice(0, SHOWN)
        .reverse()
        .map((tick) => ({
            good: tick.status === "Good",
            title: `${tick.status === "Good" ? "Up" : "Down"}, ${formatDateTime(tick.createdAt)}`,
        }));
    return (
        <Panel className="flex flex-col gap-3.5 px-4 py-6 sm:px-6">
            <HistoryBars
                bars={bars}
                length={SHOWN}
                className="h-18 gap-[3px] sm:h-22 sm:gap-[5px]"
            />
            <div className="text-muted-foreground flex justify-between gap-4 text-sm">
                <span>Last {SHOWN} checks</span>
                <span className="text-destructive">
                    Down since {formatDateTime(incident.date)}
                </span>
            </div>
        </Panel>
    );
}
