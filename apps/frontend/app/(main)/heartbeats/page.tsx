"use client";
import {
    Empty,
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Row,
} from "@/components/page";
import { HistoryBars } from "@/components/status";
import { Button } from "@/components/ui/button";
import { useLoad } from "@/hooks/useLoad";
import { formatEvery } from "@/lib/format";
import { Plus } from "lucide-react";
import Link from "next/link";
import { HeartbeatStatus, type HeartbeatState } from "./heartbeat-status";
import { HowItWorks } from "./how-it-works";
import { reportBars, SHOWN_REPORTS, type Report } from "./reports";

interface Heartbeat {
    id: string;
    name: string;
    interval: number;
    status: HeartbeatState;
    /** The latest reports, newest first. An older API leaves them out. */
    HeartbeatRecord?: Report[];
}

export default function HeartbeatsPage() {
    const {
        data: heartbeats,
        error,
        reload,
    } = useLoad("heartbeats", (api) => api.get<Heartbeat[]>("/heartbeat"));

    const create = (
        <Button asChild>
            <Link href="/heartbeats/create">
                <Plus /> New heartbeat
            </Link>
        </Button>
    );
    return (
        <Page
            title="Heartbeats"
            description="Links your scripts and scheduled jobs call to report that they worked or failed."
            actions={heartbeats?.length ? create : undefined}
        >
            {heartbeats?.length ? (
                <>
                    <Panel as="ul">
                        {heartbeats
                            .toSorted(
                                (a, b) =>
                                    Number(a.status === "UP") -
                                        Number(b.status === "UP") ||
                                    a.name.localeCompare(b.name),
                            )
                            .map((heartbeat) => (
                                <Row
                                    key={heartbeat.id}
                                    href={`/heartbeats/${heartbeat.id}`}
                                    title={heartbeat.name}
                                    down={heartbeat.status === "DOWN"}
                                    meta={`Runs ${formatEvery(heartbeat.interval)}`}
                                    below={
                                        <HistoryBars
                                            length={SHOWN_REPORTS}
                                            bars={reportBars(
                                                heartbeat.HeartbeatRecord ?? [],
                                            )}
                                            className="mt-3 h-6 sm:hidden"
                                        />
                                    }
                                >
                                    <HistoryBars
                                        length={SHOWN_REPORTS}
                                        bars={reportBars(
                                            heartbeat.HeartbeatRecord ?? [],
                                        )}
                                        className="hidden flex-[2_1_220px] sm:flex"
                                    />
                                    <span className="w-18 shrink-0 text-sm">
                                        <HeartbeatStatus
                                            status={heartbeat.status}
                                        />
                                    </span>
                                </Row>
                            ))}
                    </Panel>
                    <HowItWorks />
                </>
            ) : heartbeats ? (
                <Empty title="No heartbeats yet" action={create}>
                    Create one, then call its link from a backup, cron job or
                    script.
                </Empty>
            ) : error ? (
                <LoadError message={error} onRetry={reload} />
            ) : (
                <LoadingRows />
            )}
        </Page>
    );
}
