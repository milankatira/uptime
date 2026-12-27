import { LandingHeader } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { SmoothScroll } from "@/components/landing/smooth-scroll";

export default function HomePage() {
    return (
        <>
            <SmoothScroll />
            <LandingHeader />
            <main>
                <Hero />
            </main>
        </>
    );
}
