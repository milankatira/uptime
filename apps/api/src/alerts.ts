import nodemailer from "nodemailer";
import { HttpError } from "./auth.ts";
import { db } from "./db.ts";
import type { DiscordWebhook, Slack } from "./generated/client.ts";

interface Alert {
    /** One line saying what happened. */
    title: string;
    /** Extra facts for the email, as label and value. */
    details: Record<string, string>;
    /** What the email links to. Without it, the email links to the dashboard. */
    incidentId?: string;
}

/**
 * Sends an alert to everything the user has connected. Email goes to their
 * connected addresses, or their account address if they have none. One failing
 * channel never blocks the others.
 */
export async function alertUser(userId: string, alert: Alert) {
    const user = await db.user.findUnique({
        where: { id: userId },
        include: {
            Connections: { include: { Slack: true, DiscordWebhook: true } },
        },
    });
    if (!user) return;

    const sends: Promise<unknown>[] = [];
    for (const { Slack, DiscordWebhook } of user.Connections) {
        if (Slack) sends.push(sendSlack(Slack.slackAccessToken, alert.title));
        if (DiscordWebhook) {
            sends.push(post(DiscordWebhook.url, { content: alert.title }));
        }
    }
    if (user.emailNotifications) {
        const connected = user.Connections.flatMap((c) => c.email ?? []);
        const recipients = new Set(connected.length ? connected : [user.email]);
        const html = emailHtml(alert);
        for (const to of recipients) {
            sends.push(sendEmail(to, alert.title, html));
        }
    }

    for (const result of await Promise.allSettled(sends)) {
        if (result.status === "rejected") {
            console.error("Alert delivery failed:", result.reason);
        }
    }
}

/**
 * Sends a test message to one place alerts can go. Unlike a real alert, a
 * failure is reported to the caller, without the provider's own message since
 * that can include the site owner's account details.
 */
export async function sendTestMessage(to: {
    email?: string | null;
    Slack?: Slack | null;
    DiscordWebhook?: DiscordWebhook | null;
}) {
    const title = "🔔 Test message from Uptime. Alerts will arrive here.";
    try {
        if (to.Slack) await sendSlack(to.Slack.slackAccessToken, title);
        else if (to.DiscordWebhook) {
            await post(to.DiscordWebhook.url, { content: title });
        } else if (to.email) {
            const details = { "Sent to": to.email };
            await sendEmail(to.email, title, emailHtml({ title, details }));
        } else throw new Error("This connection has no destination");
    } catch (error) {
        if (error instanceof HttpError) throw error;
        console.error("Test message failed:", error);
        const failure = to.Slack
            ? "Slack didn't accept the message. Try connecting it again."
            : to.DiscordWebhook
              ? "Discord didn't accept the message. Check that its webhook still exists."
              : "The email couldn't be sent. The server's log has the reason.";
        throw new HttpError(422, failure);
    }
}

async function post(url: string, body: unknown, token?: string) {
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
        const { hostname } = new URL(url);
        throw new Error(
            `${hostname} ${response.status}: ${await response.text()}`,
        );
    }
    return response;
}

/** Posts to every Slack channel the bot has been added to. */
async function sendSlack(token: string, text: string) {
    const list = await fetch(
        "https://slack.com/api/conversations.list?types=public_channel,private_channel&limit=200",
        {
            headers: { Authorization: `Bearer ${token}` },
            signal: AbortSignal.timeout(10_000),
        },
    );
    const { ok, error, channels = [] } = (await list.json()) as any;
    if (!ok) throw new Error(`Slack: ${error}`);

    const joined = channels.filter((channel: any) => channel.is_member);
    if (!joined.length) {
        throw new HttpError(
            422,
            "The Slack bot isn't in any channel yet. Invite it to one, then try again.",
        );
    }

    for (const channel of joined) {
        const response = await post(
            "https://slack.com/api/chat.postMessage",
            { channel: channel.id, text },
            token,
        );
        // Slack reports failures in the body of a successful response.
        const result = (await response.json()) as any;
        if (!result.ok) throw new Error(`Slack: ${result.error}`);
    }
}

/** Sends through Resend when it is configured, otherwise SMTP. */
async function sendEmail(to: string, subject: string, html: string) {
    const { RESEND_API_KEY, RESEND_FROM_EMAIL } = process.env;
    if (RESEND_API_KEY) {
        const base = process.env.RESEND_BASE_URL ?? "https://api.resend.com";
        await post(
            `${base}/emails`,
            { from: RESEND_FROM_EMAIL, to, subject, html },
            RESEND_API_KEY,
        );
        return;
    }
    const port = Number(process.env.SMTP_PORT) || 465;
    await nodemailer
        .createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD,
            },
        })
        .sendMail({ from: process.env.SMTP_FROM_EMAIL, to, subject, html });
}

const escapeHtml = (text: string) =>
    text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

function emailHtml({ title, details, incidentId }: Alert) {
    const rows = Object.entries(details)
        .map(
            ([label, value]) =>
                `<tr><td style="padding:4px 16px 4px 0;color:#666">${escapeHtml(label)}</td><td style="padding:4px 0">${escapeHtml(value)}</td></tr>`,
        )
        .join("");
    const link =
        process.env.FRONTEND_URL +
        (incidentId ? `/incidents/${incidentId}` : "/dashboard");
    return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:32px;background:#f6f6f6;font:15px/1.5 -apple-system,'Segoe UI',Roboto,sans-serif;color:#111">
<div style="max-width:520px;margin:auto;padding:32px;background:#fff;border-radius:12px">
<h1 style="margin:0 0 16px;font-size:19px">${escapeHtml(title)}</h1>
<table style="border-collapse:collapse;font-size:14px">${rows}</table>
<p style="margin:24px 0 0"><a href="${link}" style="display:inline-block;padding:10px 18px;background:#111;color:#fff;border-radius:8px;text-decoration:none">${incidentId ? "View incident" : "Open Uptime"}</a></p>
</div>
</body>
</html>`;
}
