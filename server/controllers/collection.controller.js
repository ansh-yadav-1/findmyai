import mongoose from "mongoose";
import Collection from "../models/collection.model.js";
import Tool from "../models/tool.model.js";

export const createCollection = async (req, res) => {
  try {
    const { name, description } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Collection name is required",
      });
    }

    if (name.trim().length > 60) {
      return res.status(400).json({
        success: false,
        message: "Collection name cannot exceed 60 characters",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    if (description && description.trim().length > 250) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 250 characters",
      });
    }

    const collection = await Collection.create({
      name: name.trim(),
      description: description?.trim() || "",
      user: req.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Collection created successfully",
      data: collection,
    });
  } catch (error) {
    console.error("Create collection failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create collection",
    });
  }
};

export const getMyCollections = async (req, res) => {
  try {
    const collections = await Collection.find({
      user: req.userId,
    })
      .populate("tools")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: collections.length,
      data: collections,
    });
  } catch (error) {
    console.error("Get collections failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch collections",
    });
  }
};

export const getCollectionById = async (req, res) => {
  try {
    const { collectionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(collectionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collection ID",
      });
    }

    const collection = await Collection.findOne({
      _id: collectionId,
      user: req.userId,
    }).populate("tools");

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: collection,
    });
  } catch (error) {
    console.error("Get collection failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch collection",
    });
  }
};

export const addToolToCollection = async (req, res) => {
  try {
    const { collectionId } = req.params;
    const { toolId } = req.body || {};

    if (!toolId) {
      return res.status(400).json({
        success: false,
        message: "Tool ID is required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(collectionId) ||
      !mongoose.Types.ObjectId.isValid(toolId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid collection or tool ID",
      });
    }

    const collection = await Collection.findOne({
      _id: collectionId,
      user: req.userId,
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    const toolExists = await Tool.exists({ _id: toolId });

    if (!toolExists) {
      return res.status(404).json({
        success: false,
        message: "Tool not found",
      });
    }

    if (collection.tools.some((id) => id.toString() === toolId.toString())) {
      return res.status(409).json({
        success: false,
        message: "Tool is already in this collection",
      });
    }

    collection.tools.push(toolId);
    await collection.save();

    const populatedCollection = await Collection.findById(collection._id).populate("tools");

    return res.status(200).json({
      success: true,
      message: "Tool added to collection",
      data: populatedCollection,
    });
  } catch (error) {
    console.error("Add tool failed:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid collection or tool ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add tool to collection",
    });
  }
};

export const removeToolFromCollection = async (req, res) => {
  try {
    const { collectionId, toolId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(collectionId) ||
      !mongoose.Types.ObjectId.isValid(toolId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid collection or tool ID",
      });
    }

    const collection = await Collection.findOne({
      _id: collectionId,
      user: req.userId,
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    const toolIndex = collection.tools.findIndex(
      (id) => id.toString() === toolId.toString()
    );

    if (toolIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Tool is not in this collection",
      });
    }

    collection.tools.splice(toolIndex, 1);
    await collection.save();

    return res.status(200).json({
      success: true,
      message: "Tool removed from collection",
    });
  } catch (error) {
    console.error("Remove tool failed:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid collection or tool ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to remove tool",
    });
  }
};

export const deleteCollection = async (req, res) => {
  try {
    const { collectionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(collectionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collection ID",
      });
    }

    const collection = await Collection.findOneAndDelete({
      _id: collectionId,
      user: req.userId,
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Collection deleted successfully",
    });
  } catch (error) {
    console.error("Delete collection failed:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid collection ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete collection",
    });
  }
};

export const updateCollection = async (req, res) => {
  try {
    const { collectionId } = req.params;
    const { name, description } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(collectionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collection ID",
      });
    }

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Collection name cannot be empty",
      });
    }

    if (name && name.trim().length > 60) {
      return res.status(400).json({
        success: false,
        message: "Collection name cannot exceed 60 characters",
      });
    }

    if (
      description !== undefined &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    if (description && description.trim().length > 250) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 250 characters",
      });
    }

    const updates = {};

    if (name !== undefined) {
      updates.name = name.trim();
    }

    if (description !== undefined) {
      updates.description = description.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide a name or description to update",
      });
    }

    const collection = await Collection.findOneAndUpdate(
      {
        _id: collectionId,
        user: req.userId,
      },
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).populate("tools");

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Collection updated successfully",
      data: collection,
    });
  } catch (error) {
    console.error("Update collection failed:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid collection ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update collection",
    });
  }
};
