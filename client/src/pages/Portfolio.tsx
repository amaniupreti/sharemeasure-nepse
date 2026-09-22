import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { formatQuantityDraft, formatRupeeDraft, validatePortfolioDraft } from "../../../shared/portfolio";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, BriefcaseBusiness, Pencil, Plus, ShieldAlert, Target, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";

type HoldingForm = {
  symbol: string;
  quantity: string;
  buyPrice: string;
  purchaseDate: string;
  fees: string;
  targetPrice: string;
  stopLoss: string;
  notes: string;
};

type Holding = {
  id: number;
  symbol: string;
  quantity: number;
  buyPrice: number;
  purchaseDate: string | Date | null;
  fees: number;
  targetPrice: number | null;
  stopLoss: number | null;
  notes?: string | null;
  currentPrice: number;
  currentValue: number;
  investedValue: number;
  gain: number;
  gainPercent: number;
  percentageChange: number;
  signal: "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell";
  dailyDecision: "BUY" | "ACCUMULATE" | "HOLD" | "REDUCE" | "SELL" | "WAIT";
  decisionScore: number;
  riskLevel: "Low" | "Moderate" | "High" | "Avoid";
  marketRegime: string;
  actionPlan: string;
  positionSizePct: number;
  suggestedEntry: number | null;
  suggestedStop: number | null;
  suggestedTarget: number | null;
  rewardRiskRatio: number | null;
  dataQualityLabel: "Good" | "Watch" | "Insufficient";
  validationSamples: number;
  historicalHitRate: number | null;
  contradictionPenalty: number;
  reliabilityScore: number;
  reliabilityLabel: "Validated" | "Usable" | "Watch" | "Not validated";
  reliabilityNote: string;
  status: string;
};

const today = () => new Date().toISOString().slice(0, 10);

const blankForm = (): HoldingForm => ({
  symbol: "",
  quantity: "",
  buyPrice: "",
  purchaseDate: "",
  fees: "0",
  targetPrice: "",
  stopLoss: "",
  notes: "",
});

const paisaToRupees = (value: number | null | undefined) => (value ? (value / 100).toFixed(2) : "");

