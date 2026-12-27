import { formatDateTime } from "@/lib/format";
import type { HeartbeatState } from "./heartbeat-status";

export interface Report {
    id: string;
    status: HeartbeatState;
    timestamp: string;
}

export const SHOWN_REPORTS = 30;

/** Bars for the latest reports, oldest first. Takes them newest first. */
export const reportBars = (reports: Report[], count = SHOWN_REPORTS) =>
    reports
        .slice(0, count)
        .reverse()
        .map((report) => ({
            good: report.status !== "DOWN",
            title: `${report.status === "DOWN" ? "Down" : "Up"}, ${formatDateTime(report.timestamp)}`,
        }));
