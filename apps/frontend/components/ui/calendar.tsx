"use client";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

import { cn } from "@/lib/utils";

const theme = {
    "--rdp-accent-color": "var(--primary)",
    "--rdp-day-width": "36px",
    "--rdp-day-height": "36px",
    "--rdp-day_button-width": "34px",
    "--rdp-day_button-height": "34px",
} as React.CSSProperties;

/** A date picker in the app's colors. */
export function Calendar({
    className,
    ...props
}: React.ComponentProps<typeof DayPicker>) {
    return (
        <DayPicker
            showOutsideDays
            className={cn("p-3", className)}
            style={theme}
            {...props}
        />
    );
}
