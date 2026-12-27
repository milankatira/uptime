"use client";
import { Segmented } from "@/components/ui/segmented";
import { useState } from "react";
import { Feature } from "./feature";

const RANGES = [
    {
        value: "30m",
        label: "30 min",
        period: "last 30 minutes",
        times: [184, 190, 181, 196, 204, 199, 212, 220, 216, 228],
    },
    {
        value: "1w",
        label: "7 days",
        period: "last 7 days",
        times: [
            90, 96, 92, 110, 104, 98, 120, 132, 126, 150, 170, 164, 190, 220,
            212, 240,
        ],
    },
    {
        value: "1m",
        label: "30 days",
        period: "last 30 days",
        times: [
            88, 92, 86, 95, 90, 97, 94, 102, 99, 96, 108, 104, 112, 118, 121,
            130, 126, 142, 160, 178,
        ],
    },
] as const;

const WIDTH = 800;
const HEIGHT = 190;

/** A smooth line through the times, highest near the top. */
function linePath(times: readonly number[]) {
    const top = Math.max(...times) * 1.12;
    const points = times.map((time, index) => [
        (index / (times.length - 1)) * WIDTH,
        HEIGHT - 6 - (time / top) * (HEIGHT - 12),
    ]);
    return points
        .map(([x, y], index) => {
            if (!index) return `M${x} ${y}`;
            const [beforeX, beforeY] = points[index - 1];
            const middle = (beforeX + x) / 2;
            return `C${middle} ${beforeY} ${middle} ${y} ${x} ${y}`;
        })
        .join(" ");
}

export function ResponseDemo() {
    const [selected, setSelected] = useState<"30m" | "1w" | "1m">("1w");
    const { period, times } = RANGES.find(({ value }) => value === selected)!;
    const average = Math.round(
        times.reduce((sum, time) => sum + time, 0) / times.length,
    );
    const line = linePath(times);

    return (
        <Feature
            title="See it slowing down before it stops"
            text="Pick a range and watch response times next to every check."
            className="lg:col-span-4"
        >
            <div className="flex flex-col gap-[18px]">
                <p className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-[56px] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap tabular-nums">
                        {average} ms
                    </span>
                    <span className="text-muted-foreground text-[15px]">
                        average, {period}
                    </span>
                </p>
                <svg
                    key={selected}
                    role="img"
                    aria-label={`Response time over the ${period}, rising towards the end`}
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    preserveAspectRatio="none"
                    className="animate-in fade-in h-[190px] w-full duration-500"
                >
                    <defs>
                        <linearGradient
                            id="response-demo"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                stopColor="var(--success)"
                                stopOpacity="0.28"
                            />
                            <stop
                                offset="1"
                                stopColor="var(--success)"
                                stopOpacity="0"
                            />
                        </linearGradient>
                    </defs>
                    {[0.25, 0.5, 0.75].map((y) => (
                        <path
                            key={y}
                            d={`M0 ${HEIGHT * y}H${WIDTH}`}
                            className="stroke-border"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                    <path
                        d={`${line} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z`}
                        fill="url(#response-demo)"
                    />
                    <path
                        d={line}
                        fill="none"
                        strokeWidth="2"
                        className="stroke-success"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                <Segmented
                    label="Range"
                    options={RANGES}
                    value={selected}
                    onChange={setSelected}
                />
            </div>
        </Feature>
    );
}
