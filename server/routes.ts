import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { numbersDataSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get provider structure (all providers/countries/apps)
  app.get("/api/structure", async (_req, res) => {
    try {
      const structure = await storage.getStructure();
      res.json(structure);
    } catch (error) {
      console.error("Error getting structure:", error);
      res.status(500).json({ error: "Failed to get structure" });
    }
  });

  // Get numbers for specific provider/country/app (returns temp data if exists)
  app.get("/api/data/:provider/:country/:app", async (req, res) => {
    try {
      const { provider, country, app } = req.params;
      
      // Check for temp upload first
      const tempData = await storage.getTempUpload(provider, country, app);
      
      if (tempData) {
        // Return temp data with remaining time
        const remainingTime = 24 * 60 * 60 * 1000 - (Date.now() - tempData.timestamp);
        return res.json({ 
          numbers: tempData.numbers,
          isTemp: true,
          remainingTime
        });
      }
      
      // If no temp data, return 404 to trigger upload page
      return res.status(404).json({ error: "No pending upload" });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      // Return 400 for validation errors (including path traversal attempts)
      if (errorMessage.includes("invalid") || errorMessage.includes("traversal") || errorMessage.includes("escapes")) {
        return res.status(400).json({ error: errorMessage });
      }
      
      console.error("Error getting numbers:", error);
      res.status(500).json({ error: "Failed to get numbers" });
    }
  });

  // Upload/update numbers for provider/country/app
  const uploadSchema = z.object({
    provider: z.string().min(1),
    country: z.string().min(1),
    app: z.string().min(1),
    numbers: z.array(z.string().min(1)),
    source: z.enum(["system", "user"]).optional().default("user"),
  });

  app.post("/api/upload", async (req, res) => {
    try {
      const validatedData = uploadSchema.parse(req.body);
      const { provider, country, app, numbers, source } = validatedData;

      const newNumbers = await storage.addToTempUpload(provider, country, app, numbers, source);

      res.json({ 
        success: true, 
        message: `Added ${newNumbers.length} new numbers to ${source} ${provider}/${country}/${app}`,
        newCount: newNumbers.length,
        duplicateCount: numbers.length - newNumbers.length
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      // Return 400 for validation errors (including path traversal attempts)
      if (errorMessage.includes("invalid") || errorMessage.includes("traversal") || errorMessage.includes("escapes")) {
        return res.status(400).json({ error: errorMessage });
      }
      
      console.error("Error uploading data:", error);
      res.status(500).json({ error: "Failed to upload data" });
    }
  });

  // Add new combo (user or system)
  const addComboSchema = z.object({
    provider: z.string().min(1),
    country: z.string().min(1),
    app: z.string().min(1),
    source: z.enum(["system", "user"]),
  });

  app.post("/api/manage/add-combo", async (req, res) => {
    try {
      const validatedData = addComboSchema.parse(req.body);
      const { provider, country, app, source } = validatedData;

      await storage.addCombo(provider, country, app, source);

      res.json({ 
        success: true, 
        message: `Added ${source} combo: ${provider}/${country}/${app}`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      if (errorMessage.includes("invalid") || errorMessage.includes("traversal") || errorMessage.includes("escapes")) {
        return res.status(400).json({ error: errorMessage });
      }
      
      console.error("Error adding combo:", error);
      res.status(500).json({ error: "Failed to add combo" });
    }
  });

  // Get structure by source
  app.get("/api/structure/by-source", async (_req, res) => {
    try {
      const structure = await storage.getStructureBySource();
      res.json(structure);
    } catch (error) {
      console.error("Error getting structure by source:", error);
      res.status(500).json({ error: "Failed to get structure" });
    }
  });

  // Admin: Get config
  app.get("/api/admin/config", async (_req, res) => {
    try {
      const config = await storage.getConfig();
      res.json(config);
    } catch (error) {
      console.error("Error getting config:", error);
      res.status(500).json({ error: "Failed to get config" });
    }
  });

  // Admin: Update config
  app.post("/api/admin/config", async (req, res) => {
    try {
      const configSchema = z.object({
        mergeTimeHours: z.number().min(1),
      });
      
      const validatedData = configSchema.parse(req.body);
      await storage.updateConfig(validatedData);

      res.json({ success: true, message: "Config updated successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid config data", details: error.errors });
      }
      
      console.error("Error updating config:", error);
      res.status(500).json({ error: "Failed to update config" });
    }
  });

  // Admin: Merge all temp
  app.post("/api/admin/merge-all", async (_req, res) => {
    try {
      await storage.mergeAllTemp();
      res.json({ success: true, message: "All temporary data merged successfully" });
    } catch (error) {
      console.error("Error merging all temp:", error);
      res.status(500).json({ error: "Failed to merge temporary data" });
    }
  });

  // Admin: Delete all databases
  app.delete("/api/admin/delete-all", async (_req, res) => {
    try {
      await storage.deleteAllDatabases();
      res.json({ success: true, message: "All databases deleted successfully" });
    } catch (error) {
      console.error("Error deleting databases:", error);
      res.status(500).json({ error: "Failed to delete databases" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
