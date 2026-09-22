/**
 * Mock Data Service for Development
 * Provides realistic NEPSE stock data for testing when the live API is unavailable
 */

export const mockCompanies = [
  { id: 1, securityId: 1, symbol: "NABIL", companyName: "Nabil Bank Limited", sectorName: "Banking" },
  { id: 2, securityId: 2, symbol: "SCB", companyName: "Standard Chartered Bank Nepal", sectorName: "Banking" },
  { id: 3, securityId: 3, symbol: "EBL", companyName: "Everest Bank Limited", sectorName: "Banking" },
  { id: 4, securityId: 4, symbol: "HBL", companyName: "Himalayan Bank Limited", sectorName: "Banking" },
  { id: 5, securityId: 5, symbol: "KBL", companyName: "Kathmandu Bank Limited", sectorName: "Banking" },
  { id: 6, securityId: 6, symbol: "NBB", companyName: "Nepal Bangladesh Bank Limited", sectorName: "Banking" },
  { id: 7, securityId: 7, symbol: "SBL", companyName: "Siddhartha Bank Limited", sectorName: "Banking" },
  { id: 8, securityId: 8, symbol: "CBL", companyName: "Central Bank Limited", sectorName: "Banking" },
  { id: 9, securityId: 9, symbol: "IFIC", companyName: "IFIC Bank Limited", sectorName: "Banking" },
  { id: 10, securityId: 10, symbol: "MBL", companyName: "Machhapuchhare Bank Limited", sectorName: "Banking" },
  { id: 11, securityId: 11, symbol: "ADBL", companyName: "Agricultural Development Bank", sectorName: "Banking" },
  { id: 12, securityId: 12, symbol: "NLG", companyName: "Nepal Life Insurance Co. Ltd.", sectorName: "Insurance" },
  { id: 13, securityId: 13, symbol: "PIC", companyName: "Premier Insurance Company Ltd.", sectorName: "Insurance" },
  { id: 14, securityId: 14, symbol: "UIC", companyName: "United Insurance Company Ltd.", sectorName: "Insurance" },
  { id: 15, securityId: 15, symbol: "NIL", companyName: "Nepal Insurance Ltd.", sectorName: "Insurance" },
  { id: 16, securityId: 16, symbol: "NLIC", companyName: "National Life Insurance Co. Ltd.", sectorName: "Insurance" },
  { id: 17, securityId: 17, symbol: "SIC", companyName: "Sagarmatha Insurance Co. Ltd.", sectorName: "Insurance" },
  { id: 18, securityId: 18, symbol: "CHCL", companyName: "Chyame Hydropower Company Ltd.", sectorName: "Hydropower" },
  { id: 19, securityId: 19, symbol: "HPPL", companyName: "Himal Power Limited", sectorName: "Hydropower" },
  { id: 20, securityId: 20, symbol: "UPPER", companyName: "Upper Tamakoshi Hydropower Ltd.", sectorName: "Hydropower" },
];

export const mockPrices = [
  { symbol: "NABIL", lastTradedPrice: 1650, percentageChange: 2.5, volume: 125000, turnover: 2062500000 },
  { symbol: "SCB", lastTradedPrice: 680, percentageChange: 1.2, volume: 95000, turnover: 646000000 },
  { symbol: "EBL", lastTradedPrice: 595, percentageChange: -0.8, volume: 78000, turnover: 464100000 },
  { symbol: "HBL", lastTradedPrice: 485, percentageChange: 3.2, volume: 110000, turnover: 533500000 },
  { symbol: "KBL", lastTradedPrice: 325, percentageChange: -1.5, volume: 65000, turnover: 211250000 },
  { symbol: "NBB", lastTradedPrice: 285, percentageChange: 0.7, volume: 55000, turnover: 156750000 },
  { symbol: "SBL", lastTradedPrice: 420, percentageChange: 2.1, volume: 72000, turnover: 302400000 },
  { symbol: "CBL", lastTradedPrice: 310, percentageChange: -2.3, volume: 48000, turnover: 148800000 },
  { symbol: "IFIC", lastTradedPrice: 380, percentageChange: 1.8, volume: 62000, turnover: 235600000 },
  { symbol: "MBL", lastTradedPrice: 450, percentageChange: 0.4, volume: 58000, turnover: 261000000 },
];

export const mockTopGainers = [
  { symbol: "HBL", companyName: "Himalayan Bank Limited", percentageChange: 3.2, lastPrice: 48500, sectorName: "Banking" },
  { symbol: "NABIL", companyName: "Nabil Bank Limited", percentageChange: 2.5, lastPrice: 165000, sectorName: "Banking" },
  { symbol: "SBL", companyName: "Siddhartha Bank Limited", percentageChange: 2.1, lastPrice: 42000, sectorName: "Banking" },
  { symbol: "IFIC", companyName: "IFIC Bank Limited", percentageChange: 1.8, lastPrice: 38000, sectorName: "Banking" },
  { symbol: "SCB", companyName: "Standard Chartered Bank Nepal", percentageChange: 1.2, lastPrice: 68000, sectorName: "Banking" },
  { symbol: "NBB", companyName: "Nepal Bangladesh Bank Limited", percentageChange: 0.7, lastPrice: 28500, sectorName: "Banking" },
  { symbol: "MBL", companyName: "Machhapuchhare Bank Limited", percentageChange: 0.4, lastPrice: 45000, sectorName: "Banking" },
  { symbol: "ADBL", companyName: "Agricultural Development Bank", percentageChange: 0.2, lastPrice: 52000, sectorName: "Banking" },
  { symbol: "NLG", companyName: "Nepal Life Insurance Co. Ltd.", percentageChange: 0.1, lastPrice: 1850, sectorName: "Insurance" },
  { symbol: "PIC", companyName: "Premier Insurance Company Ltd.", percentageChange: 0.05, lastPrice: 1620, sectorName: "Insurance" },
];

