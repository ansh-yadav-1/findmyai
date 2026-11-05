import "dotenv/config";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Tool from "../models/tool.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonPath = path.join(__dirname, "../data/tools.json");
const tools = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));

const getLogoUrl = (t) => {
  // Custom official logos / avatars for tools where root favicon is blocked or non-standard
  if (t.slug === "phind") return "https://avatars.githubusercontent.com/u/144394874?v=4";
  if (t.slug === "n8n") return "https://avatars.githubusercontent.com/u/45487711?v=4";
  if (t.slug === "aider") return "https://aider.chat/assets/icons/apple-touch-icon.png";

  // Umbrella brands / sub-services mapping
  if (
    t.slug === "whisper" ||
    t.slug === "openai-api" ||
    t.slug === "openai-codex" ||
    t.slug === "chatgpt-for-data-analysis"
  ) {
    return "https://www.google.com/s2/favicons?domain=openai.com&sz=128";
  }
  if (
    t.slug === "google-gemini" ||
    t.slug === "notebooklm" ||
    t.slug === "google-ai-studio"
  ) {
    return "https://www.google.com/s2/favicons?domain=google.com&sz=128";
  }
  if (
    t.slug === "microsoft-copilot" ||
    t.slug === "power-bi-copilot"
  ) {
    return "https://www.google.com/s2/favicons?domain=microsoft.com&sz=128";
  }
  if (
    t.slug === "adobe-firefly" ||
    t.slug === "adobe-podcast"
  ) {
    return "https://www.google.com/s2/favicons?domain=adobe.com&sz=128";
  }
  if (t.slug === "amazon-q-developer") {
    return "https://www.google.com/s2/favicons?domain=amazon.com&sz=128";
  }
  if (t.slug === "claude-code") {
    return "https://www.google.com/s2/favicons?domain=anthropic.com&sz=128";
  }
  if (t.slug === "github-copilot") {
    return "https://www.google.com/s2/favicons?domain=github.com&sz=128";
  }

  // General domain extraction
  try {
    const hostname = new URL(t.websiteUrl).hostname.replace(/^www\./, "");
    return `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`;
  } catch {
    return "";
  }
};

// 1. Update tools.json
let updatedCount = 0;
for (const tool of tools) {
  const logoUrl = getLogoUrl(tool);
  if (logoUrl) {
    tool.logoUrl = logoUrl;
    updatedCount++;
  }
}

fs.writeFileSync(jsonPath, JSON.stringify(tools, null, 2), "utf-8");
console.log(`Updated ${updatedCount} tools in tools.json`);

// 2. Update MongoDB database
const updateDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is not set in environment.");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB Atlas.");

    let dbUpdated = 0;
    for (const tool of tools) {
      if (tool.logoUrl) {
        await Tool.updateOne(
          { slug: tool.slug },
          { $set: { logoUrl: tool.logoUrl } }
        );
        dbUpdated++;
      }
    }

    console.log(`Updated ${dbUpdated} records in MongoDB database.`);
  } catch (error) {
    console.error("MongoDB update failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
};

updateDB();


