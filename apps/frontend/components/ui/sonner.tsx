"use client";
import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

const colors = {
    "--normal-bg": "var(--popover)",
    "--normal-text": "var(--popover-foreground)",
    "--normal-border": "var(--border)",
    "--border-radius": "var(--radius-xl)",
    fontFamily: "inherit",
} as React.CSSProperties;

export function Toaster() {
    const { resolvedTheme } = useTheme();
    return (
        <Sonner
            theme={resolvedTheme === "dark" ? "dark" : "light"}
            position="bottom-right"
            style={colors}
        />
    );
}
