
import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import Tool from "../models/tool.model.js";

const importTools = async () => {
  try {
    // Read the JSON catalogue
    const fileUrl = new URL("../data/tools.json", import.meta.url);
    const fileContent = await readFile(fileUrl, "utf-8");
    const tools = JSON.parse(fileContent);

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);

    // Insert new tools or update existing ones
    for (const toolData of tools) {
      await Tool.updateOne(
        { slug: toolData.slug },
        { $set: toolData },
        { upsert: true, runValidators: true }
      );
    }

    console.log(`Successfully imported ${tools.length} tools.`);
  } catch (error) {
    console.error("Import failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

importTools();
