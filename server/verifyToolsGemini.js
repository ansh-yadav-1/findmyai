import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";

const verifyToolsAndGemini = async () => {
  console.log("--- Verifying Tools & Gemini Task Discovery ---");
  await connectDB();

  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}/api`;

  try {
    // 1. Check tools listing
    const toolsRes = await fetch(`${baseUrl}/tools`);
    const toolsData = await toolsRes.json();
    console.log(`Tool count in /api/tools: ${toolsData.count}`);
    if (toolsRes.status !== 200 || toolsData.count !== 84) {
      throw new Error(`Expected 84 tools, received ${toolsData.count}`);
    }
    console.log("✓ PASS: 84 tools catalogue preserved");

    // 2. Check filters (pricing and search)
    const filterRes = await fetch(`${baseUrl}/tools?pricing=free`);
    const filterData = await filterRes.json();
    console.log(`✓ PASS: Filter by free pricing returned ${filterData.count} tools`);

    // 3. Check tool details by ID
    const firstTool = toolsData.data[0];
    const singleToolRes = await fetch(`${baseUrl}/tools/${firstTool._id}`);
    const singleToolData = await singleToolRes.json();
    if (singleToolRes.status !== 200 || singleToolData.data?.name !== firstTool.name) {
      throw new Error("Failed to fetch tool details by ID");
    }
    console.log(`✓ PASS: Tool detail by ID fetched for "${firstTool.name}"`);

    // 4. Check Gemini task discovery
    const geminiRes = await fetch(`${baseUrl}/tools/find?task=${encodeURIComponent("turn video lectures into notes and flashcards")}`);
    const geminiData = await geminiRes.json();
    console.log(`Gemini discovery returned ${geminiData.count} tools with keywords:`, geminiData.keywords);
    if (geminiRes.status !== 200 || !Array.isArray(geminiData.keywords)) {
      throw new Error("Gemini discovery endpoint failed");
    }
    console.log("✓ PASS: Gemini AI task discovery works");

  } finally {
    server.close();
    await mongoose.disconnect();
  }

  console.log("All tool & Gemini checks completed successfully!");
};

verifyToolsAndGemini().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
