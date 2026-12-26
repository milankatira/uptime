import { Status } from "@/components/status";

export type IncidentState = "Ongoing" | "Acknowledged" | "Resolved";

const TONES = {
    Ongoing: "bad",
    Acknowledged: "warning",
    Resolved: "good",
} as const;

export function IncidentStatus({ status }: { status: IncidentState }) {
    return <Status tone={TONES[status]}>{status}</Status>;
}
