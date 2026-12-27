"use client";
import { Field, FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import {
    addressField,
    IntervalSelect,
    readWebsite,
} from "@/components/website-fields";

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
    return (
        <FormDialog
            title={website ? "Edit website" : "Add a website"}
            description={
                website ? undefined : "The first check runs right away."
            }
            action={website ? "Save changes" : "Start monitoring"}
            onClose={onClose}
            onSubmit={(form) => onSave(readWebsite(form))}
        >
            <Field id="url" label="Address">
                <Input {...addressField} defaultValue={website?.url} />
            </Field>
            <Field
                id="interval"
                label="Check every"
                hint="You get an alert after two failed checks in a row."
            >
                <IntervalSelect defaultValue={website?.interval} />
            </Field>
        </FormDialog>
    );
}
