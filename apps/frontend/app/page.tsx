import { JsonLd } from "@/components/json-ld";
import { Closing } from "@/components/landing/closing";
import { Features } from "@/components/landing/features";
import { LandingFooter } from "@/components/landing/footer";
import { LandingHeader } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { HeroDemo } from "@/components/landing/hero-demo";
import { OutageStory } from "@/components/landing/outage-story";
import { Questions } from "@/components/landing/questions";
import { SmoothScroll } from "@/components/landing/smooth-scroll";
import { StatusPreview } from "@/components/landing/status-preview";
import { Steps } from "@/components/landing/steps";
import {
    pageMetadata,
    SITE_DESCRIPTION,
    SITE_TITLE,
    SITE_URL,
} from "@/lib/site";

export const metadata = pageMetadata({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: "/",
});

const STRUCTURED_DATA = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: "Uptime",
            url: SITE_URL,
        },
        {
            "@type": "WebApplication",
            "@id": `${SITE_URL}/#app`,
            name: "Uptime",
            url: SITE_URL,
            description: SITE_DESCRIPTION,
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            author: {
                "@type": "Person",
                name: "Milan Katira",
                url: "https://milankatira.com",
            },
        },
    ],
};

export default function HomePage() {
    return (
        <>
            <JsonLd data={STRUCTURED_DATA} />
            <SmoothScroll />
            <LandingHeader />
            <main>
                <Hero>
                    <HeroDemo />
                </Hero>
                <OutageStory />
                <Features />
                <StatusPreview />
                <Steps />
                <Questions />
                <Closing />
            </main>
            <LandingFooter />
        </>
    );
}
