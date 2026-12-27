"use client";
import { Field, FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLoad } from "@/hooks/useLoad";
import { incidentsChanged } from "@/hooks/useOpenIncidents";
import { useApi } from "@/lib/api";
import { shortUrl } from "@/lib/format";
import { toast } from "sonner";

export default function ReportDialog({
    onClose,
    onReported,
}: {
    onClose: () => void;
    onReported: () => Promise<void>;
}) {
    const api = useApi();
    const { data } = useLoad("websites", (api) =>
        api.get<{ websites: { id: string; url: string }[] }>("/websites"),
    );
    return (
        <FormDialog
            title="Report an incident"
            description="Your alert channels are told right away."
            action="Report incident"
            onClose={onClose}
            onSubmit={async (form) => {
                await api.post("/incident", {
                    title: form.get("title"),
                    errorText: form.get("errorText"),
                    websiteId: form.get("websiteId") || undefined,
                });
                toast.success("Incident reported");
                incidentsChanged();
                await onReported();
            }}
        >
            <Field id="title" label="Title">
                <Input
                    id="title"
                    name="title"
                    placeholder="Checkout is slow"
                    required
                />
            </Field>
            <Field id="errorText" label="What happened?">
                <Textarea
                    id="errorText"
                    name="errorText"
                    placeholder="Some customers can’t pay"
                    rows={3}
                    required
                />
            </Field>
            <Field id="websiteId" label="Website (optional)">
                <Select id="websiteId" name="websiteId">
                    <option value="">None</option>
                    {data?.websites.map((website) => (
                        <option key={website.id} value={website.id}>
                            {shortUrl(website.url)}
                        </option>
                    ))}
                </Select>
            </Field>
        </FormDialog>
    );
}
