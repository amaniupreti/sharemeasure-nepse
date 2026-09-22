import { int, mediumtext, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Stocks table - stores NEPSE company information
 */
export const stocks = mysqlTable("stocks", {
  id: int("id").autoincrement().primaryKey(),
  securityId: int("securityId").notNull().unique(), // NEPSE security ID
  symbol: varchar("symbol", { length: 20 }).notNull().unique(), // e.g., NABIL
  companyName: text("companyName").notNull(),
  sectorName: varchar("sectorName", { length: 100 }),
  lastPrice: int("lastPrice"), // in paisa (multiply by 100)
  percentageChange: int("percentageChange"), // in basis points (multiply by 100)
  volume: int("volume"),
  turnover: int("turnover"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Stock = typeof stocks.$inferSelect;
export type InsertStock = typeof stocks.$inferInsert;

/**
 * Price history table - stores daily OHLCV data for technical analysis
 */
export const priceHistory = mysqlTable("priceHistory", {
  id: int("id").autoincrement().primaryKey(),
  stockId: int("stockId").notNull(),
  date: timestamp("date").notNull(),
  open: int("open").notNull(), // in paisa
  high: int("high").notNull(),
  low: int("low").notNull(),
  close: int("close").notNull(),
  volume: int("volume").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PriceHistory = typeof priceHistory.$inferSelect;
export type InsertPriceHistory = typeof priceHistory.$inferInsert;

/**
 * Signals table - stores calculated technical analysis signals
 */
export const signals = mysqlTable("signals", {
  id: int("id").autoincrement().primaryKey(),
  stockId: int("stockId").notNull(),
  date: timestamp("date").notNull(),
  rsiValue: int("rsiValue"), // 0-100 * 100 for precision
  rsiSignal: varchar("rsiSignal", { length: 10 }), // BUY, SELL, HOLD
  macdValue: int("macdValue"), // MACD line value
  macdSignalValue: int("macdSignalValue"), // Signal line value
  macdHistogram: int("macdHistogram"), // MACD - Signal
  macdSignal: varchar("macdSignal", { length: 10 }), // BUY, SELL, HOLD
  bbUpperBand: int("bbUpperBand"),
  bbMiddleBand: int("bbMiddleBand"),
  bbLowerBand: int("bbLowerBand"),
  bbSignal: varchar("bbSignal", { length: 10 }), // BUY, SELL, HOLD
  consensusSignal: varchar("consensusSignal", { length: 20 }), // Strong Buy, Buy, Hold, Sell, Strong Sell
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Signal = typeof signals.$inferSelect;
export type InsertSignal = typeof signals.$inferInsert;

/**
 * Recommendation snapshots - durable 30-day recommendation payloads.
 */
export const recommendationSnapshots = mysqlTable("recommendationSnapshots", {
  id: int("id").autoincrement().primaryKey(),
  cacheKey: varchar("cacheKey", { length: 64 }).notNull().unique(),
  generatedAt: timestamp("generatedAt").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  dataSource: varchar("dataSource", { length: 32 }).notNull(),
  methodology: varchar("methodology", { length: 255 }).notNull(),
  recommendationsJson: mediumtext("recommendationsJson").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RecommendationSnapshot = typeof recommendationSnapshots.$inferSelect;
export type InsertRecommendationSnapshot = typeof recommendationSnapshots.$inferInsert;

/**
 * Portfolio table - stores user's stock holdings
 */
export const portfolios = mysqlTable("portfolios", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stockId: int("stockId").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  quantity: int("quantity").notNull(),
  buyPrice: int("buyPrice").notNull(), // average entry price in paisa
  purchaseDate: timestamp("purchaseDate"),
  fees: int("fees").default(0).notNull(), // total buy-side fees in paisa
  targetPrice: int("targetPrice"), // optional target in paisa
  stopLoss: int("stopLoss"), // optional risk limit in paisa
  notes: text("notes"),
  addedAt: timestamp("addedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Portfolio = typeof portfolios.$inferSelect;
export type InsertPortfolio = typeof portfolios.$inferInsert;

/**
 * Paper trades - user-scoped model decisions evaluated only against later verified quotes.
 */
export const paperTrades = mysqlTable("paperTrades", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  action: varchar("action", { length: 16 }).notNull(),
  entryPrice: int("entryPrice").notNull(), // paisa per share
  entryDate: timestamp("entryDate").notNull(),
  targetPrice: int("targetPrice"),
  stopPrice: int("stopPrice"),
  horizonDays: int("horizonDays").default(20).notNull(),
  dataSource: varchar("dataSource", { length: 32 }).notNull(),
  snapshotKey: varchar("snapshotKey", { length: 80 }),
  status: varchar("status", { length: 16 }).default("unresolved").notNull(),
  exitPrice: int("exitPrice"),
  exitDate: timestamp("exitDate"),
  returnBps: int("returnBps"),
  outcomeNote: text("outcomeNote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PaperTrade = typeof paperTrades.$inferSelect;
export type InsertPaperTrade = typeof paperTrades.$inferInsert;
