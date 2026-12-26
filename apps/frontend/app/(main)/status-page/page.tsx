"use client";
import { Empty, LoadError, LoadingRows, Page, Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { useLoad } from "@/hooks/useLoad";
import { formatPercent, shortUrl } from "@/lib/format";
import { Copy, ExternalLink } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface Website {
    id: string;
    url: string;
    uptimePercentage: number;
    ticks: unknown[];
}

export default function StatusPagesPage() {
    const { data, error, reload } = useLoad("websites", (api) =>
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
                            <div className="flex shrink-0 gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    aria-label={`Copy the status page link for ${shortUrl(website.url)}`}
                                    onClick={() =>
                                        navigator.clipboard
                                            .writeText(
                                                `${location.origin}/status-page/${website.id}`,
                                            )
                                            .then(
                                                () =>
                                                    toast.success(
                                                        "Link copied",
                                                    ),
                                                () =>
                                                    toast.error(
                                                        "Couldn't copy the link",
                                                    ),
                                            )
                                    }
                                >
                                    <Copy />
                                    <span className="hidden sm:inline">
                                        Copy link
                                    </span>
                                </Button>
                                <Button variant="outline" size="sm" asChild>
                                    <Link
                                        href={`/status-page/${website.id}`}
                                        target="_blank"
                                        aria-label={`Open the status page for ${shortUrl(website.url)}`}
                                    >
                                        Open <ExternalLink />
                                    </Link>
                                </Button>
                            </div>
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
