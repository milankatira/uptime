"use client";
import { Empty, LoadError, LoadingRows, Page, Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { useLoad } from "@/hooks/useLoad";
import { formatDate, formatEvery } from "@/lib/format";
import { Plus } from "lucide-react";
import Link from "next/link";
import { HeartbeatStatus, type HeartbeatState } from "./heartbeat-status";

interface Heartbeat {
    id: string;
    name: string;
    interval: number;
    status: HeartbeatState;
    createdAt: string;
}

export default function HeartbeatsPage() {
    const {
        data: heartbeats,
        error,
        reload,
    } = useLoad((api) => api.get<Heartbeat[]>("/heartbeat"));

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
                <Panel as="ul">
                    {heartbeats.map((heartbeat) => (
                        <li
                            key={heartbeat.id}
                            className="hover:bg-accent/40 relative flex items-center justify-between gap-4 px-5 py-4 transition-colors"
                        >
                            <div className="min-w-0">
                                <Link
                                    href={`/heartbeats/${heartbeat.id}`}
                                    className="block truncate font-medium after:absolute after:inset-0"
                                >
                                    {heartbeat.name}
                                </Link>
                                <p className="text-muted-foreground mt-1 text-xs">
                                    Runs {formatEvery(heartbeat.interval)}, created{" "}
                                    {formatDate(heartbeat.createdAt)}
                                </p>
                            </div>
                            <div className="text-sm">
                                <HeartbeatStatus status={heartbeat.status} />
                            </div>
                        </li>
                    ))}
                </Panel>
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
