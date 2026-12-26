"use client";
import {
    Area,
    AreaChart,
    CartesianGrid,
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

export default function ResponseChart({
    points,
    formatTime,
}: {
    points: { time: number; latency: number }[];
    formatTime: (time: number) => string;
}) {
    return (
        <ResponsiveContainer width="100%" height={240}>
            <AreaChart
                data={points}
                margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                accessibilityLayer
            >
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                    dataKey="time"
                    tickFormatter={formatTime}
                    minTickGap={48}
                    {...axis}
                />
                <YAxis width={64} unit=" ms" {...axis} />
                <Tooltip
                    cursor={{ stroke: "var(--input)" }}
                    content={({ active, payload }) => {
                        const point = active && payload?.[0]?.payload;
                        return point ? (
                            <div className="bg-popover rounded-md border px-3 py-2 text-sm shadow-sm">
                                <div className="font-medium tabular-nums">
                                    {Math.round(point.latency)} ms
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
                    stroke="var(--primary)"
                    strokeWidth={2}
                    fill="var(--primary)"
                    fillOpacity={0.08}
                    dot={points.length < 3}
                    isAnimationActive={false}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}
