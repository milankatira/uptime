import { IncidentNotification } from "@repo/email/emails/IncidentNotification";

import { prismaClient } from "@repo/db/client";
import { alertUser, incidentEmailProps } from "./alertService";
import {
    addOrUpdateWebsiteJob,
    deleteWebsiteJob,
} from "../queues/websiteCheckQueue";

const RECENT_TICKS = 60;

export class WebsiteService {
    /**
     * Create a new website
     */
    async createWebsite(
        userId: string,
        url: string,
        interval: number,
        orgId?: string,
    ) {
        const user = await prismaClient.user.findUnique({
            where: { externalId: userId },
        });
        if (!user) {
            throw new Error("User does not exist");
        }

        if (orgId && !user.cleakOrganizationIds.includes(orgId)) {
            await prismaClient.user.update({
                where: { id: user.id },
                data: {
                    cleakOrganizationIds: {
                        push: orgId,
                    },
                },
            });
        }

        const website = await prismaClient.website.create({
            data: {
                userId: user.id,
                url,
                interval,
                orgId,
            },
        });

        await addOrUpdateWebsiteJob({
            id: website.id,
            interval: website.interval,
        });

        return website;
    }

    /**
     * Get website status by ID
     */
    async getWebsiteStatus(websiteId: string, duration: string) {
        const website = await prismaClient.website.findFirst({
            where: { id: websiteId, disabled: false },
            include: {
                _count: {
                    select: { ticks: true },
                },
            },
        });

        if (!website) return null;

        // Determine time range and bin size based on duration
        let binSize: string;
        let timeRange: string;
        let startTime: Date;

        const now = new Date();
        switch (duration) {
            case "1w":
                binSize = "1 day";
                timeRange = "7 days";
                startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case "1m":
                binSize = "1 day";
                timeRange = "30 days";
                startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            default: // "30m"
                binSize = "3 minutes";
                timeRange = "30 minutes";
                startTime = new Date(now.getTime() - 30 * 60 * 1000);
        }

        const aggregatedTicks = await prismaClient.$queryRaw`
            WITH binned_data AS (
                SELECT
                    date_bin(${binSize}::interval,
                             "createdAt" AT TIME ZONE 'UTC',
                             TIMESTAMP '1970-01-01') AS bin_start,
                    AVG(latency) AS avg_latency,
                    COUNT(*) FILTER (WHERE status = 'Good')::float / COUNT(*) AS good_ratio
                FROM "WebsiteTick"
                WHERE "websiteId" = ${websiteId}
                    AND "createdAt" >= ${startTime}
                GROUP BY bin_start
            )
            SELECT
                bin_start AS "windowStart",
                avg_latency AS "avgLatency",
                CASE
                    WHEN good_ratio >= 0.5 THEN 'Good'::"WebsiteStatus"
                    ELSE 'Bad'::"WebsiteStatus"
                END AS status
            FROM binned_data
            ORDER BY bin_start DESC
        `;

        // Calculate uptime percentage for the selected duration
        let uptimePercentage = 0;
        if (Array.isArray(aggregatedTicks) && aggregatedTicks.length > 0) {
            const goodWindows = aggregatedTicks.filter(
                (tick) => tick.status === "Good",
            ).length;
            uptimePercentage = (goodWindows / aggregatedTicks.length) * 100;
        }

        return {
            ...website,
            totalTicks: website._count.ticks,
            averagedTicks: Array.isArray(aggregatedTicks)
                ? aggregatedTicks.map((tick) => ({
                      ...tick,
                      windowStart: new Date(tick.windowStart).toISOString(),
                  }))
                : [],
            uptimePercentage,
        };
    }

    async getLast30Errors(websiteId: string) {
        const errorData = await prismaClient.websiteTick.findMany({
            where: {
                websiteId,
                status: "Bad",
            },
            orderBy: {
                createdAt: "desc",
            },
            take: 30,
        });

        return errorData.map((item) => ({
            timestamp: item.createdAt.toISOString(),
            status: item.status,
        }));
    }

