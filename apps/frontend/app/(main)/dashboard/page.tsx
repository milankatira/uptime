"use client";
import { Glass, Glow } from "@/components/glass";
import { Italic } from "@/components/italic";
import {
    Empty,
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
    Stat,
    Stats,
} from "@/components/page";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { formatPercent, shortUrl } from "@/lib/format";
import { CreateOrganization, useUser } from "@clerk/nextjs";
import { Plus } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { HeartbeatState } from "../heartbeats/heartbeat-status";
import { IncidentList, isOpen, type Incident } from "../incidents/incident";
import { ComingUp } from "./coming-up";
import { FirstVisit } from "./first-visit";
import { isDown, WebsiteRow, type Website } from "./website-row";

// Loads when it is first opened.
const WebsiteDialog = dynamic(() =>
    import("@/components/website-dialog").then((file) => file.WebsiteDialog),
);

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
                title={
                    <>
                        First, name your <Italic>organization</Italic>
                    </>
                }
                description="Your websites, jobs and incidents belong to it. You can invite people later."
            >
                <CreateOrganization />
            </Page>
        );
    }

    async function addWebsite(website: { url: string; interval: number }) {
        await api.post("/website", website);
        toast.success(`Monitoring ${shortUrl(website.url)}`);
        await reload();
    }

    const websites = data?.websites;
    const add = (
        <Button onClick={() => setAdding(true)}>
            <Plus /> Add website
        </Button>
    );
    return (
        <Page
            title={
                websites?.length ? (
                    <Headline websites={websites} />
                ) : websites ? (
                    <>
                        Nothing to watch <Italic>yet</Italic>
                    </>
                ) : (
                    "Dashboard"
                )
            }
            description={
                websites && !websites.length
                    ? "Add your first website to start checking it."
                    : undefined
            }
            actions={websites?.length ? add : undefined}
        >
            {data && websites?.length ? (
                <Overview websites={websites} open={data.open} />
            ) : websites ? (
                <FirstVisit onSave={addWebsite} />
            ) : error ? (
                <LoadError message={error} onRetry={reload} />
            ) : (
                <LoadingRows />
            )}

            {adding && (
                <WebsiteDialog
                    onClose={() => setAdding(false)}
                    onSave={addWebsite}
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

/** Such as "4 sites up, one down", with the news in color. */
function Headline({ websites }: { websites: Website[] }) {
    const down = websites.filter(isDown).length;
    const up = websites.filter((site) => site.ticks.length).length - down;
    const count = (sites: number) => `${sites} site${sites === 1 ? "" : "s"}`;

    if (down) {
        return (
            <>
                {up > 0 && `${count(up)} up, `}
                <Italic className="text-destructive">
                    {up > 0
                        ? down === 1
                            ? "one down"
                            : `${down} down`
                        : `${count(down)} down`}
                </Italic>
            </>
        );
    }
    if (up < websites.length) {
        return (
            <>
                {count(websites.length)}, <Italic>waiting for checks</Italic>
            </>
        );
    }
    return (
        <>
            {count(up)}, <Italic>{up === 1 ? "up" : "all up"}</Italic>
        </>
    );
}

function Overview({
    websites,
    open,
}: {
    websites: Website[];
    open: Incident[];
}) {
    const { data: heartbeats } = useLoad("heartbeats", (api) =>
        api.get<{ status: HeartbeatState }[]>("/heartbeat"),
    );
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
            <Glow down={websites.some(isDown)} />
            <Glass>
                <Stats>
                    <Stat label="Average uptime">
                        {checked.length
                            ? formatPercent(
                                  mean(
                                      checked.map(
                                          (site) => site.uptimePercentage,
                                      ),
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
                    <Stat label="Jobs reporting">
                        {!heartbeats
                            ? "–"
                            : heartbeats.length
                              ? `${heartbeats.filter((job) => job.status === "UP").length} of ${heartbeats.length} up`
                              : "None yet"}
                    </Stat>
                </Stats>
            </Glass>

            <Section
                title="Websites"
                actions={
                    websites.length > 5 && (
                        <SearchInput
                            label="Search websites"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    )
                }
            >
                <Glass>
                    {shown.length ? (
                        <Panel as="ul">
                            {shown.map((website) => (
                                <WebsiteRow
                                    key={website.id}
                                    website={website}
                                />
                            ))}
                        </Panel>
                    ) : (
                        <Empty title="No matches">
                            No websites match “{search.trim()}”.
                        </Empty>
                    )}
                </Glass>
            </Section>

            <div className="flex flex-wrap gap-6">
                {open.length > 0 && (
                    <div className="min-w-0 flex-[3_1_300px] sm:flex-[3_1_460px]">
                        <Section
                            title="Needs attention"
                            actions={
                                <Link
                                    href="/incidents"
                                    className="text-muted-foreground hover:text-foreground py-3 text-sm transition-colors"
                                >
                                    All incidents
                                </Link>
                            }
                        >
                            <Glass>
                                <IncidentList incidents={open.slice(0, 3)} />
                            </Glass>
                        </Section>
                    </div>
                )}
                <ComingUp className="min-w-0 flex-[2_1_300px]" />
            </div>
        </>
    );
}
