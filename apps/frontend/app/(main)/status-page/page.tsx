"use client";
import { Empty, LoadError, LoadingRows, Page, Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { useLoad } from "@/hooks/useLoad";
import { formatPercent, shortUrl } from "@/lib/format";
import { ExternalLink } from "lucide-react";
import Link from "next/link";

interface Website {
    id: string;
    url: string;
    uptimePercentage: number;
    ticks: unknown[];
}

export default function StatusPagesPage() {
    const { data, error, reload } = useLoad((api) =>
        api.get<{ websites: Website[] }>("/websites"),
    );
    return (
        <Page
            title="Status pages"
            description="Every website has a public page. Anyone with its link can see whether the website is up."
        >
            {data?.websites.length ? (
                <Panel as="ul">
                    {data.websites.map((website) => (
                        <li
                            key={website.id}
                            className="flex items-center justify-between gap-4 px-5 py-4"
                        >
                            <div className="min-w-0">
                                <p className="truncate font-medium">
                                    {shortUrl(website.url)}
                                </p>
                                <p className="text-muted-foreground mt-1 text-xs">
                                    {website.ticks.length
                                        ? `${formatPercent(website.uptimePercentage)} uptime`
                                        : "Not checked yet"}
                                </p>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link
                                    href={`/status-page/${website.id}`}
                                    target="_blank"
                                    aria-label={`Open the status page for ${shortUrl(website.url)}`}
                                >
                                    Open <ExternalLink />
                                </Link>
                            </Button>
                        </li>
                    ))}
                </Panel>
            ) : data ? (
                <Empty
                    title="No status pages yet"
                    action={
                        <Button asChild>
                            <Link href="/dashboard">Go to dashboard</Link>
                        </Button>
                    }
                >
                    Add a website and its status page is ready to share.
                </Empty>
            ) : error ? (
                <LoadError message={error} onRetry={reload} />
            ) : (
                <LoadingRows />
            )}
        </Page>
    );
}