const formatMoney = (value: number) => `Rs. ${(value / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const signalClass = (signal: string) => {
  if (signal === "Strong Buy") return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (signal === "Buy") return "bg-green-50 text-green-700 border-green-200";
  if (signal === "Hold") return "bg-amber-50 text-amber-700 border-amber-200";
  if (signal === "Sell") return "bg-rose-50 text-rose-700 border-rose-200";
  if (signal === "Strong Sell") return "bg-red-100 text-red-800 border-red-300";
  return "bg-muted text-muted-foreground border-border";
};

const decisionClass = (decision: string) => {
  if (decision === "BUY" || decision === "ACCUMULATE") return "bg-green-50 text-green-700 border-green-200";
  if (decision === "SELL" || decision === "REDUCE") return "bg-rose-50 text-rose-700 border-rose-200";
  if (decision === "WAIT") return "bg-slate-100 text-slate-700 border-slate-300";
  return "bg-amber-50 text-amber-700 border-amber-200";
};

const dateValue = (value: string | Date | null | undefined) => {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
};

const displayPurchaseDate = (value: string | Date | null | undefined) => {
  if (!value) return "Purchase date not recorded";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "Purchase date not recorded" : `Bought ${parsed.toLocaleDateString()}`;
};

export default function Portfolio() {
  const { isAuthenticated } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<HoldingForm>(blankForm);
  const [stockQuery, setStockQuery] = useState("");
  const [stockPickerOpen, setStockPickerOpen] = useState(false);

  const { data: portfolio, isLoading, refetch } = trpc.portfolio.list.useQuery(undefined, { enabled: isAuthenticated });
  const { data: allStocks } = trpc.stocks.getAll.useQuery();

  const resetForm = () => {
    setFormData(blankForm());
    setEditingId(null);
    setStockQuery("");
    setStockPickerOpen(false);
  };

  const addMutation = trpc.portfolio.add.useMutation({
    onSuccess: () => {
      toast.success("Holding added to your portfolio");
      setDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error) => toast.error(error.message || "Could not add holding"),
  });

  const updateMutation = trpc.portfolio.update.useMutation({
    onSuccess: () => {
      toast.success("Holding details updated");
      setDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error) => toast.error(error.message || "Could not update holding"),
  });

  const deleteMutation = trpc.portfolio.delete.useMutation({
    onSuccess: () => {
      toast.success("Holding removed from your portfolio");
      refetch();
    },
    onError: (error) => toast.error(error.message || "Could not remove holding"),
  });

  const holdings = (portfolio ?? []) as Holding[];
  const filteredStocks = useMemo(() => {
    const query = stockQuery.trim().toLowerCase();
    const stocks = allStocks ?? [];
    if (!query) return stocks.slice(0, 12);
    return stocks.filter((stock: any) => `${stock.symbol} ${stock.companyName}`.toLowerCase().includes(query)).slice(0, 12);
  }, [allStocks, stockQuery]);

  const summary = useMemo(() => {
    const invested = holdings.reduce((sum, item) => sum + item.investedValue, 0);
    const pricedHoldings = holdings.filter((item) => item.currentPrice > 0);
    const current = pricedHoldings.reduce((sum, item) => sum + item.currentValue, 0);
    const pricedInvested = pricedHoldings.reduce((sum, item) => sum + item.investedValue, 0);
    const gain = pricedHoldings.length > 0 ? current - pricedInvested : 0;
    const buys = holdings.filter((item) => item.dailyDecision === "BUY" || item.dailyDecision === "ACCUMULATE").length;
    const sells = holdings.filter((item) => item.dailyDecision === "SELL" || item.dailyDecision === "REDUCE").length;
    const recommendation = buys > sells ? (buys >= Math.max(2, holdings.length / 2) ? "Buy" : "Hold") : sells > buys ? (sells >= Math.max(2, holdings.length / 2) ? "Sell" : "Hold") : "Hold";
    return {
      invested,
      current,
      gain,
      gainPercent: pricedInvested > 0 ? (gain / pricedInvested) * 100 : 0,
      recommendation,
      buyCount: buys,
      sellCount: sells,
      holdCount: holdings.length - buys - sells,
      pricedCount: pricedHoldings.length,
    };
  }, [holdings]);

  const openAddDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (holding: Holding) => {
    setEditingId(holding.id);
    setFormData({
      symbol: holding.symbol,
      quantity: String(holding.quantity),
      buyPrice: paisaToRupees(holding.buyPrice),
      purchaseDate: dateValue(holding.purchaseDate),
      fees: paisaToRupees(holding.fees) || "0",
      targetPrice: paisaToRupees(holding.targetPrice),
      stopLoss: paisaToRupees(holding.stopLoss),
      notes: holding.notes || "",
    });
    setDialogOpen(true);
  };

  const setField = (field: keyof HoldingForm, value: string) => setFormData((current) => ({ ...current, [field]: value }));
  const normalizeField = (field: keyof HoldingForm) => {
    const value = formData[field];
    setField(field, field === "quantity" ? formatQuantityDraft(value) : formatRupeeDraft(value));
  };

  const submitHolding = () => {
    const result = validatePortfolioDraft(formData);
    if (!result.ok) return toast.error(result.error);
    if (editingId) updateMutation.mutate({ id: editingId, ...result.payload });
    else addMutation.mutate(result.payload);
  };

  if (!isAuthenticated) {
    return (
      <Card className="border-border shadow-sm">
        <CardContent className="py-12 text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" />
          <p className="mb-2 text-lg font-semibold text-foreground">Login Required</p>
          <p className="mx-auto max-w-xl text-muted-foreground">Log in to save holdings and receive portfolio-specific recommendations.</p>
          <Button onClick={() => startLogin()} className="mt-5">Log in to continue</Button>
        </CardContent>
      </Card>
    );
  }

  const saving = addMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Personal investor workspace</p>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">My Portfolio</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Record your cost basis, risk plan, and position notes so every recommendation is easier to act on.</p>
        </div>
        <Button onClick={openAddDialog} className="gap-2 self-start md:self-auto"><Plus className="h-4 w-4" />Add Holding</Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit holding details" : "Add a holding"}</DialogTitle>
            <DialogDescription>{editingId ? "Update your cost basis and risk plan. Changes apply only to this portfolio position." : "Capture the details you need to evaluate this position over time."}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-foreground">NEPSE stock</label>
              <div className="relative mt-1">
                <Input disabled={Boolean(editingId)} role="combobox" aria-expanded={stockPickerOpen} value={stockQuery} placeholder="Search by symbol or company name" onFocus={() => setStockPickerOpen(true)} onChange={(event) => { setStockQuery(event.target.value); setField("symbol", ""); setStockPickerOpen(true); }} />
                {stockPickerOpen && !editingId && <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-lg">
                  {filteredStocks.length > 0 ? filteredStocks.map((stock: any) => <button type="button" key={stock.id ?? stock.symbol} className="flex w-full items-start gap-2 rounded px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => { setField("symbol", stock.symbol); setStockQuery(stock.symbol); setStockPickerOpen(false); }}><span className="font-semibold text-foreground">{stock.symbol}</span><span className="truncate text-muted-foreground">{stock.companyName}</span></button>) : <p className="px-3 py-2 text-sm text-muted-foreground">No matching NEPSE company found.</p>}
                </div>}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Search the listed-company catalog, then select a result.</p>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Quantity</label>
              <Input type="text" inputMode="numeric" placeholder="e.g. 100" value={formData.quantity} onChange={(event) => setField("quantity", event.target.value)} onBlur={() => normalizeField("quantity")} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Average buy price (Rs.)</label>
              <Input type="text" inputMode="decimal" placeholder="e.g. 1,650.00" value={formData.buyPrice} onChange={(event) => setField("buyPrice", event.target.value)} onBlur={() => normalizeField("buyPrice")} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Purchase date <span className="font-normal text-muted-foreground">(optional)</span></label>
              <Input type="date" value={formData.purchaseDate} onChange={(event) => setField("purchaseDate", event.target.value)} />
              <p className="mt-1 text-xs text-muted-foreground">Leave blank if you do not know when you bought this holding.</p>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Buy-side fees (Rs.)</label>
              <Input type="text" inputMode="decimal" placeholder="e.g. 125.00" value={formData.fees} onChange={(event) => setField("fees", event.target.value)} onBlur={() => normalizeField("fees")} />
            </div>
            <div>
              <label className="flex items-center gap-1 text-sm font-medium text-foreground"><Target className="h-3.5 w-3.5 text-emerald-600" />Target price (Rs.)</label>
              <Input type="text" inputMode="decimal" placeholder="Optional profit target" value={formData.targetPrice} onChange={(event) => setField("targetPrice", event.target.value)} onBlur={() => normalizeField("targetPrice")} />
            </div>
            <div>
              <label className="flex items-center gap-1 text-sm font-medium text-foreground"><ShieldAlert className="h-3.5 w-3.5 text-rose-600" />Stop-loss (Rs.)</label>
              <Input type="text" inputMode="decimal" placeholder="Optional risk limit" value={formData.stopLoss} onChange={(event) => setField("stopLoss", event.target.value)} onBlur={() => normalizeField("stopLoss")} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-foreground">Investment notes</label>
              <textarea value={formData.notes} onChange={(event) => setField("notes", event.target.value)} maxLength={500} rows={3} placeholder="Why did you buy? What would change your thesis?" className="mt-1 w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
              <p className="mt-1 text-right text-xs text-muted-foreground">{formData.notes.length}/500</p>
            </div>
            <Button onClick={submitHolding} disabled={saving} className="sm:col-span-2">{saving ? "Saving..." : editingId ? "Save Changes" : "Save Holding"}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {holdings.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Card><CardContent className="pt-5"><p className="text-xs uppercase tracking-wide text-muted-foreground">Invested cost</p><p className="mt-2 text-xl font-bold">{formatMoney(summary.invested)}</p></CardContent></Card>
            <Card><CardContent className="pt-5"><p className="text-xs uppercase tracking-wide text-muted-foreground">Current value</p><p className="mt-2 text-xl font-bold">{summary.pricedCount > 0 ? formatMoney(summary.current) : "Unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">{summary.pricedCount}/{holdings.length} quotes available</p></CardContent></Card>
            <Card><CardContent className="pt-5"><p className="text-xs uppercase tracking-wide text-muted-foreground">Unrealized P/L</p><p className={`mt-2 text-xl font-bold ${summary.pricedCount === 0 ? "text-muted-foreground" : summary.gain >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{summary.pricedCount > 0 ? formatMoney(summary.gain) : "Unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">Based on priced holdings only</p></CardContent></Card>
            <Card><CardContent className="pt-5"><p className="text-xs uppercase tracking-wide text-muted-foreground">Portfolio return</p><p className={`mt-2 text-xl font-bold ${summary.pricedCount === 0 ? "text-muted-foreground" : summary.gainPercent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{summary.pricedCount > 0 ? `${summary.gainPercent >= 0 ? "+" : ""}${summary.gainPercent.toFixed(2)}%` : "Unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">Not calculated for missing quotes</p></CardContent></Card>
            <Card className="border-primary/30 bg-primary/[0.04]"><CardContent className="pt-5"><p className="text-xs uppercase tracking-wide text-muted-foreground">Overall view</p><Badge className={`mt-2 ${signalClass(summary.recommendation)}`} variant="outline">{summary.recommendation}</Badge><p className="mt-2 text-xs text-muted-foreground">{summary.buyCount} buy · {summary.holdCount} hold · {summary.sellCount} sell</p></CardContent></Card>
          </div>

          <Card className="border-border/80 bg-muted/20"><CardContent className="flex flex-col gap-3 p-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between"><span><strong className="text-foreground">Portfolio view:</strong> {summary.recommendation} based on risk-aware daily decisions across your holdings.</span><span className="text-xs">Technical signals are decision support, not guaranteed outcomes.</span></CardContent></Card>
        </>
      )}

      {isLoading ? <div className="space-y-4">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-16 w-full" />)}</div> : holdings.length > 0 ? (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BriefcaseBusiness className="h-5 w-5 text-primary" />Holdings detail</CardTitle><CardDescription>{holdings.length} position{holdings.length === 1 ? "" : "s"}. Cost includes your recorded buy-side fees.</CardDescription></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="border-t"><TableHead>Stock</TableHead><TableHead>Position</TableHead><TableHead>Price plan</TableHead><TableHead>Value / P&L</TableHead><TableHead>Daily plan</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>{holdings.map((holding) => {
                  const allocation = summary.current > 0 ? (holding.currentValue / summary.current) * 100 : 0;
                  return <TableRow key={holding.id} className="align-top hover:bg-muted/40">
                    <TableCell><p className="font-semibold text-foreground">{holding.symbol}</p><p className="mt-1 text-xs text-muted-foreground">{displayPurchaseDate(holding.purchaseDate)}</p><p className="text-xs text-muted-foreground">{allocation.toFixed(1)}% allocation</p></TableCell>
                    <TableCell><p>{holding.quantity.toLocaleString()} shares</p><p className="mt-1 text-xs text-muted-foreground">Avg. {formatMoney(holding.buyPrice)}</p><p className="text-xs text-muted-foreground">Fees {formatMoney(holding.fees || 0)}</p></TableCell>
                    <TableCell><p className="text-sm">Now {holding.currentPrice > 0 ? formatMoney(holding.currentPrice) : "Unavailable"}</p><p className="mt-1 text-xs text-emerald-700">Target {holding.targetPrice ? formatMoney(holding.targetPrice) : "Not set"}</p><p className="text-xs text-rose-700">Stop {holding.stopLoss ? formatMoney(holding.stopLoss) : "Not set"}</p><div className="mt-2 border-t border-border/60 pt-2 text-xs text-primary"><p>Model entry {holding.suggestedEntry ? formatMoney(holding.suggestedEntry) : "—"}</p><p>Model stop {holding.suggestedStop ? formatMoney(holding.suggestedStop) : "—"}</p><p>Model target {holding.suggestedTarget ? formatMoney(holding.suggestedTarget) : "—"}</p><p>Max size {holding.positionSizePct}%</p></div></TableCell>
                    <TableCell>{holding.currentPrice > 0 ? <><p className="text-sm">{formatMoney(holding.currentValue)}</p><p className={`mt-1 text-sm font-medium ${holding.gain >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{holding.gain >= 0 ? "+" : ""}{formatMoney(holding.gain)} ({holding.gainPercent >= 0 ? "+" : ""}{holding.gainPercent.toFixed(2)}%)</p></> : <><p className="text-sm text-muted-foreground">Quote unavailable</p><p className="mt-1 text-xs text-muted-foreground">P/L not calculated</p></>}</TableCell>
                    <TableCell><Badge className={decisionClass(holding.dailyDecision)} variant="outline">{holding.dailyDecision}</Badge><p className="mt-2 text-xs font-medium text-foreground">{holding.status}</p><p className="mt-1 text-xs text-muted-foreground">{holding.riskLevel} risk · {holding.marketRegime}</p><p className="mt-1 max-w-[250px] text-xs text-muted-foreground" title={holding.actionPlan}>{holding.actionPlan}</p><p className="mt-1 text-[11px] text-muted-foreground">Reliability: {holding.reliabilityScore}% {holding.reliabilityLabel} · {holding.historicalHitRate !== null ? `${holding.historicalHitRate}% hit rate` : "not validated"}</p><p className="mt-1 text-[11px] text-muted-foreground">Technical: {holding.signal} · Data: {holding.dataQualityLabel}{holding.contradictionPenalty > 0 ? ` · Conflict -${holding.contradictionPenalty}` : ""}</p>{holding.notes && <p className="mt-1 max-w-[220px] truncate text-xs text-muted-foreground" title={holding.notes}>{holding.notes}</p>}</TableCell>
                    <TableCell><div className="flex justify-end gap-1"><Button variant="ghost" size="sm" onClick={() => openEditDialog(holding)} aria-label={`Edit ${holding.symbol}`}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(holding.id)} disabled={deleteMutation.isPending} aria-label={`Remove ${holding.symbol}`}><Trash2 className="h-4 w-4 text-rose-600" /></Button></div></TableCell>
                  </TableRow>;
                })}</TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed"><CardContent className="py-16 text-center"><BriefcaseBusiness className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-40" /><p className="mb-2 text-lg font-semibold text-foreground">No holdings yet</p><p className="mx-auto mb-5 max-w-md text-muted-foreground">Add a position with its cost basis, purchase date, target, and stop-loss so ShareMeasure can put the recommendation in context.</p><Button onClick={openAddDialog} className="gap-2"><Plus className="h-4 w-4" />Add your first holding</Button></CardContent></Card>
      )}
    </div>
  );
}
