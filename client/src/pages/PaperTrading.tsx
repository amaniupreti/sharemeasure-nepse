import { useState } from "react";
import { AlertTriangle, ClipboardCheck, RefreshCw, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const money = (value: number | null | undefined) => value == null ? "—" : `Rs. ${(value / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const percent = (bps: number | null | undefined) => bps == null ? "—" : `${(bps / 100).toFixed(2)}%`;

export default function PaperTrading() {
  const utils = trpc.useUtils();
  const { data, isLoading, isError } = trpc.paperTrades.list.useQuery(undefined, { retry: 0 });
  const { data: sourceStatus } = trpc.stocks.getSourceStatus.useQuery(undefined, { staleTime: 5 * 60 * 1000, retry: 0 });
  const [symbol, setSymbol] = useState("");
  const [action, setAction] = useState<"BUY" | "ACCUMULATE" | "HOLD" | "REDUCE" | "SELL" | "WAIT">("BUY");
  const [entryPrice, setEntryPrice] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [stopPrice, setStopPrice] = useState("");
  const [horizonDays, setHorizonDays] = useState("20");

  const addTrade = trpc.paperTrades.add.useMutation({
    onSuccess: () => {
      toast.success("Paper trade recorded", { description: "It will remain unresolved until verified later quotes are available." });
      utils.paperTrades.list.invalidate();
      setSymbol(""); setEntryPrice(""); setTargetPrice(""); setStopPrice("");
    },
    onError: (error) => toast.error("Could not record paper trade", { description: error.message }),
  });
  const evaluate = trpc.paperTrades.evaluate.useMutation({
    onSuccess: (result) => { toast.message(result.message); utils.paperTrades.list.invalidate(); },
    onError: (error) => toast.error("Evaluation failed", { description: error.message }),
  });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsePaisa = (value: string) => Math.round(Number(value) * 100);
    const entry = parsePaisa(entryPrice);
    if (!symbol.trim() || !Number.isFinite(entry) || entry <= 0) {
      toast.error("Enter a symbol and a valid entry price.");
      return;
    }
    addTrade.mutate({
      symbol: symbol.trim().toUpperCase(), action, entryPrice: entry,
      targetPrice: targetPrice ? parsePaisa(targetPrice) : undefined,
      stopPrice: stopPrice ? parsePaisa(stopPrice) : undefined,
      horizonDays: Math.max(1, Math.min(120, Number(horizonDays) || 20)),
      dataSource: sourceStatus?.source === "nepse-data-api" ? "nepse-data-api" : "stable-fallback",
    });
  };

  const summary = data?.summary;
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2"><h1 className="text-4xl font-bold tracking-tight">Paper Audit</h1><Badge variant="secondary"><ClipboardCheck className="mr-1 h-3.5 w-3.5" /> No real orders</Badge></div>
          <p className="mt-2 max-w-3xl text-muted-foreground">Record what the model would have done, then evaluate it only against later verified NEPSE quotes. This is a measurement tool, not a profit guarantee.</p>
        </div>
        <Button variant="outline" onClick={() => evaluate.mutate()} disabled={evaluate.isPending || !sourceStatus?.liveQuotes} className="gap-2"><RefreshCw className={evaluate.isPending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />{evaluate.isPending ? "Evaluating…" : "Evaluate outcomes"}</Button>
      </div>

      {!sourceStatus?.liveQuotes && <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><div><p className="font-semibold">Verified live quotes are unavailable.</p><p className="mt-1">New paper trades can be recorded, but outcomes will remain unresolved until the source-status badge reports live NEPSE quotes.</p></div></div>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[['Trades', summary?.total ?? 0], ['Resolved', summary?.resolved ?? 0], ['Unresolved', summary?.unresolved ?? 0], ['Hit rate', summary?.hitRate == null ? '—' : `${summary.hitRate}%`], ['Average return', percent(summary?.averageReturnBps)], ['Worst resolved', percent(summary?.maxDrawdownBps)]].map(([label, value]) => <Card key={String(label)}><CardContent className="pt-5"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></CardContent></Card>)}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Card><CardHeader><CardTitle>Record a model decision</CardTitle><CardDescription>Use the exact quote and action shown by ShareMeasure. Fallback-origin trades are visibly tagged and are not treated as validated evidence.</CardDescription></CardHeader><CardContent><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Label htmlFor="paper-symbol">Symbol</Label><Input id="paper-symbol" value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="NABIL" /></div>
          <div><Label htmlFor="paper-action">Action</Label><select id="paper-action" value={action} onChange={(e) => setAction(e.target.value as typeof action)} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option>BUY</option><option>ACCUMULATE</option><option>HOLD</option><option>REDUCE</option><option>SELL</option><option>WAIT</option></select></div>
          <div><Label htmlFor="paper-entry">Entry price (Rs.)</Label><Input id="paper-entry" type="number" min="0.01" step="0.01" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} placeholder="500.00" /></div>
          <div><Label htmlFor="paper-target">Target (optional, Rs.)</Label><Input id="paper-target" type="number" min="0.01" step="0.01" value={targetPrice} onChange={(e) => setTargetPrice(e.target.value)} placeholder="550.00" /></div>
          <div><Label htmlFor="paper-stop">Stop (optional, Rs.)</Label><Input id="paper-stop" type="number" min="0.01" step="0.01" value={stopPrice} onChange={(e) => setStopPrice(e.target.value)} placeholder="475.00" /></div>
          <div><Label htmlFor="paper-horizon">Evaluation horizon (days)</Label><Input id="paper-horizon" type="number" min="1" max="120" value={horizonDays} onChange={(e) => setHorizonDays(e.target.value)} /></div>
          <Button type="submit" disabled={addTrade.isPending} className="sm:col-span-2">{addTrade.isPending ? "Recording…" : "Record paper trade"}</Button>
        </form></CardContent></Card>

        <Card><CardHeader><CardTitle>Audit history</CardTitle><CardDescription><ShieldCheck className="mr-1 inline h-4 w-4" />Resolved outcomes use later verified quotes only. Unresolved rows never count toward hit rate.</CardDescription></CardHeader><CardContent>{isLoading ? <p className="text-sm text-muted-foreground">Loading audit history…</p> : isError ? <p className="text-sm text-muted-foreground">Log in to view your paper audit history.</p> : data?.trades.length ? <div className="space-y-3">{data.trades.map((trade) => <div key={trade.id} className="rounded-lg border p-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">{trade.symbol} · {trade.action}</p><p className="text-xs text-muted-foreground">Entry {money(trade.entryPrice)} · {new Date(trade.entryDate).toLocaleDateString()} · {trade.dataSource === "nepse-data-api" ? "Live source" : "Fallback source"}</p></div><Badge variant={trade.status === "unresolved" ? "outline" : trade.status === "won" ? "default" : "destructive"}>{trade.status}</Badge></div>{trade.exitPrice && <p className="mt-2 text-sm">Exit {money(trade.exitPrice)} · Directional return {percent(trade.returnBps)}</p>}<p className="mt-1 text-xs text-muted-foreground">{trade.outcomeNote || "Waiting for a verified quote, target/stop, or horizon completion."}</p></div>)}</div> : <p className="text-sm text-muted-foreground">No paper trades recorded yet. Start with a model decision and measure it before risking capital.</p>}</CardContent></Card>
      </div>
    </div>
  );
}
