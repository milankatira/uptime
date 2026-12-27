"use client";
import { LoadError, LoadingRows, Page, Section } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { forgetLoaded, useLoad } from "@/hooks/useLoad";
import { incidentsChanged } from "@/hooks/useOpenIncidents";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
    IncidentStatus,
    incidentTitle,
    isOpen,
    type Incident,
} from "../incident";
import { Details } from "./details";
import { RecentChecks } from "./recent-checks";
import { Timeline, type TimelineEntry } from "./timeline";

const ConfirmDialog = dynamic(() =>
    import("@/components/confirm-dialog").then((file) => file.ConfirmDialog),
);

interface IncidentDetails extends Incident {
    Timeline: TimelineEntry[];
}

export default function IncidentPage() {
    const id = String(useParams().id);
    const router = useRouter();
    const api = useApi();
    const { data, error, reload } = useLoad(`incident ${id}`, (api) =>
        api.get<IncidentDetails>(`/incident/${id}`),
    );
    const [comment, setComment] = useState("");
    const [busy, setBusy] = useState(false);
    const [deleting, setDeleting] = useState(false);

    async function run(action: () => Promise<unknown>) {
        setBusy(true);
        try {
            await action();
            await reload();
            incidentsChanged();
        } catch (error) {
            toast.error(errorMessage(error));
        }
        setBusy(false);
    }

    const setStatus = (status: "Acknowledged" | "Resolved") =>
        run(() => api.put(`/incident/${id}`, { status }));

    const back = { href: "/incidents", label: "Incidents" };
    if (!data) {
        return (
            <Page title="Incident" back={back}>
                {error ? (
                    <LoadError message={error} onRetry={reload} />
                ) : (
                    <LoadingRows />
                )}
            </Page>
        );
    }

    return (
        <Page
            back={back}
            title={incidentTitle(data)}
            description={
                <div className="flex flex-wrap gap-x-3.5 gap-y-1">
                    <IncidentStatus status={data.status} />
                    {isOpen(data) && data.errorCode === "WEBSITE_DOWN" && (
                        <span>
                            Closes on its own when the website responds again.
                        </span>
                    )}
                </div>
            }
            actions={
                <>
                    {data.status === "Ongoing" && (
                        <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() => setStatus("Acknowledged")}
                        >
                            Acknowledge
                        </Button>
                    )}
                    {isOpen(data) && (
                        <Button
                            disabled={busy}
                            onClick={() => setStatus("Resolved")}
                        >
                            Resolve
                        </Button>
                    )}
                    <Button
                        variant="destructive-outline"
                        onClick={() => setDeleting(true)}
                    >
                        Delete
                    </Button>
                </>
            }
        >
            {isOpen(data) && data.websiteId && <RecentChecks incident={data} />}
            <div className="flex flex-wrap items-start gap-x-10 gap-y-8">
                <div className="min-w-0 flex-[3_1_300px] sm:flex-[3_1_440px]">
                    <Section title="Timeline">
                        <Timeline entries={data.Timeline} />
                        <form
                            className="mt-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                void run(async () => {
                                    await api.post(`/incident/${id}/comment`, {
                                        comment: comment.trim(),
                                    });
                                    setComment("");
                                });
                            }}
                        >
                            <Textarea
                                aria-label="Comment"
                                placeholder="Add a comment"
                                rows={3}
                                value={comment}
                                onChange={(event) =>
                                    setComment(event.target.value)
                                }
                            />
                            <div className="mt-2 flex justify-end">
                                <Button
                                    type="submit"
                                    variant="outline"
                                    disabled={busy || !comment.trim()}
                                >
                                    Add comment
                                </Button>
                            </div>
                        </form>
                    </Section>
                </div>
                <div className="min-w-0 flex-[2_1_280px]">
                    <Section title="Details">
                        <Details incident={data} />
                    </Section>
                </div>
            </div>

            {deleting && (
                <ConfirmDialog
                    title="Delete this incident?"
                    description="Its timeline and comments are deleted too. This can't be undone."
                    action="Delete incident"
                    onClose={() => setDeleting(false)}
                    onConfirm={async () => {
                        await api.delete(`/incident/${id}`);
                        forgetLoaded();
                        incidentsChanged();
                        router.push("/incidents");
                    }}
                />
            )}
        </Page>
    );
}
