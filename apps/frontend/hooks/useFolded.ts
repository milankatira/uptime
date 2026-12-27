"use client";
import { saveChoice, useChoice } from "./useChoice";

/** Whether the menu shows only icons. CSS reads it as the `folded:` variant. */
export const useFolded = () => useChoice("sidebar") === "folded";

export const toggleFolded = () =>
    saveChoice(
        "sidebar",
        document.documentElement.dataset.sidebar === "folded"
            ? "open"
            : "folded",
    );
