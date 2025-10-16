import { type ProviderStructure, type NumbersData, type TempUpload, type Metadata, type Config } from "@shared/schema";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "..", "data");
const TEMP_DIR = path.join(__dirname, "..", "temp");
const METADATA_DIR = path.join(__dirname, "..", "metadata");
const CONFIG_FILE = path.join(__dirname, "..", "config.json");

// Validate path segment to prevent directory traversal
function validatePathSegment(segment: string): string {
  // Only allow alphanumeric, hyphens, underscores, and spaces
  const validPattern = /^[a-zA-Z0-9\-_ ]+$/;

  if (!segment || segment.length === 0) {
    throw new Error("Path segment cannot be empty");
  }

  if (segment.length > 100) {
    throw new Error("Path segment too long");
  }

  if (!validPattern.test(segment)) {
    throw new Error("Path segment contains invalid characters");
  }

  // Check for path traversal attempts
  if (segment.includes("..") || segment.includes("/") || segment.includes("\\")) {
    throw new Error("Path traversal detected");
  }

  return segment;
}

// Ensure resolved path is within DATA_DIR
function ensureWithinDataDir(targetPath: string): string {
  const resolved = path.resolve(targetPath);
  const dataDir = path.resolve(DATA_DIR);

  if (!resolved.startsWith(dataDir + path.sep) && resolved !== dataDir) {
    throw new Error("Path escapes data directory");
  }

  return resolved;
}

export interface IStorage {
  getStructure(): Promise<ProviderStructure>;
  getNumbers(provider: string, country: string, app: string): Promise<NumbersData | null>;
  saveNumbers(provider: string, country: string, app: string, numbers: string[]): Promise<void>;
  getTempUpload(provider: string, country: string, app: string): Promise<TempUpload | null>;
  addToTempUpload(provider: string, country: string, app: string, numbers: string[], source?: "system" | "user"): Promise<string[]>;
  checkAndMergeExpired(): Promise<void>;
  addCombo(provider: string, country: string, app: string, source: "system" | "user"): Promise<void>;
  getMetadata(provider: string, country: string, app: string): Promise<Metadata | null>;
  getConfig(): Promise<Config>;
  updateConfig(config: Partial<Config>): Promise<void>;
  mergeAllTemp(): Promise<void>;
  deleteAllDatabases(): Promise<void>;
  getStructureBySource(): Promise<{ system: ProviderStructure; user: ProviderStructure }>;
}

export class FileStorage implements IStorage {
  constructor() {
    this.ensureDataDir();
  }

  private async ensureDataDir() {
    try {
      await fs.access(DATA_DIR);
    } catch {
      await fs.mkdir(DATA_DIR, { recursive: true });
    }
    try {
      await fs.access(TEMP_DIR);
    } catch {
      await fs.mkdir(TEMP_DIR, { recursive: true });
    }
    try {
      await fs.access(METADATA_DIR);
    } catch {
      await fs.mkdir(METADATA_DIR, { recursive: true });
    }
  }

  async getStructure(): Promise<ProviderStructure> {
    const structure: ProviderStructure = {};

    try {
      await fs.access(DATA_DIR);
    } catch {
      return structure;
    }

    const providers = await fs.readdir(DATA_DIR);

    for (const provider of providers) {
      const providerPath = path.join(DATA_DIR, provider);
      const stats = await fs.stat(providerPath);

      if (stats.isDirectory()) {
        structure[provider] = {};
        const countries = await fs.readdir(providerPath);

        for (const country of countries) {
          const countryPath = path.join(providerPath, country);
          const countryStats = await fs.stat(countryPath);

          if (countryStats.isDirectory()) {
            structure[provider][country] = [];
            const apps = await fs.readdir(countryPath);

            for (const appFile of apps) {
              if (appFile.endsWith(".json")) {
                structure[provider][country].push(appFile.replace(".json", ""));
              }
            }
          }
        }
      }
    }

    return structure;
  }

