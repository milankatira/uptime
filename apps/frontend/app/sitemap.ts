import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

/** Public pages only. Add new ones here. */
const PATHS = ["/", "/cron-job-monitoring"];

export default function sitemap(): MetadataRoute.Sitemap {
    return PATHS.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
