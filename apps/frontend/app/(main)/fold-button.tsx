"use client";
import { Button } from "@/components/ui/button";
import { toggleFolded, useFolded } from "@/hooks/useFolded";
import { PanelLeft } from "lucide-react";
import { useEffect } from "react";

/** Folds the menu down to its icons, and back. Also on ⌘B or Ctrl+B. */
export function FoldButton() {
    const folded = useFolded();

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (
                event.key.toLowerCase() !== "b" ||
                !(event.metaKey || event.ctrlKey) ||
                event.shiftKey ||
                event.altKey
            )
                return;
            event.preventDefault();
            toggleFolded();
        }
        addEventListener("keydown", onKeyDown);
        return () => removeEventListener("keydown", onKeyDown);
    }, []);

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={toggleFolded}
            aria-label="Menu"
            aria-expanded={!folded}
            aria-keyshortcuts="Meta+B Control+B"
            title={folded ? "Expand menu (⌘B)" : "Collapse menu (⌘B)"}
        >
            <PanelLeft className="size-[18px]" />
        </Button>
    );
}
