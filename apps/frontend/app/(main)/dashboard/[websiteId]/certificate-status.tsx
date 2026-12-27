import { Status } from "@/components/status";
import { formatDate, formatSeconds } from "@/lib/format";
import { useState } from "react";

const DAY = 86_400;

/** How long the certificate still works. Warns at the same 14 days as alerts. */
export function CertificateStatus({ expiresAt }: { expiresAt: string | null }) {
    const [now] = useState(() => Date.now());
    if (!expiresAt) {
        return <span className="text-muted-foreground">Not checked yet</span>;
    }
    const seconds = (Date.parse(expiresAt) - now) / 1000;
    if (seconds <= 0) {
        return <Status tone="bad">Expired {formatDate(expiresAt)}</Status>;
    }
    const left =
        seconds < DAY
            ? "in less than a day"
            : `in ${formatSeconds(Math.floor(seconds / DAY) * DAY)}`;
    return (
        <Status tone={seconds <= 14 * DAY ? "warning" : "good"}>
            Expires {left}, on {formatDate(expiresAt)}
        </Status>
    );
}
