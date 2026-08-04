import { eq, desc, and, gte, isNotNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, stocks, priceHistory, signals, Stock, Signal, PriceHistory } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ STOCK QUERIES ============

export async function upsertStock(stock: {
  securityId: number;
  symbol: string;
  companyName: string;
  sectorName?: string;
  lastPrice?: number;
  percentageChange?: number;
  volume?: number;
  turnover?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(stocks).values(stock).onDuplicateKeyUpdate({
    set: {
      lastPrice: stock.lastPrice,
      percentageChange: stock.percentageChange,
      volume: stock.volume,
      turnover: stock.turnover,
      updatedAt: new Date(),
    },
  });
}

export async function getStockBySymbol(symbol: string): Promise<Stock | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(stocks).where(eq(stocks.symbol, symbol)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllStocks(): Promise<Stock[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(stocks);
}

export async function getTopGainers(count: number = 10): Promise<Stock[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(stocks)
    .where(isNotNull(stocks.percentageChange))
    .orderBy(desc(stocks.percentageChange))
    .limit(count);
}

export async function getTopLosers(count: number = 10): Promise<Stock[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(stocks)
    .where(isNotNull(stocks.percentageChange))
    .orderBy(stocks.percentageChange)
    .limit(count);
}

// ============ PRICE HISTORY QUERIES ============

export async function insertPriceHistory(price: {
  stockId: number;
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(priceHistory).values(price);
}

export async function getPriceHistory(stockId: number, days: number = 60): Promise<PriceHistory[]> {
  const db = await getDb();
  if (!db) return [];

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return db
    .select()
    .from(priceHistory)
    .where(and(eq(priceHistory.stockId, stockId), gte(priceHistory.date, cutoffDate)))
    .orderBy(priceHistory.date);
}

// ============ SIGNAL QUERIES ============

export async function insertSignal(signal: {
  stockId: number;
  date: Date;
  rsiValue?: number;
  rsiSignal?: string;
  macdValue?: number;
  macdSignalValue?: number;
  macdHistogram?: number;
  macdSignal?: string;
  bbUpperBand?: number;
  bbMiddleBand?: number;
  bbLowerBand?: number;
  bbSignal?: string;
  consensusSignal?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(signals).values(signal);
}

export async function getLatestSignal(stockId: number): Promise<Signal | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(signals)
    .where(eq(signals.stockId, stockId))
    .orderBy(desc(signals.date))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getSignalHistory(stockId: number, days: number = 60): Promise<Signal[]> {
  const db = await getDb();
  if (!db) return [];

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return db
    .select()
    .from(signals)
    .where(and(eq(signals.stockId, stockId), gte(signals.date, cutoffDate)))
    .orderBy(signals.date);
}
