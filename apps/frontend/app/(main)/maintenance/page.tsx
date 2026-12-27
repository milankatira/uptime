"use client";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Field, FormDialog } from "@/components/form-dialog";
import {
    Empty,
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
} from "@/components/page";
import { Status } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { formatWeekday } from "@/lib/format";
import {
    formatRepeat,
    formatSlot,
    nextSlot,
    type MaintenanceWindow,
} from "@/lib/maintenance";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Calendar } from "./calendar";

/** Two-hour slots, such as "02:00 - 04:00". */
const TIME_SLOTS = Array.from({ length: 12 }, (_, index) => {
    const hour = (value: number) =>
        `${String((value * 2) % 24).padStart(2, "0")}:00`;
    return `${hour(index)} - ${hour(index + 1)}`;
});

/** What is still to come, soonest first, then what is over. */
function Plans({
    windows,
    onDelete,
}: {
    windows: MaintenanceWindow[];
    onDelete: (window: MaintenanceWindow) => void;
}) {
    const [now] = useState(() => new Date());
    const plans = windows.map((window) => ({ window, next: nextSlot(window) }));
    const planned = plans
        .filter(({ next }) => next)
        .toSorted((a, b) => a.next!.start.getTime() - b.next!.start.getTime());
    const past = plans
        .filter(({ next }) => !next)
        .toSorted((a, b) => b.window.date.localeCompare(a.window.date));

    return [
        { title: "Planned", plans: planned },
        { title: "Past", plans: past },
    ].map(
        ({ title, plans }) =>
            plans.length > 0 && (
                <Section key={title} title={title}>
                    <Panel as="ul">
                        {plans.map(({ window, next }) => (
                            <li
                                key={window.id}
                                className="flex items-center justify-between gap-4 px-6 py-[18px]"
                            >
                                <div>
                                    <p className="font-medium">
                                        {formatWeekday(
                                            next?.start ?? window.date,
                                        )}
                                    </p>
                                    <p className="text-muted-foreground mt-1.5 text-[13px] tabular-nums">
                                        {formatSlot(window.timeSlot)}
                                    </p>
                                </div>
                                <span className="text-muted-foreground ml-auto text-sm">
                                    {next && next.start <= now ? (
                                        <Status tone="warning">
                                            Alerts paused
                                        </Status>
                                    ) : (
                                        formatRepeat(window.repeat)
                                    )}
                                </span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="-mr-3"
                                    aria-label={`Remove maintenance on ${formatWeekday(next?.start ?? window.date)}`}
                                    onClick={() => onDelete(window)}
                                >
                                    <Trash2 />
                                </Button>
                            </li>
                        ))}
                    </Panel>
                </Section>
            ),
    );
}

export default function MaintenancePage() {
    const api = useApi();
    const { data, error, reload } = useLoad("maintenance", (api) =>
        api.get<{ windows: MaintenanceWindow[] }>("/maintenance-windows"),
    );
    const [adding, setAdding] = useState(false);
    const [deleting, setDeleting] = useState<MaintenanceWindow>();

    const add = (
        <Button onClick={() => setAdding(true)}>
            <Plus /> Plan maintenance
        </Button>
    );
    return (
        <Page
            title="Maintenance"
            description="Alerts are paused during planned work. Checks keep running."
            actions={data?.windows.length ? add : undefined}
        >
            {data?.windows.length ? (
                <div className="flex flex-wrap items-start gap-6">
                    <div className="min-w-0 flex-[3_1_300px] sm:flex-[3_1_480px]">
                        <Calendar windows={data.windows} />
                    </div>
                    <div className="flex min-w-0 flex-[2_1_280px] flex-col gap-6">
                        <Plans windows={data.windows} onDelete={setDeleting} />
                    </div>
                </div>
            ) : data ? (
                <Empty title="Nothing planned" action={add}>
                    Plan work to pause alerts while you do it.
                </Empty>
            ) : error ? (
                <LoadError message={error} onRetry={reload} />
            ) : (
                <LoadingRows />
            )}

            {deleting && (
                <ConfirmDialog
                    title="Remove this maintenance?"
                    description={
                        deleting.repeat
                            ? "Every repeat is removed too, and alerts are no longer paused for it."
                            : "Alerts are no longer paused for it."
                    }
                    action="Remove"
                    onClose={() => setDeleting(undefined)}
                    onConfirm={async () => {
                        await api.delete(`/maintenance-window/${deleting.id}`);
                        await reload();
                    }}
                />
            )}

            {adding && (
                <FormDialog
                    title="Plan maintenance"
                    description="Pauses alerts for every website and job here. Anything still down afterwards alerts then."
                    action="Add to list"
                    onClose={() => setAdding(false)}
                    onSubmit={async (form) => {
                        await api.post("/maintenance-window", {
                            // Midnight in the user's own time zone.
                            date: new Date(
                                `${form.get("date")}T00:00`,
                            ).toISOString(),
                            timeSlot: form.get("timeSlot"),
                            timeZone:
                                Intl.DateTimeFormat().resolvedOptions()
                                    .timeZone,
                            repeat: form.get("repeat") || null,
                        });
                        toast.success("Maintenance added");
                        await reload();
                    }}
                >
                    <Field id="date" label="Date">
                        <Input id="date" name="date" type="date" required />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field id="timeSlot" label="Time">
                            <Select id="timeSlot" name="timeSlot">
                                {TIME_SLOTS.map((slot) => (
                                    <option key={slot}>{slot}</option>
                                ))}
                            </Select>
                        </Field>
                        <Field id="repeat" label="Repeat">
                            <Select id="repeat" name="repeat">
                                <option value="">Never</option>
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                            </Select>
                        </Field>
                    </div>
                </FormDialog>
            )}
        </Page>
    );
}
