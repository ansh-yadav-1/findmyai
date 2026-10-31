import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";
import User from "./models/user.model.js";
import Collection from "./models/collection.model.js";
import Tool from "./models/tool.model.js";

const runTests = async () => {
  console.log("--- Starting Backend Authentication & Collections Verification ---");

  await connectDB();

  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}/api`;
  console.log(`Test server running at ${baseUrl}`);

  const testUser1Email = `test_user1_${Date.now()}@example.com`;
  const testUser2Email = `test_user2_${Date.now()}@example.com`;
  const testPassword = "Password123!";

  let user1Token = "";
  let user1Id = "";
  let user2Token = "";
  let createdCollectionId = "";
  let sampleToolId = "";

  const results = [];

  const record = (name, passed, details = "") => {
    results.push({ name, passed, details });
    console.log(`${passed ? "✓ PASS" : "✗ FAIL"}: ${name} ${details ? `(${details})` : ""}`);
  };

  try {
    // 1. Fetch sample tool from database
    const sampleTool = await Tool.findOne();
    if (sampleTool) {
      sampleToolId = sampleTool._id.toString();
      record("Found sample tool in database", true, `Tool: ${sampleTool.name} (${sampleToolId})`);
    } else {
      record("Found sample tool in database", false, "No tools in database");
    }

    // 2. Register User 1
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User One",
        email: testUser1Email,
        password: testPassword,
      }),
    });
    const regData = await regRes.json();
    user1Token = regData.token;
    user1Id = regData.user?.id;
    record("Registration of User 1", regRes.status === 201 && !!user1Token && regData.user?.email === testUser1Email, `Status: ${regRes.status}`);

    // 3. Duplicate registration rejection
    const dupRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Duplicate User",
        email: testUser1Email,
        password: testPassword,
      }),
    });
    record("Duplicate registration rejected", dupRes.status === 409, `Status: ${dupRes.status}`);

    // 4. Invalid email format rejected
    const badEmailRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Bad Email",
        email: "not-an-email",
        password: testPassword,
      }),
    });
    record("Invalid email rejected", badEmailRes.status === 400, `Status: ${badEmailRes.status}`);

    // 5. Short password rejected
    const shortPassRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Short Pass",
        email: `short_${Date.now()}@example.com`,
        password: "123",
      }),
    });
    record("Short password rejected", shortPassRes.status === 400, `Status: ${shortPassRes.status}`);

    // 6. Login with correct credentials
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testUser1Email,
        password: testPassword,
      }),
    });
    const loginData = await loginRes.json();
    record("Login with valid credentials", loginRes.status === 200 && !!loginData.token, `Status: ${loginRes.status}`);

    // 7. Login with incorrect password rejected
    const badLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testUser1Email,
        password: "WrongPassword123!",
      }),
    });
    record("Incorrect password rejected", badLoginRes.status === 401, `Status: ${badLoginRes.status}`);

    // 8. Auth profile /me
    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const meData = await meRes.json();
    record("Fetch auth profile /me", meRes.status === 200 && meData.user?.email === testUser1Email, `Status: ${meRes.status}`);

    // 9. Unauthenticated collection request rejected
    const unauthColRes = await fetch(`${baseUrl}/collections`);
    record("Unauthenticated collection access rejected (401)", unauthColRes.status === 401, `Status: ${unauthColRes.status}`);

    // 10. Authenticated collection creation
    const createColRes = await fetch(`${baseUrl}/collections`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        name: "Productivity AI Suite",
        description: "Tools for daily productivity and writing",
      }),
    });
    const createColData = await createColRes.json();
    createdCollectionId = createColData.data?._id;
    record("Authenticated collection creation", createColRes.status === 201 && !!createdCollectionId, `Collection ID: ${createdCollectionId}`);

    // 11. Fetch current user's collections
    const getColsRes = await fetch(`${baseUrl}/collections`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const getColsData = await getColsRes.json();
    record("Fetch user collections", getColsRes.status === 200 && Array.isArray(getColsData.data) && getColsData.data.length > 0, `Count: ${getColsData.count}`);

    // 12. Fetch single collection by ID
    const getSingleColRes = await fetch(`${baseUrl}/collections/${createdCollectionId}`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const getSingleColData = await getSingleColRes.json();
    record("Fetch single collection by ID", getSingleColRes.status === 200 && getSingleColData.data?.name === "Productivity AI Suite", `Status: ${getSingleColRes.status}`);

    // 13. Add tool to collection
    const addToolRes = await fetch(`${baseUrl}/collections/${createdCollectionId}/tools`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({ toolId: sampleToolId }),
    });
    const addToolData = await addToolRes.json();
    record("Add tool to collection", addToolRes.status === 200 && addToolData.data?.tools?.some(t => (t._id || t).toString() === sampleToolId), `Status: ${addToolRes.status}`);

    // 14. Duplicate tool save prevention (409)
    const dupToolRes = await fetch(`${baseUrl}/collections/${createdCollectionId}/tools`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({ toolId: sampleToolId }),
    });
    record("Prevent duplicate tool in same collection (409)", dupToolRes.status === 409, `Status: ${dupToolRes.status}`);

    // 15. Cross-user collection authorization: Register User 2
    const reg2Res = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User Two",
        email: testUser2Email,
        password: testPassword,
      }),
    });
    const reg2Data = await reg2Res.json();
    user2Token = reg2Data.token;

    // User 2 attempts to fetch User 1's collection
    const crossGetRes = await fetch(`${baseUrl}/collections/${createdCollectionId}`, {
      headers: { Authorization: `Bearer ${user2Token}` },
    });
    record("Cross-user collection read blocked (404/denied)", crossGetRes.status === 404, `Status: ${crossGetRes.status}`);

    // User 2 attempts to add tool to User 1's collection
    const crossAddRes = await fetch(`${baseUrl}/collections/${createdCollectionId}/tools`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user2Token}`,
      },
      body: JSON.stringify({ toolId: sampleToolId }),
    });
    record("Cross-user tool addition blocked (404/denied)", crossAddRes.status === 404, `Status: ${crossAddRes.status}`);

    // User 2 attempts to delete User 1's collection
    const crossDeleteRes = await fetch(`${baseUrl}/collections/${createdCollectionId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${user2Token}` },
    });
    record("Cross-user collection deletion blocked (404/denied)", crossDeleteRes.status === 404, `Status: ${crossDeleteRes.status}`);

    // 16. Update collection name and description
    const updateColRes = await fetch(`${baseUrl}/collections/${createdCollectionId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        name: "Updated Productivity Suite",
        description: "Updated description for productivity tools",
      }),
    });
    const updateColData = await updateColRes.json();
    record("Update collection details", updateColRes.status === 200 && updateColData.data?.name === "Updated Productivity Suite", `Updated Name: ${updateColData.data?.name}`);

    // 17. Remove tool from collection
    const removeToolRes = await fetch(`${baseUrl}/collections/${createdCollectionId}/tools/${sampleToolId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    record("Remove tool from collection", removeToolRes.status === 200, `Status: ${removeToolRes.status}`);

    // 18. Delete collection
    const deleteColRes = await fetch(`${baseUrl}/collections/${createdCollectionId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    record("Delete collection", deleteColRes.status === 200, `Status: ${deleteColRes.status}`);

    // 19. Backwards compatibility check: /api/collection alias
    const aliasColRes = await fetch(`${baseUrl}/collection`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    record("Backwards compatibility /api/collection alias works", aliasColRes.status === 200, `Status: ${aliasColRes.status}`);

  } finally {
    // Cleanup test users and test collections
    try {
      if (testUser1Email) await User.deleteOne({ email: testUser1Email });
      if (testUser2Email) await User.deleteOne({ email: testUser2Email });
      if (createdCollectionId) await Collection.deleteOne({ _id: createdCollectionId });
    } catch (e) {
      console.error("Cleanup error:", e.message);
    }

    server.close();
    await mongoose.disconnect();
  }

  const allPassed = results.every(r => r.passed);
  console.log(`\nTest Summary: ${results.filter(r => r.passed).length}/${results.length} tests passed.`);
  if (!allPassed) {
    process.exit(1);
  }
};

runTests().catch(err => {
  console.error("Test runner error:", err);
  process.exit(1);
});
