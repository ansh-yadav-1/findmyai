import Tool from "../models/tool.model.js";
import { extractSearchKeywords } from "../services/gemini.service.js";

// GET /api/tools
export const getTools = async (req, res) => {
  try {
    const { category, pricing, search,sort } = req.query;

    // Build the filter
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (pricing) {
      filter.pricing = pricing;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Fetch matching tools
    const sortOptions = {
  name: { name: 1 },
  "-name": { name: -1 },
  featured: { isFeatured: -1, name: 1 },
  };

const sortBy = sortOptions[sort] || sortOptions.name;

const tools = await Tool.find(filter).sort(sortBy);

    res.status(200).json({
      success: true,
      count: tools.length,
      data: tools,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch tools",
    });
  }
};
// GET /api/tools/:id
export const getToolById = async (req, res) => {
  try {
    const tool = await Tool.findById(req.params.id);

    if (!tool) {
      return res.status(404).json({
        success: false,
        message: "Tool not found",
      });
    }

    res.status(200).json({
      success: true,
      data: tool,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid tool ID",
    });
  }
};


export const findToolsByTask = async (req, res) => {
  try {
    const { task } = req.query;

    if (typeof task !== "string" || !task.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please describe the task you need help with",
      });
    }

    const keywords = await extractSearchKeywords(task);

    const phrasePatterns = keywords.map(
      (phrase) =>
        new RegExp(
          phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "i"
        )
    );

    // Gemini often returns phrases while tags and features are individual words.
    // Search both the phrase and its meaningful words so either form can match.
    const ignoredWords = new Set([
      "ai", "and", "the", "for", "from", "with", "into", "software",
      "automated", "generator", "tool", "tools", "application", "platform", "service",
    ]);
    const words = [...new Set(
      keywords
        .flatMap((phrase) => phrase.toLowerCase().match(/[a-z0-9]+/g) || [])
        .filter((word) => word.length > 2 && !ignoredWords.has(word))
    )];
    const wordPatterns = words.map(
      (word) => new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    );
    const patterns = [...phrasePatterns, ...wordPatterns];

    const tools = await Tool.find({
      $or: [
        { name: { $in: patterns } },
        { description: { $in: patterns } },
        { category: { $in: patterns } },
        { tags: { $in: patterns } },
        { features: { $in: patterns } },
      ],
    }).limit(20);

    return res.status(200).json({
      success: true,
      task,
      keywords,
      count: tools.length,
      data: tools,
    });
  } catch (error) {
    console.error("Task search failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to find tools for this task",
    });
  }
};
