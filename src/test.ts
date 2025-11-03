#!/usr/bin/env node

import { TiddlyWikiManager } from "./tiddlywiki-manager.js";
import * as path from "path";
import * as fs from "fs-extra";

async function testTiddlyWikiManager() {
  const manager = new TiddlyWikiManager();
  const testWikiPath = path.join(process.cwd(), "test-wiki");

  try {
    console.log("🧪 Testing TiddlyWiki MCP Server...\n");

    // Clean up any existing test wiki
    if (await fs.pathExists(testWikiPath)) {
      await fs.remove(testWikiPath);
    }

    // Test 1: Create a wiki
    console.log("1. Creating test wiki...");
    const createResult = await manager.createWiki("Test Wiki", testWikiPath);
    console.log("✅", createResult);

    // Test 2: Create a tiddler
    console.log("\n2. Creating a tiddler...");
    const tiddlerResult = await manager.createTiddler(testWikiPath, {
      title: "Welcome",
      text: "Welcome to my test wiki! This is the first tiddler.",
      tags: ["welcome", "test"],
      fields: { author: "MCP Server" }
    });
    console.log("✅", tiddlerResult);

    // Test 3: Read the tiddler
    console.log("\n3. Reading the tiddler...");
    const readResult = await manager.readTiddler(testWikiPath, "Welcome");
    console.log("✅ Tiddler content:", JSON.stringify(readResult, null, 2));

    // Test 4: Create another tiddler
    console.log("\n4. Creating another tiddler...");
    await manager.createTiddler(testWikiPath, {
      title: "Project Notes",
      text: "These are my project notes.\n\n* Item 1\n* Item 2\n* Item 3",
      tags: ["project", "notes"],
    });
    console.log("✅ Second tiddler created");

    // Test 5: List tiddlers
    console.log("\n5. Listing all tiddlers...");
    const listResult = await manager.listTiddlers(testWikiPath);
    console.log("✅ Tiddlers found:", listResult);

    // Test 6: Update a tiddler
    console.log("\n6. Updating the welcome tiddler...");
    const updateResult = await manager.updateTiddler(testWikiPath, {
      title: "Welcome",
      text: "Welcome to my test wiki! This content has been updated.",
      tags: ["welcome", "test", "updated"]
    });
    console.log("✅", updateResult);

    // Test 7: Export wiki to HTML
    console.log("\n7. Exporting wiki to HTML...");
    const exportPath = path.join(process.cwd(), "test-export.html");
    const exportResult = await manager.exportWiki(testWikiPath, exportPath, "html");
    console.log("✅", exportResult);

    // Test 8: Install a plugin
    console.log("\n8. Installing a plugin...");
    const pluginResult = await manager.installPlugin(testWikiPath, "$:/plugins/tiddlywiki/markdown");
    console.log("✅", pluginResult);

    // Test 9: Delete a tiddler
    console.log("\n9. Deleting the project notes tiddler...");
    const deleteResult = await manager.deleteTiddler(testWikiPath, "Project Notes");
    console.log("✅", deleteResult);

    // Test 10: List tiddlers again
    console.log("\n10. Listing tiddlers after deletion...");
    const finalList = await manager.listTiddlers(testWikiPath);
    console.log("✅ Remaining tiddlers:", finalList);

    console.log("\n🎉 All tests passed successfully!");

    // Cleanup
    console.log("\n🧹 Cleaning up test files...");
    await fs.remove(testWikiPath);
    if (await fs.pathExists(exportPath)) {
      await fs.remove(exportPath);
    }
    console.log("✅ Cleanup complete");

  } catch (error) {
    console.error("❌ Test failed:", error);
    process.exit(1);
  }
}

testTiddlyWikiManager();