import cors from "cors";
import express from "express";
import incidentRoutes from "./routes/incidentRoutes.ts";
import userRoutes from "./routes/userRoutes.ts";
import websiteRoutes from "./routes/websiteRoutes.ts";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/api/v1", websiteRoutes);
app.use("/api/v1", incidentRoutes);
app.use("/api/v1", userRoutes);

const port = Number(process.env.PORT) || 8080;

app.listen(port, () => {
    console.log(`Server is running on port ${port} 🚀`);
});
