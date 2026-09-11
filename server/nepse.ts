/**
 * NEPSE Data Integration Service
 * Fetches stock data from nepse-data-api Python library via subprocess
 */

import { spawn } from "child_process";
import path from "path";

// Cache for company list to avoid repeated API calls
let companyCacheTime = 0;
let companyCache: any[] = [];
const COMPANY_CACHE_TTL = 3600000; // 1 hour

type NepseSource = "nepse-data-api" | "stable-fallback";
let lastCompanySource: NepseSource = "stable-fallback";
let lastPriceSource: NepseSource = "stable-fallback";
let lastLiveSuccessAt: number | null = null;
let lastFallbackAt: number | null = null;
let lastFallbackReason: string | null = null;

export function getNepseDataStatus() {
  const source = lastCompanySource === "nepse-data-api" && lastPriceSource === "nepse-data-api"
    ? "nepse-data-api"
    : "stable-fallback";
  return {
    source,
    liveQuotes: lastPriceSource === "nepse-data-api",
    liveCompanyList: lastCompanySource === "nepse-data-api",
    lastLiveSuccessAt: lastLiveSuccessAt ? new Date(lastLiveSuccessAt).toISOString() : null,
    lastFallbackAt: lastFallbackAt ? new Date(lastFallbackAt).toISOString() : null,
    lastFallbackReason,
    message: source === "nepse-data-api"
      ? "Live NEPSE company and quote data is available; historical candles remain separately labeled by the signal engine."
      : "Fallback data is active. Do not treat recommendations as live-market evidence until the source status reports live NEPSE data.",
  } as const;
}

function markLive(kind: "company" | "price") {
  if (kind === "company") lastCompanySource = "nepse-data-api";
  else lastPriceSource = "nepse-data-api";
  lastLiveSuccessAt = Date.now();
}

function markFallback(kind: "company" | "price", reason: unknown) {
  if (kind === "company") lastCompanySource = "stable-fallback";
  else lastPriceSource = "stable-fallback";
  lastFallbackAt = Date.now();
  lastFallbackReason = reason instanceof Error ? reason.message.slice(0, 240) : String(reason).slice(0, 240);
}

/**
 * Execute Python script to fetch NEPSE data
 */
function executePythonScript(script: string, args: string[] = []): Promise<string> {
  return new Promise((resolve, reject) => {
    const python = spawn("python3", ["-c", script, ...args]);

    let stdout = "";
    let stderr = "";

    python.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    python.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    python.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Python script failed: ${stderr}`));
      } else {
        resolve(stdout);
      }
    });
  });
}

/**
 * Get list of all NEPSE companies
 */
export async function getNepseCompanies(): Promise<any[]> {
  // Check cache
  if (companyCacheTime > 0 && Date.now() - companyCacheTime < COMPANY_CACHE_TTL) {
    return companyCache;
  }

  const pythonScript = `
import json
from nepse_data_api import Nepse

nepse = Nepse()
companies = nepse.get_company_list()
print(json.dumps(companies))
`;

  try {
    const result = await executePythonScript(pythonScript);
    const companies = JSON.parse(result);
    companyCacheTime = Date.now();
    companyCache = companies;
    markLive("company");
    return companies;
  } catch (error) {
    markFallback("company", error);
    console.error("[NEPSE] Failed to fetch companies, using mock data:", error);
    const { mockCompanies } = await import("./mockData");
    return mockCompanies;
  }
}

/**
 * Get today's price data for all stocks
 */
export async function getTodaysPrices(): Promise<any[]> {
  const pythonScript = `
import json
from nepse_data_api import Nepse

nepse = Nepse()
prices = nepse.get_price_volume()
print(json.dumps(prices))
`;

  try {
    const result = await executePythonScript(pythonScript);
    const prices = JSON.parse(result);
    markLive("price");
    return prices;
  } catch (error) {
    markFallback("price", error);
    console.error("[NEPSE] Failed to fetch today's prices, using mock data:", error);
    const { mockPrices } = await import("./mockData");
    return mockPrices;
  }
}

/**
 * Get top gainers
 */
export async function getTopGainers(count: number = 10): Promise<any[]> {
  const pythonScript = `
import json
from nepse_data_api import Nepse

nepse = Nepse()
gainers = nepse.get_top_gainers()
print(json.dumps(gainers[:${count}]))
`;

  try {
    const result = await executePythonScript(pythonScript);
    const gainers = JSON.parse(result);
    return gainers;
  } catch (error) {
    console.error("[NEPSE] Failed to fetch top gainers, using mock data:", error);
    const { mockTopGainers } = await import("./mockData");
    return mockTopGainers.slice(0, count);
  }
}

/**
 * Get top losers
 */
export async function getTopLosers(count: number = 10): Promise<any[]> {
  const pythonScript = `
import json
from nepse_data_api import Nepse

nepse = Nepse()
losers = nepse.get_top_losers()
print(json.dumps(losers[:${count}]))
`;

  try {
    const result = await executePythonScript(pythonScript);
    const losers = JSON.parse(result);
    return losers;
  } catch (error) {
    console.error("[NEPSE] Failed to fetch top losers, using mock data:", error);
    const { mockTopLosers } = await import("./mockData");
    return mockTopLosers.slice(0, count);
  }
}

/**
 * Search companies by symbol or name
 */
export async function searchCompanies(query: string): Promise<any[]> {
  const companies = await getNepseCompanies();
  const lowerQuery = query.toLowerCase();

  return companies.filter(
    (c) =>
      c.symbol?.toLowerCase().includes(lowerQuery) ||
      c.companyName?.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get market summary
 */
export async function getMarketSummary(): Promise<any> {
  const pythonScript = `
import json
from nepse_data_api import Nepse

nepse = Nepse()
summary = nepse.get_market_summary()
print(json.dumps(summary))
`;

  try {
    const result = await executePythonScript(pythonScript);
    const summary = JSON.parse(result);
    return summary;
  } catch (error) {
    console.error("[NEPSE] Failed to fetch market summary, using mock data:", error);
    const { mockMarketSummary } = await import("./mockData");
    return mockMarketSummary;
  }
}
