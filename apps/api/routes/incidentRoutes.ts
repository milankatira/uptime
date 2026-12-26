import { Router } from "express";
import {
    deleteIncident,
    getAllIncidents,
    getIncidentDetails,
    updateIncident,
    addIncidentComment,
    createIncident,
    sendTestAlert, // Import the new controller function
} from "../controllers/incidentController";
import { authMiddleware } from "../middleware";
import { requireOwner } from "../ownership";

const router = Router();

const ownIncident = requireOwner("incident", (req) => req.params.incidentId);
const ownHeartbeat = requireOwner("heartbeat", (req) => req.params.heartbeatId);
const ownWebsite = requireOwner("website", (req) => req.body?.websiteId);

// @ts-expect-error - TODO: fix this type error
router.get("/incidents", authMiddleware, getAllIncidents);

// @ts-expect-error - TODO: fix this type error
router.get("/incident/:incidentId", authMiddleware, ownIncident, getIncidentDetails);

// @ts-expect-error - TODO: fix this type error
router.put("/incident/:incidentId", authMiddleware, ownIncident, updateIncident);

// @ts-expect-error - TODO: fix this type error
router.delete("/incident/:incidentId", authMiddleware, ownIncident, deleteIncident);

router.post(
    "/incident/:incidentId/comment",
    // @ts-expect-error - TODO: fix this type error
    authMiddleware,
    ownIncident,
    addIncidentComment,
);

// @ts-expect-error - TODO: fix this type error
router.post("/incident", authMiddleware, ownWebsite, createIncident);

// @ts-expect-error - TODO: fix this type error
router.post("/test-incident/:heartbeatId", authMiddleware, ownHeartbeat, sendTestAlert);

export default router;
