import { useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatSnapshotAge } from "@shared/timeUtils";
import { getRecommendationSnapshotAgeDays, getRecommendationSnapshotFreshness } from "@shared/recommendationSnapshot";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Recommendations() {
  const { data: recommendationPayload, isLoading } = trpc.analysis.getRecommendations.useQuery(undefined, {
    staleTime: 24 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
  const recommendations = recommendationPayload?.recommendations ?? [];
  const generatedAt = recommendationPayload?.generatedAt;
  const nextRefreshAt = recommendationPayload?.nextRefreshAt;
  const dataSource = recommendationPayload?.dataSource;
  const methodology = recommendationPayload?.methodology;
  const stabilityWindow = recommendationPayload?.stabilityWindow ?? "30 days";
  const snapshotFreshness = generatedAt ? getRecommendationSnapshotFreshness(new Date(generatedAt)) : "fresh";
  const snapshotAgeDays = generatedAt ? getRecommendationSnapshotAgeDays(new Date(generatedAt)) : 0;

  const groupedBySignal = useMemo(() => {
    if (!recommendations) return {};

    return recommendations.reduce((acc: any, stock: any) => {
      const signal = stock.signal || "Hold";
      if (!acc[signal]) acc[signal] = [];
      acc[signal].push(stock);
      return acc;
    }, {});
  }, [recommendations]);

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case "Strong Buy":
        return { bg: "bg-green-100", text: "text-green-800", border: "border-green-300" };
      case "Buy":
        return { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" };
      case "Hold":
        return { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200" };
      case "Sell":
        return { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" };
      case "Strong Sell":
        return { bg: "bg-red-100", text: "text-red-800", border: "border-red-300" };
      default:
        return { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200" };
    }
  };

  const getSignalIcon = (signal: string) => {
    if (signal.includes("Buy")) return <TrendingUp className="w-4 h-4" />;
    if (signal.includes("Sell")) return <TrendingDown className="w-4 h-4" />;
    return null;
  };

  const signalOrder = ["Strong Buy", "Buy", "Hold", "Sell", "Strong Sell"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Buy/Sell/Hold Recommendations</h1>
        <p className="text-muted-foreground mt-2">All NEPSE stocks ranked by RSI, MACD, and Bollinger Bands consensus signals.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline">{dataSource === "nepse-data-api" ? "NEPSE data" : "Stable fallback history"}</Badge>
          {generatedAt && (
            <span className={`font-medium inline-flex items-center gap-1 ${snapshotFreshness === "old" ? "text-red-700" : snapshotFreshness === "aging" ? "text-amber-700" : "text-foreground"}`}>
              <span className={`w-2 h-2 rounded-full ${snapshotFreshness === "old" ? "bg-red-500" : snapshotFreshness === "aging" ? "bg-amber-500" : "bg-emerald-500"}`}></span>
              Snapshot age: {formatSnapshotAge(generatedAt)} · stable for {stabilityWindow}
            </span>
          )}
          {generatedAt && <span>Created {new Date(generatedAt).toLocaleString()}</span>}
          {nextRefreshAt && <span>Expires {new Date(nextRefreshAt).toLocaleString()}</span>}
          {methodology && <span className="hidden md:inline">• {methodology}</span>}
          {snapshotFreshness !== "fresh" && (
            <span className={`basis-full rounded-md px-3 py-2 ${snapshotFreshness === "old" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
              {snapshotFreshness === "old"
                ? `This snapshot is ${Math.floor(snapshotAgeDays)} days old. Review fresh market data before acting.`
                : `This snapshot is ${Math.floor(snapshotAgeDays)} days old. Signals remain stable, but market conditions may have changed.`}
            </span>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {signalOrder.map((signal) => {
          const count = groupedBySignal[signal]?.length || 0;
          const colors = getSignalColor(signal);
          return (
            <Card key={signal} className={`border-2 ${colors.border}`}>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className={`text-3xl font-bold ${colors.text}`}>{count}</p>
                  <p className="text-xs text-muted-foreground mt-1">{signal}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recommendations by Signal */}
      <div className="space-y-6">
        {signalOrder.map((signal) => {
          const stocks = groupedBySignal[signal] || [];
          if (stocks.length === 0) return null;

          const colors = getSignalColor(signal);

          return (
            <Card key={signal} className={`border-2 ${colors.border}`}>
              <CardHeader className={`${colors.bg}`}>
                <div className="flex items-center gap-2">
                  {getSignalIcon(signal)}
                  <CardTitle className={colors.text}>{signal}</CardTitle>
                  <Badge variant="secondary" className="ml-auto">
                    {stocks.length} stocks
                  </Badge>
                </div>
                <CardDescription>
                  {signal === "Strong Buy" && "Highest confidence buy signal - all indicators align bullish"}
                  {signal === "Buy" && "Moderate buy confidence - 2 out of 3 indicators suggest buying"}
                  {signal === "Hold" && "Mixed signals - wait for clearer market direction"}
                  {signal === "Sell" && "Moderate sell confidence - 2 out of 3 indicators suggest selling"}
                  {signal === "Strong Sell" && "Highest confidence sell signal - all indicators align bearish"}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-t">
                        <TableHead>Symbol</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Change</TableHead>
                        <TableHead className="text-right">RSI</TableHead>
                        <TableHead className="text-right">MACD</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stocks.map((stock: any) => (
                        <TableRow key={stock.id} className="hover:bg-muted/50">
                          <TableCell className="font-semibold text-foreground">{stock.symbol}</TableCell>
                          <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                            {stock.companyName}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            Rs. {(stock.currentPrice / 100).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            <span className={stock.percentageChange >= 0 ? "text-green-600" : "text-red-600"}>
                              {stock.percentageChange >= 0 ? "+" : ""}
                              {stock.percentageChange.toFixed(2)}%
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-sm">{stock.rsi.toFixed(1)}</TableCell>
                          <TableCell className="text-right text-sm">{stock.macd.toFixed(4)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && recommendations.length === 0 && (
        <Card className="border-border shadow-sm">
          <CardContent className="py-12">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-lg font-semibold text-foreground mb-2">No Recommendations Available</p>
              <p className="text-muted-foreground">Unable to fetch stock recommendations at this time</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
