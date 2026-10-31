import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import toolRouter from "./routes/tool.routes.js";
import authRouter from "./routes/auth.routes.js";
import collectionRouter from "./routes/collection.routes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/tools", toolRouter);
app.use("/api/auth", authRouter);
app.use("/api/collections", collectionRouter);
app.use("/api/collection", collectionRouter);

export default app;