    /**
     * Get all websites for a user
     */
    async getAllWebsites(userId: string, orgId?: string) {
        const user = await prismaClient.user.findUnique({
            where: { externalId: userId },
        });
        if (!user) {
            throw new Error("User does not exist");
        }

        const whereClause: any = {
            userId: user.id,
            disabled: false,
        };

        if (orgId) {
            whereClause.orgId = orgId;
        } else {
            whereClause.orgId = "";
        }

        const sites = await prismaClient.website.findMany({
            where: whereClause,
        });

        const counts = await prismaClient.websiteTick.groupBy({
            by: ["websiteId", "status"],
            where: { websiteId: { in: sites.map((site) => site.id) } },
            _count: true,
        });

        const websites = await Promise.all(
            sites.map(async (site) => {
                const siteCounts = counts.filter(
                    (count) => count.websiteId === site.id,
                );
                const total = siteCounts.reduce((sum, c) => sum + c._count, 0);
                const good =
                    siteCounts.find((c) => c.status === "Good")?._count ?? 0;

                return {
                    ...site,
                    uptimePercentage: total ? (good / total) * 100 : 0,
                    // The dashboard only charts the last 30 minutes.
                    ticks: await prismaClient.websiteTick.findMany({
                        where: { websiteId: site.id },
                        orderBy: { createdAt: "desc" },
                        take: RECENT_TICKS,
                    }),
                };
            }),
        );

        return { websites };
    }

    /**
     * Soft delete a website
     */
    async deleteWebsite(websiteId: string, userId: string) {
        const user = await prismaClient.user.findUnique({
            where: { externalId: userId },
        });
        if (!user) {
            throw new Error("User does not exist");
        }
        const data = await prismaClient.website.update({
            where: {
                id: websiteId,
                userId: user.id,
            },
            data: {
                disabled: true,
            },
        });

        await deleteWebsiteJob(websiteId);

        return { message: "Deleted website successfully" };
    }

    /**
     * Update an existing website
     */
    async updateWebsite(
        userId: string,
        websiteId: string,
        url: string,
        interval: number,
    ) {
        const user = await prismaClient.user.findUnique({
            where: { externalId: userId },
        });
        if (!user) {
            throw new Error("User does not exist");
        }

        // Find the website and ensure it belongs to the user
        const website = await prismaClient.website.findFirst({
            where: {
                id: websiteId,
                userId: user.id,
                disabled: false, // Ensure it's not already soft-deleted
            },
        });

        if (!website) {
            throw new Error("Website not found or does not belong to user");
        }

        const websiteData = await prismaClient.website.update({
            where: {
                id: websiteId,
            },
            data: {
                url,
                interval,
            },
        });

        await addOrUpdateWebsiteJob({
            id: website.id,
            interval: websiteData.interval,
        });

        return websiteData;
    }

    /**
     * Create a new heartbeat
     */
    async createHeartbeat(
        userId: string,
        name: string,
        interval: number,
        gracePeriod: number,
        escalation?: any,
        maintenance?: any,
        metadata?: any,
        orgId?: string,
    ) {
        // Check if user exists
        const user = await prismaClient.user.findUnique({
            where: { externalId: userId },
        });
        if (!user) {
            throw new Error("User does not exist");
        }
        const data = await prismaClient.heartbeat.create({
            data: {
                userId: user.id,
                name,
                interval,
                gracePeriod,
                escalation,
                maintenance,
                metadata,
                orgId,
            },
        });
        return { id: data.id };
    }

    /**
     * Create a new maintenance window
     */
    async createMaintenanceWindow(
        userId: string,
        date: Date,
        timeSlot: string,
        repeat: string | null,
        orgId?: string,
    ) {
        // Check if user exists
        const user = await prismaClient.user.findUnique({
            where: { externalId: userId },
        });
        if (!user) {
            throw new Error("User does not exist");
        }
        const data = await prismaClient.maintenanceWindow.create({
            data: {
                userId: user.id,
                date,
                timeSlot,
                repeat,
                orgId,
            },
        });
        return { id: data.id };
    }

    /**
     * Get all maintenance windows for a user
     */
    async getAllMaintenanceWindows(userId: string, orgId?: string) {
        const user = await prismaClient.user.findUnique({
            where: { externalId: userId },
        });
        if (!user) {
            throw new Error("User does not exist");
        }

        const whereClause: any = {
            userId: user.id,
        };

        if (orgId) {
            whereClause.orgId = orgId;
        } else {
            whereClause.orgId = "";
        }

        const windows = await prismaClient.maintenanceWindow.findMany({
            where: whereClause,
            orderBy: { date: "asc" },
        });
        return { windows };
    }