  async getNumbers(provider: string, country: string, app: string): Promise<NumbersData | null> {
    // Validate all path segments
    const validProvider = validatePathSegment(provider);
    const validCountry = validatePathSegment(country);
    const validApp = validatePathSegment(app);

    const filePath = path.join(DATA_DIR, validProvider, validCountry, `${validApp}.json`);

    // Ensure path is within DATA_DIR
    ensureWithinDataDir(filePath);

    try {
      const content = await fs.readFile(filePath, "utf-8");
      const parsed = JSON.parse(content);

      // Validate against schema
      if (!parsed.numbers || !Array.isArray(parsed.numbers)) {
        throw new Error("Invalid data format");
      }

      return parsed;
    } catch {
      return null;
    }
  }

  async saveNumbers(provider: string, country: string, app: string, numbers: string[]): Promise<void> {
    // Validate all path segments
    const validProvider = validatePathSegment(provider);
    const validCountry = validatePathSegment(country);
    const validApp = validatePathSegment(app);

    const dirPath = path.join(DATA_DIR, validProvider, validCountry);
    const filePath = path.join(dirPath, `${validApp}.json`);

    // Ensure paths are within DATA_DIR
    ensureWithinDataDir(dirPath);
    ensureWithinDataDir(filePath);

    await fs.mkdir(dirPath, { recursive: true });

    const data: NumbersData = { numbers };
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  }

  async getTempUpload(provider: string, country: string, app: string): Promise<TempUpload | null> {
    const validProvider = validatePathSegment(provider);
    const validCountry = validatePathSegment(country);
    const validApp = validatePathSegment(app);

    const filePath = path.join(TEMP_DIR, `${validProvider}_${validCountry}_${validApp}.json`);

    try {
      const content = await fs.readFile(filePath, "utf-8");
      const parsed = JSON.parse(content);
      return parsed;
    } catch {
      return null;
    }
  }

  async addToTempUpload(provider: string, country: string, app: string, numbers: string[], source: "system" | "user" = "user"): Promise<string[]> {
    const validProvider = validatePathSegment(provider);
    const validCountry = validatePathSegment(country);
    const validApp = validatePathSegment(app);

    const filePath = path.join(TEMP_DIR, `${validProvider}_${validCountry}_${validApp}.json`);

    // Get main database numbers
    const mainData = await this.getNumbers(provider, country, app);
    const mainNumbers = new Set(mainData?.numbers || []);

    // Get existing temp data
    const existingTemp = await this.getTempUpload(provider, country, app);
    const existingNumbers = new Set(existingTemp?.numbers || []);

    // Filter out duplicates (from both main and temp)
    const newNumbers = numbers.filter(num => !mainNumbers.has(num) && !existingNumbers.has(num));

    if (newNumbers.length > 0) {
      const tempData: TempUpload = {
        numbers: [...(existingTemp?.numbers || []), ...newNumbers],
        timestamp: existingTemp?.timestamp || Date.now(),
        source: source // Store the source
      };

      await fs.writeFile(filePath, JSON.stringify(tempData, null, 2), "utf-8");
    }

    // Return only the new numbers added
    return newNumbers;
  }

  async checkAndMergeExpired(): Promise<void> {
    try {
      const config = await this.getConfig();
      const files = await fs.readdir(TEMP_DIR);
      const now = Date.now();
      const mergeTimeMs = config.mergeTimeHours * 60 * 60 * 1000;

      for (const file of files) {
        if (!file.endsWith('.json')) continue;

        const filePath = path.join(TEMP_DIR, file);
        const content = await fs.readFile(filePath, "utf-8");
        const tempData: TempUpload = JSON.parse(content);

        if (now - tempData.timestamp >= mergeTimeMs) {
          // Extract provider, country, app from filename
          const [provider, country, app] = file.replace('.json', '').split('_');

          // Get main database
          const mainData = await this.getNumbers(provider, country, app);
          const mainNumbers = mainData?.numbers || [];

          // Merge unique numbers
          const allNumbers = [...new Set([...mainNumbers, ...tempData.numbers])];

          // Save to main database
          await this.saveNumbers(provider, country, app, allNumbers);

          // Delete temp file
          await fs.unlink(filePath);
        }
      }
    } catch (error) {
      console.error("Error checking and merging expired uploads:", error);
    }
  }

