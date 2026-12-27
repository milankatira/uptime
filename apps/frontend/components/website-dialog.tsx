"use client";
import { Field, FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import {
    addressField,
    IntervalSelect,
    readWebsite,
    type WebsiteInput,
} from "@/components/website-fields";

/** Adds a website, or edits the one given. */
export function WebsiteDialog({
    website,
    onSave,
    onClose,
}: {
    website?: WebsiteInput;
    onSave: (website: WebsiteInput) => Promise<unknown>;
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
            <Field
                id="keyword"
                label="Page must contain (optional)"
                hint="Counts as down when this text is missing. Text that JavaScript adds later isn't seen."
            >
                <Input
                    id="keyword"
                    name="keyword"
                    placeholder="Add to cart"
                    maxLength={200}
                    autoComplete="off"
                    defaultValue={website?.keyword ?? ""}
                />
            </Field>
        </FormDialog>
    );
}
