"use client";
import {
    Empty,
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Row,
    Section,
    Stat,
    Stats,
} from "@/components/page";
import { HistoryBars, Status } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import {
    formatDateTime,
    formatEvery,
    formatPercent,
    shortUrl,
    timeAgo,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { CreateOrganization, useUser } from "@clerk/nextjs";
import { Plus } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { IncidentList, isOpen, type Incident } from "../incidents/incident";

// Loads when it is first opened.
const WebsiteDialog = dynamic(() =>
    import("@/components/website-dialog").then((file) => file.WebsiteDialog),
);

interface Website {
    id: string;
    url: string;
    interval: number;
    uptimePercentage: number;
    /** Newest first. */
    ticks: { createdAt: string; latency: number; status: "Good" | "Bad" }[];
}

const SHOWN_CHECKS = 30;

export default function DashboardPage() {
    const api = useApi();
    const { user } = useUser();
    const { data, error, reload } = useLoad(
        "dashboard",
        async (api) => {
            const [{ websites }, { incidents }] = await Promise.all([
                api.get<{ websites: Website[] }>("/websites"),
                api.get<{ incidents: Incident[] }>("/incidents"),
            ]);
            return { websites, open: incidents.filter(isOpen) };
        },
        { refreshMs: 60_000 },
    );
    const [adding, setAdding] = useState(false);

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
            {data && websites?.length ? (
                <Overview websites={websites} open={data.open} />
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
        </Page>
    );
}

/** Down first, then waiting for a check, then up. */
const ORDER = { Bad: 0, none: 1, Good: 2 };
const order = ({ ticks }: Website) => ORDER[ticks[0]?.status ?? "none"];

const mean = (numbers: number[]) =>
    numbers.reduce((sum, number) => sum + number, 0) / numbers.length;

function summary(websites: Website[]) {
    const down = websites.filter((site) => site.ticks[0]?.status === "Bad");
    if (down.length === 1) return `${shortUrl(down[0].url)} is down.`;
    if (down.length) return `${down.length} websites are down.`;
    if (websites.some((site) => !site.ticks.length)) {
        return "Waiting for the first checks.";
    }
    return websites.length === 1
        ? "Your website is up."
        : `All ${websites.length} websites are up.`;
}

function Overview({
    websites,
    open,
}: {
    websites: Website[];
    open: Incident[];
}) {
    const [search, setSearch] = useState("");
    const checked = websites.filter((site) => site.ticks.length);
    const responses = checked.flatMap(({ ticks }) =>
        ticks[0].status === "Good" ? ticks[0].latency : [],
    );
    const shown = websites
        .filter(({ url }) =>
            url.toLowerCase().includes(search.trim().toLowerCase()),
        )
        .toSorted(
            (a, b) =>
                order(a) - order(b) ||
                shortUrl(a.url).localeCompare(shortUrl(b.url)),
        );

    return (
        <>
            <Stats>
                <Stat label="Up now" note={`of ${websites.length}`}>
                    {responses.length}
                </Stat>
                <Stat label="Average uptime">
                    {checked.length
                        ? formatPercent(
                              mean(
                                  checked.map((site) => site.uptimePercentage),
                              ),
                          )
                        : "–"}
                </Stat>
                <Stat label="Average response">
                    {responses.length
                        ? `${Math.round(mean(responses))} ms`
                        : "–"}
                </Stat>
                <Stat label="Open incidents">{open.length}</Stat>
            </Stats>

            {open.length > 0 && (
                <Section
                    title="Needs attention"
                    actions={
                        open.length > 3 && (
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/incidents">
                                    See all {open.length}
                                </Link>
                            </Button>
                        )
                    }
                >
                    <IncidentList
                        incidents={open.slice(0, 3)}
                        className="border-destructive/40"
                    />
                </Section>
            )}

            <Section
                title="Websites"
                actions={
                    websites.length > 5 && (
                        <Input
                            type="search"
                            aria-label="Search websites"
                            placeholder="Search websites"
                            className="sm:max-w-xs"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    )
                }
            >
                {shown.length ? (
                    <Panel as="ul">
                        {shown.map((website) => (
                            <WebsiteRow key={website.id} website={website} />
                        ))}
                    </Panel>
                ) : (
                    <Empty title="No matches">
                        No websites match “{search.trim()}”.
                    </Empty>
                )}
            </Section>
        </>
    );
}

function WebsiteRow({
    website: { id, url, interval, ticks, uptimePercentage },
}: {
    website: Website;
}) {
    const latest = ticks.at(0);
    return (
        <Row
            href={`/dashboard/${id}`}
            title={shortUrl(url)}
            meta={
                <>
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
                </>
            }
        >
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
            <Figure label="response" className="hidden sm:block">
                {latest?.status === "Good"
                    ? `${Math.round(latest.latency)} ms`
                    : "–"}
            </Figure>
            <Figure label="uptime">
                {latest ? formatPercent(uptimePercentage) : "–"}
            </Figure>
        </Row>
    );
}

function Figure({
    label,
    className,
    children,
}: {
    label: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div className={cn("w-16 shrink-0 text-right", className)}>
            <div className="text-sm font-medium tabular-nums">{children}</div>
            <div className="text-muted-foreground text-xs">{label}</div>
        </div>
    );
}
