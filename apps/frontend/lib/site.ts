import type { Metadata } from "next";

export const SITE_URL = "https://uptime.milankatira.com";
export const SITE_TITLE = "Free Website Uptime Monitoring and Alerts | Uptime";
export const SITE_DESCRIPTION =
    "Check your websites and cron jobs as often as every minute. Get a Slack, Discord or email alert when one goes down, plus a public status page. Free.";

/** For pages behind sign in, or with nothing to offer in search results. */
export const NO_INDEX: Metadata["robots"] = { index: false, follow: true };

/**
 * Title, description, canonical URL and social tags for one public page. The
 * canonical is set page by page, because a layout would pass its own on to
 * every page below it.
 */
export function pageMetadata({
    title,
    description,
    path,
}: {
    title: string;
    description: string;
    path: string;
}): Metadata {
    const images = [
        { url: "/opengraph-image", width: 1200, height: 630, alt: "Uptime" },
    ];
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: {
            title,
            description,
            url: path,
            images,
            type: "website",
            siteName: "Uptime",
            locale: "en_US",
        },
        twitter: { card: "summary_large_image", title, description, images },
    };
}
