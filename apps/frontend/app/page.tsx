import { LandingHeader } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { HeroDemo } from "@/components/landing/hero-demo";
import { SmoothScroll } from "@/components/landing/smooth-scroll";

export default function HomePage() {
    return (
        <>
            <SmoothScroll />
            <LandingHeader />
            <main>
                <Hero>
                    <HeroDemo />
                </Hero>
            </main>
        </>
    );
}
