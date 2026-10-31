import express from "express";
import {
  createCollection,
  getMyCollections,
  getCollectionById,
  addToolToCollection,
  removeToolFromCollection,
  deleteCollection,
  updateCollection,
} from "../controllers/collection.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const collectionRouter = express.Router();

collectionRouter.post("/", protect, createCollection);
collectionRouter.get("/", protect, getMyCollections);
collectionRouter.get("/:collectionId", protect, getCollectionById);
collectionRouter.post("/:collectionId/tools", protect, addToolToCollection);
collectionRouter.delete(
  "/:collectionId/tools/:toolId",
  protect,
  removeToolFromCollection
);
collectionRouter.delete("/:collectionId", protect, deleteCollection);
collectionRouter.patch("/:collectionId", protect, updateCollection);

export default collectionRouter;
