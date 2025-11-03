#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { TiddlyWikiManager } from "./tiddlywiki-manager.js";

const server = new Server(
  {
    name: "tiddlywiki-mcp-server",
    version: "1.0.0",
  }
);

const wikiManager = new TiddlyWikiManager();

const CreateWikiSchema = z.object({
  name: z.string().describe("Name of the wiki"),
  path: z.string().describe("Path where the wiki should be created"),
  edition: z.string().optional().describe("TiddlyWiki edition (default: empty)"),
});

const CreateTiddlerSchema = z.object({
  wikiPath: z.string().describe("Path to the wiki"),
  title: z.string().describe("Title of the tiddler"),
  text: z.string().describe("Content of the tiddler"),
  tags: z.array(z.string()).optional().describe("Tags for the tiddler"),
  fields: z.record(z.string()).optional().describe("Additional fields"),
});

const ReadTiddlerSchema = z.object({
  wikiPath: z.string().describe("Path to the wiki"),
  title: z.string().describe("Title of the tiddler to read"),
});

const UpdateTiddlerSchema = z.object({
  wikiPath: z.string().describe("Path to the wiki"),
  title: z.string().describe("Title of the tiddler"),
  text: z.string().optional().describe("New content of the tiddler"),
  tags: z.array(z.string()).optional().describe("New tags for the tiddler"),
  fields: z.record(z.string()).optional().describe("Additional fields to update"),
});

const DeleteTiddlerSchema = z.object({
  wikiPath: z.string().describe("Path to the wiki"),
  title: z.string().describe("Title of the tiddler to delete"),
});

const ListTiddlersSchema = z.object({
  wikiPath: z.string().describe("Path to the wiki"),
  filter: z.string().optional().describe("TiddlyWiki filter expression"),
});

const ExportWikiSchema = z.object({
  wikiPath: z.string().describe("Path to the wiki"),
  outputPath: z.string().describe("Output path for the exported file"),
  format: z.enum(["html", "json"]).describe("Export format"),
});

const InstallPluginSchema = z.object({
  wikiPath: z.string().describe("Path to the wiki"),
  pluginName: z.string().describe("Name of the plugin to install"),
});

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "create_wiki",
        description: "Create a new TiddlyWiki",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Name of the wiki" },
            path: { type: "string", description: "Path where the wiki should be created" },
            edition: { type: "string", description: "TiddlyWiki edition (default: empty)" }
          },
          required: ["name", "path"]
        },
      },
      {
        name: "create_tiddler",
        description: "Create a new tiddler in a wiki",
        inputSchema: {
          type: "object",
          properties: {
            wikiPath: { type: "string", description: "Path to the wiki" },
            title: { type: "string", description: "Title of the tiddler" },
            text: { type: "string", description: "Content of the tiddler" },
            tags: { type: "array", items: { type: "string" }, description: "Tags for the tiddler" },
            fields: { type: "object", additionalProperties: { type: "string" }, description: "Additional fields" }
          },
          required: ["wikiPath", "title", "text"]
        },
      },
      {
        name: "read_tiddler",
        description: "Read a tiddler from a wiki",
        inputSchema: {
          type: "object",
          properties: {
            wikiPath: { type: "string", description: "Path to the wiki" },
            title: { type: "string", description: "Title of the tiddler to read" }
          },
          required: ["wikiPath", "title"]
        },
      },
      {
        name: "update_tiddler",
        description: "Update an existing tiddler",
        inputSchema: {
          type: "object",
          properties: {
            wikiPath: { type: "string", description: "Path to the wiki" },
            title: { type: "string", description: "Title of the tiddler" },
            text: { type: "string", description: "New content of the tiddler" },
            tags: { type: "array", items: { type: "string" }, description: "New tags for the tiddler" },
            fields: { type: "object", additionalProperties: { type: "string" }, description: "Additional fields to update" }
          },
          required: ["wikiPath", "title"]
        },
      },
      {
        name: "delete_tiddler",
        description: "Delete a tiddler from a wiki",
        inputSchema: {
          type: "object",
          properties: {
            wikiPath: { type: "string", description: "Path to the wiki" },
            title: { type: "string", description: "Title of the tiddler to delete" }
          },
          required: ["wikiPath", "title"]
        },
      },
      {
        name: "list_tiddlers",
        description: "List tiddlers in a wiki with optional filtering",
        inputSchema: {
          type: "object",
          properties: {
            wikiPath: { type: "string", description: "Path to the wiki" },
            filter: { type: "string", description: "TiddlyWiki filter expression" }
          },
          required: ["wikiPath"]
        },
      },
      {
        name: "export_wiki",
        description: "Export a wiki to HTML or JSON format",
        inputSchema: {
          type: "object",
          properties: {
            wikiPath: { type: "string", description: "Path to the wiki" },
            outputPath: { type: "string", description: "Output path for the exported file" },
            format: { type: "string", enum: ["html", "json"], description: "Export format" }
          },
          required: ["wikiPath", "outputPath", "format"]
        },
      },
      {
        name: "install_plugin",
        description: "Install a plugin in a wiki",
        inputSchema: {
          type: "object",
          properties: {
            wikiPath: { type: "string", description: "Path to the wiki" },
            pluginName: { type: "string", description: "Name of the plugin to install" }
          },
          required: ["wikiPath", "pluginName"]
        },
      },
    ] satisfies Tool[],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "create_wiki": {
        const { name: wikiName, path, edition } = CreateWikiSchema.parse(args);
        const result = await wikiManager.createWiki(wikiName, path, edition);
        return { content: [{ type: "text", text: result }] };
      }

      case "create_tiddler": {
        const { wikiPath, title, text, tags, fields } = CreateTiddlerSchema.parse(args);
        const result = await wikiManager.createTiddler(wikiPath, { title, text, tags, fields });
        return { content: [{ type: "text", text: result }] };
      }

      case "read_tiddler": {
        const { wikiPath, title } = ReadTiddlerSchema.parse(args);
        const result = await wikiManager.readTiddler(wikiPath, title);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "update_tiddler": {
        const { wikiPath, title, text, tags, fields } = UpdateTiddlerSchema.parse(args);
        const result = await wikiManager.updateTiddler(wikiPath, { title, text, tags, fields });
        return { content: [{ type: "text", text: result }] };
      }

      case "delete_tiddler": {
        const { wikiPath, title } = DeleteTiddlerSchema.parse(args);
        const result = await wikiManager.deleteTiddler(wikiPath, title);
        return { content: [{ type: "text", text: result }] };
      }

      case "list_tiddlers": {
        const { wikiPath, filter } = ListTiddlersSchema.parse(args);
        const result = await wikiManager.listTiddlers(wikiPath, filter);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "export_wiki": {
        const { wikiPath, outputPath, format } = ExportWikiSchema.parse(args);
        const result = await wikiManager.exportWiki(wikiPath, outputPath, format);
        return { content: [{ type: "text", text: result }] };
      }

      case "install_plugin": {
        const { wikiPath, pluginName } = InstallPluginSchema.parse(args);
        const result = await wikiManager.installPlugin(wikiPath, pluginName);
        return { content: [{ type: "text", text: result }] };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: "text", text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
});

async function runServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("TiddlyWiki MCP server running on stdio");
}

runServer().catch((error) => {
  console.error("Fatal error running server:", error);
  process.exit(1);
});