import express from "express";

import { getToolById, getTools } from "../controllers/tool.controller.js";

const toolRouter = express.Router();

toolRouter.get("/", getTools);
toolRouter.get("/", getToolById);

export default toolRouter;