    /**
     * Get heartbeat by ID
     */
    async getHeartbeat(userId: string, orgId?: string) {
        const user = await prismaClient.user.findUnique({
            where: { externalId: userId },
        });
        if (!user) {
            throw new Error("User does not exist");
        }

        const whereClause: any = {
            userId: user.id,
        };

        if (orgId) {
            whereClause.orgId = orgId;
        } else {
            whereClause.orgId = "";
        }

        return prismaClient.heartbeat.findMany({
            where: whereClause,
        });
    }

    async updateHeartbeatStatus(heartbeatId: string, status: string) {
        const validStatuses = ["UP", "DOWN", "ACHNOWLEDGED"];

        if (!validStatuses.includes(status.toUpperCase())) {
            throw new Error("Invalid status: " + status);
        }

        const currentHeartbeat = await prismaClient.heartbeat.findUnique({
            where: { id: heartbeatId },
            include: { user: true }, // Ensure user is included to get email and notification preferences
        });

        if (!currentHeartbeat) {
            throw new Error("Heartbeat not found");
        }
        if (!currentHeartbeat.user) {
            console.warn(
                `Heartbeat ${heartbeatId} does not have an associated user. Skipping email notification.`,
            );
        }

        const updatedHeartbeat = await prismaClient.heartbeat.update({
            where: { id: heartbeatId },
            data: {
                status: status.toUpperCase() as "UP" | "DOWN" | "ACHNOWLEDGED",
            },
            include: { user: true },
        });

        await prismaClient.heartbeatRecord.create({
            data: {
                heartbeatId: heartbeatId,
                status: status.toUpperCase() as "UP" | "DOWN" | "ACHNOWLEDGED",
                timestamp: new Date(),
            },
        });

        if (status.toUpperCase() === "DOWN") {
            const incident = await prismaClient.incident.create({
                data: {
                    status: "Ongoing",
                    orgId: currentHeartbeat.orgId,
                    heartbeatId: heartbeatId,
                    errorCode: "HEARTBEAT_DOWN",
                    errorText: `Heartbeat ${updatedHeartbeat.name} is down`,
                    date: new Date(),
                    duration: 0, // Duration can be calculated later when resolved
                    userId: updatedHeartbeat.userId,
                    Timeline: {
                        create: {
                            type: "STATUS_CHANGE",
                            message: "Heartbeat status changed to DOWN",
                        },
                    },
                },
            });

            const cause = `Heartbeat "${updatedHeartbeat.name}" reported as DOWN.`;
            await alertUser(updatedHeartbeat.userId, {
                text: `🔴 ${cause}`,
                subject: `🔴 Incident Alert: ${updatedHeartbeat.name} is DOWN`,
                template: IncidentNotification,
                props: {
                    ...incidentEmailProps(incident.id),
                    heartbeatName: updatedHeartbeat.name,
                    incidentCause: cause,
                    startedAt: incident.date.toUTCString(),
                },
            });
        } else if (status.toUpperCase() === "UP") {
            const openIncidents = await prismaClient.incident.findMany({
                where: { heartbeatId, status: { not: "Resolved" } },
            });
            for (const incident of openIncidents) {
                await prismaClient.incident.update({
                    where: { id: incident.id },
                    data: {
                        status: "Resolved",
                        duration: Math.round(
                            (Date.now() - incident.date.getTime()) / 1000,
                        ),
                    },
                });
            }
        }

        return updatedHeartbeat;
    }

    async getHeartbeatRecords(heartbeatId: string) {
        return prismaClient.heartbeatRecord.findMany({
            where: { heartbeatId },
            orderBy: { timestamp: "desc" },
        });
    }

    async getHeartbeatDetails(heartbeatId: string) {
        const heartbeat = await prismaClient.heartbeat.findUnique({
            where: { id: heartbeatId },
            include: {
                HeartbeatRecord: {
                    orderBy: { timestamp: "desc" },
                },
            },
        });

        if (!heartbeat) {
            throw new Error("Heartbeat not found");
        }

        return heartbeat;
    }
}

export const websiteService = new WebsiteService();