export const mockTopLosers = [
  { symbol: "CBL", companyName: "Central Bank Limited", percentageChange: -2.3, lastPrice: 31000, sectorName: "Banking" },
  { symbol: "KBL", companyName: "Kathmandu Bank Limited", percentageChange: -1.5, lastPrice: 32500, sectorName: "Banking" },
  { symbol: "EBL", companyName: "Everest Bank Limited", percentageChange: -0.8, lastPrice: 59500, sectorName: "Banking" },
  { symbol: "UIC", companyName: "United Insurance Company Ltd.", percentageChange: -0.5, lastPrice: 1480, sectorName: "Insurance" },
  { symbol: "NIL", companyName: "Nepal Insurance Ltd.", percentageChange: -0.3, lastPrice: 1950, sectorName: "Insurance" },
  { symbol: "NLIC", companyName: "National Life Insurance Co. Ltd.", percentageChange: -0.2, lastPrice: 2100, sectorName: "Insurance" },
  { symbol: "SIC", companyName: "Sagarmatha Insurance Co. Ltd.", percentageChange: -0.1, lastPrice: 1750, sectorName: "Insurance" },
  { symbol: "CHCL", companyName: "Chyame Hydropower Company Ltd.", percentageChange: -0.05, lastPrice: 580, sectorName: "Hydropower" },
  { symbol: "HPPL", companyName: "Himal Power Limited", percentageChange: -0.02, lastPrice: 420, sectorName: "Hydropower" },
  { symbol: "UPPER", companyName: "Upper Tamakoshi Hydropower Ltd.", percentageChange: -0.01, lastPrice: 890, sectorName: "Hydropower" },
];

export const mockMarketSummary = {
  status: "Open",
  totalVolume: 2847000,
  totalTurnover: 8020950000,
  activeStocks: 87,
  advanceDecline: { advance: 45, decline: 32, unchanged: 10 },
};

/**
 * Generate mock historical price data for a stock
 */
export function generateMockPriceHistory(days: number = 60) {
  const data = [];
  let basePrice = 1000;

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (days - i));

    // Random walk
    const change = (Math.random() - 0.5) * 100;
    basePrice += change;

    const open = basePrice + (Math.random() - 0.5) * 50;
    const close = basePrice + (Math.random() - 0.5) * 50;
    const high = Math.max(open, close) + Math.random() * 30;
    const low = Math.min(open, close) - Math.random() * 30;

    data.push({
      date,
      open: Math.round(open),
      high: Math.round(high),
      low: Math.round(low),
      close: Math.round(close),
      volume: Math.floor(Math.random() * 500000) + 50000,
    });
  }

  return data;
}


/**
 * Generate a stable fallback history for a symbol and market day.
 * This is intentionally deterministic so a recommendation does not change
 * merely because the page was reloaded while live candle history is unavailable.
 */
export function generateStableMockPriceHistory(symbol: string, days: number = 60, asOf: Date = new Date()) {
  const dayKey = asOf.toISOString().slice(0, 10);
  let seed = Array.from(`${symbol.toUpperCase()}-${dayKey}`).reduce(
    (total, character) => (total * 31 + character.charCodeAt(0)) >>> 0,
    2166136261,
  );

  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const data = [];
  let basePrice = 700 + random() * 1300;
  const drift = (random() - 0.5) * 7;

  for (let i = 0; i < days; i += 1) {
    const date = new Date(asOf);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (days - i));

    const change = drift + (random() - 0.5) * 55;
    basePrice = Math.max(25, basePrice + change);
    const open = basePrice + (random() - 0.5) * 28;
    const close = basePrice + (random() - 0.5) * 28;
    const high = Math.max(open, close) + random() * 24;
    const low = Math.max(10, Math.min(open, close) - random() * 24);

    data.push({
      date,
      open: Math.round(open),
      high: Math.round(high),
      low: Math.round(low),
      close: Math.round(close),
      volume: Math.floor(random() * 500000) + 50000,
    });
  }

  return data;
}


/**
 * Scale fallback candles to a known latest market price. This preserves the
 * shape of the deterministic series while keeping trade-plan levels in the
 * same price units as the current NEPSE quote.
 */
export function anchorPriceHistory<T extends { open: number; high: number; low: number; close: number }>(history: T[], targetPrice: number | null | undefined): T[] {
  const latestClose = history.at(-1)?.close ?? 0;
  if (!targetPrice || targetPrice <= 0 || latestClose <= 0) return history;
  const scale = targetPrice / latestClose;
  return history.map((point) => ({
    ...point,
    open: Math.round(point.open * scale * 100) / 100,
    high: Math.round(point.high * scale * 100) / 100,
    low: Math.round(point.low * scale * 100) / 100,
    close: Math.round(point.close * scale * 100) / 100,
  }));
}
