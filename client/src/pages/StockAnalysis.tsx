import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, AlertCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function StockAnalysis() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<any>(null);

  const { data: allStocks, isLoading: stocksLoading } = trpc.stocks.getAll.useQuery();
  const { data: todaysPrices } = trpc.stocks.getTodaysPrices.useQuery();

  // Filter stocks based on search query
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

  // Get selected stock's price data
  const selectedStockPrice = useMemo(() => {
    if (!selectedStock || !todaysPrices) return null;
    return todaysPrices.find((p: any) => p.symbol === selectedStock.symbol);
  }, [selectedStock, todaysPrices]);

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case "Strong Buy":
        return "text-green-700 bg-green-50";
      case "Buy":
        return "text-green-600 bg-green-50";
      case "Hold":
        return "text-yellow-600 bg-yellow-50";
      case "Sell":
        return "text-red-600 bg-red-50";
      case "Strong Sell":
        return "text-red-700 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getAlgorithmSignalColor = (signal: string) => {
    switch (signal) {
      case "BUY":
        return "text-green-600";
      case "SELL":
        return "text-red-600";
      case "HOLD":
        return "text-yellow-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Stock Analysis</h1>
        <p className="text-muted-foreground mt-2">Search and analyze any NEPSE-listed stock</p>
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

              {/* Consensus Signal */}
              <Card className="border-border shadow-sm bg-gradient-to-br from-card to-card/80">
                <CardHeader>
                  <CardTitle>Consensus Signal</CardTitle>
                  <CardDescription>Combined analysis from all algorithms</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-6">
                    <p className="text-sm text-muted-foreground mb-2">Overall Recommendation</p>
                    <div className={`inline-block px-6 py-3 rounded-lg font-bold text-lg ${getSignalColor("Hold")}`}>
                      Hold
                    </div>
                    <p className="text-xs text-muted-foreground mt-4">
                      *Signals will be calculated when price history is available
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Algorithm Signals */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* RSI */}
                <Card className="border-border shadow-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">RSI (14)</CardTitle>
                    <CardDescription>Relative Strength Index</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-2xl font-bold text-foreground">50.00</p>
                    <p className={`text-sm font-semibold ${getAlgorithmSignalColor("HOLD")}`}>
                      HOLD
                    </p>
                    <p className="text-xs text-muted-foreground">
                      BUY &lt;30 | SELL &gt;70
                    </p>
                  </CardContent>
                </Card>

                {/* MACD */}
                <Card className="border-border shadow-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">MACD</CardTitle>
                    <CardDescription>Moving Average Convergence</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-2xl font-bold text-foreground">0.00</p>
                    <p className={`text-sm font-semibold ${getAlgorithmSignalColor("HOLD")}`}>
                      HOLD
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Crossover based signals
                    </p>
                  </CardContent>
                </Card>

                {/* Bollinger Bands */}
                <Card className="border-border shadow-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">BB (20)</CardTitle>
                    <CardDescription>Bollinger Bands</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-2xl font-bold text-foreground">0.00</p>
                    <p className={`text-sm font-semibold ${getAlgorithmSignalColor("HOLD")}`}>
                      HOLD
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Band position based
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Chart Placeholder */}
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle>Price Chart</CardTitle>
                  <CardDescription>Historical price data with Bollinger Bands overlay</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-muted/30 rounded-lg border border-border/50">
                    <div className="text-center">
                      <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">Historical data will be displayed here</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="border-border shadow-sm">
              <CardContent className="py-12">
                <div className="text-center">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-semibold text-foreground mb-2">Select a Stock</p>
                  <p className="text-muted-foreground">Search and select a stock to view detailed analysis</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
