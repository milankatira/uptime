import { Panel, Row } from "@/components/page";
import { Status } from "@/components/status";
import { formatSeconds, timeAgo } from "@/lib/format";

export type IncidentState = "Ongoing" | "Acknowledged" | "Resolved";

export interface Incident {
    id: string;
    websiteId: string | null;
    status: IncidentState;
    errorCode: string;
    errorText: string;
    cause: string | null;
    date: string;
    /** Seconds, or 0 until it closes on its own. */
    duration: number;
}

const TONES = {
    Ongoing: "bad",
    Acknowledged: "warning",
    Resolved: "good",
} as const;

export function IncidentStatus({ status }: { status: IncidentState }) {
    return <Status tone={TONES[status]}>{status}</Status>;
}

export const isOpen = (incident: Incident) => incident.status !== "Resolved";

/** "https://a.com/ is down: HTTP 503" becomes "a.com is down". */
export function incidentTitle({
    errorText,
    cause,
}: Pick<Incident, "errorText" | "cause">) {
    const suffix = `: ${cause}`;
    const title = errorText.endsWith(suffix)
        ? errorText.slice(0, -suffix.length)
        : errorText;
    return title.replace(/https?:\/\/(\S+?)\/?(?=\s|$)/g, "$1");
}

export function IncidentList({ incidents }: { incidents: Incident[] }) {
    return (
        <Panel as="ul" className="@container">
            {incidents.map((incident) => (
                <Row
                    key={incident.id}
                    href={`/incidents/${incident.id}`}
                    title={incidentTitle(incident)}
                    down={incident.status === "Ongoing"}
                    meta={
                        <>
                            <span className="@md:hidden">
                                <IncidentStatus status={incident.status} />
                            </span>
                            <span>
                                {isOpen(incident) && "Started "}
                                {timeAgo(incident.date)}
                                {incident.duration > 0 &&
                                    `, lasted ${formatSeconds(incident.duration)}`}
                            </span>
                            <span>
                                {incident.errorCode === "MANUAL"
                                    ? "Reported by hand"
                                    : incident.cause}
                            </span>
                        </>
                    }
                >
                    <span className="hidden text-sm @md:inline">
                        <IncidentStatus status={incident.status} />
                    </span>
                </Row>
            ))}
        </Panel>
    );
}
