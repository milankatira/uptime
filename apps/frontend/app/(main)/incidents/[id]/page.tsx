"use client";
import { LoadError, LoadingRows, Page, Panel, Section } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatSeconds } from "@/lib/format";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { IncidentStatus, type IncidentState } from "../incident-status";

const ConfirmDialog = dynamic(() =>
    import("@/components/confirm-dialog").then((file) => file.ConfirmDialog),
);

interface Incident {
    status: IncidentState;
    errorText: string;
    cause: string | null;
    date: string;
    duration: number;
    Timeline: { id: string; type: string; message: string; time: string }[];
}

export default function IncidentPage() {
    const id = String(useParams().id);
    const router = useRouter();
    const api = useApi();
    const { data, error, reload } = useLoad(
        (api) => api.get<Incident>(`/incident/${id}`),
        { key: id },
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
            title={data.errorText}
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
                            disabled={busy}
                            onClick={() =>
                                run(() =>
                                    api.put(`/incident/${id}`, {
                                        status: "Acknowledged",
                                    }),
                                )
                            }
                        >
                            Acknowledge
                        </Button>
                    )}
                    <Button variant="outline" onClick={() => setDeleting(true)}>
                        Delete
                    </Button>
                </>
            }
        >
            <Section title="Timeline">
                <Panel as="ol" className="space-y-5 p-5">
                    {timeline.map((entry) => (
                        <li key={entry.id} className="flex gap-3">
                            <span className="bg-input mt-2 size-1.5 shrink-0 rounded-full" />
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
                        router.push("/incidents");
                    }}
                />
            )}
        </Page>
    );
}
