import { prismaClient } from "@repo/db/client";
import { sendEmail } from "@repo/email/send-email";
import { postMessageToDiscord } from "../lib/discord";
import { listBotChannels, postMessageToSlack } from "../lib/slack";

interface Alert {
    /** Plain text for Slack and Discord. */
    text: string;
    subject: string;
    template: Parameters<typeof sendEmail>[2];
    props: Record<string, unknown>;
}

/** Branding and link props shared by the incident email templates. */
export function incidentEmailProps(incidentId: string) {
    const link = `${process.env.FRONTEND_URL}/incidents/${incidentId}`;
    return {
        acknowledgeLink: link,
        viewIncidentLink: link,
        unavailableLink: link,
        companyName: process.env.COMPANY_NAME || "Uptime",
        logoUrl: process.env.COMPANY_LOGO_URL,
        supportUrl: process.env.SUPPORT_URL || "#",
        signInUrl: process.env.SIGN_IN_URL || process.env.FRONTEND_URL || "#",
    };
}

/**
 * Sends an alert to everything the user has connected. Email goes to their
 * connected addresses, or their account address if they have none. One failing
 * channel never blocks the others.
 */
export async function alertUser(userId: string, alert: Alert) {
    const user = await prismaClient.user.findUnique({
        where: { id: userId },
        include: {
            Connections: { include: { Slack: true, DiscordWebhook: true } },
        },
    });
    if (!user) return;

    const sends: Promise<unknown>[] = [];

    for (const { Slack, DiscordWebhook } of user.Connections) {
        if (Slack) {
            sends.push(
                listBotChannels(Slack.slackAccessToken).then((channels) =>
                    postMessageToSlack(
                        Slack.slackAccessToken,
                        channels,
                        alert.text,
                    ),
                ),
            );
        }
        if (DiscordWebhook) {
            sends.push(postMessageToDiscord(DiscordWebhook.url, alert.text));
        }
    }

    if (user.emailNotifications) {
        const connected = user.Connections.flatMap((c) => c.email ?? []);
        const recipients = new Set(connected.length ? connected : [user.email]);
        for (const to of recipients) {
            sends.push(
                sendEmail(to, alert.subject, alert.template, {
                    userName: user.email,
                    ...alert.props,
                }),
            );
        }
    }

    for (const result of await Promise.allSettled(sends)) {
        if (result.status === "rejected") {
            console.error("Alert delivery failed:", result.reason);
        }
    }
}
