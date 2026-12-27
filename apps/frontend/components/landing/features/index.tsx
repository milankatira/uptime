import { LandingIntro, LandingSection } from "../section";
import { ResponseDemo } from "./response-demo";

export function Features() {
    return (
        <LandingSection id="features">
            <LandingIntro title="Everything around a check">
                Charts, alerts, incidents and your team, in one place and at no
                cost.
            </LandingIntro>
            {/* The gaps show the background, which draws the lines. */}
            <div className="bg-border grid gap-px overflow-hidden rounded-3xl border lg:grid-cols-6">
                <ResponseDemo />
            </div>
        </LandingSection>
    );
}
