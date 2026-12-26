"use client";
import { Empty, LoadError, LoadingRows, Page, Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoad } from "@/hooks/useLoad";
import { formatSeconds, timeAgo } from "@/lib/format";
import { Plus } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { IncidentStatus, type IncidentState } from "./incident-status";

const ReportDialog = dynamic(() => import("./report-dialog"));

interface Incident {
    id: string;
    status: IncidentState;
    errorText: string;
    cause: string;
    date: string;
    /** Seconds, or 0 until it is resolved. */
    duration: number;
}

export default function IncidentsPage() {
    const { data, error, reload } = useLoad((api) =>
        api.get<{ incidents: Incident[] }>("/incidents"),
    );
    const [search, setSearch] = useState("");
    const [reporting, setReporting] = useState(false);

    const incidents = data?.incidents;
    const found = incidents?.filter((incident) =>
        `${incident.errorText} ${incident.cause} ${incident.status}`
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
    );

    return (
        <Page
            title="Incidents"
            description="One opens when a website fails two checks in a row or a heartbeat reports down, and closes when it recovers."
            actions={
                <Button variant="outline" onClick={() => setReporting(true)}>
                    <Plus /> Report incident
                </Button>
            }
        >
            {!incidents ? (
                error ? (
                    <LoadError message={error} onRetry={reload} />
                ) : (
                    <LoadingRows />
                )
            ) : !incidents.length ? (
                <Empty title="No incidents">
                    When something goes down, you&apos;ll see what happened
                    here.
                </Empty>
            ) : (
                <>
                    <Input
                        type="search"
                        aria-label="Search incidents"
                        placeholder="Search incidents"
                        className="mb-4 sm:max-w-xs"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    {found?.length ? (
                        <Panel as="ul">
                            {found.map((incident) => (
                                <li
                                    key={incident.id}
                                    className="hover:bg-accent/40 relative flex flex-col gap-2 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                                >
                                    <div className="min-w-0">
                                        <Link
                                            href={`/incidents/${incident.id}`}
                                            className="line-clamp-2 font-medium break-words after:absolute after:inset-0"
                                        >
                                            {incident.errorText}
                                        </Link>
                                        <p className="text-muted-foreground mt-1 text-xs">
                                            Started {timeAgo(incident.date)}
                                            {incident.duration > 0 &&
                                                `, lasted ${formatSeconds(incident.duration)}`}
                                        </p>
                                    </div>
                                    <div className="text-sm">
                                        <IncidentStatus
                                            status={incident.status}
                                        />
                                    </div>
                                </li>
                            ))}
                        </Panel>
                    ) : (
                        <Empty title="No matches">
                            No incidents match “{search.trim()}”.
                        </Empty>
                    )}
                </>
            )}
            {reporting && (
                <ReportDialog
                    onClose={() => setReporting(false)}
                    onReported={reload}
                />
            )}
        </Page>
    );
}
