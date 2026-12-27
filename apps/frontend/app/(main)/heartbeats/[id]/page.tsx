"use client";
import {
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
} from "@/components/page";
import { HistoryBars, Status } from "@/components/status";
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
import { reportBars, SHOWN_REPORTS, type Report } from "../reports";

interface Heartbeat {
    name: string;
    interval: number;
    gracePeriod: number;
    status: HeartbeatState;
    /** Newest first. */
    HeartbeatRecord: Report[];
}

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
    return (
        <Page
            back={back}
            title={data.name}
            description={
                <div className="flex flex-wrap gap-x-3.5 gap-y-1">
                    <HeartbeatStatus status={data.status} />
                    <span>
                        Runs {formatEvery(data.interval)}, allowed delay{" "}
                        {formatSeconds(data.gracePeriod)}
                    </span>
                </div>
            }
            actions={
                <Button variant="outline" onClick={sendTest} disabled={sending}>
                    Send test alert
                </Button>
            }
        >
            <Panel className="flex flex-col gap-3.5 px-4 py-6 sm:px-6">
                <HistoryBars
                    bars={reportBars(reports)}
                    length={SHOWN_REPORTS}
                    className="h-18 gap-1 sm:h-22 sm:gap-1.5"
                />
                <div className="text-muted-foreground flex justify-between text-sm">
                    <span>{SHOWN_REPORTS} reports ago</span>
                    <span>Now</span>
                </div>
            </Panel>

            <div className="flex flex-wrap items-start gap-x-6 gap-y-8">
                <div className="flex min-w-0 flex-[3_1_300px] flex-col gap-6 sm:flex-[3_1_440px]">
                    <Section title="Links">
                        <Panel as="ul">
                            <LinkRow
                                label="When it works"
                                tone="good"
                                url={link("up")}
                            />
                            <LinkRow
                                label="When it fails"
                                tone="bad"
                                url={link("down")}
                            />
                        </Panel>
                        <p className="text-muted-foreground text-sm">
                            These links need no sign-in, so keep them private.
                        </p>
                    </Section>
                    <pre
                        tabIndex={0}
                        aria-label="Example script"
                        className="bg-card text-muted-foreground rounded-xl border p-6 text-[13px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap"
                    >
                        {"if ./backup.sh; then\n  curl "}
                        <span className="text-success">
                            &quot;{link("up")}&quot;
                        </span>
                        {"\nelse\n  curl "}
                        <span className="text-destructive">
                            &quot;{link("down")}&quot;
                        </span>
                        {"\nfi"}
                    </pre>
                </div>
                <div className="min-w-0 flex-[2_1_280px]">
                    <Section title="Reports">
                        {reports.length ? (
                            <Panel as="ul">
                                {reports.slice(0, 8).map((report) => (
                                    <li
                                        key={report.id}
                                        className="flex items-center justify-between gap-4 px-6 py-3.5 text-sm"
                                    >
                                        <HeartbeatStatus
                                            status={report.status}
                                        />
                                        <span
                                            className="text-muted-foreground"
                                            title={formatDateTime(
                                                report.timestamp,
                                            )}
                                        >
                                            {timeAgo(report.timestamp)}
                                        </span>
                                    </li>
                                ))}
                            </Panel>
                        ) : (
                            <Panel className="text-muted-foreground px-6 py-5 text-[15px]">
                                Nothing yet. Reports show up here once your job
                                calls a link.
                            </Panel>
                        )}
                    </Section>
                </div>
            </div>
        </Page>
    );
}

function LinkRow({
    label,
    tone,
    url,
}: {
    label: string;
    tone: "good" | "bad";
    url: string;
}) {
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
        <li className="flex flex-wrap items-center gap-4 px-6 py-5">
            <div className="min-w-0 flex-[1_1_220px]">
                <Status tone={tone}>{label}</Status>
                <code className="text-muted-foreground mt-1.5 block text-[13px] break-all">
                    {url}
                </code>
            </div>
            <Button
                variant="outline"
                onClick={copy}
                aria-label={`Copy the link for ${label.toLowerCase()}`}
            >
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
            </Button>
        </li>
    );
}
