import { Select } from "@/components/ui/select";
import { formatSeconds } from "@/lib/format";

const INTERVALS = [60, 120, 300, 600, 900, 1800, 3600];

/** How often to check. Keeps a current value that isn't one of ours. */
export function IntervalSelect({
    defaultValue = 60,
}: {
    defaultValue?: number;
}) {
    const options = [...new Set([...INTERVALS, defaultValue])].sort(
        (a, b) => a - b,
    );
    return (
        <Select id="interval" name="interval" defaultValue={defaultValue}>
            {options.map((seconds) => (
                <option key={seconds} value={seconds}>
                    {formatSeconds(seconds)}
                </option>
            ))}
        </Select>
    );
}

/** What to send to the API. Addresses typed without a scheme get https. */
export function readWebsite(form: FormData) {
    const url = String(form.get("url")).trim();
    return {
        url: /^[a-z]+:\/\//i.test(url) ? url : `https://${url}`,
        interval: Number(form.get("interval")),
    };
}

/** Shared by every field that takes a website's address. */
export const addressField = {
    id: "url",
    name: "url",
    inputMode: "url",
    autoCapitalize: "none",
    autoComplete: "off",
    spellCheck: false,
    placeholder: "https://example.com",
    required: true,
} as const;
