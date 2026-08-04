import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";

export default function MarketSummary() {
  const { data: gainers, isLoading: gainersLoading } = trpc.stocks.getTopGainers.useQuery();
  const { data: losers, isLoading: losersLoading } = trpc.stocks.getTopLosers.useQuery();
  const { data: summary } = trpc.market.getSummary.useQuery();

  // Prepare data for gainers chart
  const gainersChartData = gainers?.slice(0, 5).map((stock: any) => ({
    symbol: stock.symbol,
    change: stock.percentageChange || 0,
  })) || [];

  // Prepare data for losers chart
  const losersChartData = losers?.slice(0, 5).map((stock: any) => ({
    symbol: stock.symbol,
    change: Math.abs(stock.percentageChange || 0),
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Market Summary</h1>
        <p className="text-muted-foreground mt-2">NEPSE market overview and statistics</p>
      </div>

      {/* Market Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Market Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">Open</p>
            <p className="text-xs text-muted-foreground mt-1">Trading active</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Volume</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">--</p>
            <p className="text-xs text-muted-foreground mt-1">Shares traded</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Turnover</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">--</p>
            <p className="text-xs text-muted-foreground mt-1">Market value</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Stocks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">--</p>
            <p className="text-xs text-muted-foreground mt-1">Traded today</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Gainers Chart */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>Top 5 Gainers</CardTitle>
            <CardDescription>Percentage change today</CardDescription>
          </CardHeader>
          <CardContent>
            {gainersLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : gainersChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={gainersChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="symbol" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-card)",
                      border: "1px solid var(--color-border)",
                    }}
                  />
                  <Bar dataKey="change" fill="rgb(34, 197, 94)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Losers Chart */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>Top 5 Losers</CardTitle>
            <CardDescription>Percentage change today</CardDescription>
          </CardHeader>
          <CardContent>
            {losersLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : losersChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={losersChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="symbol" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-card)",
                      border: "1px solid var(--color-border)",
                    }}
                  />
                  <Bar dataKey="change" fill="rgb(239, 68, 68)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* All Gainers */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>Top 10 Gainers</CardTitle>
            <CardDescription>Complete list of top performers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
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
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{stock.symbol}</p>
                      <p className="text-xs text-muted-foreground">{stock.sectorName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">+{stock.percentageChange?.toFixed(2)}%</p>
                      <p className="text-xs text-muted-foreground">Vol: {stock.volume?.toLocaleString()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* All Losers */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>Top 10 Losers</CardTitle>
            <CardDescription>Complete list of worst performers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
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
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{stock.symbol}</p>
                      <p className="text-xs text-muted-foreground">{stock.sectorName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-red-600">{stock.percentageChange?.toFixed(2)}%</p>
                      <p className="text-xs text-muted-foreground">Vol: {stock.volume?.toLocaleString()}</p>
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
    </div>
  );
}
