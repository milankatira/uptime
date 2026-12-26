import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { HttpError } from "./auth.ts";
import { db } from "./db.ts";
import { flushTicks, startMonitoring } from "./monitor.ts";
import { heartbeats } from "./routes/heartbeats.ts";
import { incidents } from "./routes/incidents.ts";
import { maintenance } from "./routes/maintenance.ts";
import { users } from "./routes/users.ts";
import { websites } from "./routes/websites.ts";

const app = express();
app.use(cors());
app.use(express.json());

/** Pinged to keep the free host awake, so it must not touch the database. */
app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/api/v1", websites, heartbeats, incidents, maintenance, users);

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
    // express.json() errors carry a status too.
    const status = error instanceof HttpError ? error.status : error?.status;
    if (status >= 400 && status < 500) {
        res.status(status).json({ error: error.message });
        return;
    }
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
};
app.use(handleError);

const port = Number(process.env.PORT) || 8080;
const server = app.listen(port, () => console.log(`Listening on ${port}`));

const monitoring = startMonitoring();

/** Saves waiting check results before the host stops us. */
async function shutDown() {
    server.close();
    void monitoring.then((stop) => stop());
    try {
        await flushTicks();
        await db.$disconnect();
    } catch (error) {
        console.error("Could not save waiting checks:", error);
    }
    process.exit(0);
}
process.once("SIGTERM", shutDown);
process.once("SIGINT", shutDown);
