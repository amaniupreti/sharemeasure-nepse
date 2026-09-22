import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function Home() {
  const { data: gainers, isLoading: gainersLoading } = trpc.stocks.getTopGainers.useQuery();
  const { data: losers, isLoading: losersLoading } = trpc.stocks.getTopLosers.useQuery();
  const { data: sourceStatus } = trpc.stocks.getSourceStatus.useQuery(undefined, { staleTime: 5 * 60 * 1000, retry: 0 });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Market Overview</h1>
        <p className="text-muted-foreground mt-2">NEPSE stock analysis and signals with visible data-source status</p>
        <div className={`mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${sourceStatus?.source === "nepse-data-api" ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-amber-300 bg-amber-50 text-amber-900"}`}>
          <span className={`h-2 w-2 rounded-full ${sourceStatus?.source === "nepse-data-api" ? "bg-emerald-500" : "bg-amber-500"}`} />
          {sourceStatus?.source === "nepse-data-api" ? "Live NEPSE data verified" : "Fallback data active — verify source before acting"}
        </div>
        {sourceStatus?.lastLiveSuccessAt && <p className="mt-2 text-xs text-muted-foreground">Last live fetch: {new Date(sourceStatus.lastLiveSuccessAt).toLocaleString()}</p>}
        {!sourceStatus?.lastLiveSuccessAt && sourceStatus?.lastFallbackAt && <p className="mt-2 text-xs text-amber-800">Fallback since: {new Date(sourceStatus.lastFallbackAt).toLocaleString()} · {sourceStatus.lastFallbackReason || "live source unavailable"}</p>}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Gainers */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <div>
                <CardTitle>Top Gainers</CardTitle>
                <CardDescription>Best performing stocks today</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {gainersLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))
              ) : gainers && gainers.length > 0 ? (
                gainers.map((stock: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-card rounded-lg border border-border/50 hover:border-border transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{stock.symbol}</p>
                      <p className="text-sm text-muted-foreground">{stock.companyName?.substring(0, 30)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">
                        +{stock.percentageChange?.toFixed(2) || "0.00"}%
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Rs. {(stock.lastPrice / 100).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Losers */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-red-600" />
              <div>
                <CardTitle>Top Losers</CardTitle>
                <CardDescription>Worst performing stocks today</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {losersLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))
              ) : losers && losers.length > 0 ? (
                losers.map((stock: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-card rounded-lg border border-border/50 hover:border-border transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{stock.symbol}</p>
                      <p className="text-sm text-muted-foreground">{stock.companyName?.substring(0, 30)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-red-600">
                        {stock.percentageChange?.toFixed(2) || "0.00"}%
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Rs. {(stock.lastPrice / 100).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Listed Companies</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">641+</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Analysis Algorithms</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">3</p>
            <p className="text-xs text-muted-foreground mt-1">RSI, MACD, Bollinger Bands</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Signal Levels</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">5</p>
            <p className="text-xs text-muted-foreground mt-1">Strong Buy to Strong Sell</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
