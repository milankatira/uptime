"use client";
import {
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
} from "@/components/page";
import { HistoryBars } from "@/components/status";
import { Button } from "@/components/ui/button";
import { API_BACKEND_URL } from "@/config";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import {
    formatDateTime,
    formatEvery,
    formatSeconds,
    timeAgo,
} from "@/lib/format";
import { Check, Copy } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { HeartbeatStatus, type HeartbeatState } from "../heartbeat-status";

interface Heartbeat {
    name: string;
    interval: number;
    gracePeriod: number;
    status: HeartbeatState;
    /** Newest first. */
    HeartbeatRecord: {
        id: string;
        status: HeartbeatState;
        timestamp: string;
    }[];
}

const SHOWN_REPORTS = 40;

export default function HeartbeatPage() {
    const id = String(useParams().id);
    const api = useApi();
    const { data, error, reload } = useLoad(
        `heartbeat ${id}`,
        (api) => api.get<Heartbeat>(`/heartbeat-details/${id}`),
        { refreshMs: 60_000 },
    );
    const [sending, setSending] = useState(false);

    async function sendTest() {
        setSending(true);
        try {
            await api.post(`/test-incident/${id}`);
            toast.success("Test alert sent", {
                description: "It also appears in Incidents.",
            });
        } catch (error) {
            toast.error(errorMessage(error));
        }
        setSending(false);
    }

    const back = { href: "/heartbeats", label: "Heartbeats" };
    if (!data) {
        return (
            <Page title="Heartbeat" back={back}>
                {error ? (
                    <LoadError message={error} onRetry={reload} />
                ) : (
                    <LoadingRows />
                )}
            </Page>
        );
    }

    const reports = data.HeartbeatRecord;
    const link = (status: string) =>
        `${API_BACKEND_URL}/api/v1/heartbeat/${status}/${id}`;
    const example = `if ./backup.sh; then
  curl "${link("up")}"
else
  curl "${link("down")}"
fi`;
    return (
        <Page
            back={back}
            title={data.name}
            description={
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <HeartbeatStatus status={data.status} />
                    <span>Runs {formatEvery(data.interval)}</span>
                    <span>Allowed delay {formatSeconds(data.gracePeriod)}</span>
                </div>
            }
            actions={
                <Button variant="outline" onClick={sendTest} disabled={sending}>
                    Send test alert
                </Button>
            }
        >
            <Section
                title="Links"
                description="Call these from your job. They need no sign-in, so keep them private."
            >
                <Panel className="divide-y">
                    <LinkRow label="When it works" url={link("up")} />
                    <LinkRow label="When it fails" url={link("down")} />
                </Panel>
                <pre
                    tabIndex={0}
                    className="bg-muted text-muted-foreground mt-3 overflow-x-auto rounded-lg p-4 text-xs"
                >
                    {example}
                </pre>
            </Section>

            <Section title="Reports">
                {reports.length ? (
                    <>
                        <Panel className="mb-3 p-5">
                            <HistoryBars
                                length={SHOWN_REPORTS}
                                bars={reports
                                    .slice(0, SHOWN_REPORTS)
                                    .reverse()
                                    .map((report) => ({
                                        good: report.status !== "DOWN",
                                        title: `${report.status === "DOWN" ? "Down" : "Up"}, ${formatDateTime(report.timestamp)}`,
                                    }))}
                            />
                        </Panel>
                        <Panel as="ul">
                            {reports.slice(0, 10).map((report) => (
                                <li
                                    key={report.id}
                                    className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
                                >
                                    <HeartbeatStatus status={report.status} />
                                    <span
                                        className="text-muted-foreground"
                                        title={formatDateTime(report.timestamp)}
                                    >
                                        {timeAgo(report.timestamp)}
                                    </span>
                                </li>
                            ))}
                        </Panel>
                    </>
                ) : (
                    <Panel className="text-muted-foreground px-5 py-4 text-sm">
                        Nothing yet. Reports show up here once your job calls a
                        link.
                    </Panel>
                )}
            </Section>
        </Page>
    );
}

function LinkRow({ label, url }: { label: string; url: string }) {
    const [copied, setCopied] = useState(false);

    async function copy() {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Couldn't copy. Select the link instead.");
        }
    }

    return (
        <div className="flex items-center gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{label}</p>
                <code className="text-muted-foreground mt-1 block text-xs break-all">
                    {url}
                </code>
            </div>
            <Button
                variant="outline"
                size="sm"
                onClick={copy}
                aria-label={`Copy the link for ${label.toLowerCase()}`}
            >
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
            </Button>
        </div>
    );
}
