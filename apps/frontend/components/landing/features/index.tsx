import { LandingIntro, LandingSection } from "../section";
import { AlertFlow } from "./alert-flow";
import { HeartbeatCode } from "./heartbeat-code";
import { IncidentTimeline } from "./incident-timeline";
import { PlannedWeek } from "./planned-week";
import { ReportCard } from "./report-card";
import { ResponseDemo } from "./response-demo";
import { TeamAlerts } from "./team-alerts";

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
                <HeartbeatCode />
                <AlertFlow />
                <IncidentTimeline />
                <TeamAlerts />
                <ReportCard />
                <PlannedWeek />
            </div>
        </LandingSection>
    );
}
