import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function Home() {
  const { data: gainers, isLoading: gainersLoading } = trpc.stocks.getTopGainers.useQuery();
  const { data: losers, isLoading: losersLoading } = trpc.stocks.getTopLosers.useQuery();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Market Overview</h1>
        <p className="text-muted-foreground mt-2">Real-time NEPSE stock analysis and signals</p>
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
