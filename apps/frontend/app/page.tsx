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

export default function HomePage() {
    return (
        <>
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
