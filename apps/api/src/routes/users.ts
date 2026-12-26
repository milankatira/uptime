import { Router } from "express";
import { sendTestMessage } from "../alerts.ts";
import { currentUser, HttpError, requireAuth } from "../auth.ts";
import { db } from "../db.ts";

export const users = Router();

/** Called after sign-in to make sure the user exists in our database. */
users.post("/user", requireAuth, async (req, res) => {
    const { email, imageUrl } = req.body ?? {};
    if (!email) throw new HttpError(400, "Email is required");
    res.json(
        await db.user.upsert({
            where: { externalId: req.userId },
            create: { externalId: req.userId, email, imageUrl },
            update: {},
        }),
    );
});

users.get("/preferences", requireAuth, async (req, res) => {
    const { emailNotifications } = await currentUser(req);
    res.json({ emailNotifications });
});

users.put("/preferences", requireAuth, async (req, res) => {
    const emailNotifications = req.body?.emailNotifications;
    if (typeof emailNotifications !== "boolean") {
        throw new HttpError(400, "emailNotifications must be true or false");
    }
    const { id } = await currentUser(req);
    await db.user.update({ where: { id }, data: { emailNotifications } });
    res.json({ emailNotifications });
});

users.get("/connections", requireAuth, async (req, res) => {
    const user = await currentUser(req);
    res.json(await db.connections.findMany({ where: { userId: user.id } }));
});

users.post("/connections", requireAuth, async (req, res) => {
    const email = req.body?.email;
    if (!email) throw new HttpError(400, "Email is required");
    const user = await currentUser(req);
    res.json(
        await db.connections.create({
            data: { type: "Email", email, userId: user.id },
        }),
    );
});

users.delete("/connections", requireAuth, async (req, res) => {
    const id = req.body?.id;
    if (!id) throw new HttpError(400, "Connection ID is required");
    const user = await currentUser(req);
    const { count } = await db.connections.deleteMany({
        where: { id: String(id), userId: user.id },
    });
    if (!count) throw new HttpError(404, "Connection not found");
    res.json({ id });
});

/** Tests one connection, or the account's own address when no `id` is given. */
users.post("/connections/test", requireAuth, async (req, res) => {
    const user = await currentUser(req);
    const id = req.body?.id;
    const connection = id
        ? await db.connections.findFirst({
              where: { id: String(id), userId: user.id },
              include: { Slack: true, DiscordWebhook: true },
          })
        : { type: "Email", email: user.email };
    if (!connection) throw new HttpError(404, "Connection not found");

    await sendTestMessage(connection);
    res.json({
        message:
            connection.type === "Email" && !user.emailNotifications
                ? "Test email sent, but email alerts are off in Settings"
                : `Test sent to ${connection.email ?? connection.type}`,
    });
});

users.post("/connections/slack", requireAuth, async (req, res) => {
    const auth = req.body ?? {};
    if (!auth.slackAccessToken) {
        throw new HttpError(400, "Slack access token is required");
    }
    const user = await currentUser(req);
    const exists = await db.slack.count({
        where: { slackAccessToken: auth.slackAccessToken },
    });
    if (!exists) {
        await db.slack.create({
            data: {
                appId: auth.appId,
                authedUserId: auth.authedUserId,
                // Slack only returns a user token when user scopes are requested,
                // and this column must be unique.
                authedUserToken: auth.authedUserToken || auth.slackAccessToken,
                slackAccessToken: auth.slackAccessToken,
                botUserId: auth.botUserId,
                teamId: auth.teamId,
                teamName: auth.teamName,
                userId: user.id,
                connections: { create: { userId: user.id, type: "Slack" } },
            },
        });
    }
    res.json({ connected: true });
});

users.post("/connections/discord", requireAuth, async (req, res) => {
    const auth = req.body ?? {};
    if (!auth.webhookId) throw new HttpError(400, "Webhook ID is required");
    const user = await currentUser(req);
    const exists = await db.discordWebhook.count({
        where: { channelId: auth.channelId },
    });
    if (!exists) {
        await db.discordWebhook.create({
            data: {
                webhookId: auth.webhookId,
                channelId: auth.channelId,
                guildId: auth.guildId,
                name: auth.webhookName,
                url: auth.webhookUrl,
                guildName: auth.guildName,
                userId: user.id,
                connections: { create: { userId: user.id, type: "Discord" } },
            },
        });
    }
    res.json({ connected: true });
});
