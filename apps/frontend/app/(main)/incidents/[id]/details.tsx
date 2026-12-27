import { Panel } from "@/components/page";
import { formatDateTime, formatSeconds } from "@/lib/format";
import Link from "next/link";
import type { Incident } from "../incident";

export function Details({ incident }: { incident: Incident }) {
    const manual = incident.errorCode === "MANUAL";
    return (
        <Panel as="dl" className="divide-y overflow-hidden">
            <Detail label="Cause">
                {manual ? "Reported by hand" : (incident.cause ?? "Not known")}
            </Detail>
            <Detail label="Started">{formatDateTime(incident.date)}</Detail>
            {incident.duration > 0 && (
                <Detail label="Lasted">
                    {formatSeconds(incident.duration)}
                </Detail>
            )}
            {incident.websiteId && (
                <Detail label="Website">
                    <Link
                        href={`/dashboard/${incident.websiteId}`}
                        className="underline decoration-faint underline-offset-4 hover:decoration-current"
                    >
                        See its history
                    </Link>
                </Detail>
            )}
        </Panel>
    );
}

function Detail({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex justify-between gap-6 px-6 py-[18px] text-[15px]">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{children}</dd>
        </div>
    );
}
