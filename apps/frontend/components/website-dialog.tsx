"use client";
import { Field, FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatSeconds } from "@/lib/format";

const INTERVALS = [60, 120, 300, 600, 900, 1800, 3600];

/** Adds a website, or edits the one given. */
export function WebsiteDialog({
    website,
    onSave,
    onClose,
}: {
    website?: { url: string; interval: number };
    onSave: (website: { url: string; interval: number }) => Promise<unknown>;
    onClose: () => void;
}) {
    const interval = website?.interval ?? 60;
    const options = [...new Set([...INTERVALS, interval])].sort(
        (a, b) => a - b,
    );
    return (
        <FormDialog
            title={website ? "Edit website" : "Add a website"}
            action={website ? "Save changes" : "Start monitoring"}
            onClose={onClose}
            onSubmit={(form) => {
                const url = String(form.get("url")).trim();
                return onSave({
                    url: /^[a-z]+:\/\//i.test(url) ? url : `https://${url}`,
                    interval: Number(form.get("interval")),
                });
            }}
        >
            <Field id="url" label="Address">
                <Input
                    id="url"
                    name="url"
                    inputMode="url"
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="https://example.com"
                    defaultValue={website?.url}
                    required
                />
            </Field>
            <Field
                id="interval"
                label="Check every"
                hint="You get an alert after two failed checks in a row."
            >
                <Select id="interval" name="interval" defaultValue={interval}>
                    {options.map((seconds) => (
                        <option key={seconds} value={seconds}>
                            {formatSeconds(seconds)}
                        </option>
                    ))}
                </Select>
            </Field>
        </FormDialog>
    );
}
