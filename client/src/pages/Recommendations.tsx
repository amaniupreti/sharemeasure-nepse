import { useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertCircle,
  AlertTriangle,
  Clock3,
  Gauge,
  Info,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { formatSnapshotAge } from "@shared/timeUtils";
import {
  getRecommendationSnapshotAgeDays,
  getRecommendationSnapshotDaysRemaining,
  getRecommendationSnapshotExpiryRisk,
  getRecommendationSnapshotFreshness,
} from "@shared/recommendationSnapshot";

type Signal = "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell";

type Recommendation = {
  id?: number;
  symbol: string;
  companyName?: string;
  currentPrice: number;
  percentageChange: number;
  rsi: number;
  macd: number;
  signal: Signal;
  rsiSignal?: "BUY" | "SELL" | "HOLD";
  macdSignal?: "BUY" | "SELL" | "HOLD";
  bbSignal?: "BUY" | "SELL" | "HOLD";
  confidenceScore?: number;
  confidenceLabel?: "High" | "Moderate" | "Low";
  signalAgreement?: string;
  alignedIndicators?: number;
  dailyDecision?: "BUY" | "ACCUMULATE" | "HOLD" | "REDUCE" | "SELL" | "WAIT";
  decisionScore?: number;
  riskLevel?: "Low" | "Moderate" | "High" | "Avoid";
  marketRegime?: string;
  trendStrength?: number;
  dataQualityScore?: number;
  dataQualityLabel?: "Good" | "Watch" | "Insufficient";
  volumeRatio?: number;
  volatilityPercent?: number;
  positionSizePct?: number;
  actionPlan?: string;
  validationSamples?: number;
  historicalHitRate?: number | null;
  contradictionPenalty?: number;
  reliabilityScore?: number;
  reliabilityLabel?: "Validated" | "Usable" | "Watch" | "Not validated";
  reliabilityNote?: string;
};

export default function Recommendations() {
  const utils = trpc.useUtils();
  const { data: recommendationPayload, isLoading, isError, error } = trpc.analysis.getRecommendations.useQuery(undefined, {
    staleTime: 30 * 24 * 60 * 60 * 1000,
    gcTime: 31 * 24 * 60 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
  const { data: sourceStatus } = trpc.stocks.getSourceStatus.useQuery(undefined, { staleTime: 5 * 60 * 1000, retry: 0 });
  const refreshMutation = trpc.analysis.refreshRecommendations.useMutation({
    onSuccess: (payload) => {
      utils.analysis.getRecommendations.setData(undefined, payload);
      toast.success("Recommendation snapshot refreshed", {
        description: "The new signal set is now stable for 30 days.",
      });
    },
    onError: (refreshError) => {
      toast.error("Refresh was not completed", { description: refreshError.message });
    },
  });

  const recommendations = (recommendationPayload?.recommendations ?? []) as Recommendation[];
  const generatedAt = recommendationPayload?.generatedAt;
  const nextRefreshAt = recommendationPayload?.nextRefreshAt;
  const dataSource = recommendationPayload?.dataSource;
  const methodology = recommendationPayload?.methodology;
  const stabilityWindow = recommendationPayload?.stabilityWindow ?? "30 days";
  const snapshotFreshness = generatedAt ? getRecommendationSnapshotFreshness(new Date(generatedAt)) : "fresh";
  const snapshotAgeDays = generatedAt ? getRecommendationSnapshotAgeDays(new Date(generatedAt)) : 0;
  const expiryRisk = nextRefreshAt ? getRecommendationSnapshotExpiryRisk(new Date(nextRefreshAt)) : "normal";
  const daysRemaining = nextRefreshAt ? getRecommendationSnapshotDaysRemaining(new Date(nextRefreshAt)) : 0;

  const groupedBySignal = useMemo(() => {
    return recommendations.reduce<Record<string, Recommendation[]>>((acc, stock) => {
      const signal = stock.signal || "Hold";
      if (!acc[signal]) acc[signal] = [];
      acc[signal].push(stock);
      return acc;
    }, {});
  }, [recommendations]);

  const averageConfidence = useMemo(() => {
    if (recommendations.length === 0) return 0;
    return Math.round(recommendations.reduce((sum, stock) => sum + (stock.confidenceScore ?? 0), 0) / recommendations.length);
  }, [recommendations]);

  const dailyDecisionCounts = useMemo(() => {
    return recommendations.reduce<Record<string, number>>((counts, stock) => {
      const decision = stock.dailyDecision || "WAIT";
      counts[decision] = (counts[decision] || 0) + 1;
      return counts;
    }, {});
  }, [recommendations]);

  const averageDataQuality = useMemo(() => {
    if (recommendations.length === 0) return 0;
    return Math.round(recommendations.reduce((sum, stock) => sum + (stock.dataQualityScore ?? 0), 0) / recommendations.length);
  }, [recommendations]);

  const averageReliability = useMemo(() => {
    if (recommendations.length === 0) return 0;
    return Math.round(recommendations.reduce((sum, stock) => sum + (stock.reliabilityScore ?? 0), 0) / recommendations.length);
  }, [recommendations]);

  const validatedCount = useMemo(() => recommendations.filter((stock) => stock.reliabilityLabel === "Validated").length, [recommendations]);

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
    if (signal.includes("Buy")) return <TrendingUp className="h-4 w-4" />;
    if (signal.includes("Sell")) return <TrendingDown className="h-4 w-4" />;
    return <Info className="h-4 w-4" />;
  };

  const getExpiryMessage = () => {
    if (expiryRisk === "urgent") return `Snapshot expires in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}. Refresh before relying on these signals.`;
    if (expiryRisk === "attention") return `Snapshot expires in ${daysRemaining} days. Consider refreshing when market conditions change.`;
    if (expiryRisk === "expired") return "Snapshot has expired. Refresh now to calculate a new recommendation set.";
    if (snapshotFreshness === "old") return `This snapshot is ${Math.floor(snapshotAgeDays)} days old. Review current market data before acting.`;
    if (snapshotFreshness === "aging") return `This snapshot is ${Math.floor(snapshotAgeDays)} days old. Signals are stable, but market conditions may have changed.`;
    return "This snapshot is within its normal monthly stability window.";
  };

  const signalOrder: Signal[] = ["Strong Buy", "Buy", "Hold", "Sell", "Strong Sell"];
  const expiryAlert = expiryRisk === "urgent" || expiryRisk === "expired" || snapshotFreshness === "old";
  const attentionAlert = expiryRisk === "attention" || snapshotFreshness === "aging";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Buy/Sell/Hold Recommendations</h1>
            <Badge variant="secondary" className="gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Stable snapshot</Badge>
          </div>
          <p className="mt-2 text-muted-foreground">A practical daily decision layer combining technical confirmation, trend, volatility, liquidity, and data quality.</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
            <Badge variant="outline" className={dataSource === "nepse-data-api" ? "border-emerald-300 text-emerald-700" : "border-amber-300 text-amber-800"}>{dataSource === "nepse-data-api" ? "Live NEPSE quotes" : "Fallback data active"}</Badge>
            {sourceStatus?.liveQuotes && <span className="text-emerald-700">Live quote fetch verified</span>}
            {!sourceStatus?.liveQuotes && <span className="text-amber-700">Do not treat this snapshot as live-market evidence</span>}
            {sourceStatus?.lastLiveSuccessAt && <span>Last live fetch: {new Date(sourceStatus.lastLiveSuccessAt).toLocaleString()}</span>}
            {!sourceStatus?.lastLiveSuccessAt && sourceStatus?.lastFallbackAt && <span className="text-amber-700">Fallback since: {new Date(sourceStatus.lastFallbackAt).toLocaleString()}</span>}
            {generatedAt && (
              <span className={`inline-flex items-center gap-1 font-medium ${snapshotFreshness === "old" ? "text-red-700" : snapshotFreshness === "aging" ? "text-amber-700" : "text-foreground"}`}>
                <span className={`h-2 w-2 rounded-full ${snapshotFreshness === "old" ? "bg-red-500" : snapshotFreshness === "aging" ? "bg-amber-500" : "bg-emerald-500"}`} />
                Snapshot age: {formatSnapshotAge(generatedAt)} · stable for {stabilityWindow}
              </span>
            )}
            {generatedAt && <span>Created {new Date(generatedAt).toLocaleString()}</span>}
            {nextRefreshAt && <span>Expires {new Date(nextRefreshAt).toLocaleString()}</span>}
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="shrink-0 gap-2"
          onClick={() => refreshMutation.mutate()}
          disabled={refreshMutation.isPending}
        >
          <RefreshCw className={`h-4 w-4 ${refreshMutation.isPending ? "animate-spin" : ""}`} />
          {refreshMutation.isPending ? "Refreshing…" : "Refresh snapshot"}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {daysRemaining > 0 ? `${daysRemaining} days until next automatic refresh` : "Refresh required"}</span>
        {methodology && <span className="hidden md:inline">• {methodology}</span>}
      </div>

      {(expiryAlert || attentionAlert) && (
        <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${expiryAlert ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-800"}`} role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">{expiryRisk === "expired" ? "Recommendation snapshot expired" : expiryRisk === "urgent" ? "Monthly snapshot needs attention" : "Aging market snapshot"}</p>
            <p className="mt-0.5 opacity-90">{getExpiryMessage()} Use <strong>Refresh snapshot</strong> to intentionally start a new 30-day window.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {signalOrder.map((signal) => {
          const count = groupedBySignal[signal]?.length || 0;
          const colors = getSignalColor(signal);
          return (
            <Card key={signal} className={`border-2 ${colors.border}`}>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className={`text-3xl font-bold ${colors.text}`}>{count}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{signal}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
        <Card className="border-2 border-blue-200 bg-blue-50/40">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-700">{averageReliability}%</p>
              <p className="mt-1 text-xs text-muted-foreground">Avg. reliability</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-lg border border-blue-100 bg-blue-50/50 px-4 py-3 text-sm text-blue-900">
        <div className="flex items-start gap-3">
          <Gauge className="mt-0.5 h-4 w-4 shrink-0" />
          <div><span className="font-semibold">Indicator agreement is not reliability.</span> Reliability combines walk-forward evidence, data quality, trend, liquidity, volatility, and conflict penalties. The engine returns WAIT when evidence is insufficient; scores are not probabilities of profit.</div>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daily-life playbook</CardTitle>
          <CardDescription>Use the action plan as a checklist, not as an automatic order.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Action mix</p><p className="mt-1 font-semibold text-foreground">{dailyDecisionCounts.BUY || 0} buy · {dailyDecisionCounts.ACCUMULATE || 0} add</p><p className="text-xs text-muted-foreground">{dailyDecisionCounts.HOLD || 0} hold · {(dailyDecisionCounts.REDUCE || 0) + (dailyDecisionCounts.SELL || 0)} reduce/sell</p></div>
          <div className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Data quality</p><p className="mt-1 font-semibold text-foreground">{averageDataQuality}% average</p><p className="text-xs text-muted-foreground">WAIT when history is insufficient</p></div>
          <div className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Risk control</p><p className="mt-1 font-semibold text-foreground">ATR-based stop</p><p className="text-xs text-muted-foreground">1.5× ATR stop · 3× ATR target</p></div>
          <div className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Evidence</p><p className="mt-1 font-semibold text-foreground">{validatedCount} validated</p><p className="text-xs text-muted-foreground">Walk-forward hit rate, not profit probability</p></div>
        </CardContent>
      </Card>

      {isError && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="flex items-start gap-3 py-5 text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div><p className="font-semibold">Recommendations could not be loaded</p><p className="text-sm opacity-90">{error?.message || "Try again shortly."}</p></div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {signalOrder.map((signal) => {
          const stocks = groupedBySignal[signal] || [];
          if (stocks.length === 0) return null;
          const colors = getSignalColor(signal);
          return (
            <Card key={signal} className={`border-2 ${colors.border}`}>
              <CardHeader className={colors.bg}>
                <div className="flex items-center gap-2">
                  {getSignalIcon(signal)}
                  <CardTitle className={colors.text}>{signal}</CardTitle>
                  <Badge variant="secondary" className="ml-auto">{stocks.length} stocks</Badge>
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
                        <TableHead className="text-right">Daily view</TableHead>
                        <TableHead className="text-right">Confidence</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stocks.map((stock) => (
                        <TableRow key={stock.id ?? stock.symbol} className="hover:bg-muted/50">
                          <TableCell className="font-semibold text-foreground">{stock.symbol}</TableCell>
                          <TableCell className="max-w-xs truncate text-sm text-muted-foreground">{stock.companyName || "—"}</TableCell>
                          <TableCell className="text-right font-medium">Rs. {(stock.currentPrice / 100).toFixed(2)}</TableCell>
                          <TableCell className="text-right"><span className={stock.percentageChange >= 0 ? "text-green-600" : "text-red-600"}>{stock.percentageChange >= 0 ? "+" : ""}{stock.percentageChange.toFixed(2)}%</span></TableCell>
                          <TableCell className="text-right text-sm">{stock.rsi.toFixed(1)}</TableCell>
                          <TableCell className="text-right text-sm">{stock.macd.toFixed(4)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex min-w-28 flex-col items-end gap-1" title={stock.actionPlan || undefined}>
                              <span className={`font-semibold ${stock.dailyDecision === "BUY" || stock.dailyDecision === "ACCUMULATE" ? "text-green-700" : stock.dailyDecision === "SELL" || stock.dailyDecision === "REDUCE" ? "text-red-700" : stock.dailyDecision === "WAIT" ? "text-slate-600" : "text-amber-700"}`}>{stock.dailyDecision || "WAIT"}</span>
                              <span className="text-[11px] text-muted-foreground">{stock.riskLevel || "Risk watch"} · {stock.marketRegime || "—"}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex min-w-24 flex-col items-end gap-1">
                              <span className={`font-semibold ${stock.reliabilityLabel === "Validated" ? "text-blue-700" : stock.reliabilityLabel === "Usable" ? "text-emerald-700" : "text-amber-700"}`}>{stock.reliabilityScore ?? 0}% {stock.reliabilityLabel || "Watch"}</span>
                              <span className="text-[11px] text-muted-foreground">{stock.historicalHitRate !== null && stock.historicalHitRate !== undefined ? `${stock.historicalHitRate}% hit rate · ${stock.validationSamples ?? 0} samples` : "Not enough validation samples"}</span>
                              <span className="text-[11px] text-muted-foreground">Agreement: {stock.signalAgreement || `${stock.alignedIndicators ?? 0}/3 indicators align`}</span>
                            </div>
                          </TableCell>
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

      {isLoading && (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}</div>
      )}

      {!isLoading && !isError && recommendations.length === 0 && (
        <Card className="border-border shadow-sm">
          <CardContent className="py-12"><div className="text-center"><AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" /><p className="mb-2 text-lg font-semibold text-foreground">No Recommendations Available</p><p className="text-muted-foreground">Unable to fetch stock recommendations at this time</p></div></CardContent>
        </Card>
      )}
    </div>
  );
}
