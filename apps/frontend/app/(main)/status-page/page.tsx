"use client";
import { Empty, LoadError, LoadingRows, Page } from "@/components/page";
import { Button } from "@/components/ui/button";
import { useLoad } from "@/hooks/useLoad";
import Link from "next/link";
import type { Website } from "../dashboard/website-row";
import { StatusCard } from "./status-card";

export default function StatusPagesPage() {
    const { data, error, reload } = useLoad("websites", (api) =>
        api.get<{ websites: Website[] }>("/websites"),
    );
    return (
        <Page
            title="Status pages"
            description="Every website has a public page. Anyone with its link can see whether the site is up."
        >
            {data?.websites.length ? (
                <ul className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))]">
                    {data.websites.map((website) => (
                        <StatusCard key={website.id} website={website} />
                    ))}
                </ul>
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
