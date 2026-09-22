import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Activity, Zap, ShieldCheck, Gauge, ShieldAlert } from "lucide-react";

export default function About() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">About ShareMeasure</h1>
        <p className="text-muted-foreground mt-2">Understanding our technical analysis algorithms</p>
      </div>

      {/* Overview */}
      <Card className="border-border shadow-sm bg-gradient-to-br from-primary/5 to-primary/2">
        <CardHeader>
          <CardTitle>What is ShareMeasure?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-foreground">
          <p>
            ShareMeasure is a NEPSE stock analysis platform that combines technical indicators with risk and
            data-quality checks to create a repeatable daily review process. The goal is not to predict every move,
            but to make decisions more consistent, explainable, and disciplined.
          </p>
          <p>
            We analyze the available NEPSE company and price data, calculate technical indicators, confirm the
            broader trend, measure volatility and liquidity, and return WAIT when the available history is not
            strong enough to support a decision.
          </p>
        </CardContent>
      </Card>

      {/* Algorithms */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Technical Analysis Algorithms</h2>

        {/* RSI */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <div className="flex items-start gap-3">
              <Activity className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <CardTitle>Relative Strength Index (RSI)</CardTitle>
                <CardDescription>14-period momentum indicator</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-foreground">
              RSI measures the magnitude of recent price changes to evaluate overbought or oversold conditions.
              It oscillates between 0 and 100, with readings above 70 indicating overbought conditions and
              readings below 30 indicating oversold conditions.
            </p>
            <div className="bg-card border border-border/50 rounded-lg p-4 space-y-2">
              <p className="font-semibold text-foreground">Signal Thresholds:</p>
              <ul className="space-y-1 text-sm text-foreground">
                <li>
                  <span className="font-medium text-green-600">BUY</span>: RSI &lt; 30 (Oversold)
                </li>
                <li>
                  <span className="font-medium text-red-600">SELL</span>: RSI &gt; 70 (Overbought)
                </li>
                <li>
                  <span className="font-medium text-yellow-600">HOLD</span>: RSI between 30-70
                </li>
              </ul>
            </div>
            <p className="text-sm text-muted-foreground">
              Period: 14 days | Range: 0-100 | Best used with other indicators
            </p>
          </CardContent>
        </Card>

        {/* MACD */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <div className="flex items-start gap-3">
              <Zap className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <CardTitle>MACD (Moving Average Convergence Divergence)</CardTitle>
                <CardDescription>Trend-following momentum indicator</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-foreground">
              MACD is a trend-following momentum indicator that shows the relationship between two moving
              averages. It consists of the MACD line (12-period EMA minus 26-period EMA) and a signal line
              (9-period EMA of the MACD line).
            </p>
            <div className="bg-card border border-border/50 rounded-lg p-4 space-y-2">
              <p className="font-semibold text-foreground">Signal Generation:</p>
              <ul className="space-y-1 text-sm text-foreground">
                <li>
                  <span className="font-medium text-green-600">BUY</span>: MACD crosses above signal line
                </li>
                <li>
                  <span className="font-medium text-red-600">SELL</span>: MACD crosses below signal line
                </li>
                <li>
                  <span className="font-medium text-yellow-600">HOLD</span>: No crossover
                </li>
              </ul>
            </div>
            <p className="text-sm text-muted-foreground">
              Fast EMA: 12 | Slow EMA: 26 | Signal Line: 9 | Best for trend identification
            </p>
          </CardContent>
        </Card>

        {/* Bollinger Bands */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <div className="flex items-start gap-3">
              <TrendingUp className="w-6 h-6 text-purple-600 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <CardTitle>Bollinger Bands</CardTitle>
                <CardDescription>Volatility and support/resistance indicator</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-foreground">
              Bollinger Bands consist of a middle band (20-period SMA) and two outer bands set at ±2 standard
              deviations. They expand and contract based on volatility, helping identify overbought/oversold
              conditions and potential breakouts.
            </p>
            <div className="bg-card border border-border/50 rounded-lg p-4 space-y-2">
              <p className="font-semibold text-foreground">Signal Generation:</p>
              <ul className="space-y-1 text-sm text-foreground">
                <li>
                  <span className="font-medium text-green-600">BUY</span>: Price in lower 30% of bands
                </li>
                <li>
                  <span className="font-medium text-red-600">SELL</span>: Price in upper 30% of bands
                </li>
                <li>
                  <span className="font-medium text-yellow-600">HOLD</span>: Price in middle 40% of bands
                </li>
              </ul>
            </div>
            <p className="text-sm text-muted-foreground">
              Period: 20 days | Standard Deviations: ±2 | Best for volatility analysis
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Practical Daily Decision Framework */}
      <Card className="border-primary/20 bg-primary/[0.03] shadow-sm">
        <CardHeader>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-6 w-6 flex-shrink-0 text-primary" />
            <div>
              <CardTitle>Practical Daily Decision Framework</CardTitle>
              <CardDescription>How the signal becomes a usable routine instead of a single indicator guess</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-foreground">
          <p>The daily decision score combines the three technical signals with EMA trend confirmation, five-day momentum, recent volume versus its 20-day average, ATR-based volatility, and history completeness. The result is intentionally bounded: BUY and ACCUMULATE indicate staged entries, HOLD means wait for confirmation, REDUCE and SELL indicate protecting capital, and WAIT means the data should not be acted on.</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-border/60 bg-card p-4"><Gauge className="mb-2 h-5 w-5 text-primary" /><p className="font-semibold">Trend confirmation</p><p className="mt-1 text-sm text-muted-foreground">EMA20 versus EMA50 and price position identify bullish, bearish, or range-bound conditions.</p></div>
            <div className="rounded-lg border border-border/60 bg-card p-4"><ShieldAlert className="mb-2 h-5 w-5 text-rose-600" /><p className="font-semibold">Risk controls</p><p className="mt-1 text-sm text-muted-foreground">ATR sets a reference stop and target; higher volatility or weak liquidity reduces suggested exposure.</p></div>
            <div className="rounded-lg border border-border/60 bg-card p-4"><ShieldCheck className="mb-2 h-5 w-5 text-emerald-600" /><p className="font-semibold">Data-quality gate</p><p className="mt-1 text-sm text-muted-foreground">Incomplete or insufficient history produces WAIT rather than a forced BUY or SELL.</p></div>
          </div>
          <p className="text-sm text-muted-foreground"><strong className="text-foreground">Suggested routine:</strong> review once after the daily close, check the action plan and your own thesis, enter in small tranches only when risk is acceptable, and record what would invalidate the idea.</p>
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50/50 shadow-sm">
        <CardHeader>
          <CardTitle>How reliability is earned</CardTitle>
          <CardDescription>Confidence is not the same as historical evidence</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-foreground">
          <p>ShareMeasure now evaluates each signal with a walk-forward check: it calculates indicators using only earlier candles, then compares the direction with the next five available closes. The result reports the sample count and directional hit rate; it is evidence about this rule set, not a promise of profit.</p>
          <p>Reliability is reduced when the technical indicators contradict one another, the market is range-bound, volume is weak, history is incomplete, or the calculation uses stable fallback history. Fallback-derived outputs are capped at watch level. When the evidence does not clear the gate, the application returns <strong>WAIT</strong> and removes the suggested trade plan instead of manufacturing confidence.</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="rounded-lg border border-border/60 bg-card p-3"><p className="font-semibold">Validated</p><p className="mt-1 text-sm text-muted-foreground">Strong reliability with enough walk-forward evidence.</p></div>
            <div className="rounded-lg border border-border/60 bg-card p-3"><p className="font-semibold">Usable</p><p className="mt-1 text-sm text-muted-foreground">Evidence supports review, but risk controls still apply.</p></div>
            <div className="rounded-lg border border-border/60 bg-card p-3"><p className="font-semibold">Watch</p><p className="mt-1 text-sm text-muted-foreground">Do not treat the output as an entry signal.</p></div>
            <div className="rounded-lg border border-border/60 bg-card p-3"><p className="font-semibold">Not validated</p><p className="mt-1 text-sm text-muted-foreground">Insufficient history; action is blocked.</p></div>
          </div>
        </CardContent>
      </Card>

      {/* Consensus Signal */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle>Consensus Signal</CardTitle>
          <CardDescription>Combined recommendation from all three algorithms</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-foreground">
            ShareMeasure combines signals from RSI, MACD, and Bollinger Bands to generate a technical consensus,
            then filters that result through trend, volatility, liquidity, and data-quality checks. Agreement can
            make a signal easier to interpret, but it does not guarantee accuracy or profit.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="font-semibold text-green-700 mb-2">Strong Buy</p>
              <p className="text-sm text-green-600">All 3 algorithms signal BUY</p>
            </div>
            <div className="bg-green-50/60 border border-green-100 rounded-lg p-4">
              <p className="font-semibold text-green-600 mb-2">Buy</p>
              <p className="text-sm text-green-600">2 out of 3 algorithms signal BUY</p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="font-semibold text-yellow-700 mb-2">Hold</p>
              <p className="text-sm text-yellow-600">Mixed signals from algorithms</p>
            </div>
            <div className="bg-red-50/60 border border-red-100 rounded-lg p-4">
              <p className="font-semibold text-red-600 mb-2">Sell</p>
              <p className="text-sm text-red-600">2 out of 3 algorithms signal SELL</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 md:col-span-2">
              <p className="font-semibold text-red-700 mb-2">Strong Sell</p>
              <p className="text-sm text-red-600">All 3 algorithms signal SELL</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Disclaimer */}
      <Card className="border-border shadow-sm bg-yellow-50/50 border-yellow-200">
        <CardHeader>
          <CardTitle className="text-yellow-900">Disclaimer</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-yellow-900 space-y-2">
          <p>
            ShareMeasure provides technical analysis signals for informational purposes only. These signals
            are not financial advice and should not be considered as recommendations to buy or sell securities.
          </p>
          <p>
            Always conduct your own research and consult with a qualified financial advisor before making
            investment decisions. Past performance does not guarantee future results.
          </p>
          <p>
            Technical analysis involves risks, and no indicator is 100% accurate. Use ShareMeasure as one
            tool among many in your investment decision-making process.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