  async addCombo(provider: string, country: string, app: string, source: "system" | "user"): Promise<void> {
    const validProvider = validatePathSegment(provider);
    const validCountry = validatePathSegment(country);
    const validApp = validatePathSegment(app);

    // Create the combo in data directory
    await this.saveNumbers(validProvider, validCountry, validApp, []);

    // Save metadata
    const metadataPath = path.join(METADATA_DIR, `${validProvider}_${validCountry}_${validApp}.json`);
    const metadata: Metadata = { source };
    await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2), "utf-8");
  }

  async getMetadata(provider: string, country: string, app: string): Promise<Metadata | null> {
    try {
      const validProvider = validatePathSegment(provider);
      const validCountry = validatePathSegment(country);
      const validApp = validatePathSegment(app);

      const metadataPath = path.join(METADATA_DIR, `${validProvider}_${validCountry}_${validApp}.json`);
      const content = await fs.readFile(metadataPath, "utf-8");
      return JSON.parse(content);
    } catch {
      return null;
    }
  }

  async getConfig(): Promise<Config> {
    try {
      const content = await fs.readFile(CONFIG_FILE, "utf-8");
      return JSON.parse(content);
    } catch {
      return { mergeTimeHours: 24 };
    }
  }

  async updateConfig(config: Partial<Config>): Promise<void> {
    const currentConfig = await this.getConfig();
    const newConfig = { ...currentConfig, ...config };
    await fs.writeFile(CONFIG_FILE, JSON.stringify(newConfig, null, 2), "utf-8");
  }

  async mergeAllTemp(): Promise<void> {
    try {
      const files = await fs.readdir(TEMP_DIR);

      for (const file of files) {
        if (!file.endsWith('.json')) continue;

        const filePath = path.join(TEMP_DIR, file);
        const content = await fs.readFile(filePath, "utf-8");
        const tempData: TempUpload = JSON.parse(content);

        // Extract provider, country, app from filename
        const [provider, country, app] = file.replace('.json', '').split('_');

        // Get main database
        const mainData = await this.getNumbers(provider, country, app);
        const mainNumbers = mainData?.numbers || [];

        // Merge unique numbers
        const allNumbers = [...new Set([...mainNumbers, ...tempData.numbers])];

        // Save to main database
        await this.saveNumbers(provider, country, app, allNumbers);

        // Delete temp file
        await fs.unlink(filePath);
      }
    } catch (error) {
      console.error("Error merging all temp uploads:", error);
      throw error;
    }
  }

  async deleteAllDatabases(): Promise<void> {
    try {
      // Delete all data
      await fs.rm(DATA_DIR, { recursive: true, force: true });
      await fs.mkdir(DATA_DIR, { recursive: true });

      // Delete all temp
      await fs.rm(TEMP_DIR, { recursive: true, force: true });
      await fs.mkdir(TEMP_DIR, { recursive: true });

      // Delete all metadata
      await fs.rm(METADATA_DIR, { recursive: true, force: true });
      await fs.mkdir(METADATA_DIR, { recursive: true });
    } catch (error) {
      console.error("Error deleting databases:", error);
      throw error;
    }
  }

  async getStructureBySource(): Promise<{ system: ProviderStructure; user: ProviderStructure }> {
    const fullStructure = await this.getStructure();
    const systemStructure: ProviderStructure = {};
    const userStructure: ProviderStructure = {};

    for (const [provider, countries] of Object.entries(fullStructure)) {
      for (const [country, apps] of Object.entries(countries)) {
        for (const app of apps) {
          const metadata = await this.getMetadata(provider, country, app);
          const source = metadata?.source || "user";

          if (source === "system") {
            if (!systemStructure[provider]) systemStructure[provider] = {};
            if (!systemStructure[provider][country]) systemStructure[provider][country] = [];
            systemStructure[provider][country].push(app);
          } else {
            if (!userStructure[provider]) userStructure[provider] = {};
            if (!userStructure[provider][country]) userStructure[provider][country] = [];
            userStructure[provider][country].push(app);
          }
        }
      }
    }

    return { system: systemStructure, user: userStructure };
  }
}

export const storage = new FileStorage();