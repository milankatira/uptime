import { Status } from "@/components/status";

export type HeartbeatState = "UP" | "DOWN" | "ACHNOWLEDGED";

export function HeartbeatStatus({ status }: { status: HeartbeatState }) {
    if (status === "UP") return <Status tone="good">Up</Status>;
    if (status === "DOWN") return <Status tone="bad">Down</Status>;
    return <Status tone="warning">Acknowledged</Status>;
}
