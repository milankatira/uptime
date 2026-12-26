"use client";
import { Empty, LoadError, LoadingRows, Page, Panel } from "@/components/page";
import { HistoryBars, Status } from "@/components/status";
import { Button } from "@/components/ui/button";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import {
    formatDateTime,
    formatEvery,
    formatPercent,
    shortUrl,
    timeAgo,
} from "@/lib/format";
import { CreateOrganization, useUser } from "@clerk/nextjs";
import { Plus, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// Dialogs load when they are first opened.
const ConfirmDialog = dynamic(() =>
    import("@/components/confirm-dialog").then((file) => file.ConfirmDialog),
);
const WebsiteDialog = dynamic(() =>
    import("@/components/website-dialog").then((file) => file.WebsiteDialog),
);

interface Website {
    id: string;
    url: string;
    interval: number;
    uptimePercentage: number;
    /** Newest first. */
    ticks: { createdAt: string; status: "Good" | "Bad" }[];
}

const SHOWN_CHECKS = 30;

export default function DashboardPage() {
    const api = useApi();
    const { user } = useUser();
    const { data, error, reload } = useLoad(
        (api) => api.get<{ websites: Website[] }>("/websites"),
        { refreshMs: 60_000 },
    );
    const [adding, setAdding] = useState(false);
    const [deleting, setDeleting] = useState<Website | null>(null);

    // Our API needs its own record of the user before it can save anything.
    useEffect(() => {
        const email = user?.primaryEmailAddress?.emailAddress;
        if (!email) return;
        api.post("/user", { email, imageUrl: user.imageUrl }).catch(() =>
            toast.error("Your account didn't sync. Reload the page."),
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id]);

    if (user?.organizationMemberships.length === 0) {
        return (
            <Page
                title="Create an organization"
                description="Websites belong to an organization, so you can share them with your team."
            >
                <CreateOrganization />
            </Page>
        );
    }

    const websites = data?.websites;
    const add = (
        <Button onClick={() => setAdding(true)}>
            <Plus /> Add website
        </Button>
    );
    return (
        <Page
            title="Dashboard"
            description={websites?.length ? summary(websites) : undefined}
            actions={websites?.length ? add : undefined}
        >
            {websites?.length ? (
                <Panel as="ul">
                    {websites.map((website) => (
                        <WebsiteRow
                            key={website.id}
                            website={website}
                            onDelete={() => setDeleting(website)}
                        />
                    ))}
                </Panel>
            ) : websites ? (
                <Empty title="Add your first website" action={add}>
                    We&apos;ll check it on a schedule and tell you when it stops
                    responding.
                </Empty>
            ) : error ? (
                <LoadError message={error} onRetry={reload} />
            ) : (
                <LoadingRows />
            )}

            {adding && (
                <WebsiteDialog
                    onClose={() => setAdding(false)}
                    onSave={async (website) => {
                        await api.post("/website", website);
                        toast.success(`Monitoring ${shortUrl(website.url)}`);
                        await reload();
                    }}
                />
            )}
            {deleting && (
                <ConfirmDialog
                    title={`Stop monitoring ${shortUrl(deleting.url)}?`}
                    description="Checks and alerts for this website stop, and it leaves your dashboard."
                    action="Stop monitoring"
                    onClose={() => setDeleting(null)}
                    onConfirm={async () => {
                        await api.delete("/website", {
                            websiteId: deleting.id,
                        });
                        await reload();
                    }}
                />
            )}
        </Page>
    );
}

function summary(websites: Website[]) {
    const down = websites.filter((site) => site.ticks[0]?.status === "Bad");
    if (down.length) {
        return `${down.length} of ${websites.length} websites not responding.`;
    }
    if (websites.some((site) => !site.ticks.length)) {
        return "Waiting for the first checks.";
    }
    return websites.length === 1
        ? "Your website is up."
        : `All ${websites.length} websites are up.`;
}

function WebsiteRow({
    website,
    onDelete,
}: {
    website: Website;
    onDelete: () => void;
}) {
    const { url, interval, ticks, uptimePercentage } = website;
    const latest = ticks.at(0);
    return (
        <li className="hover:bg-accent/40 relative flex items-center gap-4 px-5 py-4 transition-colors sm:gap-6">
            <div className="min-w-0 flex-1">
                <Link
                    href={`/dashboard/${website.id}`}
                    className="block truncate font-medium after:absolute after:inset-0"
                >
                    {shortUrl(url)}
                </Link>
                <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 text-xs">
                    {!latest ? (
                        <Status tone="none">Not checked yet</Status>
                    ) : latest.status === "Good" ? (
                        <Status tone="good">Up</Status>
                    ) : (
                        <Status tone="bad">Down</Status>
                    )}
                    {latest && <span>Checked {timeAgo(latest.createdAt)}</span>}
                    <span className="hidden sm:inline">
                        Checks {formatEvery(interval)}
                    </span>
                </div>
            </div>
            <HistoryBars
                className="hidden h-7 w-44 lg:flex"
                length={SHOWN_CHECKS}
                bars={ticks
                    .slice(0, SHOWN_CHECKS)
                    .reverse()
                    .map((tick) => ({
                        good: tick.status === "Good",
                        title: `${tick.status === "Good" ? "Up" : "Down"}, ${formatDateTime(tick.createdAt)}`,
                    }))}
            />
            <div className="w-14 text-right">
                <div className="font-medium tabular-nums">
                    {latest ? formatPercent(uptimePercentage) : "–"}
                </div>
                <div className="text-muted-foreground text-xs">uptime</div>
            </div>
            <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive relative -mr-2"
                aria-label={`Stop monitoring ${shortUrl(url)}`}
                onClick={onDelete}
            >
                <Trash2 />
            </Button>
        </li>
    );
}
