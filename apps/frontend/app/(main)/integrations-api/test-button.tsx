"use client";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

/** Sends a test to each connection, or to the account's own address. */
export function TestButton({
    name,
    ids = [undefined],
}: {
    name: string;
    ids?: (string | undefined)[];
}) {
    const api = useApi();
    const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

    async function send() {
        setState("sending");
        try {
            const [{ message }] = await Promise.all(
                ids.map((id) => api.post("/connections/test", { id })),
            );
            toast.success(message);
            setState("sent");
        } catch (error) {
            toast.error(errorMessage(error));
            setState("idle");
        }
    }

    return (
        <Button
            variant="outline"
            disabled={state === "sending"}
            aria-label={`Send a test to ${name}`}
            onClick={send}
            className={state === "sent" ? "border-success text-success" : ""}
        >
            {state === "sent" && <Check />}
            {state === "sending"
                ? "Sending…"
                : state === "sent"
                  ? "Test sent"
                  : "Send test"}
        </Button>
    );
}
