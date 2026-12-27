"use client";
import { Field, FormDialog } from "@/components/form-dialog";
import {
    Empty,
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
} from "@/components/page";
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
import { Plus } from "lucide-react";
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
function Plans({ windows }: { windows: MaintenanceWindow[] }) {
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
                                <span className="text-muted-foreground text-sm">
                                    {formatRepeat(window.repeat)}
                                </span>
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

    const add = (
        <Button onClick={() => setAdding(true)}>
            <Plus /> Plan maintenance
        </Button>
    );
    return (
        <Page
            title="Maintenance"
            description="A calendar of planned work. Checks and alerts keep running during it."
            actions={data?.windows.length ? add : undefined}
        >
            {data?.windows.length ? (
                <div className="flex flex-wrap items-start gap-6">
                    <div className="min-w-0 flex-[3_1_300px] sm:flex-[3_1_480px]">
                        <Calendar windows={data.windows} />
                    </div>
                    <div className="flex min-w-0 flex-[2_1_280px] flex-col gap-6">
                        <Plans windows={data.windows} />
                    </div>
                </div>
            ) : data ? (
                <Empty title="Nothing planned" action={add}>
                    Add planned work to see it on a calendar and your dashboard.
                </Empty>
            ) : error ? (
                <LoadError message={error} onRetry={reload} />
            ) : (
                <LoadingRows />
            )}

            {adding && (
                <FormDialog
                    title="Plan maintenance"
                    description="Checks and alerts keep running during it."
                    action="Add to list"
                    onClose={() => setAdding(false)}
                    onSubmit={async (form) => {
                        await api.post("/maintenance-window", {
                            // Midnight in the user's own time zone.
                            date: new Date(
                                `${form.get("date")}T00:00`,
                            ).toISOString(),
                            timeSlot: form.get("timeSlot"),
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
