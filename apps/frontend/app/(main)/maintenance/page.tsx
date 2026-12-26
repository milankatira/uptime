"use client";
import { Field, FormDialog } from "@/components/form-dialog";
import { Empty, LoadError, LoadingRows, Page, Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface MaintenanceWindow {
    id: string;
    date: string;
    timeSlot: string;
    repeat: string | null;
}

/** Two-hour slots, such as "02:00 - 04:00". */
const TIME_SLOTS = Array.from({ length: 12 }, (_, index) => {
    const hour = (value: number) =>
        `${String((value * 2) % 24).padStart(2, "0")}:00`;
    return `${hour(index)} - ${hour(index + 1)}`;
});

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
            description="A shared list of planned work. Checks and alerts keep running during it."
            actions={data?.windows.length ? add : undefined}
        >
            {data?.windows.length ? (
                <Panel as="ul">
                    {data.windows.map((window) => (
                        <li
                            key={window.id}
                            className="flex items-center justify-between gap-4 px-5 py-4"
                        >
                            <div>
                                <p className="font-medium">
                                    {formatDate(window.date)}
                                </p>
                                <p className="text-muted-foreground mt-1 text-xs tabular-nums">
                                    {window.timeSlot}
                                </p>
                            </div>
                            <span className="text-muted-foreground text-sm">
                                {window.repeat
                                    ? `Repeats ${window.repeat}`
                                    : "Once"}
                            </span>
                        </li>
                    ))}
                </Panel>
            ) : data ? (
                <Empty title="Nothing planned" action={add}>
                    Add planned work so your team knows when to expect it.
                </Empty>
            ) : error ? (
                <LoadError message={error} onRetry={reload} />
            ) : (
                <LoadingRows />
            )}

            {adding && (
                <FormDialog
                    title="Plan maintenance"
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
                </FormDialog>
            )}
        </Page>
    );
}
