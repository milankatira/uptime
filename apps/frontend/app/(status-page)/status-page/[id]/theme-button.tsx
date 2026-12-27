"use client";
import { Button } from "@/components/ui/button";
import { saveChoice, useChoice } from "@/hooks/useChoice";
import { Moon, Sun } from "lucide-react";

/** Remembered apart from the app's own theme. Light until someone changes it. */
export function StatusThemeButton() {
    const dark = useChoice("statusTheme") === "dark";
    return (
        <Button
            variant="ghost"
            size="icon"
            aria-label={`Switch to the ${dark ? "light" : "dark"} theme`}
            onClick={() => saveChoice("statusTheme", dark ? "light" : "dark")}
            className="-mr-3"
        >
            {dark ? (
                <Sun className="size-[18px]" />
            ) : (
                <Moon className="size-[18px]" />
            )}
        </Button>
    );
}
