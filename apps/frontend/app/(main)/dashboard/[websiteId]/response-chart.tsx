"use client";
import {
    Area,
    AreaChart,
    CartesianGrid,
    ReferenceArea,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

const axis = {
    tickLine: false,
    axisLine: false,
    tickMargin: 10,
    tick: { fill: "var(--muted-foreground)", fontSize: 12 },
};

/** The first and last time of each run of failed checks. */
function outages(points: { time: number; down: boolean }[]) {
    const runs: [from: number, to: number][] = [];
    points.forEach(({ time, down }, index) => {
        if (!down) return;
        if (points[index - 1]?.down) runs.at(-1)![1] = time;
        else runs.push([points[index - 1]?.time ?? time, time]);
    });
    return runs;
}

export default function ResponseChart({
    points,
    formatTime,
}: {
    points: { time: number; latency: number; down: boolean }[];
    formatTime: (time: number) => string;
}) {
    return (
        <ResponsiveContainer width="100%" height={240}>
            <AreaChart
                data={points}
                margin={{ top: 8, right: 0, left: 0, bottom: 0 }}
                accessibilityLayer
            >
                <defs>
                    <linearGradient id="latency" x1="0" y1="0" x2="0" y2="1">
                        <stop stopColor="var(--success)" stopOpacity={0.28} />
                        <stop
                            offset="1"
                            stopColor="var(--success)"
                            stopOpacity={0}
                        />
                    </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                    dataKey="time"
                    tickFormatter={formatTime}
                    minTickGap={48}
                    {...axis}
                />
                <YAxis width={56} unit=" ms" {...axis} tickMargin={6} />
                {outages(points).map(([from, to]) => (
                    <ReferenceArea
                        key={from}
                        x1={from}
                        x2={to}
                        fill="var(--destructive)"
                        fillOpacity={0.14}
                    />
                ))}
                <Tooltip
                    cursor={{ stroke: "var(--input)" }}
                    content={({ active, payload }) => {
                        const point = active && payload?.[0]?.payload;
                        return point ? (
                            <div className="bg-popover rounded-lg border px-3 py-2 text-sm shadow-lg">
                                <div className="font-medium tabular-nums">
                                    {point.down
                                        ? "Down"
                                        : `${Math.round(point.latency)} ms`}
                                </div>
                                <div className="text-muted-foreground text-xs">
                                    {formatTime(point.time)}
                                </div>
                            </div>
                        ) : null;
                    }}
                />
                <Area
                    dataKey="latency"
                    type="monotone"
                    stroke="var(--success)"
                    strokeWidth={2}
                    fill="url(#latency)"
                    dot={points.length < 3}
                    isAnimationActive={false}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}
