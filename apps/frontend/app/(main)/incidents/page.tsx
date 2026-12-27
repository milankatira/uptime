"use client";
import {
    Empty,
    LoadError,
    LoadingRows,
    Page,
    Section,
} from "@/components/page";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Segmented } from "@/components/ui/segmented";
import { useLoad } from "@/hooks/useLoad";
import { Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { IncidentList, incidentTitle, isOpen, type Incident } from "./incident";

const ReportDialog = dynamic(() => import("./report-dialog"));

const FILTERS = [
    { value: "all", label: "All" },
    { value: "open", label: "Open" },
    { value: "resolved", label: "Resolved" },
] as const;

const GROUPS = [
    { title: "Open", open: true },
    { title: "Resolved", open: false },
];

export default function IncidentsPage() {
    const { data, error, reload } = useLoad("incidents", (api) =>
        api.get<{ incidents: Incident[] }>("/incidents"),
    );
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"all" | "open" | "resolved">("all");
    const [reporting, setReporting] = useState(false);

    const incidents = data?.incidents;
    const found = incidents?.filter(
        (incident) =>
            (filter === "all" || (filter === "open") === isOpen(incident)) &&
            `${incidentTitle(incident)} ${incident.cause}`
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
    );

    return (
        <Page
            title="Incidents"
            description="One opens after two failed checks in a row, or when a job reports a failure. It closes when things recover."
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
                    <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <Segmented
                            label="Show"
                            options={FILTERS}
                            value={filter}
                            onChange={setFilter}
                        />
                        <SearchInput
                            label="Search incidents"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    {found?.length ? (
                        GROUPS.map(({ title, open }) => {
                            const group = found.filter(
                                (incident) => isOpen(incident) === open,
                            );
                            return (
                                group.length > 0 && (
                                    <Section key={title} title={title}>
                                        <IncidentList incidents={group} />
                                    </Section>
                                )
                            );
                        })
                    ) : (
                        <Empty
                            title={
                                search.trim()
                                    ? "No matches"
                                    : filter === "open"
                                      ? "Nothing open"
                                      : "Nothing resolved yet"
                            }
                        >
                            {search.trim()
                                ? `No incidents match “${search.trim()}”.`
                                : filter === "open"
                                  ? "Every incident has been resolved."
                                  : "Incidents move here once they close."}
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
