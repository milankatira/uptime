import { AccountLink } from "@/components/auth-buttons";
import { JsonLd } from "@/components/json-ld";
import { LandingFooter } from "@/components/landing/footer";
import { Logo } from "@/components/logo";
import { API_BACKEND_URL } from "@/config";
import { pageMetadata, SITE_URL } from "@/lib/site";

const PATH = "/cron-job-monitoring";
const TITLE = "Cron job monitoring: get an alert when a job doesn’t run";
const DESCRIPTION =
    "Find out when a cron job fails or never starts. Add one curl call to your script and get a Slack, Discord or email alert. Free, with copy-paste examples.";

export const metadata = pageMetadata({
    title: "Free Cron Job Monitoring with Alerts | Uptime",
    description: DESCRIPTION,
    path: PATH,
});

const STRUCTURED_DATA = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "TechArticle",
            headline: TITLE,
            description: DESCRIPTION,
            url: SITE_URL + PATH,
            author: {
                "@type": "Person",
                name: "Milan Katira",
                url: "https://milankatira.com",
            },
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    name: "Uptime",
                    item: SITE_URL,
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    name: "Cron job monitoring",
                },
            ],
        },
    ],
};

const UP = `${API_BACKEND_URL}/api/v1/heartbeat/up/YOUR_ID`;
const DOWN = `${API_BACKEND_URL}/api/v1/heartbeat/down/YOUR_ID`;

const CRONTAB = `0 2 * * * /opt/backup.sh && curl -fsS -m 10 --retry 3 ${UP}`;

const SCRIPT = `#!/bin/sh
if /opt/backup.sh; then
  curl -fsS -m 10 --retry 3 ${UP}
else
  curl -fsS -m 10 --retry 3 ${DOWN}
fi`;

const PYTHON = `import urllib.request

def report(status):
    url = f"${API_BACKEND_URL}/api/v1/heartbeat/{status}/YOUR_ID"
    urllib.request.urlopen(url, timeout=10)

try:
    run_backup()
except Exception:
    report("down")
    raise
report("up")`;

function Code({ label, children }: { label: string; children: string }) {
    return (
        <figure className="bg-card my-6 overflow-hidden rounded-xl border">
            <figcaption className="text-muted-foreground border-b px-5 py-3 text-sm">
                {label}
            </figcaption>
            <pre
                tabIndex={0}
                role="region"
                aria-label={label}
                className="overflow-x-auto p-5 font-mono text-[13px] leading-[1.7]"
            >
                {children}
            </pre>
        </figure>
    );
}

export default function CronJobMonitoringPage() {
    return (
        <>
            <JsonLd data={STRUCTURED_DATA} />
            <header className="mx-auto flex max-w-[820px] items-center justify-between px-6 py-5">
                <Logo href="/" />
                <AccountLink href="/sign-up">Start for free</AccountLink>
            </header>
            <main className="[&_p]:text-muted-foreground [&_li]:text-muted-foreground mx-auto max-w-[820px] px-6 pt-12 pb-28 text-[17px] leading-[1.6] [&_h2]:mt-16 [&_h2]:mb-3 [&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:tracking-[-0.03em]">
                <h1 className="text-[clamp(38px,6vw,64px)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
                    {TITLE}
                </h1>
                <p className="mt-6 text-[19px]">
                    A cron job that stops running makes no noise. There is no
                    error page and no visitor to complain, so a broken backup can
                    go unnoticed until the day you need it. Uptime waits for your
                    job to check in, and tells you when it doesn’t.
                </p>

                <h2>How it works</h2>
                <p>
                    Each job gets two links. It calls one when it works and the
                    other when it fails. You say how often the job runs and how
                    late it may be. You get an alert in two cases:
                </p>
                <ul className="mt-4 list-disc space-y-2 pl-5">
                    <li>The job reports a failure.</li>
                    <li>
                        The next report doesn’t arrive in time. This catches jobs
                        that never start, hang, or run on a server that is off.
                    </li>
                </ul>
                <p className="mt-4">
                    When the job works again, you get a second message and the
                    incident closes on its own.
                </p>

                <h2>Set it up</h2>
                <ol className="list-decimal space-y-2 pl-5">
                    <li>
                        Sign in, open Heartbeats and create one. For a nightly
                        backup, choose 1 day and the delay you can accept.
                    </li>
                    <li>Copy its two links into your job, as shown below.</li>
                    <li>
                        Run the job once. The clock starts with its first report,
                        so a new heartbeat stays quiet until then.
                    </li>
                </ol>

                <h2>Examples</h2>
                <p>
                    The shortest version reports only success. If the backup
                    fails, no report is sent, and you get an alert once it’s late.
                </p>
                <Code label="crontab">{CRONTAB}</Code>
                <p>
                    Report failures too, and you hear about them right away
                    instead of after the delay.
                </p>
                <Code label="Shell script">{SCRIPT}</Code>
                <Code label="Python">{PYTHON}</Code>
                <p>
                    Keep the links private. Anyone who has one can report for
                    your job.
                </p>

                <h2>How long a delay should I allow?</h2>
                <p>
                    Start with the longest the job normally takes, plus some
                    room. A backup that takes between 5 and 20 minutes needs about
                    30. Too short, and a slow night wakes you for nothing. Too
                    long, and you find out late.
                </p>

                <div className="mt-14">
                    <AccountLink href="/sign-up" size="lg">
                        Monitor your first job
                    </AccountLink>
                </div>
            </main>
            <LandingFooter />
        </>
    );
}
