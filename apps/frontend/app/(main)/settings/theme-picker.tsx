"use client";
import { barsFrom, HistoryBars } from "@/components/status";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const THEMES = [
    { value: "light", label: "Light", previews: ["light"] },
    { value: "dark", label: "Dark", previews: ["dark"] },
    { value: "system", label: "System", previews: ["light", "dark"] },
];

const noSubscription = () => () => {};

/** Each theme as a small picture of itself. */
export function ThemePicker() {
    const { theme, setTheme } = useTheme();
    // The server doesn't know the saved theme, so show it after hydration.
    const hydrated = useSyncExternalStore(
        noSubscription,
        () => true,
        () => false,
    );
    return (
        <fieldset className="grid gap-4 sm:grid-cols-3">
            <legend className="sr-only">Theme</legend>
            {THEMES.map(({ value, label, previews }) => {
                const selected = hydrated && theme === value;
                return (
                    <label
                        key={value}
                        className={cn(
                            "bg-card hover:bg-accent/60 has-focus-visible:ring-ring flex cursor-pointer flex-col gap-3.5 rounded-2xl border p-3 pb-4 text-[15px] font-medium transition-colors has-focus-visible:ring-2",
                            selected &&
                                "border-success ring-success ring-1 ring-inset",
                        )}
                    >
                        <input
                            type="radio"
                            name="theme"
                            value={value}
                            checked={selected}
                            onChange={() => setTheme(value)}
                            className="sr-only"
                        />
                        <span
                            aria-hidden
                            className="flex h-24 overflow-hidden rounded-[10px] border sm:h-32"
                        >
                            {previews.map((preview) => (
                                <span
                                    key={preview}
                                    className={cn(
                                        preview,
                                        "bg-background flex min-w-0 flex-1 flex-col justify-between p-4.5",
                                    )}
                                >
                                    <span className="bg-foreground h-2 w-3/5 rounded-full" />
                                    <HistoryBars
                                        label=""
                                        className="h-9"
                                        bars={barsFrom(
                                            previews.length > 1
                                                ? "uuuuuuduuu"
                                                : "uuuuuuuuuuuuuuuudduuuuuu",
                                        )}
                                    />
                                </span>
                            ))}
                        </span>
                        <span className="flex h-5 items-center justify-between px-1.5">
                            {label}
                            {selected && (
                                <Check className="text-success animate-in zoom-in-50 size-[18px]" />
                            )}
                        </span>
                    </label>
                );
            })}
        </fieldset>
    );
}
