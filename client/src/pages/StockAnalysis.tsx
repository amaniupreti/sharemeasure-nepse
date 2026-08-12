import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, AlertCircle, TrendingUp, TrendingDown } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function StockAnalysis() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<any>(null);

  const { data: allStocks, isLoading: stocksLoading } = trpc.stocks.getAll.useQuery();
  const { data: todaysPrices } = trpc.stocks.getTodaysPrices.useQuery();
  const { data: signalData, isLoading: signalsLoading } = trpc.analysis.getSignals.useQuery(
    selectedStock?.symbol || "",
    { enabled: !!selectedStock }
  );

  const filteredStocks = useMemo(() => {
    if (!allStocks || !searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return allStocks
      .filter(
        (stock: any) =>
          stock.symbol?.toLowerCase().includes(query) ||
          stock.companyName?.toLowerCase().includes(query)
      )
      .slice(0, 10);
  }, [allStocks, searchQuery]);

  const selectedStockPrice = useMemo(() => {
    if (!selectedStock || !todaysPrices) return null;
    return todaysPrices.find((p: any) => p.symbol === selectedStock.symbol);
  }, [selectedStock, todaysPrices]);

  const getSignalBadgeColor = (signal: string) => {
    switch (signal) {
      case "Strong Buy":
        return "bg-green-100 text-green-800 border-green-300";
      case "Buy":
        return "bg-green-50 text-green-700 border-green-200";
      case "Hold":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "Sell":
        return "bg-red-50 text-red-700 border-red-200";
      case "Strong Sell":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getAlgorithmSignalColor = (signal: string) => {
    switch (signal) {
      case "BUY":
        return "bg-green-50 text-green-700 border-green-200";
      case "SELL":
        return "bg-red-50 text-red-700 border-red-200";
      case "HOLD":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getSignalIcon = (signal: string) => {
    if (signal.includes("Buy")) return <TrendingUp className="w-4 h-4" />;
    if (signal.includes("Sell")) return <TrendingDown className="w-4 h-4" />;
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Stock Analysis</h1>
        <p className="text-muted-foreground mt-2">Search and analyze any NEPSE-listed stock with AI-powered recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Search Panel */}
        <div className="lg:col-span-1">
          <Card className="border-border shadow-sm sticky top-6">
            <CardHeader>
              <CardTitle className="text-lg">Search Stocks</CardTitle>
              <CardDescription>Find by symbol or company name</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="e.g., NABIL, Bank..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Search Results */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {stocksLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))
                ) : filteredStocks.length > 0 ? (
                  filteredStocks.map((stock: any) => (
                    <button
                      key={stock.id}
                      onClick={() => setSelectedStock(stock)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        selectedStock?.id === stock.id
                          ? "bg-primary/10 border-primary"
                          : "border-border hover:bg-card"
                      }`}
                    >
                      <p className="font-semibold text-sm text-foreground">{stock.symbol}</p>
                      <p className="text-xs text-muted-foreground truncate">{stock.companyName}</p>
                    </button>
                  ))
                ) : searchQuery.trim() ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No stocks found</p>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">Search to get started</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analysis Panel */}
        <div className="lg:col-span-2 space-y-6">
          {selectedStock ? (
            <>
              {/* Stock Header */}
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl">{selectedStock.symbol}</CardTitle>
                      <CardDescription>{selectedStock.companyName}</CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-foreground">
                        Rs. {selectedStockPrice?.lastTradedPrice?.toFixed(2) || "N/A"}
                      </p>
                      <p
                        className={`text-lg font-semibold ${
                          (selectedStockPrice?.percentageChange || 0) >= 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {(selectedStockPrice?.percentageChange || 0) >= 0 ? "+" : ""}
                        {selectedStockPrice?.percentageChange?.toFixed(2) || "0.00"}%
                      </p>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Consensus Signal - Main Recommendation */}
              {signalsLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : signalData ? (
                <Card className={`border-2 shadow-lg ${
                  signalData.signals.consensusSignal.includes("Buy")
                    ? "border-green-300 bg-green-50/30"
                    : signalData.signals.consensusSignal.includes("Sell")
                    ? "border-red-300 bg-red-50/30"
                    : "border-yellow-300 bg-yellow-50/30"
                }`}>
                  <CardHeader>
                    <CardTitle>Consensus Recommendation</CardTitle>
                    <CardDescription>Combined analysis from all three algorithms</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-6">
                      <div className="flex items-center justify-center gap-2 mb-3">
                        {getSignalIcon(signalData.signals.consensusSignal)}
                        <Badge className={`${getSignalBadgeColor(signalData.signals.consensusSignal)} text-lg px-4 py-2 border`}>
                          {signalData.signals.consensusSignal}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {signalData.signals.consensusSignal.includes("Strong Buy") && "Highest confidence buy signal - all indicators align bullish"}
                        {signalData.signals.consensusSignal === "Buy" && "Moderate buy confidence - 2 out of 3 indicators suggest buying"}
                        {signalData.signals.consensusSignal === "Hold" && "Mixed signals - wait for clearer market direction"}
                        {signalData.signals.consensusSignal === "Sell" && "Moderate sell confidence - 2 out of 3 indicators suggest selling"}
                        {signalData.signals.consensusSignal.includes("Strong Sell") && "Highest confidence sell signal - all indicators align bearish"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : null}

              {/* Individual Algorithm Signals */}
              {signalsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-40 w-full" />
                  ))}
                </div>
              ) : signalData ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* RSI Card */}
                  <Card className="border-border shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">RSI (14)</CardTitle>
                      <CardDescription>Relative Strength Index</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-3xl font-bold text-foreground">{signalData.signals.rsiValue.toFixed(1)}</p>
                        <p className="text-xs text-muted-foreground">0 - 100 scale</p>
                      </div>
                      <Badge className={`${getAlgorithmSignalColor(signalData.signals.rsiSignal)} border w-full justify-center`}>
                        {signalData.signals.rsiSignal}
                      </Badge>
                      <div className="text-xs text-muted-foreground space-y-1 bg-muted/30 p-2 rounded">
                        <p><strong>BUY:</strong> RSI &lt; 30</p>
                        <p><strong>SELL:</strong> RSI &gt; 70</p>
                        <p><strong>HOLD:</strong> 30-70</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* MACD Card */}
                  <Card className="border-border shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">MACD</CardTitle>
                      <CardDescription>Moving Average Convergence</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-2xl font-bold text-foreground">{signalData.signals.macdValue.toFixed(4)}</p>
                        <p className="text-xs text-muted-foreground">Signal: {signalData.signals.macdSignalValue.toFixed(4)}</p>
                      </div>
                      <Badge className={`${getAlgorithmSignalColor(signalData.signals.macdSignal)} border w-full justify-center`}>
                        {signalData.signals.macdSignal}
                      </Badge>
                      <div className="text-xs text-muted-foreground space-y-1 bg-muted/30 p-2 rounded">
                        <p><strong>BUY:</strong> Crossover above</p>
                        <p><strong>SELL:</strong> Crossover below</p>
                        <p>Histogram: {signalData.signals.macdHistogram.toFixed(4)}</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Bollinger Bands Card */}
                  <Card className="border-border shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">BB (20)</CardTitle>
                      <CardDescription>Bollinger Bands</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-sm space-y-1">
                        <p className="text-xs text-muted-foreground">Upper: {signalData.signals.bbUpperBand.toFixed(2)}</p>
                        <p className="font-semibold text-foreground">Mid: {signalData.signals.bbMiddleBand.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">Lower: {signalData.signals.bbLowerBand.toFixed(2)}</p>
                      </div>
                      <Badge className={`${getAlgorithmSignalColor(signalData.signals.bbSignal)} border w-full justify-center`}>
                        {signalData.signals.bbSignal}
                      </Badge>
                      <div className="text-xs text-muted-foreground space-y-1 bg-muted/30 p-2 rounded">
                        <p><strong>BUY:</strong> Near lower band</p>
                        <p><strong>SELL:</strong> Near upper band</p>
                        <p>Width: {(signalData.signals.bbUpperBand - signalData.signals.bbLowerBand).toFixed(2)}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              {/* Price Chart */}
              {signalsLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : signalData?.priceData ? (
                <Card className="border-border shadow-sm">
                  <CardHeader>
                    <CardTitle>Price Chart (Last 20 Days)</CardTitle>
                    <CardDescription>Historical price movement with trend</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={signalData.priceData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(date) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        />
                        <YAxis />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--color-card)",
                            border: "1px solid var(--color-border)",
                          }}
                          formatter={(value: any) => value?.toFixed(2)}
                          labelFormatter={(date) => new Date(date).toLocaleDateString()}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="close" stroke="rgb(59, 130, 246)" strokeWidth={2} name="Close" />
                        <Line type="monotone" dataKey="high" stroke="rgb(34, 197, 94)" strokeWidth={1} opacity={0.5} name="High" />
                        <Line type="monotone" dataKey="low" stroke="rgb(239, 68, 68)" strokeWidth={1} opacity={0.5} name="Low" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              ) : null}
            </>
          ) : (
            <Card className="border-border shadow-sm">
              <CardContent className="py-12">
                <div className="text-center">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-semibold text-foreground mb-2">Select a Stock</p>
                  <p className="text-muted-foreground">Search and select a stock to view AI-powered buy/sell/hold recommendations</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
