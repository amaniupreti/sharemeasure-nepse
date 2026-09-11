import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getHoldingStatus } from "./portfolioUtils";
import { RECOMMENDATION_SNAPSHOT_KEY } from "@shared/recommendationSnapshot";
import { createRecommendationSnapshotResolver, RecommendationRefreshRateLimitError } from "./recommendationSnapshotStore";
import { calculateRecommendationConfidence } from "@shared/recommendationConfidence";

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

export const recommendationResolver = createRecommendationSnapshotResolver({
  read: async () => {
    const { getRecommendationSnapshot } = await import("./db");
    return getRecommendationSnapshot(RECOMMENDATION_SNAPSHOT_KEY);
  },
  write: async (snapshot) => {
    const { upsertRecommendationSnapshot } = await import("./db");
    await upsertRecommendationSnapshot(snapshot);
  },
  build: async () => {
    const { getNepseCompanies, getTodaysPrices, getNepseDataStatus } = await import("./nepse");
    const { calculateAllSignals } = await import("./algorithms");
    const { generateStableMockPriceHistory, anchorPriceHistory } = await import("./mockData");
    const companies = await getNepseCompanies();
    const prices = await getTodaysPrices();
    const recommendations = companies.map((company: any) => {
      const symbol = String(company.symbol || "").toUpperCase();
      const price = prices.find((p: any) => String(p.symbol || "").toUpperCase() === symbol);
      const history = anchorPriceHistory(generateStableMockPriceHistory(symbol, 60), price?.lastTradedPrice);
      const signals = calculateAllSignals(history, { historySource: "stable-fallback" });
      const confidence = calculateRecommendationConfidence([signals.rsiSignal, signals.macdSignal, signals.bbSignal]);
      return {
        ...company,
        currentPrice: price?.lastTradedPrice || 0,
        percentageChange: price?.percentageChange || 0,
        signal: signals.consensusSignal,
        dailyDecision: signals.dailyDecision,
        decisionScore: signals.decisionScore,
        riskLevel: signals.riskLevel,
        marketRegime: signals.marketRegime,
        trendStrength: signals.trendStrength,
        dataQualityScore: signals.dataQualityScore,
        dataQualityLabel: signals.dataQualityLabel,
        volumeRatio: signals.volumeRatio,
        volatilityPercent: signals.volatilityPercent,
        positionSizePct: signals.positionSizePct,
        actionPlan: signals.actionPlan,
        validationSamples: signals.validationSamples,
        historicalHitRate: signals.historicalHitRate,
        contradictionPenalty: signals.contradictionPenalty,
        reliabilityScore: signals.reliabilityScore,
        reliabilityLabel: signals.reliabilityLabel,
        reliabilityNote: signals.reliabilityNote,
        rsi: signals.rsiValue,
        macd: signals.macdValue,
        rsiSignal: signals.rsiSignal,
        macdSignal: signals.macdSignal,
        bbSignal: signals.bbSignal,
        confidenceScore: confidence.score,
        confidenceLabel: confidence.label,
        signalAgreement: confidence.agreement,
        alignedIndicators: confidence.alignedIndicators,
        reasons: signals.reasons,
      };
    });
    const signalOrder: Record<string, number> = { "Strong Buy": 0, Buy: 1, Hold: 2, Sell: 3, "Strong Sell": 4 };
    recommendations.sort((a: any, b: any) => (signalOrder[a.signal] ?? 5) - (signalOrder[b.signal] ?? 5) || String(a.symbol).localeCompare(String(b.symbol)));
    return {
      recommendations,
      dataSource: getNepseDataStatus().source,
      sourceStatus: getNepseDataStatus(),
      methodology: "Validated risk-aware framework: RSI 14, MACD 12/26/9, Bollinger Bands 20/2, EMA trend confirmation, ATR volatility, liquidity, walk-forward hit rate, contradiction penalties, and data-quality gates; WAIT is returned when evidence is insufficient.",
    };
  },
  onPersistError: (error) => {
    console.warn("[Recommendations] Durable snapshot persistence issue:", error);
  },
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
    getSourceStatus: publicProcedure.query(async () => {
      const { getNepseCompanies, getTodaysPrices, getNepseDataStatus } = await import("./nepse");
      await Promise.all([getNepseCompanies(), getTodaysPrices()]);
      return getNepseDataStatus();
    }),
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
      const { getTodaysPrices, getNepseDataStatus } = await import("./nepse");
      const { generateStableMockPriceHistory, anchorPriceHistory } = await import("./mockData");
      const todaysPrices = await getTodaysPrices();
      const quote = todaysPrices.find((price: any) => String(price.symbol || "").toUpperCase() === String(symbol).toUpperCase());
      const priceData = anchorPriceHistory(generateStableMockPriceHistory(symbol, 60), quote?.lastTradedPrice);
      const signals = calculateAllSignals(priceData, { historySource: "stable-fallback" });
      return {
        symbol,
        signals,
        priceData: priceData.slice(-20),
        dataSource: getNepseDataStatus().source,
        sourceStatus: getNepseDataStatus(),
        methodology: "Validated risk-aware framework with technical confirmation, ATR risk controls, liquidity checks, walk-forward evidence, contradiction penalties, and a conservative no-trade gate. Historical candles remain stable fallback unless a verified historical provider is configured.",
      };
    }),

    getRecommendations: publicProcedure.query(async () => recommendationResolver.get()),
    refreshRecommendations: publicProcedure.mutation(async () => {
      try {
        return await recommendationResolver.refresh();
      } catch (error) {
        if (error instanceof RecommendationRefreshRateLimitError) {
          const retryMinutes = Math.max(1, Math.ceil(error.retryAfterMs / 60_000));
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: `Refresh is limited to once every 15 minutes. Try again in about ${retryMinutes} minute${retryMinutes === 1 ? "" : "s"}.`,
          });
        }
        throw error;
      }
    }),
  }),

  portfolio: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getUserPortfolio } = await import("./db");
      const { getTodaysPrices } = await import("./nepse");
      const { calculateAllSignals } = await import("./algorithms");
      const { generateStableMockPriceHistory, anchorPriceHistory } = await import("./mockData");
      const holdings = await getUserPortfolio(ctx.user.id);
      const prices = await getTodaysPrices();

      return holdings.map((holding: any) => {
        const currentPrice = prices.find((p: any) => p.symbol === holding.symbol);
        const lastPrice = currentPrice?.lastTradedPrice || 0;
        const currentValue = lastPrice * holding.quantity;
        const investedValue = holding.buyPrice * holding.quantity + (holding.fees || 0);
        const gain = currentValue - investedValue;
        const gainPercent = investedValue > 0 ? (gain / investedValue) * 100 : 0;
        const history = anchorPriceHistory(generateStableMockPriceHistory(holding.symbol, 60), lastPrice);
        const signals = calculateAllSignals(history, { historySource: "stable-fallback" });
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
          dailyDecision: signals.dailyDecision,
          decisionScore: signals.decisionScore,
          riskLevel: signals.riskLevel,
          marketRegime: signals.marketRegime,
          actionPlan: signals.actionPlan,
          positionSizePct: signals.positionSizePct,
          suggestedEntry: signals.suggestedEntry,
          suggestedStop: signals.suggestedStop,
          suggestedTarget: signals.suggestedTarget,
          rewardRiskRatio: signals.rewardRiskRatio,
          dataQualityLabel: signals.dataQualityLabel,
          validationSamples: signals.validationSamples,
          historicalHitRate: signals.historicalHitRate,
          contradictionPenalty: signals.contradictionPenalty,
          reliabilityScore: signals.reliabilityScore,
          reliabilityLabel: signals.reliabilityLabel,
          reliabilityNote: signals.reliabilityNote,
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
      const { getTodaysPrices } = await import("./nepse");
      const { generateStableMockPriceHistory, anchorPriceHistory } = await import("./mockData");
      const todaysPrices = await getTodaysPrices();
      const quote = todaysPrices.find((price: any) => String(price.symbol || "").toUpperCase() === String(symbol).toUpperCase());
      return { symbol, ...calculateAllSignals(anchorPriceHistory(generateStableMockPriceHistory(symbol, 60), quote?.lastTradedPrice), { historySource: "stable-fallback" }) };
    }),
  }),
});

export type AppRouter = typeof appRouter;
