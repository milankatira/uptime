/** Made-up websites. `fails` says which checks in each run of `CYCLE` fail. */
const CYCLE = 50;
const SHOWN = 48;

const SITES = [
    {
        name: "shop.example.com",
        ms: "118 ms",
        uptime: "99.8%",
        fails: (check: number) => check >= 12 && check <= 21,
    },
    {
        name: "api.example.com/health",
        ms: "63 ms",
        uptime: "99.8%",
        fails: (check: number) => check === 37,
    },
    {
        name: "docs.example.com",
        ms: "152 ms",
        uptime: "99.8%",
        fails: (check: number) => check === 1,
    },
    {
        name: "blog.example.com",
        ms: "265 ms",
        uptime: "100%",
        fails: () => false,
    },
    {
        name: "www.example.com",
        ms: "91 ms",
        uptime: "100%",
        fails: () => false,
    },
];

/** Drawn as two lines rather than 240 elements, so each step is cheap. */
function barPaths(count: number, fails: (check: number) => boolean) {
    let good = "";
    let failed = "";
    for (let index = 0; index < SHOWN; index++) {
        const check = (((count - SHOWN + 1 + index) % CYCLE) + CYCLE) % CYCLE;
        const x = index * 10 + 5;
        if (fails(check)) failed += `M${x} 3V23`;
        else good += `M${x} 7.5V18.5`;
    }
    return { good, failed };
}

/**
 * The demo after `count` checks. In every run of 50 the first website goes
 * down, an alert arrives after its second failed check, and it recovers.
 */
export function demoAt(count: number) {
    const step = count % CYCLE;
    const failing = step >= 12 && step <= 21;
    const down = step >= 13 && step <= 21;
    const recovered = step >= 22 && step <= 27;
    const minutes = step - 12;
    return {
        down,
        alert: down
            ? "shop.example.com is down: HTTP 503"
            : recovered
              ? "shop.example.com is back up"
              : null,
        /** Slower while there is something to read. */
        delay: step >= 8 && step <= 27 ? 700 : 320,
        sites: SITES.map(({ fails, ...site }, index) => {
            const first = index === 0;
            return {
                ...site,
                ...barPaths(count, fails),
                down: first && down,
                ms: first && failing ? "–" : site.ms,
                note:
                    first && down
                        ? `for ${minutes} minute${minutes === 1 ? "" : "s"}`
                        : first && failing
                          ? "last check failed"
                          : "checked just now",
            };
        }),
    };
}
