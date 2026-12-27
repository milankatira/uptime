"use client";
import type { Choice } from "@/lib/saved-choices";
import { useSyncExternalStore } from "react";

const CHANGED = "choice-changed";

export function saveChoice(choice: Choice, value: string) {
    document.documentElement.dataset[choice] = value;
    try {
        localStorage.setItem(choice, value);
    } catch {
        // Without storage it still applies, but isn't remembered.
    }
    dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
    addEventListener(CHANGED, onChange);
    return () => removeEventListener(CHANGED, onChange);
}

export const useChoice = (choice: Choice) =>
    useSyncExternalStore(
        subscribe,
        () => document.documentElement.dataset[choice],
        () => undefined,
    );
