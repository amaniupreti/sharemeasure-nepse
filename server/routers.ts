import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  stocks: router({
    search: publicProcedure
      .input(z.string())
      .query(async ({ input }) => {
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
});

export type AppRouter = typeof appRouter;
