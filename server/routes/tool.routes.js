import express from "express";

import { findToolsByTask, getToolById, getTools } from "../controllers/tool.controller.js";

const toolRouter = express.Router();

toolRouter.get("/", getTools);
toolRouter.get("/find", findToolsByTask);
toolRouter.get("/:id", getToolById);

export default toolRouter;
