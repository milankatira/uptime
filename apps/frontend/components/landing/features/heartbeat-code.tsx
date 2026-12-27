import { Status } from "@/components/status";
import { Feature } from "./feature";

export function HeartbeatCode() {
    return (
        <Feature
            title="Hear from jobs that run alone"
            text="Backups and cron jobs call one link when they work and another when they fail."
            className="lg:col-span-2"
        >
            <div className="bg-background overflow-hidden rounded-lg border">
                <div className="flex items-center justify-between border-b px-4 py-3 text-sm">
                    Nightly backup
                    <Status tone="good" className="text-[13px]">
                        Up
                    </Status>
                </div>
                <pre className="text-muted-foreground p-4 font-mono text-[13px] leading-[1.7] [overflow-wrap:anywhere] whitespace-pre-wrap">
                    {"if ./backup.sh; then\n  curl "}
                    <span className="text-success">…/heartbeat/up/…</span>
                    {"\nelse\n  curl "}
                    <span className="text-destructive">
                        …/heartbeat/down/…
                    </span>
                    {"\nfi"}
                </pre>
            </div>
        </Feature>
    );
}
