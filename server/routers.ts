import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getHoldingStatus } from "./portfolioUtils";
import { getRecommendationSnapshotExpiry, isRecommendationSnapshotFresh, RECOMMENDATION_SNAPSHOT_KEY } from "@shared/recommendationSnapshot";

const recommendationCache = new Map<string, { expiresAt: number; recommendations: any[]; generatedAt: string; nextRefreshAt: string; dataSource: "nepse-data-api" | "stable-fallback"; methodology: string }>();

const moneyInPaisa = z.number().int().positive().max(100_000_000_00);
const nonNegativePaisa = z.number().int().min(0).max(100_000_000_00);
const portfolioInput = z.object({
  symbol: z.string().trim().min(1).max(20),
  quantity: z.number().int().positive().max(100_000_000),
  buyPrice: moneyInPaisa,
  purchaseDate: z.coerce.date().optional(),
  fees: nonNegativePaisa.default(0),
  targetPrice: moneyInPaisa.optional(),
  stopLoss: moneyInPaisa.optional(),
  notes: z.string().trim().max(500).optional(),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  stocks: router({
    search: publicProcedure.input(z.string()).query(async ({ input }) => {
      const { searchCompanies } = await import("./nepse");
      return searchCompanies(input);
    }),
    getAll: publicProcedure.query(async () => {
      const { getNepseCompanies } = await import("./nepse");
      return getNepseCompanies();
    }),
    getTodaysPrices: publicProcedure.query(async () => {
      const { getTodaysPrices } = await import("./nepse");
      return getTodaysPrices();
    }),
    getTopGainers: publicProcedure.query(async () => {
      const { getTopGainers } = await import("./nepse");
      return getTopGainers(10);
    }),
    getTopLosers: publicProcedure.query(async () => {
      const { getTopLosers } = await import("./nepse");
      return getTopLosers(10);
    }),
  }),

  market: router({
    getSummary: publicProcedure.query(async () => {
      const { getMarketSummary } = await import("./nepse");
      return getMarketSummary();
    }),
  }),

  analysis: router({
    getSignals: publicProcedure.input(z.string()).query(async ({ input: symbol }) => {
      const { calculateAllSignals } = await import("./algorithms");
      const { generateStableMockPriceHistory } = await import("./mockData");
      const priceData = generateStableMockPriceHistory(symbol, 60);
      return { symbol, signals: calculateAllSignals(priceData), priceData: priceData.slice(-20), dataSource: "stable-fallback" as const };
    }),

    getRecommendations: publicProcedure.query(async () => {
      const now = Date.now();
      const cached = recommendationCache.get(RECOMMENDATION_SNAPSHOT_KEY);
      if (cached && cached.expiresAt > now) {
        return { ...cached, cached: true };
      }

      const { getRecommendationSnapshot, upsertRecommendationSnapshot } = await import("./db");
      const durableSnapshot = await getRecommendationSnapshot(RECOMMENDATION_SNAPSHOT_KEY);
      if (durableSnapshot && isRecommendationSnapshotFresh(durableSnapshot.expiresAt, new Date(now))) {
        try {
          const recommendations = JSON.parse(durableSnapshot.recommendationsJson);
          const snapshot = {
            recommendations,
            generatedAt: durableSnapshot.generatedAt.toISOString(),
            nextRefreshAt: durableSnapshot.expiresAt.toISOString(),
            dataSource: durableSnapshot.dataSource as "nepse-data-api" | "stable-fallback",
            methodology: durableSnapshot.methodology,
          };
          recommendationCache.set(RECOMMENDATION_SNAPSHOT_KEY, { ...snapshot, expiresAt: durableSnapshot.expiresAt.getTime() });
          return { ...snapshot, cached: true };
        } catch (error) {
          console.warn("[Recommendations] Ignoring invalid durable snapshot:", error);
        }
      }

      const { getNepseCompanies, getTodaysPrices } = await import("./nepse");
      const { calculateAllSignals } = await import("./algorithms");
      const { generateStableMockPriceHistory } = await import("./mockData");
      const companies = await getNepseCompanies();
      const prices = await getTodaysPrices();
      const generatedAtDate = new Date();
      const expiresAtDate = getRecommendationSnapshotExpiry(generatedAtDate);
      const recommendations = companies.map((company: any) => {
        const symbol = String(company.symbol || "").toUpperCase();
        const signals = calculateAllSignals(generateStableMockPriceHistory(symbol, 60));
        const price = prices.find((p: any) => String(p.symbol || "").toUpperCase() === symbol);
        return {
          ...company,
          currentPrice: price?.lastTradedPrice || 0,
          percentageChange: price?.percentageChange || 0,
          signal: signals.consensusSignal,
          rsi: signals.rsiValue,
          macd: signals.macdValue,
          rsiSignal: signals.rsiSignal,
          macdSignal: signals.macdSignal,
          bbSignal: signals.bbSignal,
        };
      });
      const signalOrder: Record<string, number> = { "Strong Buy": 0, Buy: 1, Hold: 2, Sell: 3, "Strong Sell": 4 };
      recommendations.sort((a: any, b: any) => (signalOrder[a.signal] ?? 5) - (signalOrder[b.signal] ?? 5) || String(a.symbol).localeCompare(String(b.symbol)));
      const result = {
        recommendations,
        generatedAt: generatedAtDate.toISOString(),
        nextRefreshAt: expiresAtDate.toISOString(),
        dataSource: "stable-fallback" as const,
        cached: false,
        methodology: "RSI 14, MACD 12/26/9, and Bollinger Bands 20/2 consensus",
      };
      recommendationCache.set(RECOMMENDATION_SNAPSHOT_KEY, { ...result, expiresAt: expiresAtDate.getTime() });
      try {
        await upsertRecommendationSnapshot({
          cacheKey: RECOMMENDATION_SNAPSHOT_KEY,
          generatedAt: generatedAtDate,
          expiresAt: expiresAtDate,
          dataSource: result.dataSource,
          methodology: result.methodology,
          recommendationsJson: JSON.stringify(recommendations),
        });
      } catch (error) {
        console.warn("[Recommendations] Durable snapshot write failed; keeping deterministic in-memory fallback:", error);
      }
      return result;
    }),
  }),

  portfolio: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getUserPortfolio } = await import("./db");
      const { getTodaysPrices } = await import("./nepse");
      const { calculateAllSignals } = await import("./algorithms");
      const { generateMockPriceHistory } = await import("./mockData");
      const holdings = await getUserPortfolio(ctx.user.id);
      const prices = await getTodaysPrices();

      return holdings.map((holding: any) => {
        const currentPrice = prices.find((p: any) => p.symbol === holding.symbol);
        const lastPrice = currentPrice?.lastTradedPrice || 0;
        const currentValue = lastPrice * holding.quantity;
        const investedValue = holding.buyPrice * holding.quantity + (holding.fees || 0);
        const gain = currentValue - investedValue;
        const gainPercent = investedValue > 0 ? (gain / investedValue) * 100 : 0;
        const signals = calculateAllSignals(generateMockPriceHistory(60));
        const signal = signals.consensusSignal;

        return {
          ...holding,
          currentPrice: lastPrice,
          currentValue,
          investedValue,
          gain,
          gainPercent,
          percentageChange: currentPrice?.percentageChange || 0,
          signal,
          status: getHoldingStatus(signal, lastPrice, holding.targetPrice, holding.stopLoss),
        };
      });
    }),

    add: protectedProcedure.input(portfolioInput).mutation(async ({ ctx, input }) => {
      const { getNepseCompanies } = await import("./nepse");
      const { addPortfolioStock, getStockBySymbol, upsertStock } = await import("./db");
      const companies = await getNepseCompanies();
      const company = companies.find((item: any) => item.symbol?.toUpperCase() === input.symbol.toUpperCase());

      if (!company?.symbol) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Select a valid NEPSE-listed stock." });
      }

      let stock = await getStockBySymbol(company.symbol);
      if (!stock) {
        const securityId = Number(company.securityId ?? company.id);
        if (!Number.isInteger(securityId) || securityId <= 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "This stock is missing a valid NEPSE identifier." });
        }
        await upsertStock({
          securityId,
          symbol: company.symbol,
          companyName: company.companyName || company.symbol,
          sectorName: company.sectorName,
        });
        stock = await getStockBySymbol(company.symbol);
      }

      if (!stock) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Could not save the selected stock." });

      return addPortfolioStock({
        userId: ctx.user.id,
        stockId: stock.id,
        symbol: stock.symbol,
        quantity: input.quantity,
        buyPrice: input.buyPrice,
        purchaseDate: input.purchaseDate,
        fees: input.fees,
        targetPrice: input.targetPrice,
        stopLoss: input.stopLoss,
        notes: input.notes,
      });
    }),

    update: protectedProcedure.input(
      portfolioInput.partial().extend({ id: z.number().int().positive() })
    ).mutation(async ({ ctx, input }) => {
      const { updatePortfolioStock } = await import("./db");
      const { id, ...updates } = input;
      if (Object.keys(updates).length === 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Provide at least one holding detail to update." });
      }
      await updatePortfolioStock(id, ctx.user.id, updates);
      return { success: true } as const;
    }),

    delete: protectedProcedure.input(z.number().int().positive()).mutation(async ({ ctx, input: portfolioId }) => {
      const { deletePortfolioStock } = await import("./db");
      await deletePortfolioStock(portfolioId, ctx.user.id);
      return { success: true } as const;
    }),

    getSignals: protectedProcedure.input(z.string()).query(async ({ input: symbol }) => {
      const { calculateAllSignals } = await import("./algorithms");
      const { generateMockPriceHistory } = await import("./mockData");
      return { symbol, ...calculateAllSignals(generateMockPriceHistory(60)) };
    }),
  }),
});

export type AppRouter = typeof appRouter;
