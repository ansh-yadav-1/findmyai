import Tool from "../models/tool.model.js";

// GET /api/tools
export const getTools = async (req, res) => {
  try {
    const tools = await Tool.find().sort({ name: 1 });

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
