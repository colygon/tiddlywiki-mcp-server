import { spawn, exec } from "child_process";
import { promisify } from "util";
import * as path from "path";
import fs from "fs-extra";

const execAsync = promisify(exec);

export interface TiddlerData {
  title: string;
  text?: string;
  tags?: string[];
  fields?: Record<string, string>;
}

export class TiddlyWikiManager {
  private async runTiddlyWikiCommand(args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const tiddlywiki = spawn("tiddlywiki", args, {
        stdio: ["pipe", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";

      tiddlywiki.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      tiddlywiki.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      tiddlywiki.on("close", (code) => {
        if (code === 0) {
          resolve(stdout);
        } else {
          reject(new Error(`TiddlyWiki command failed with code ${code}: ${stderr}`));
        }
      });

      tiddlywiki.on("error", (error) => {
        reject(new Error(`Failed to start TiddlyWiki process: ${error.message}`));
      });
    });
  }

  async createWiki(name: string, wikiPath: string, edition?: string): Promise<string> {
    try {
      // Ensure the parent directory exists
      await fs.ensureDir(path.dirname(wikiPath));

      const args = [wikiPath];
      if (edition) {
        args.push("--init", edition);
      } else {
        args.push("--init");
      }

      await this.runTiddlyWikiCommand(args);

      return `Wiki '${name}' created successfully at ${wikiPath}`;
    } catch (error) {
      throw new Error(`Failed to create wiki: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async createTiddler(wikiPath: string, tiddler: TiddlerData): Promise<string> {
    try {
      // Ensure wiki exists
      if (!await fs.pathExists(path.join(wikiPath, "tiddlywiki.info"))) {
        throw new Error(`Wiki not found at ${wikiPath}`);
      }

      const tiddlerPath = path.join(wikiPath, "tiddlers", `${tiddler.title}.tid`);
      await fs.ensureDir(path.dirname(tiddlerPath));

      let content = `title: ${tiddler.title}\n`;

      if (tiddler.tags && tiddler.tags.length > 0) {
        content += `tags: ${tiddler.tags.join(" ")}\n`;
      }

      if (tiddler.fields) {
        for (const [key, value] of Object.entries(tiddler.fields)) {
          content += `${key}: ${value}\n`;
        }
      }

      content += `\n${tiddler.text || ""}`;

      await fs.writeFile(tiddlerPath, content);

      return `Tiddler '${tiddler.title}' created successfully`;
    } catch (error) {
      throw new Error(`Failed to create tiddler: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async readTiddler(wikiPath: string, title: string): Promise<TiddlerData | null> {
    try {
      const tiddlerPath = path.join(wikiPath, "tiddlers", `${title}.tid`);

      if (!await fs.pathExists(tiddlerPath)) {
        return null;
      }

      const content = await fs.readFile(tiddlerPath, "utf-8");
      const lines = content.split("\n");

      const tiddler: TiddlerData = { title };
      let textStart = 0;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.trim() === "") {
          textStart = i + 1;
          break;
        }

        const colonIndex = line.indexOf(":");
        if (colonIndex > 0) {
          const key = line.substring(0, colonIndex).trim();
          const value = line.substring(colonIndex + 1).trim();

          if (key === "tags") {
            tiddler.tags = value.split(" ").filter(tag => tag.length > 0);
          } else if (key === "title") {
            tiddler.title = value;
          } else {
            if (!tiddler.fields) tiddler.fields = {};
            tiddler.fields[key] = value;
          }
        }
      }

      tiddler.text = lines.slice(textStart).join("\n");

      return tiddler;
    } catch (error) {
      throw new Error(`Failed to read tiddler: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async updateTiddler(wikiPath: string, updates: Partial<TiddlerData> & { title: string }): Promise<string> {
    try {
      const existing = await this.readTiddler(wikiPath, updates.title);
      if (!existing) {
        throw new Error(`Tiddler '${updates.title}' not found`);
      }

      const updated: TiddlerData = {
        title: updates.title,
        text: updates.text !== undefined ? updates.text : existing.text,
        tags: updates.tags !== undefined ? updates.tags : existing.tags,
        fields: updates.fields !== undefined ? { ...existing.fields, ...updates.fields } : existing.fields,
      };

      await this.createTiddler(wikiPath, updated);

      return `Tiddler '${updates.title}' updated successfully`;
    } catch (error) {
      throw new Error(`Failed to update tiddler: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async deleteTiddler(wikiPath: string, title: string): Promise<string> {
    try {
      const tiddlerPath = path.join(wikiPath, "tiddlers", `${title}.tid`);

      if (!await fs.pathExists(tiddlerPath)) {
        throw new Error(`Tiddler '${title}' not found`);
      }

      await fs.remove(tiddlerPath);

      return `Tiddler '${title}' deleted successfully`;
    } catch (error) {
      throw new Error(`Failed to delete tiddler: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async listTiddlers(wikiPath: string, filter?: string): Promise<string[]> {
    try {
      if (!await fs.pathExists(path.join(wikiPath, "tiddlywiki.info"))) {
        throw new Error(`Wiki not found at ${wikiPath}`);
      }

      if (filter) {
        // Use TiddlyWiki's filter functionality
        const args = [wikiPath, "--output", ".", "--render", `"[${filter}]"`, "tiddlers.txt", "text/plain", "$:/core/templates/exporters/TidFile"];
        const result = await this.runTiddlyWikiCommand(args);
        return result.split("\n").filter(line => line.trim().length > 0);
      } else {
        // Simple file listing
        const tiddlersDir = path.join(wikiPath, "tiddlers");
        if (!await fs.pathExists(tiddlersDir)) {
          return [];
        }

        const files = await fs.readdir(tiddlersDir);
        return files
          .filter(file => file.endsWith(".tid"))
          .map(file => path.basename(file, ".tid"));
      }
    } catch (error) {
      throw new Error(`Failed to list tiddlers: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async exportWiki(wikiPath: string, outputPath: string, format: "html" | "json"): Promise<string> {
    try {
      if (!await fs.pathExists(path.join(wikiPath, "tiddlywiki.info"))) {
        throw new Error(`Wiki not found at ${wikiPath}`);
      }

      await fs.ensureDir(path.dirname(outputPath));

      if (format === "html") {
        const args = [wikiPath, "--output", path.dirname(outputPath), "--render", "[[$:/core/save/all]]", path.basename(outputPath), "text/plain"];
        await this.runTiddlyWikiCommand(args);
      } else if (format === "json") {
        const args = [wikiPath, "--output", path.dirname(outputPath), "--render", "[!is[system]]", path.basename(outputPath), "application/json", "$:/core/templates/exporters/JsonFile"];
        await this.runTiddlyWikiCommand(args);
      }

      return `Wiki exported to ${outputPath} in ${format} format`;
    } catch (error) {
      throw new Error(`Failed to export wiki: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async installPlugin(wikiPath: string, pluginName: string): Promise<string> {
    try {
      if (!await fs.pathExists(path.join(wikiPath, "tiddlywiki.info"))) {
        throw new Error(`Wiki not found at ${wikiPath}`);
      }

      // Read the tiddlywiki.info file
      const infoPath = path.join(wikiPath, "tiddlywiki.info");
      const info = await fs.readJson(infoPath);

      if (!info.plugins) {
        info.plugins = [];
      }

      if (!info.plugins.includes(pluginName)) {
        info.plugins.push(pluginName);
        await fs.writeJson(infoPath, info, { spaces: 2 });
      }

      return `Plugin '${pluginName}' installed successfully`;
    } catch (error) {
      throw new Error(`Failed to install plugin: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}