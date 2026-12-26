"use client";
import {
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
} from "@/components/page";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { forgetLoaded, useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatSeconds } from "@/lib/format";
import { cn } from "@/lib/utils";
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

const ConfirmDialog = dynamic(() =>
    import("@/components/confirm-dialog").then((file) => file.ConfirmDialog),
);

interface IncidentDetails extends Incident {
    Timeline: { id: string; type: string; message: string; time: string }[];
}

/** The dot color for each kind of timeline entry. */
function entryColor({ type, message }: IncidentDetails["Timeline"][number]) {
    if (type === "comment") return "bg-input";
    if (type === "resolved" || message.endsWith("Resolved"))
        return "bg-success";
    if (type === "status_change") return "bg-warning";
    return "bg-destructive";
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

    const timeline = data.Timeline.toSorted((a, b) =>
        a.time.localeCompare(b.time),
    );
    return (
        <Page
            back={back}
            title={incidentTitle(data)}
            description={
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <IncidentStatus status={data.status} />
                    <span>Started {formatDateTime(data.date)}</span>
                    {data.duration > 0 && (
                        <span>Lasted {formatSeconds(data.duration)}</span>
                    )}
                    {data.cause && <span>Cause: {data.cause}</span>}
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
                    <Button variant="outline" onClick={() => setDeleting(true)}>
                        Delete
                    </Button>
                </>
            }
        >
            {isOpen(data) && data.errorCode === "WEBSITE_DOWN" && (
                <p className="text-muted-foreground mb-8 text-sm">
                    This closes on its own when the website responds again.
                </p>
            )}
            <Section title="Timeline">
                <Panel as="ol" className="p-5">
                    {timeline.map((entry) => (
                        <li
                            key={entry.id}
                            className="group relative flex gap-4 pb-6 last:pb-0"
                        >
                            <span className="bg-border absolute top-4 bottom-0 left-[4.5px] w-px group-last:hidden" />
                            <span
                                className={cn(
                                    "mt-1.5 size-2.5 shrink-0 rounded-full",
                                    entryColor(entry),
                                )}
                            />
                            <div className="min-w-0">
                                <p className="text-sm break-words whitespace-pre-wrap">
                                    {entry.message}
                                </p>
                                <p className="text-muted-foreground mt-0.5 text-xs">
                                    {entry.type === "comment" && "Comment, "}
                                    {formatDateTime(entry.time)}
                                </p>
                            </div>
                        </li>
                    ))}
                </Panel>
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
                        onChange={(event) => setComment(event.target.value)}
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

            {deleting && (
                <ConfirmDialog
                    title="Delete this incident?"
                    description="Its timeline and comments are deleted too. This can't be undone."
                    action="Delete incident"
                    onClose={() => setDeleting(false)}
                    onConfirm={async () => {
                        await api.delete(`/incident/${id}`);
                        forgetLoaded();
                        router.push("/incidents");
                    }}
                />
            )}
        </Page>
    );
}
