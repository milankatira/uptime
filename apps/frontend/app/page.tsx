import { DashboardButton } from "@/components/auth-buttons";
import { Logo } from "@/components/logo";
import { Panel } from "@/components/page";
import { HistoryBars, Status } from "@/components/status";

const FEATURES = [
    {
        title: "Checks on your schedule",
        text: "Pick how often each website is checked, from every minute to every hour, and see its response time over 30 minutes, 7 days or 30 days.",
    },
    {
        title: "Alerts where you already are",
        text: "Get an email, Slack or Discord message after two failed checks in a row, and another when the website recovers.",
    },
    {
        title: "A record of every incident",
        text: "Each outage gets a timeline with its cause and length. Acknowledge it and leave comments for your team.",
    },
    {
        title: "Public status pages",
        text: "Every website has a page you can share, so people can see whether it is up without asking you.",
    },
    {
        title: "Heartbeats for your jobs",
        text: "Give a backup or scheduled script a link to call when it works or fails, and get an alert when it reports a failure.",
    },
];

/** Made-up websites. `failed` lists which of the 30 checks failed. */
const EXAMPLE = [
    { name: "example.com", uptime: "100%", failed: [] as number[] },
    { name: "shop.example.com", uptime: "93.3%", failed: [28, 29] },
    { name: "docs.example.com", uptime: "96.7%", failed: [11] },
];

export default function HomePage() {
    return (
        <div className="mx-auto max-w-5xl px-4 sm:px-8">
            <header className="flex h-20 items-center justify-between">
                <Logo href="/" />
                <DashboardButton variant="outline" signedOutLabel="Sign in" />
            </header>

            <main>
                <section className="py-16 sm:py-24">
                    <h1 className="max-w-2xl text-5xl leading-[1.08] font-medium tracking-tight sm:text-6xl">
                        Know when your website goes down
                    </h1>
                    <p className="text-muted-foreground mt-6 mb-8 max-w-xl text-lg leading-relaxed">
                        Uptime checks your websites on a schedule and sends
                        you an email, Slack or Discord message when one stops
                        responding.
                    </p>
                    <DashboardButton
                        size="lg"
                        signedOutLabel="Start monitoring"
                    />
                </section>

                <figure>
                    <Panel as="ul">
                        {EXAMPLE.map(({ name, uptime, failed }) => (
                            <ExampleRow
                                key={name}
                                name={name}
                                uptime={uptime}
                                failed={failed}
                            />
                        ))}
                    </Panel>
                    <figcaption className="text-muted-foreground mt-3 text-sm">
                        An example dashboard with three websites.
                    </figcaption>
                </figure>

                <section className="py-20 sm:py-28">
                    <h2 className="mb-10 text-3xl font-medium tracking-tight">
                        What it does
                    </h2>
                    <dl className="border-t">
                        {FEATURES.map(({ title, text }) => (
                            <div
                                key={title}
                                className="grid gap-2 border-b py-6 sm:grid-cols-[2fr_3fr] sm:gap-8"
                            >
                                <dt className="font-serif text-xl font-medium">
                                    {title}
                                </dt>
                                <dd className="text-muted-foreground leading-relaxed">
                                    {text}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            </main>

            <footer className="text-muted-foreground flex items-center justify-between border-t py-8 text-sm">
                <span>Uptime</span>
                <span>Website monitoring and alerts</span>
            </footer>
        </div>
    );
}

function ExampleRow({
    name,
    uptime,
    failed,
}: {
    name: string;
    uptime: string;
    failed: number[];
}) {
    return (
        <li className="flex items-center gap-4 px-5 py-4 sm:gap-8">
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{name}</p>
                <div className="mt-1 text-xs">
                    {failed.includes(29) ? (
                        <Status tone="bad">Down</Status>
                    ) : (
                        <Status tone="good">Up</Status>
                    )}
                </div>
            </div>
            <HistoryBars
                className="hidden w-72 sm:flex"
                length={30}
                bars={Array.from({ length: 30 }, (_, index) => ({
                    good: !failed.includes(index),
                    title: failed.includes(index) ? "Down" : "Up",
                }))}
            />
            <div className="w-16 text-right">
                <p className="font-medium tabular-nums">{uptime}</p>
                <p className="text-muted-foreground text-xs">uptime</p>
            </div>
        </li>
    );
}
