'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    BookOpen,
    TrendingUp,
    Wallet,
    Scale,
    ShieldAlert,
    Zap,
    LineChart,
    BrainCircuit,
    Activity,
    Gauge,
    Search,
    Bot,
    Flame,
    Building2,
    Percent,
    Sparkles,
    Cpu,
    Briefcase,
    AlertTriangle,
    DollarSign,
    Shield,
    RotateCcw
} from 'lucide-react';

export function StrategyGlossary() {
    const [searchQuery, setSearchQuery] = useState('');
    const glossaryItems = [
        {
            id: "afternoon-buy-strategies",
            icon: <Zap className="w-5 h-5 text-emerald-400" />,
            title: "Afternoon Buy Strategies (Brokers Pipeline)",
            badge: "Brokers Tab · Strategy Selector",
            description: "Selectable quantitative screening strategies used by the Run Afternoon Buys (14:00) pipeline in the Brokers tab. New strategies can be added to this catalog over time.",
            customContent: (
                <div className="space-y-5 mt-4 text-sm text-foreground">
                    <div className="bg-emerald-500/10 p-4 rounded-lg border border-emerald-500/25 text-xs space-y-1.5">
                        <p className="font-semibold text-emerald-300 text-sm">Execution &amp; Safety Policy</p>
                        <p className="text-muted-foreground leading-relaxed">
                            Choose a strategy from the dropdown next to <strong className="text-foreground">Run Afternoon Buys (14:00)</strong> in the <strong className="text-foreground">Brokers</strong> tab.
                            Afternoon Buys deploys available cash into newly ranked picks and <strong className="text-foreground">never sells existing stock holdings without explicit approval</strong>.
                            Scheduled liquidations remain isolated to the <strong className="text-foreground">Morning Sell (11:00 AM)</strong> phase.
                        </p>
                    </div>

                    {/* Strategy 001 */}
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono text-xs font-bold">
                                    Strategy 001
                                </span>
                                <h4 className="text-base font-semibold text-foreground">
                                    1-Week Momentum Screener (5 Quantitative Filters)
                                </h4>
                            </div>
                            <span className="text-[11px] font-mono text-muted-foreground">ID: strategy_001 · Default</span>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Scans <strong className="text-foreground">Dow 30, Nasdaq 100, and S&amp;P 500</strong> constituents daily to identify high-momentum bullish setups over a 1-week lookback window, ranks qualifying stocks, and sizes positions across the Top 5 picks.
                        </p>

                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-2.5 w-1/4">Rule / Stage</th>
                                        <th className="p-2.5 w-1/3">Condition</th>
                                        <th className="p-2.5">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 1: Willy Market</td>
                                        <td className="p-2.5 font-mono text-emerald-400">Close &gt; Willy VWAP</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms bullish trend above volume-weighted average price.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 2: 1-Wk Strategy Value</td>
                                        <td className="p-2.5 font-mono text-emerald-400">1-Week Value &gt; $10,000</td>
                                        <td className="p-2.5 text-muted-foreground">Verifies positive trailing 1-week backtested strategy return.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 3: MACD Histogram</td>
                                        <td className="p-2.5 font-mono text-emerald-400">-0.5 &lt; MACD Hist &lt; 0.5</td>
                                        <td className="p-2.5 text-muted-foreground">Avoids overextended momentum extremes and catches early inflections.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 4: MACD Slope</td>
                                        <td className="p-2.5 font-mono text-emerald-400">MACD Slope &gt; 0</td>
                                        <td className="p-2.5 text-muted-foreground">Ensures momentum is actively accelerating upward.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 5: RSI (14)</td>
                                        <td className="p-2.5 font-mono text-emerald-400">30 &lt; RSI(14) &lt; 70</td>
                                        <td className="p-2.5 text-muted-foreground">Excludes oversold breakdowns and overbought exhaustion zones.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Ranking &amp; Sizing</td>
                                        <td className="p-2.5 font-mono text-sky-400">Top 5 · Cash ÷ N</td>
                                        <td className="p-2.5 text-muted-foreground">Sorts by 1-Week Strategy Value descending, selects up to 5 picks, and allocates available cash evenly across qualified tickers (Fractional or Integer mode) without selling existing holdings without approval.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Strategy 002 */}
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 font-mono text-xs font-bold">
                                    Strategy 002
                                </span>
                                <h4 className="text-base font-semibold text-foreground">
                                    1-Week Momentum + VWAP Band &amp; Hold Rec (7 Quantitative Filters)
                                </h4>
                            </div>
                            <span className="text-[11px] font-mono text-muted-foreground">ID: strategy_002</span>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Tightens Strategy 001 by adding two precision entry filters on <strong className="text-foreground">Dow 30, Nasdaq 100, and S&amp;P 500</strong> constituents: keeping price tightly within <strong className="text-foreground">0%–2% above Willy VWAP</strong> (avoiding extended breakouts) and requiring an active <strong className="text-foreground">Rec = Hold</strong> signal.
                        </p>

                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-2.5 w-1/4">Rule / Stage</th>
                                        <th className="p-2.5 w-1/3">Condition</th>
                                        <th className="p-2.5">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 1: Willy Market</td>
                                        <td className="p-2.5 font-mono text-emerald-400">Close &gt; Willy VWAP</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms bullish trend above volume-weighted average price.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 2: 1-Wk Strategy Value</td>
                                        <td className="p-2.5 font-mono text-emerald-400">1-Week Value &gt; $10,000</td>
                                        <td className="p-2.5 text-muted-foreground">Verifies positive trailing 1-week backtested strategy return.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 3: Price / Willy VWAP</td>
                                        <td className="p-2.5 font-mono text-sky-400">1.00 &lt; Price / Willy VWAP &lt; 1.02</td>
                                        <td className="p-2.5 text-muted-foreground">Targets tight, early-stage entries within 2% of Willy VWAP rather than chasing extended moves.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 4: Action Rec</td>
                                        <td className="p-2.5 font-mono text-sky-400">Rec = Hold (Close &gt; VWAP &amp; Close Slope &gt; 0)</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms positive day-over-day closing price momentum alongside bullish VWAP posture.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 5: MACD Histogram</td>
                                        <td className="p-2.5 font-mono text-emerald-400">-0.5 &lt; MACD Hist &lt; 0.5</td>
                                        <td className="p-2.5 text-muted-foreground">Avoids overextended momentum extremes and catches early inflections.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 6: MACD Slope</td>
                                        <td className="p-2.5 font-mono text-emerald-400">MACD Slope &gt; 0</td>
                                        <td className="p-2.5 text-muted-foreground">Ensures momentum is actively accelerating upward.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 7: RSI (14)</td>
                                        <td className="p-2.5 font-mono text-emerald-400">30 &lt; RSI(14) &lt; 70</td>
                                        <td className="p-2.5 text-muted-foreground">Excludes oversold breakdowns and overbought exhaustion zones.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Ranking &amp; Sizing</td>
                                        <td className="p-2.5 font-mono text-sky-400">Top 5 · Cash ÷ N</td>
                                        <td className="p-2.5 text-muted-foreground">Sorts by 1-Week Strategy Value descending, selects up to 5 picks, and allocates available cash evenly across qualified tickers without selling existing holdings without approval.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Strategy 003 */}
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 font-mono text-xs font-bold">
                                    Strategy 003
                                </span>
                                <h4 className="text-base font-semibold text-foreground">
                                    1-Week Momentum + VWAP Band 1.00–1.04 &amp; Hold Rec (7 Quantitative Filters)
                                </h4>
                            </div>
                            <span className="text-[11px] font-mono text-muted-foreground">ID: strategy_003</span>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Expands Strategy 002&apos;s VWAP band on <strong className="text-foreground">Dow 30, Nasdaq 100, and S&amp;P 500</strong> constituents to <strong className="text-foreground">0%–4% above Willy VWAP</strong> while keeping the active <strong className="text-foreground">Rec = Hold</strong> momentum confirmation and all core MACD/RSI filters.
                        </p>

                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-2.5 w-1/4">Rule / Stage</th>
                                        <th className="p-2.5 w-1/3">Condition</th>
                                        <th className="p-2.5">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 1: Willy Market</td>
                                        <td className="p-2.5 font-mono text-emerald-400">Close &gt; Willy VWAP</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms bullish trend above volume-weighted average price.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 2: 1-Wk Strategy Value</td>
                                        <td className="p-2.5 font-mono text-emerald-400">1-Week Value &gt; $10,000</td>
                                        <td className="p-2.5 text-muted-foreground">Verifies positive trailing 1-week backtested strategy return.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 3: Price / Willy VWAP</td>
                                        <td className="p-2.5 font-mono text-violet-400">1.00 &lt; Price / Willy VWAP &lt; 1.04</td>
                                        <td className="p-2.5 text-muted-foreground">Allows moderately stronger breakouts up to 4% above Willy VWAP while still filtering out overly extended moves.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 4: Action Rec</td>
                                        <td className="p-2.5 font-mono text-violet-400">Rec = Hold (Close &gt; VWAP &amp; Close Slope &gt; 0)</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms positive day-over-day closing price momentum alongside bullish VWAP posture.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 5: MACD Histogram</td>
                                        <td className="p-2.5 font-mono text-emerald-400">-0.5 &lt; MACD Hist &lt; 0.5</td>
                                        <td className="p-2.5 text-muted-foreground">Avoids overextended momentum extremes and catches early inflections.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 6: MACD Slope</td>
                                        <td className="p-2.5 font-mono text-emerald-400">MACD Slope &gt; 0</td>
                                        <td className="p-2.5 text-muted-foreground">Ensures momentum is actively accelerating upward.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 7: RSI (14)</td>
                                        <td className="p-2.5 font-mono text-emerald-400">30 &lt; RSI(14) &lt; 70</td>
                                        <td className="p-2.5 text-muted-foreground">Excludes oversold breakdowns and overbought exhaustion zones.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Ranking &amp; Sizing</td>
                                        <td className="p-2.5 font-mono text-sky-400">Top 5 · Cash ÷ N</td>
                                        <td className="p-2.5 text-muted-foreground">Sorts by 1-Week Strategy Value descending, selects up to 5 picks, and allocates available cash evenly across qualified tickers without selling existing holdings without approval.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Strategy 004 */}
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono text-xs font-bold">
                                    Strategy 004
                                </span>
                                <h4 className="text-base font-semibold text-foreground">
                                    1-Week Momentum + Dynamic VWAP ATR Band &amp; Hold Rec (7 Quantitative Filters)
                                </h4>
                            </div>
                            <span className="text-[11px] font-mono text-muted-foreground">ID: strategy_004</span>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Replaces Strategy 003&apos;s fixed 1.04 ceiling with a volatility-adaptive <strong className="text-foreground">14-day VWAP ATR</strong> upper band (<code className="bg-muted px-1 py-0.5 rounded font-mono">1.00 + ATR_14 / Willy VWAP</code>), tailoring entry headroom to each stock&apos;s own 14-day volatility while keeping <strong className="text-foreground">Rec = Hold</strong> and all core MACD/RSI filters.
                        </p>

                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-2.5 w-1/4">Rule / Stage</th>
                                        <th className="p-2.5 w-1/3">Condition</th>
                                        <th className="p-2.5">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 1: Willy Market</td>
                                        <td className="p-2.5 font-mono text-emerald-400">Close &gt; Willy VWAP</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms bullish trend above volume-weighted average price.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 2: 1-Wk Strategy Value</td>
                                        <td className="p-2.5 font-mono text-emerald-400">1-Week Value &gt; $10,000</td>
                                        <td className="p-2.5 text-muted-foreground">Verifies positive trailing 1-week backtested strategy return.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 3: Dynamic VWAP ATR Band</td>
                                        <td className="p-2.5 font-mono text-cyan-400">1.00 &lt; Price / Willy VWAP &lt; 1.00 + 14D VWAP ATR</td>
                                        <td className="p-2.5 text-muted-foreground">Adapts the upper VWAP ceiling per stock to 1× its 14-day ATR above Willy VWAP (Willy VWAP &lt; Close &lt; Willy VWAP + ATR_14).</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 4: Action Rec</td>
                                        <td className="p-2.5 font-mono text-cyan-400">Rec = Hold (Close &gt; VWAP &amp; Close Slope &gt; 0)</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms positive day-over-day closing price momentum alongside bullish VWAP posture.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 5: MACD Histogram</td>
                                        <td className="p-2.5 font-mono text-emerald-400">-0.5 &lt; MACD Hist &lt; 0.5</td>
                                        <td className="p-2.5 text-muted-foreground">Avoids overextended momentum extremes and catches early inflections.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 6: MACD Slope</td>
                                        <td className="p-2.5 font-mono text-emerald-400">MACD Slope &gt; 0</td>
                                        <td className="p-2.5 text-muted-foreground">Ensures momentum is actively accelerating upward.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 7: RSI (14)</td>
                                        <td className="p-2.5 font-mono text-emerald-400">30 &lt; RSI(14) &lt; 70</td>
                                        <td className="p-2.5 text-muted-foreground">Excludes oversold breakdowns and overbought exhaustion zones.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Ranking &amp; Sizing</td>
                                        <td className="p-2.5 font-mono text-sky-400">Top 5 · Cash ÷ N</td>
                                        <td className="p-2.5 text-muted-foreground">Sorts by 1-Week Strategy Value descending, selects up to 5 picks, and allocates available cash evenly across qualified tickers without selling existing holdings without approval.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Strategy 005 */}
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono text-xs font-bold">
                                    Strategy 005
                                </span>
                                <h4 className="text-base font-semibold text-foreground">
                                    1-Day Momentum + Strat Avg &gt; 60 &amp; Hold Rec (4 Quantitative Filters)
                                </h4>
                            </div>
                            <span className="text-[11px] font-mono text-muted-foreground">ID: strategy_005</span>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Focuses on short-term 1-day momentum paired with broad multi-strategy conviction (<strong className="text-foreground">Strat Avg &gt; 60%</strong> across all 10 core quantitative strategies) and bullish trend confirmation (<strong className="text-foreground">Willy Market = Bull</strong> and <strong className="text-foreground">Rec = Hold</strong>). Ranks qualified candidates by <strong className="text-foreground">1-day Strategy Value</strong> descending and selects the Top 5.
                        </p>

                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-2.5 w-1/4">Rule / Stage</th>
                                        <th className="p-2.5 w-1/3">Condition</th>
                                        <th className="p-2.5">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 1: Willy Market</td>
                                        <td className="p-2.5 font-mono text-emerald-400">Close &gt; Willy VWAP</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms bullish trend above volume-weighted average price.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 2: 1-Day Strategy Value</td>
                                        <td className="p-2.5 font-mono text-emerald-400">1-Day Value &gt; $10,000</td>
                                        <td className="p-2.5 text-muted-foreground">Verifies positive trailing 1-day Willy backtested strategy value.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 3: Strat Avg</td>
                                        <td className="p-2.5 font-mono text-amber-400">Strat Avg &gt; 60%</td>
                                        <td className="p-2.5 text-muted-foreground">Requires average match score above 60% across all 10 core quantitative strategies.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 4: Action Rec</td>
                                        <td className="p-2.5 font-mono text-amber-400">Rec = Hold (Close &gt; VWAP &amp; Close Slope &gt; 0)</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms positive day-over-day closing price momentum alongside bullish VWAP posture.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Ranking &amp; Sizing</td>
                                        <td className="p-2.5 font-mono text-sky-400">Top 5 · Cash ÷ N</td>
                                        <td className="p-2.5 text-muted-foreground">Sorts by 1-day Strategy Value descending, selects up to 5 picks, and allocates available cash evenly across qualified tickers without selling existing holdings without approval.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Strategy 006 */}
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 font-mono text-xs font-bold">
                                    Strategy 006
                                </span>
                                <h4 className="text-base font-semibold text-foreground">
                                    1-Day Momentum + Strat Avg &gt; 60 + Dynamic VWAP ATR Band &amp; Hold Rec (5 Quantitative Filters)
                                </h4>
                            </div>
                            <span className="text-[11px] font-mono text-muted-foreground">ID: strategy_006</span>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Combines Strategy 005&apos;s short-term 1-day momentum and multi-strategy conviction (<strong className="text-foreground">Strat Avg &gt; 60%</strong>) with Strategy 004&apos;s volatility-adaptive <strong className="text-foreground">14-day VWAP ATR</strong> upper ceiling (<code className="bg-muted px-1 py-0.5 rounded font-mono">1.00 + ATR_14 / Willy VWAP</code>) to avoid chasing overextended breakouts. Ranks qualified candidates by <strong className="text-foreground">1-day Strategy Value</strong> descending and selects the Top 5.
                        </p>

                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-2.5 w-1/4">Rule / Stage</th>
                                        <th className="p-2.5 w-1/3">Condition</th>
                                        <th className="p-2.5">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 1: Willy Market</td>
                                        <td className="p-2.5 font-mono text-emerald-400">Close &gt; Willy VWAP</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms bullish trend above volume-weighted average price.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 2: 1-Day Strategy Value</td>
                                        <td className="p-2.5 font-mono text-emerald-400">1-Day Value &gt; $10,000</td>
                                        <td className="p-2.5 text-muted-foreground">Verifies positive trailing 1-day Willy backtested strategy value.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 3: Strat Avg</td>
                                        <td className="p-2.5 font-mono text-amber-400">Strat Avg &gt; 60%</td>
                                        <td className="p-2.5 text-muted-foreground">Requires average match score above 60% across all 10 core quantitative strategies.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 4: Action Rec</td>
                                        <td className="p-2.5 font-mono text-amber-400">Rec = Hold (Close &gt; VWAP &amp; Close Slope &gt; 0)</td>
                                        <td className="p-2.5 text-muted-foreground">Confirms positive day-over-day closing price momentum alongside bullish VWAP posture.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Filter 5: Dynamic VWAP ATR Band</td>
                                        <td className="p-2.5 font-mono text-violet-400">1.00 &lt; Price / Willy VWAP &lt; 1.00 + 14D VWAP ATR</td>
                                        <td className="p-2.5 text-muted-foreground">Keeps entries within 1× each stock&apos;s 14-day ATR above Willy VWAP without chasing overextended moves.</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-semibold text-foreground">Ranking &amp; Sizing</td>
                                        <td className="p-2.5 font-mono text-sky-400">Top 5 · Cash ÷ N</td>
                                        <td className="p-2.5 text-muted-foreground">Sorts by 1-day Strategy Value descending, selects up to 5 picks, and allocates available cash evenly across qualified tickers without selling existing holdings without approval.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ),
        },
        {
            id: "danaher-fundamental-data",
            icon: <Building2 className="w-5 h-5 text-sky-400" />,
            title: "Fundamental & Trading Data Guide (Danaher Benchmark)",
            badge: "Financial Data Guide",
            description: "This screen shows fundamental and trading data for Danaher Corporation (DHR) as a concrete benchmark for analyzing company metrics.",
            customContent: (
                <div className="space-y-6 mt-4 text-sm text-foreground">
                    {/* Key Notation */}
                    <div className="bg-muted/50 p-4 rounded-lg border border-border/50 text-xs space-y-2">
                        <p className="font-semibold text-foreground text-sm">Key Notation & Symbols:</p>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
                            <li><span className="font-bold text-foreground">B</span> = billion dollars</li>
                            <li><span className="font-bold text-foreground">M</span> = million shares</li>
                            <li>Decimal margins such as <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-foreground font-semibold">0.59</code> mean <span className="font-bold text-foreground">59%</span></li>
                            <li><span className="font-bold text-foreground">TTM</span> or &ldquo;Trailing 12 Months&rdquo; means the most recently completed 12-month period</li>
                        </ul>
                    </div>

                    {/* Section 1: Company Profile */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">1. Company Profile</h4>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-3 w-1/4">Item</th>
                                        <th className="p-3 w-1/2">Meaning</th>
                                        <th className="p-3 w-1/4">Danaher Example</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Short Name</td>
                                        <td className="p-3 text-muted-foreground">Abbreviated company name displayed by financial websites.</td>
                                        <td className="p-3 font-medium">Danaher Corporation</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Long Name</td>
                                        <td className="p-3 text-muted-foreground">Company’s full official or commonly reported name.</td>
                                        <td className="p-3 font-medium">Danaher Corporation</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Sector</td>
                                        <td className="p-3 text-muted-foreground">Broad part of the economy in which the company operates.</td>
                                        <td className="p-3 font-medium">Healthcare</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Industry</td>
                                        <td className="p-3 text-muted-foreground">More specific business category within the sector.</td>
                                        <td className="p-3 font-medium">Diagnostics &amp; Research</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Exchange</td>
                                        <td className="p-3 text-muted-foreground">Stock exchange where the shares trade.</td>
                                        <td className="p-3 font-medium"><span className="font-bold text-foreground">NYQ</span> generally refers to the New York Stock Exchange</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Country</td>
                                        <td className="p-3 text-muted-foreground">Country where the company is based or incorporated, depending on the data source.</td>
                                        <td className="p-3 font-medium">United States</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Website</td>
                                        <td className="p-3 text-muted-foreground">Company’s official website.</td>
                                        <td className="p-3 font-medium text-sky-400">danaher.com</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <p className="text-xs text-muted-foreground italic">
                            The sector and industry are useful when comparing Danaher with similar healthcare and diagnostic companies.
                        </p>
                    </div>

                    {/* Section 2: Valuation Metrics */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">2. Valuation Metrics</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            These measurements indicate how expensive or inexpensive the stock appears relative to earnings, sales, assets, and cash-generating ability. A high ratio is not automatically bad: investors may pay more for a company expected to grow quickly or generate dependable profits.
                        </p>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-3 w-1/4">Item</th>
                                        <th className="p-3 w-1/2">Meaning</th>
                                        <th className="p-3 w-1/4">Interpretation of Shown Value</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Market Cap</td>
                                        <td className="p-3 text-muted-foreground">Share price × total shares outstanding. It is the market value of the company’s equity.</td>
                                        <td className="p-3 font-bold text-foreground">$153.85B</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Enterprise Value</td>
                                        <td className="p-3 text-muted-foreground">Market cap + debt and certain other claims − cash. It approximates the cost of acquiring the entire operating business.</td>
                                        <td className="p-3 font-bold text-foreground">$177.37B</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Trailing P/E</td>
                                        <td className="p-3 text-muted-foreground">Current share price ÷ earnings per share during the past 12 months.</td>
                                        <td className="p-3"><span className="font-bold text-foreground">39.08:</span> investors pay about $39.08 for every $1 of historical annual earnings.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Forward P/E</td>
                                        <td className="p-3 text-muted-foreground">Current share price ÷ estimated earnings per share for the coming year.</td>
                                        <td className="p-3"><span className="font-bold text-foreground">23.54:</span> investors pay about $23.54 for every $1 of forecast earnings.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">PEG Ratio</td>
                                        <td className="p-3 text-muted-foreground">P/E ratio adjusted for expected earnings growth. Usually calculated as P/E ÷ earnings-growth rate.</td>
                                        <td className="p-3"><span className="font-bold text-foreground">1.43:</span> the valuation is 1.43 times the stated growth measure.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Price-to-Book</td>
                                        <td className="p-3 text-muted-foreground">Market price per share ÷ book value per share. Book value is assets minus liabilities attributable to shareholders.</td>
                                        <td className="p-3"><span className="font-bold text-foreground">2.93:</span> the market values Danaher at 2.93 times its accounting book value.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Price-to-Sales, TTM</td>
                                        <td className="p-3 text-muted-foreground">Market cap ÷ revenue during the past 12 months.</td>
                                        <td className="p-3"><span className="font-bold text-foreground">6.13:</span> investors pay $6.13 for every $1 of annual sales.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Enterprise Value-to-Revenue</td>
                                        <td className="p-3 text-muted-foreground">Enterprise value ÷ annual revenue. It incorporates debt and cash, unlike price-to-sales.</td>
                                        <td className="p-3"><span className="font-bold text-foreground">7.07:</span> total business value equals about 7.07 times revenue.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Enterprise Value-to-EBITDA</td>
                                        <td className="p-3 text-muted-foreground">Enterprise value ÷ EBITDA. Often used to compare businesses with different debt levels.</td>
                                        <td className="p-3"><span className="font-bold text-foreground">22.09:</span> enterprise value is about 22.09 times annual EBITDA.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Sub-section: Why Forward P/E is Lower */}
                        <div className="bg-sky-500/10 border border-sky-500/30 p-4 rounded-lg text-xs space-y-1.5">
                            <h5 className="font-semibold text-sky-400 text-sm">Why forward P/E is lower than trailing P/E</h5>
                            <p className="text-muted-foreground leading-relaxed">
                                A forward P/E of <strong className="text-foreground">23.54</strong>, versus a trailing P/E of <strong className="text-foreground">39.08</strong>, suggests analysts expect future earnings to be higher than recent earnings. It could also reflect unusual items that reduced past earnings. Forecasts are uncertain, so this should be investigated rather than accepted automatically.
                            </p>
                        </div>
                    </div>

                    {/* Section 3: Financial Highlights */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">3. Financial Highlights</h4>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-3 w-1/4">Item</th>
                                        <th className="p-3 w-1/2">Meaning</th>
                                        <th className="p-3 w-1/4">Interpretation of Shown Value</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Total Revenue</td>
                                        <td className="p-3 text-muted-foreground">Money generated from selling products and services before expenses.</td>
                                        <td className="p-3 font-bold text-foreground">$25.11B</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Revenue Growth</td>
                                        <td className="p-3 text-muted-foreground">Percentage change in revenue versus the comparison period, normally the prior year.</td>
                                        <td className="p-3 font-medium"><span className="font-bold text-foreground">0.06</span> = approximately 6% growth</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Gross Margin</td>
                                        <td className="p-3 text-muted-foreground"><code className="bg-muted px-1 py-0.5 rounded font-mono text-xs">(Revenue − cost of goods/services) ÷ revenue</code>. It shows what remains after direct production costs.</td>
                                        <td className="p-3 font-medium"><span className="font-bold text-foreground">0.59</span> = 59%</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">EBITDA</td>
                                        <td className="p-3 text-muted-foreground">Earnings before interest, taxes, depreciation and amortization. It approximates operating earnings before financing and major noncash expenses.</td>
                                        <td className="p-3 font-bold text-foreground">$8.03B</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">EBITDA Margin</td>
                                        <td className="p-3 text-muted-foreground">EBITDA ÷ revenue.</td>
                                        <td className="p-3 font-medium"><span className="font-bold text-foreground">0.32</span> = 32%</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Operating Margin</td>
                                        <td className="p-3 text-muted-foreground">Operating income ÷ revenue after operating expenses, depreciation and amortization.</td>
                                        <td className="p-3 font-medium"><span className="font-bold text-foreground">0.20</span> = 20%</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Profit Margin</td>
                                        <td className="p-3 text-muted-foreground">Net income ÷ revenue after operating expenses, interest and taxes.</td>
                                        <td className="p-3 font-medium"><span className="font-bold text-foreground">0.16</span> = 16%</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Return on Assets</td>
                                        <td className="p-3 text-muted-foreground">Net income relative to the company’s assets. It measures how effectively assets generate profit.</td>
                                        <td className="p-3 font-medium"><span className="font-bold text-foreground">0.04</span> = approximately 4%</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Return on Equity</td>
                                        <td className="p-3 text-muted-foreground">Net income relative to shareholders’ equity.</td>
                                        <td className="p-3 font-medium"><span className="font-bold text-foreground">0.08</span> = approximately 8%</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Free Cash Flow</td>
                                        <td className="p-3 text-muted-foreground">Operating cash flow minus capital expenditures. This cash may be used for acquisitions, debt repayment, dividends and share repurchases.</td>
                                        <td className="p-3 font-bold text-foreground">$4.33B</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Total Debt</td>
                                        <td className="p-3 text-muted-foreground">Interest-bearing short- and long-term borrowings.</td>
                                        <td className="p-3 font-bold text-foreground">$27.86B</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Debt-to-Equity</td>
                                        <td className="p-3 text-muted-foreground">Debt relative to shareholders’ equity. Yahoo/yfinance often supplies this figure on a percentage scale.</td>
                                        <td className="p-3 text-muted-foreground"><span className="font-bold text-foreground">52.97</span> generally means approximately 52.97%, or $0.53 of debt per $1 of equity—not 52.97 times.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Revenue Flow Breakdown */}
                        <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-lg text-xs space-y-2">
                            <h5 className="font-semibold text-emerald-400 text-sm">How $100 of revenue approximately flows through the business</h5>
                            <p className="text-muted-foreground">Based on the displayed margins:</p>
                            <ul className="space-y-1 font-medium text-foreground">
                                <li>• Revenue: <span className="font-bold">$100</span></li>
                                <li>• After direct costs, gross profit: about <span className="font-bold">$59</span></li>
                                <li>• EBITDA: about <span className="font-bold">$32</span></li>
                                <li>• Operating profit: about <span className="font-bold">$20</span></li>
                                <li>• Final net profit: about <span className="font-bold">$16</span></li>
                            </ul>
                            <p className="text-xs text-muted-foreground italic pt-1 border-t border-emerald-500/20 mt-2">
                                These are simplified margin comparisons, not a complete income statement.
                            </p>
                        </div>
                    </div>

                    {/* Section 4: Trading Information */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">4. Trading Information</h4>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-3 w-1/4">Item</th>
                                        <th className="p-3 w-1/2">Meaning</th>
                                        <th className="p-3 w-1/4">Interpretation of Shown Value</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Current Price</td>
                                        <td className="p-3 text-muted-foreground">Latest available market price. It may be delayed.</td>
                                        <td className="p-3 font-bold text-foreground">$218.85</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Regular Market Price</td>
                                        <td className="p-3 text-muted-foreground">Latest price during regular exchange hours, generally excluding after-hours trading.</td>
                                        <td className="p-3 font-bold text-foreground">$218.85</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Previous Close</td>
                                        <td className="p-3 text-muted-foreground">Final regular-session price on the preceding trading day.</td>
                                        <td className="p-3 font-bold text-foreground">$215.91</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Open</td>
                                        <td className="p-3 text-muted-foreground">Price of the first trade in the current regular session.</td>
                                        <td className="p-3 font-bold text-foreground">$215.58</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Day Low</td>
                                        <td className="p-3 text-muted-foreground">Lowest price traded during the session.</td>
                                        <td className="p-3 font-bold text-foreground">$213.46</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Day High</td>
                                        <td className="p-3 text-muted-foreground">Highest price traded during the session.</td>
                                        <td className="p-3 font-bold text-foreground">$220.25</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">52-Week Low</td>
                                        <td className="p-3 text-muted-foreground">Lowest trading price during the previous 52 weeks.</td>
                                        <td className="p-3 font-bold text-foreground">$160.93</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">52-Week High</td>
                                        <td className="p-3 text-muted-foreground">Highest trading price during the previous 52 weeks.</td>
                                        <td className="p-3 font-bold text-foreground">$242.80</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Volume</td>
                                        <td className="p-3 text-muted-foreground">Shares traded during the current or most recently completed session.</td>
                                        <td className="p-3 font-bold text-foreground">4.00M shares</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Average Volume</td>
                                        <td className="p-3 text-muted-foreground">Average number of shares traded per session over the data provider’s chosen period.</td>
                                        <td className="p-3 font-bold text-foreground">4.90M shares</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Beta</td>
                                        <td className="p-3 text-muted-foreground">Measures historical stock-price sensitivity to overall market movements.</td>
                                        <td className="p-3"><span className="font-bold text-foreground">0.80:</span> historically, Danaher has tended to fluctuate less than the market.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Dividend Yield</td>
                                        <td className="p-3 text-muted-foreground">Annual dividend per share ÷ share price, expressed as a percentage.</td>
                                        <td className="p-3 text-muted-foreground"><span className="font-bold text-foreground">0.73</span> most likely means approximately 0.73%, not 73%.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">Trailing Annual Dividend Rate</td>
                                        <td className="p-3 text-muted-foreground">Total dividends paid per share during the past 12 months.</td>
                                        <td className="p-3 font-bold text-foreground">$1.44 per share</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Beta Explanation Box */}
                        <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-lg text-xs space-y-2">
                            <h5 className="font-semibold text-amber-400 text-sm">Understanding beta</h5>
                            <p className="text-muted-foreground">A beta of:</p>
                            <ul className="space-y-1 text-muted-foreground ml-2">
                                <li>• <strong className="text-foreground">1.00</strong> means the stock historically moved about as much as the market.</li>
                                <li>• <strong className="text-foreground">Above 1.00</strong> means it was generally more volatile than the market.</li>
                                <li>• <strong className="text-foreground">Below 1.00</strong> means it was generally less volatile.</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed pt-1">
                                Danaher’s <strong className="text-foreground">0.80 beta</strong> suggests that, historically, a 10% market movement corresponded to roughly an 8% movement in Danaher, on average. It does not predict the exact next movement.
                            </p>
                        </div>
                    </div>

                    {/* Section 5: Important Observations */}
                    <div className="bg-card border border-border p-4.5 rounded-lg space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">Important observations</h4>
                        <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                <span>Danaher appears to have <strong className="text-foreground">strong margins and positive free cash flow</strong>.</span>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                <span>Its valuation multiples—especially trailing P/E and EV/EBITDA—indicate that investors are assigning a relatively substantial value to its earnings.</span>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                <span>The lower forward P/E suggests expectations for improved future earnings, but those estimates can be wrong.</span>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                <span>The stock is below its displayed 52-week high but well above its 52-week low.</span>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                <span>Current volume of <strong className="text-foreground">4.00 million</strong> is below the <strong className="text-foreground">4.90 million</strong> average, suggesting slightly lighter-than-normal trading activity.</span>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                <span>The <strong className="text-foreground">dividend yield and debt-to-equity fields require careful unit handling</strong> because yfinance/Yahoo fields are not always displayed consistently across applications.</span>
                            </li>
                        </ul>
                        <p className="text-xs text-muted-foreground italic pt-2 border-t border-border/30">
                            These figures should be compared with Danaher’s history, direct competitors, recent SEC filings, and expected earnings growth before making an investment decision.
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: "call-option-stats-matrix",
            icon: <Flame className="w-5 h-5 text-amber-500" />,
            title: "Call Option Stats Matrix (14 Indicators)",
            badge: "Options Checklist Matrix",
            description: "A 14-indicator quantitative checklist evaluating Call Option buying setups across Dow 30, Nasdaq 100, and S&P 500 constituents. Column 1 (+ve Indicators) sums the total number of positive criteria met out of 14.",
            customContent: (
                <div className="space-y-4 mt-4 text-sm">
                    <div>
                        <h4 className="font-semibold text-foreground">1. Column 1: Total Positive (+ve) Indicator Score</h4>
                        <p className="text-muted-foreground mt-1 leading-relaxed">
                            Ranks candidates from 0 to 14 positive criteria. High scores (&ge; 10/14 in green) signal strong confluence across trend, momentum, volatility, and option pricing metrics.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">2. Detailed Indicator Formulas & Rules</h4>
                        <ul className="space-y-3 mt-2">
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">1. Stock Trend:</span>
                                    <span className="text-muted-foreground block">Requires <code className="bg-muted px-1 rounded font-mono text-xs">Price &gt; 20 EMA &gt; 50 SMA</code> with both 20-day EMA and 50-day SMA slopes rising.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">2. Support &amp; Resistance:</span>
                                    <span className="text-muted-foreground block">Verifies confirmed breakout (<code className="bg-muted px-1 rounded font-mono text-xs">Price &ge; 98.5% of 20d High</code>) or upside headroom <code className="bg-muted px-1 rounded font-mono text-xs">&ge; 2x ATR(14)</code>.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">3. Trading Volume:</span>
                                    <span className="text-muted-foreground block">Requires <code className="bg-muted px-1 rounded font-mono text-xs">Volume / 20d Avg Vol &ge; 1.0</code> on a positive price close.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">4. RSI (14):</span>
                                    <span className="text-muted-foreground block">Requires RSI in the bullish momentum corridor (<code className="bg-muted px-1 rounded font-mono text-xs">50.0 &le; RSI &le; 75.0</code>).</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">5. MACD:</span>
                                    <span className="text-muted-foreground block">Requires <code className="bg-muted px-1 rounded font-mono text-xs">MACD Line &gt; Signal Line</code> or <code className="bg-muted px-1 rounded font-mono text-xs">MACD Histogram &gt; 0</code>.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">6. ATR Realism:</span>
                                    <span className="text-muted-foreground block">Requires daily price range <code className="bg-muted px-1 rounded font-mono text-xs">ATR(14) / Price &ge; 1.2%</code> to ensure option premium expansion.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">7. Relative Strength vs. SPY:</span>
                                    <span className="text-muted-foreground block">Requires 1-month stock return to outperform S&amp;P 500 benchmark (<code className="bg-muted px-1 rounded font-mono text-xs">Stock 1M Ret &gt; SPY 1M Ret</code>).</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">8. Bid-Ask Spread:</span>
                                    <span className="text-muted-foreground block">Ensures option liquidity with tight spread <code className="bg-muted px-1 rounded font-mono text-xs">&le; $0.25</code> or <code className="bg-muted px-1 rounded font-mono text-xs">Spread / Midpoint &le; 10%</code>.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">9. Option Volume &amp; OI:</span>
                                    <span className="text-muted-foreground block">Requires active liquid options chain (<code className="bg-muted px-1 rounded font-mono text-xs">Call Vol &gt; 0</code> and <code className="bg-muted px-1 rounded font-mono text-xs">Open Interest &gt; 100</code>).</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">10. Implied Volatility (IV):</span>
                                    <span className="text-muted-foreground block">Protects against IV crush: <code className="bg-muted px-1 rounded font-mono text-xs">IV &le; 50%</code> or ratio <code className="bg-muted px-1 rounded font-mono text-xs">IV / HV(30) &le; 1.30</code>.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">11. Delta:</span>
                                    <span className="text-muted-foreground block">Targets optimal directional sensitivity: <code className="bg-muted px-1 rounded font-mono text-xs">0.30 &le; Call Delta &le; 0.70</code>.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">12. Theta Decay:</span>
                                    <span className="text-muted-foreground block">Ensures daily time decay is manageable: <code className="bg-muted px-1 rounded font-mono text-xs">Daily Theta / Premium &le; 5.0%</code>.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">13. Earnings Risk:</span>
                                    <span className="text-muted-foreground block">Verifies no imminent earnings release within option expiration window to prevent earnings IV crush.</span>
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground">14. Breakeven vs. Expected Move:</span>
                                    <span className="text-muted-foreground block">Requires breakeven rise <code className="bg-muted px-1 rounded font-mono text-xs">&le; Expected Move</code> (<code className="bg-muted px-1 rounded font-mono text-xs">Price * IV * sqrt(Days/365)</code>).</span>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            )
        },
        {
            id: "iv-hv-volatility-calculator",
            icon: <Percent className="w-5 h-5 text-blue-400" />,
            title: "% IV/HV Calc: Volatility & Options Sensitivity Analytics",
            badge: "IV & Volatility Analytics",
            description: "A comprehensive guide to 20-Day Historical Volatility (HV), Black-Scholes Implied Volatility (IV) backward inversion, the Volatility Spread (IV - HV), and Option Greeks (Call Delta, Call Theta, Gamma, Vega).",
            customContent: (
                <div className="space-y-6 mt-4 text-sm text-foreground">
                    {/* Header Overview Banner */}
                    <div className="bg-gradient-to-r from-blue-950/40 via-background to-purple-950/30 p-4 rounded-lg border border-border/50 text-xs space-y-2">
                        <p className="font-semibold text-foreground text-sm flex items-center gap-2">
                            <Percent className="w-4 h-4 text-blue-400" /> Overview of % IV/HV Calculator
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                            The <strong className="text-foreground">% IV/HV Calc</strong> tab enables quantitative evaluation of Call option pricing by comparing <strong className="text-foreground">20-day realized Historical Volatility (HV)</strong> against market-implied pricing (<strong className="text-foreground">Implied Volatility, IV</strong>) inverted backward from call premiums using the Black-Scholes model.
                        </p>
                    </div>

                    {/* Section 1: Historical Volatility vs Implied Volatility */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">1. Historical Volatility (HV) vs. Implied Volatility (IV)</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-card/70 p-4 rounded-lg border border-blue-500/30 space-y-2">
                                <h5 className="font-semibold text-blue-400 text-sm flex items-center gap-2">
                                    <Activity className="w-4 h-4" /> 20-Day Historical Volatility (HV)
                                </h5>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    <strong className="text-foreground">What it measures:</strong> Actual realized price fluctuations of the underlying stock over the past 20 trading sessions.
                                </p>
                                <div className="bg-muted/60 p-2.5 rounded font-mono text-[11px] text-foreground">
                                    σ_hist = sqrt(252) * std(ln(S_t / S_t-1), ddof=1)
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    <strong className="text-foreground">Key Purpose:</strong> Backward-looking measure answering: <em>&ldquo;How volatile has the stock actually been in recent sessions?&rdquo;</em>
                                </p>
                            </div>

                            <div className="bg-card/70 p-4 rounded-lg border border-emerald-500/30 space-y-2">
                                <h5 className="font-semibold text-emerald-400 text-sm flex items-center gap-2">
                                    <Sparkles className="w-4 h-4" /> Implied Volatility (IV)
                                </h5>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    <strong className="text-foreground">What it measures:</strong> The annualized volatility incorporated into the current call option market premium.
                                </p>
                                <div className="bg-muted/60 p-2.5 rounded font-mono text-[11px] text-foreground">
                                    C_BS(σ) = S * e^(-qT) * N(d1) - K * e^(-rT) * N(d2) = C_market
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    <strong className="text-foreground">Key Purpose:</strong> Forward-looking measure answering: <em>&ldquo;How much future price movement is currently priced into the option premium?&rdquo;</em>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Significance of Volatility Spread (IV - HV) */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">2. Significance of the Volatility Spread (IV − HV)</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            The <strong className="text-foreground">Volatility Spread</strong> (IV − HV) compares what option traders expect going forward against what the stock has actually realized.
                        </p>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-3 w-1/4">Spread Condition</th>
                                        <th className="p-3 w-1/4">Numeric Range</th>
                                        <th className="p-3 w-1/2">Market Significance &amp; Actionable Meaning</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-amber-400">Elevated IV Premium</td>
                                        <td className="p-3 font-mono font-bold">IV &gt; HV + 5.0%</td>
                                        <td className="p-3 text-muted-foreground">
                                            Option market is pricing significantly higher volatility than recent stock price action. Calls are relatively expensive, often indicating an approaching earnings announcement, product launch, or market catalyst.
                                        </td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-indigo-400">Fairly Priced</td>
                                        <td className="p-3 font-mono font-bold">IV ≈ HV (±3.0%)</td>
                                        <td className="p-3 text-muted-foreground">
                                            Option implied volatility aligns closely with recent realized stock movements. Premium is reasonably priced without excessive volatility surcharge.
                                        </td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-emerald-400">Low IV / Discount</td>
                                        <td className="p-3 font-mono font-bold">IV &lt; HV − 3.0%</td>
                                        <td className="p-3 text-muted-foreground">
                                            Option market is pricing lower volatility than recent stock price fluctuations. Call premiums are relatively cheap, offering favorable entry risk/reward for long directional call buyers.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Section 3: Option Greeks Explained */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">3. Option Greeks Breakdown</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-card/70 p-4 rounded-lg border border-border/40 space-y-2">
                                <div className="flex items-center justify-between">
                                    <h5 className="font-semibold text-blue-400 text-sm">Call Delta (Δ)</h5>
                                    <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-mono">Directional Exposure</span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    <strong className="text-foreground">Definition:</strong> The dollar change in option price for every $1.00 move in the underlying stock price.
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    <strong className="text-foreground">Optimal Band:</strong> <code className="bg-muted px-1 py-0.5 rounded font-mono text-foreground font-semibold">0.30 to 0.70</code>. A Delta of 0.50 means the call option gains approximately $0.50 for every $1.00 increase in the stock.
                                </p>
                            </div>

                            <div className="bg-card/70 p-4 rounded-lg border border-border/40 space-y-2">
                                <div className="flex items-center justify-between">
                                    <h5 className="font-semibold text-purple-400 text-sm">Gamma (Γ)</h5>
                                    <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded font-mono">Delta Acceleration</span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    <strong className="text-foreground">Definition:</strong> The rate of change in Call Delta for every $1.00 move in the underlying stock price.
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    <strong className="text-foreground">Significance:</strong> Measures how fast your Delta increases as the stock moves in your favor, accelerating profits on breakout swings.
                                </p>
                            </div>

                            <div className="bg-card/70 p-4 rounded-lg border border-border/40 space-y-2">
                                <div className="flex items-center justify-between">
                                    <h5 className="font-semibold text-red-400 text-sm">Call Theta (Θ)</h5>
                                    <span className="text-[10px] bg-red-500/10 text-red-400 px-2 py-0.5 rounded font-mono">Time Decay</span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    <strong className="text-foreground">Definition:</strong> The daily reduction in call option premium resulting from the passage of one day.
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    <strong className="text-foreground">Significance:</strong> A Theta of -$1.60/day means the option loses $1.60 per contract daily if the stock stays static. Lower Theta % protects holding capital.
                                </p>
                            </div>

                            <div className="bg-card/70 p-4 rounded-lg border border-border/40 space-y-2">
                                <div className="flex items-center justify-between">
                                    <h5 className="font-semibold text-emerald-400 text-sm">Vega (V)</h5>
                                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono">IV Sensitivity</span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    <strong className="text-foreground">Definition:</strong> The change in option price for a 1 percentage point (+1.0%) change in Implied Volatility.
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    <strong className="text-foreground">Significance:</strong> A Vega of $2.02 means the call price increases by $2.02 if IV rises from 45% to 46%, and drops $2.02 if IV collapses (IV crush).
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: "options-alpha-rank",
            icon: <Sparkles className="w-5 h-5 text-amber-400" />,
            title: "Options Alpha Rank (15-Point Quantitative Composite)",
            badge: "2-Stage Options Screener",
            description: "A 15-point composite ranking score evaluating bullish stock setups (Stage 1, max 7 points) combined with Call Option Greeks, decay rates, volatility pricing, and liquidity efficiency (Stage 2, max 8 points) targeting 30–45 DTE contracts.",
            customContent: (
                <div className="space-y-6 mt-4 text-sm text-foreground">
                    {/* Header Banner */}
                    <div className="bg-gradient-to-r from-amber-950/40 via-background to-emerald-950/30 p-4 rounded-lg border border-amber-500/40 text-xs space-y-2">
                        <p className="font-semibold text-amber-400 text-sm flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-amber-400" /> Options Alpha Rank Scoring System Overview
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                            The <strong className="text-foreground">Options Alpha Rank</strong> is displayed in the Top Tickers comparison table as a color-coded score out of 15 (e.g., <code className="bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-bold">13/15 (87%)</code>). It bridges equity technical analysis with option contract efficiency, ensuring that high-ranked stocks are paired with call contracts that maximize directional upside while minimizing time decay and slippage.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-amber-500/20 font-mono text-[11px]">
                            <div className="bg-emerald-500/10 border border-emerald-500/30 p-2 rounded text-center">
                                <span className="font-bold text-emerald-400">High Rank (≥80%)</span>
                                <span className="block text-[10px] text-muted-foreground">12 to 15 Points (Green Badge)</span>
                            </div>
                            <div className="bg-amber-500/10 border border-amber-500/30 p-2 rounded text-center">
                                <span className="font-bold text-amber-400">Medium Rank (60-79%)</span>
                                <span className="block text-[10px] text-muted-foreground">9 to 11 Points (Amber Badge)</span>
                            </div>
                            <div className="bg-rose-500/10 border border-rose-500/30 p-2 rounded text-center">
                                <span className="font-bold text-rose-400">Low Rank (&lt;60%)</span>
                                <span className="block text-[10px] text-muted-foreground">0 to 8 Points (Red Badge)</span>
                            </div>
                        </div>
                    </div>

                    {/* Stage 1: Bullish Ticker Selection */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>Stage 1: Bullish Ticker Selection (Max 7 Points)</span>
                            <span className="text-xs font-mono font-normal text-emerald-400">Equity Technical Filters</span>
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Stage 1 screens the underlying stock to ensure a high-conviction bullish price setup before examining option chains. Each satisfied condition awards <strong>1 point</strong>:
                        </p>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-3 w-1/4">Factor Rule</th>
                                        <th className="p-3 w-1/3">Quantitative Test Condition</th>
                                        <th className="p-3 w-5/12">Strategic Purpose for Call Option Buyers</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">1. Trend MA Alignment</td>
                                        <td className="p-3 font-mono text-xs text-emerald-400 font-bold">Price &gt; 20d EMA &amp; 50d SMA</td>
                                        <td className="p-3 text-muted-foreground">Confirms the underlying stock is trading in an established short- and medium-term uptrend.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">2. Positive Momentum Slopes</td>
                                        <td className="p-3 font-mono text-xs text-emerald-400 font-bold">Slope(20d) &gt; 0 &amp; Slope(50d) &gt; 0</td>
                                        <td className="p-3 text-muted-foreground">Verifies positive OLS log-price regression velocity over both 20-day and 50-day windows.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">3. Trend Quality &amp; Smoothness</td>
                                        <td className="p-3 font-mono text-xs text-emerald-400 font-bold">Residual Std Error ≤ 2.0%</td>
                                        <td className="p-3 text-muted-foreground">Ensures low structural deviation along the trendline, filtering out volatile/choppy stocks.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">4. Relative Strength vs SPY</td>
                                        <td className="p-3 font-mono text-xs text-emerald-400 font-bold">Slope(Stock) &gt; Slope(SPY)</td>
                                        <td className="p-3 text-muted-foreground">Requires the stock&apos;s trend velocity to outpace the S&amp;P 500 benchmark, targeting market leaders.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">5. Trading Volume Surge</td>
                                        <td className="p-3 font-mono text-xs text-emerald-400 font-bold">Volume(5d Avg) / Volume(20d Avg) ≥ 1.0</td>
                                        <td className="p-3 text-muted-foreground">Verifies institutional buying interest and expanding liquidity on upward moves.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">6. Resistance Headroom</td>
                                        <td className="p-3 font-mono text-xs text-emerald-400 font-bold">Headroom ≥ 1.5 × ATR(14) or Breakout</td>
                                        <td className="p-3 text-muted-foreground">Ensures sufficient price room to 20-day resistance before reaching major profit-taking zones.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">7. Event Risk Clearance</td>
                                        <td className="p-3 font-mono text-xs text-emerald-400 font-bold">No Earnings within 30-Day Window</td>
                                        <td className="p-3 text-muted-foreground">Protects against severe IV crush and binary earnings gap risk during the trade holding period.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Stage 2: Call Option Greeks & Efficiency Selection */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>Stage 2: Option Greeks &amp; Contract Efficiency (Max 8 Points)</span>
                            <span className="text-xs font-mono font-normal text-blue-400">Options Chain &amp; Greeks Analytics</span>
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Stage 2 evaluates live call contracts near 30–45 DTE (target 35 DTE ATM/ITM) for optimal Greeks sensitivity, low time decay, and high execution quality. Each satisfied rule awards <strong>1 point</strong>:
                        </p>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-3 w-1/4">Option Rule</th>
                                        <th className="p-3 w-1/3">Quantitative Test Condition</th>
                                        <th className="p-3 w-5/12">Strategic Significance &amp; Formula</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">1. Expiration Target Window</td>
                                        <td className="p-3 font-mono text-xs text-blue-400 font-bold">30 ≤ DTE ≤ 45 Days (Target 35 DTE)</td>
                                        <td className="p-3 text-muted-foreground">Sufficient time horizon to capture trend moves while avoiding the steep non-linear theta decay curve under 30 DTE.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">2. Delta Target Band</td>
                                        <td className="p-3 font-mono text-xs text-blue-400 font-bold">0.60 ≤ Call Delta ≤ 0.75</td>
                                        <td className="p-3 text-muted-foreground">Slightly ITM call selection balancing high equity directional capture (0.60–0.75) against lower extrinsic decay.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">3. Daily Theta Decay %</td>
                                        <td className="p-3 font-mono text-xs text-blue-400 font-bold font-mono">Daily Theta % = (|Θ| / Premium) ≤ 1.5%</td>
                                        <td className="p-3 text-muted-foreground">Limits daily time decay to less than 1.5% of option premium, protecting capital during consolidation days.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">4. Δ / |Θ| Efficiency Ratio</td>
                                        <td className="p-3 font-mono text-xs text-blue-400 font-bold font-mono">Delta / |Theta| ≥ 5.0</td>
                                        <td className="p-3 text-muted-foreground">Requires at least $5.00 of directional dollar delta capture per $1.00 of daily theta loss. High ratio = superior efficiency.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">5. Required Daily Stock Rise</td>
                                        <td className="p-3 font-mono text-xs text-blue-400 font-bold font-mono">Req Rise = (|Θ| / Delta) ≤ $0.25/day</td>
                                        <td className="p-3 text-muted-foreground">Measures daily stock price appreciation required to break even against daily theta decay. Lower = easier to profit.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">6. Implied Volatility Level</td>
                                        <td className="p-3 font-mono text-xs text-blue-400 font-bold">Implied Volatility (IV) ≤ 45.0%</td>
                                        <td className="p-3 text-muted-foreground">Ensures option premiums are reasonably priced and prevents overpaying for inflated volatility.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">7. Tight Bid-Ask Spread</td>
                                        <td className="p-3 font-mono text-xs text-blue-400 font-bold">Spread % = (Ask - Bid)/Mid ≤ 5.0%</td>
                                        <td className="p-3 text-muted-foreground">Protects execution quality and minimizes entry/exit slippage for option buyers.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-3 font-semibold text-foreground">8. Option Liquidity Depth</td>
                                        <td className="p-3 font-mono text-xs text-blue-400 font-bold">Open Interest (OI) ≥ 500 Contracts</td>
                                        <td className="p-3 text-muted-foreground">Verifies deep institutional contract liquidity to ensure easy order execution at fair midpoint prices.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Summary Computation Formula */}
                    <div className="bg-card border border-border p-4 rounded-lg space-y-2 text-xs">
                        <h5 className="font-semibold text-foreground text-sm">Composite Score Calculation Formula</h5>
                        <div className="bg-muted p-3 rounded font-mono text-center text-amber-400 font-bold text-xs sm:text-sm">
                            Options Alpha Score = Stage 1 Score (0–7) + Stage 2 Score (0–8)
                        </div>
                        <div className="bg-muted p-2 rounded font-mono text-center text-foreground font-semibold text-xs">
                            Score Percentage (%) = ( Total Score / 15 ) × 100%
                        </div>
                        <p className="text-muted-foreground leading-relaxed pt-1">
                            By combining <strong>Stage 1 (Stock Setup)</strong> and <strong>Stage 2 (Option Greeks Efficiency)</strong>, the <strong>Options Alpha Rank</strong> highlights prime candidates where both equity momentum and option pricing dynamics align for maximum potential alpha.
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: "can-slim",

            icon: <TrendingUp className="w-5 h-5 text-blue-500" />,
            title: "1. CAN SLIM (The Momentum Growth Model)",
            badge: "High-Pass Filter",
            description: "Developed by William O'Neil, this is a \"filtered\" growth strategy. In this program, it acts as a high-pass filter to find stocks in a \"breakout\" phase.",
            bullets: [
                { label: "Quarterly EPS Growth (C)", text: "Look for current quarterly earnings per share (EPS) up at least 25% year-over-year." },
                { label: "Annual Earnings Growth (A)", text: "Require annual compounded growth of 25%+ over the last 3 years." },
                { label: "Volume Trends (S)", text: "When a stock breaks out of a price pattern, the daily volume should be at least 40% to 50% above its 50-day average." },
                { label: "RS (Relative Strength) Rating", text: "Percentile rank (1-99). Target stocks with an RS score of 80 or higher (outperforming 80% of the market)." },
            ]
        },
        {
            id: "fcf-yield",
            icon: <Wallet className="w-5 h-5 text-emerald-500" />,
            title: "2. FCF Yield + Momentum (The \"Real Cash\" Value)",
            badge: "Value Confirmation",
            description: "Free Cash Flow (FCF) is harder to \"fake\" than Net Income because it accounts for actual capital expenditures.",
            formula: "FCF Yield = (Cash from Operations - Capital Expenditures) / Enterprise Value",
            bullets: [
                { label: "12-Month Momentum", text: "Filter for stocks where the FCF yield is in the top quartile, but the 12-month return is positive to prevent 'value traps' (dying companies)." }
            ]
        },
        {
            id: "garp",
            icon: <Scale className="w-5 h-5 text-purple-500" />,
            title: "3. GARP (Growth at a Reasonable Price)",
            badge: "Balanced Valuations",
            description: "Popularized by Peter Lynch, this strategy prevents you from overpaying for hype.",
            formula: "PEG Ratio = (P/E Ratio) / (Earnings Growth Rate)",
            bullets: [
                { label: "The Threshold", text: "Target 0.5 < PEG < 1.2. Below 0.5 may be unsustainable; above 1.5 is priced for perfection. 1.0 is considered fairly valued." }
            ]
        },
        {
            id: "low-vol",
            icon: <ShieldAlert className="w-5 h-5 text-orange-500" />,
            title: "4. Low-Volatility & Quality (The Defensive Alpha)",
            badge: "Risk-Adjusted Target",
            description: "Relies on the 'Low-Vol Anomaly'—stable stocks often provide better risk-adjusted returns than high-beta stocks.",
            bullets: [
                { label: "Volatility", text: "Calculate Standard Deviation of daily returns over the last 252 trading days." },
                { label: "Debt-to-Equity (Quality)", text: "Should be below the industry median (targeting < 0.5 for stability)." },
                { label: "ROE (Quality)", text: "Measures efficiency. Target > 15%." }
            ]
        },
        {
            id: "pure-growth",
            icon: <Zap className="w-5 h-5 text-yellow-500" />,
            title: "5. Pure Growth vs. Pure Value",
            badge: "Spectrum Analysis",
            description: "The two ends of the investment spectrum.",
            bullets: [
                { label: "Pure Growth", text: "Focuses on Revenue CAGR. Looking for top-line explosions (e.g. sales growing > 30% annually), often ignoring P/E." },
                { label: "Pure Value", text: "Uses P/B and P/E. Looking for stocks trading at discounts to historical averages or sector peers (e.g., P/E < 15)." }
            ]
        },
        {
            id: "fundamental-tech",
            icon: <LineChart className="w-5 h-5 text-cyan-500" />,
            title: "6. Fundamental vs. Technical (The \"Hybrid\" Approach)",
            badge: "Timing Optimization",
            description: "Compares what a company is worth vs. how it is currently trading.",
            formula: "Intrinsic Value (DCF) = Sum(CF / (1 + r)^t)",
            bullets: [
                { label: "Fundamental (DCF)", text: "Calculates Intrinsic Value by discounting future cash flows." },
                { label: "Technical: MACD", text: "Identifies momentum/trend reversals." },
                { label: "Technical: RSI", text: "Identifies overbought (>70) or oversold (<30) conditions." },
                { label: "Moving Averages", text: "Tracks long term trends like the 'Golden Cross' (50-day crossing above 200-day)." }
            ]
        },
        {
            id: "sentiment",
            icon: <BookOpen className="w-5 h-5 text-pink-500" />,
            title: "7. Sentiment & Quant (The Psychological Edge)",
            badge: "Contrarian Indicators",
            description: "Uses external 'crowd' data to find extremes.",
            bullets: [
                { label: "VIX", text: "When VIX is high (>30), fear is high (potential buy). Low (<15), complacency is high (sell)." },
                { label: "Put/Call Ratio", text: "> 1.0 means buying protection (bearish sentiment), contrarian buy signal." }
            ]
        },
        {
            id: "macd",
            icon: <Activity className="w-5 h-5 text-teal-500" />,
            title: "8. MACD (Moving Average Convergence Divergence)",
            badge: "Momentum Indicator",
            description: "A versatile trend-following momentum indicator that shows the relationship between two different moving averages of a stock’s price. It is used by traders to identify whether a trend is strengthening, weakening, or about to reverse.",
            customContent: (
                <div className="space-y-4 mt-4 text-sm">
                    <div>
                        <h4 className="font-semibold text-foreground">1. The Three Components of MACD</h4>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-1 space-y-1">
                            <li><span className="font-medium text-foreground">The MACD Line:</span> Calculated by subtracting the 26-period EMA from the 12-period EMA.</li>
                            <li><span className="font-medium text-foreground">The Signal Line:</span> A 9-period EMA of the MACD line itself. Acts as a trigger for buy and sell signals.</li>
                            <li><span className="font-medium text-foreground">The Histogram:</span> Represents the distance between the MACD line and the Signal line. When bars are above zero and growing, upward momentum is increasing.</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">2. How to Read MACD Signals</h4>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-1 space-y-2">
                            <li>
                                <span className="font-medium text-foreground">A. Signal Line Crossovers:</span>
                                <ul className="list-[circle] list-inside ml-4 mt-1 space-y-1">
                                    <li><span className="font-medium">Bullish:</span> MACD crosses above Signal line (upside momentum).</li>
                                    <li><span className="font-medium">Bearish:</span> MACD crosses below Signal line (downward momentum).</li>
                                </ul>
                            </li>
                            <li>
                                <span className="font-medium text-foreground">B. Zero Line Crossovers:</span>
                                <ul className="list-[circle] list-inside ml-4 mt-1 space-y-1">
                                    <li><span className="font-medium">Bullish:</span> MACD moves from negative to positive (uptrend).</li>
                                    <li><span className="font-medium">Bearish:</span> MACD moves from positive to negative (downtrend).</li>
                                </ul>
                            </li>
                            <li>
                                <span className="font-medium text-foreground">C. Divergence:</span>
                                <ul className="list-[circle] list-inside ml-4 mt-1 space-y-1">
                                    <li><span className="font-medium">Bullish Divergence:</span> Stock makes a lower low, MACD makes a higher low (reversal up).</li>
                                    <li><span className="font-medium">Bearish Divergence:</span> Stock makes a higher high, MACD makes a lower high (reversal down).</li>
                                </ul>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">3. Application in Stock Analysis</h4>
                        <p className="text-muted-foreground mt-1 leading-relaxed">
                            In a strategy like the Fundamental/Technical model we discussed for $MSFT$, the MACD serves as a &quot;confirmation&quot; tool. For example, if a stock is fundamentally undervalued (like a DCF analysis of $615.23 vs. $410.68), a Bullish MACD Cross provides the technical &quot;green light&quot; that the market is finally beginning to recognize that value and move higher.
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: "rsi",
            icon: <Gauge className="w-5 h-5 text-indigo-500" />,
            title: "9. RSI (Relative Strength Index)",
            badge: "Momentum Oscillator",
            description: "A widely used momentum oscillator developed by J. Welles Wilder in 1978. It quantifies the speed and change of price movements on a scale of 0 to 100, helping traders identify when a security is \"stretched\" too far in one direction.",
            customContent: (
                <div className="space-y-4 mt-4 text-sm">
                    <div>
                        <h4 className="font-semibold text-foreground">1. The Core Logic: How It’s Calculated</h4>
                        <p className="text-muted-foreground mt-1 leading-relaxed">
                            The RSI doesn&apos;t just look at the price; it compares the strength of the &quot;up days&quot; to the &quot;down days&quot; over a specific period (typically 14 days). The calculation follows this two-step process:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-2 space-y-1">
                            <li><span className="font-medium text-foreground">Relative Strength (RS):</span> The average gain of &quot;up&quot; periods divided by the average loss of &quot;down&quot; periods during the timeframe.</li>
                        </ul>
                        <div className="bg-muted p-2 rounded-md font-mono text-xs my-2 border text-center">
                            RS = Average Gain / Average Loss
                        </div>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-2 space-y-1">
                            <li><span className="font-medium text-foreground">RSI Formula:</span> This ratio is then &quot;indexed&quot; to fit between 0 and 100.</li>
                        </ul>
                        <div className="bg-muted p-2 rounded-md font-mono text-xs my-2 border text-center">
                            RSI = 100 - [ 100 / (1 + RS) ]
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">2. Interpreting the Thresholds</h4>
                        <p className="text-muted-foreground mt-1 leading-relaxed">
                            The primary use of RSI is identifying extreme market conditions:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-2 space-y-2">
                            <li>
                                <span className="font-medium text-foreground">Overbought (&gt;70):</span> Suggests that the asset has experienced a rapid increase in price and may be due for a pullback or reversal. It indicates that buying pressure might be reaching a point of exhaustion.
                            </li>
                            <li>
                                <span className="font-medium text-foreground">Oversold (&lt;30):</span> Suggests that the asset has been sold heavily and may be due for a rebound. This implies that selling pressure is potentially overextended.
                            </li>
                            <li>
                                <span className="font-medium text-foreground">The Centerline (50):</span> Often used to identify the general trend. An RSI consistently above 50 indicates a bullish trend, while an RSI below 50 indicates a bearish trend.
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">3. Advanced Signals: Beyond the 70/30 Rule</h4>
                        <p className="text-muted-foreground mt-1 leading-relaxed">
                            Sophisticated traders use RSI for more than just simple overbought/oversold levels:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-2 space-y-2">
                            <li>
                                <span className="font-medium text-foreground">A. RSI Divergence:</span> Divergence occurs when the price moves in the opposite direction of the RSI.
                                <ul className="list-[circle] list-inside ml-4 mt-1 space-y-1">
                                    <li><span className="font-medium">Bullish Divergence:</span> Price makes a lower low, but RSI makes a higher low. This suggests that even though the price is falling, the selling momentum is actually weakening.</li>
                                    <li><span className="font-medium">Bearish Divergence:</span> Price makes a higher high, but RSI makes a lower high. This indicates that the uptrend is losing steam.</li>
                                </ul>
                            </li>
                            <li>
                                <span className="font-medium text-foreground">B. Failure Swings:</span> Wilder considered &quot;Failure Swings&quot; to be the most reliable reversal signals. They are independent of price action and occur entirely within the RSI window.
                                <ul className="list-[circle] list-inside ml-4 mt-1 space-y-1">
                                    <li><span className="font-medium">Top Failure Swing:</span> Occurs when RSI goes above 70, drops below a previous swing low (the &quot;fail point&quot;), and then fails to reach a new high above 70 on its next bounce.</li>
                                    <li><span className="font-medium">Bottom Failure Swing:</span> Occurs when RSI drops below 30, bounces, drops again but stays above 30, and then breaks above its previous swing high.</li>
                                </ul>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">4. Important Context: Trending vs. Ranging</h4>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-1 space-y-2">
                            <li>
                                <span className="font-medium text-foreground">Ranging Markets:</span> Standard 70/30 levels work best here as the price oscillates between support and resistance.
                            </li>
                            <li>
                                <span className="font-medium text-foreground">Strong Trends:</span> In a powerful uptrend (like $NVDA$ in 2025), the RSI can stay &quot;overbought&quot; (&gt;70) for weeks while the price continues to climb. Selling purely because the RSI is at 70 during a strong trend is a common mistake; some traders adjust their levels to 80/20 in these environments to filter out noise.
                            </li>
                        </ul>
                    </div>
                </div>
            )
        },
        {
            id: "xgboost",
            icon: <BrainCircuit className="w-5 h-5 text-primary" />,
            title: "Dynamic Factor (XGBoost)",
            badge: "Quantitative Machine Learning",
            description: "Use an XGBoost Classifier to predict the probability of a stock achieving an 'Alpha' return (Top 20th percentile) over a 30-day horizon.",
            customContent: (
                <div className="space-y-4 mt-4">
                    <div>
                        <h4 className="font-semibold text-foreground">1. Feature Engineering (The Factors)</h4>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-1 space-y-1">
                            <li><span className="font-medium text-foreground">Value Factor:</span> Z-score(P/E Ratio, P/B Ratio)</li>
                            <li><span className="font-medium text-foreground">Quality Factor:</span> Z-score(ROE, Debt-to-Equity)</li>
                            <li><span className="font-medium text-foreground">Momentum Factor:</span> 12-month Return - 1-month Return (Smooth Momentum)</li>
                            <li><span className="font-medium text-foreground">Volatility Factor:</span> 252-day Rolling Volatility</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">2. Target Variable (y)</h4>
                        <div className="bg-muted p-3 rounded-md font-mono text-xs my-2 border">
                            y_i = 1 if R_i {'>'} Median(R) else 0<br />
                            <span className="text-muted-foreground">{'// Where R_i is the forward 30-day log return'}</span>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">3. Model Training Logic</h4>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-1 space-y-1">
                            <li><span className="font-medium text-foreground">Algorithm:</span> XGBClassifier with n_estimators=100 and max_depth=3 (prevents small N overfitting)</li>
                            <li><span className="font-medium text-foreground">Cross-Validation:</span> TimeSeriesSplit ensures no look-ahead bias</li>
                            <li><span className="font-medium text-foreground">Factor Importance:</span> Uses feature_importances_ to identify the current market driver</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">4. Dashboard Output</h4>
                        <ul className="list-disc list-inside text-muted-foreground ml-2 mt-1 space-y-1">
                            <li><span className="font-medium text-foreground">Probability Score:</span> Display Alpha Probability (0.0 to 1.0)</li>
                            <li><span className="font-medium text-foreground">Factor Attribution:</span> Tracks which factor contributed most to the high ML score</li>
                        </ul>
                    </div>
                </div>
            )
        },
        {
            id: "willy-vwap",
            icon: <Activity className="w-5 h-5 text-orange-500" />,
            title: "10. WillyAlgo Dynamic Swing VWAP",
            badge: "Dynamic Anchoring",
            description: "A specialized volume-weighted average price (VWAP) that automatically re-anchors to market structure swing pivots (pivots highs and lows).",
            formula: "VWAP = Sum(Price * Volume) / Sum(Volume) [Resets at Swing High/Low]",
            bullets: [
                { label: "Pivot Logic", text: "Identifies swing points using a rolling window of 5 periods. A pivot high is a point higher than 5 points before and after it." },
                { label: "Bullish Signal", text: "The strategy returns a 100% match if the current price is trading above the most recent Swing VWAP, indicating positive momentum relative to the volume-fair-value of the recent swing." },
                { label: "Bearish Signal", text: "Returns a 0% match if the current price is below the Swing VWAP, suggesting that the recent volume-weighted average is acting as resistance." },
                { label: "ATR Volatility Bands", text: "Includes Upper and Lower exhaustion bands calculated using a 14-day ATR with a 2.0 multiplier applied to the VWAP baseline. These identify volatility-adjusted extreme levels." }
            ]
        },
        {
            id: "willy-market-state",
            icon: <Activity className="w-5 h-5 text-orange-500" />,
            title: "Willy Market State (Bull vs. Bear)",
            badge: "Market Phase Classification",
            description: "Determines whether a security is in a Bull or Bear market phase by evaluating the current close price relative to the dynamic self-anchoring Willy VWAP baseline.",
            bullets: [
                { label: "🟢 Bull Market (Price > Willy VWAP)", text: "The security trades above the volume-weighted average price paid since the last market structure pivot, indicating that buyers are in control and the VWAP is acting as dynamic support." },
                { label: "🔴 Bear Market (Price <= Willy VWAP)", text: "The price has broken below its volume-weighted fair value, turning the baseline into dynamic overhead resistance as recent buyers hold losing positions." }
            ]
        },
        {
            id: "ranking-score",
            icon: <Gauge className="w-5 h-5 text-amber-500" />,
            title: "Composite Ranking Score",
            badge: "Dashboard Metric",
            description: "A custom 8-point ranking score used on the Comparison page to quickly identify stocks that meet a specific confluence of momentum, technical, and quantitative criteria.",
            bullets: [
                { label: "WillyAlgo > 50%", text: "Requires the WillyAlgo Indicator match percentage to be greater than 50%." },
                { label: "RSI > 30", text: "Ensures the stock is not in a deeply oversold structural collapse." },
                { label: "RSI Slope > 0", text: "Requires positive short-term momentum (the RSI indicator is currently rising)." },
                { label: "MACD Hist < 0.1", text: "Focuses on early momentum shifts or contained histogram expansion." },
                { label: "MACD Hist > 0", text: "Requires the MACD histogram to be positive (bullish momentum)." },
                { label: "MACD Slope > 0", text: "Requires the MACD line itself to have a positive, rising trajectory." },
                { label: "Strat Avg > 50%", text: "Requires the overall average score across all core quantitative strategies to be above 50%." },
                { label: "Close Slope > 0", text: "Requires the short-term price trend (last 2 days) to be positive." }
            ]
        },
        {
            id: "buy-screener",
            icon: <Scale className="w-5 h-5 text-emerald-500" />,
            title: "Top Tickers Buy Screener",
            badge: "Screening Methodology",
            description: "A strict 5-layer quantitative filtering logic applied to index constituents on the Top Tickers page to identify high-probability buy candidates, outputting matches to Top_Tickers_to_buy.csv.",
            bullets: [
                { label: "Willy Market = Bull", text: "Requires the security close price to be trading above its dynamic self-anchoring Willy VWAP baseline." },
                { label: "Strategy Value > 10,000 (1-Wk)", text: "Simulates a 1-week backtest starting with $10,000. Requires the final strategy value to be greater than $10,000 (positive net return)." },
                { label: "MACD Hist between -0.5 and 0.5", text: "Requires the MACD line to be in close proximity to the Signal line (indicating tight consolidation or an imminent/recent crossover)." },
                { label: "MACD Slope > 0", text: "Ensures that the trajectory of the MACD line is positive and rising, verifying upward momentum." },
                { label: "RSI between 30 and 70", text: "Requires stable, non-extreme relative strength levels, excluding both oversold structural collapses (<30) and overbought market tops (>70)." }
            ]
        },
        {
            id: "backtest-30d",
            icon: <Activity className="w-5 h-5 text-violet-500" />,
            title: "30-Day Strategy 1 Backtesting",
            badge: "Historical Simulation",
            description: "Runs a daily historical simulation looking back exactly 30 calendar days to evaluate the buy screener logic, trade execution, and cumulative ROI.",
            bullets: [
                { label: "Step 1: Universe Selection", text: "Fetches the universe of stocks comprising the Dow 30, Nasdaq 100, and S&P 500 from the Top Tickers page (~170 tickers)." },
                { label: "Step 2: Filter Universe", text: "For each trading day, filters down the universe to candidates matching the 5-point Top Tickers Buy Screener indicators." },
                { label: "Step 3: Rank & Select Top 5", text: "Ranks the screened candidates by their 1-Wk Willy Backtest final value, selecting the top 5 candidates for trade execution." },
                { label: "Step 4: Trade Execution (Entry & Exit)", text: "Simulates entering positions at 3:00 PM on T+1 with $2,000 per position (max $10,000 daily budget). Liquidates all positions at 11:00 AM on T+2." },
                { label: "Step 5: ROI Calculation", text: "Accumulates daily gains/losses across the 30-day window to calculate Total Profit and ROI relative to the $10,000 max daily capital allocation." }
            ]
        },
        {
            id: "backtest-30d-strategy2",
            icon: <Activity className="w-5 h-5 text-indigo-500" />,
            title: "30-Day Strategy 2 Backtesting",
            badge: "Historical Simulation (Aggressive)",
            description: "Runs a daily historical simulation looking back exactly 30 calendar days to evaluate the Strategy 2 logic, trade execution, and cumulative ROI.",
            bullets: [
                { label: "Step 1: Universe Selection", text: "Fetches the universe of stocks comprising the Dow 30, Nasdaq 100, and S&P 500 from the Top Tickers page (~170 tickers)." },
                { label: "Step 2: Signal Filtering & Ranking", text: "Filters down the universe to only include tickers where Willy Market == 'Bull' (price > Willy VWAP). The remaining candidates are ranked by their 1-Wk Strategy Value in descending order, selecting the top 5." },
                { label: "Step 3: Trade Execution (Entry & Exit)", text: "Simulates entering positions at 3:00 PM on T+1 with $2,000 per position (max $10,000 daily budget). Liquidates all positions at 11:00 AM on T+2." },
                { label: "Step 4: ROI Calculation", text: "Accumulates daily gains/losses across the 30-day window to calculate Total Profit and ROI relative to the $10,000 max daily capital allocation." }
            ]
        },
        {
            id: "backtest-30d-strategy3",
            icon: <Activity className="w-5 h-5 text-teal-500" />,
            title: "30-Day Strategy 3 Backtesting",
            badge: "Historical Simulation (Timeline Shift)",
            description: "Runs a daily historical simulation looking back exactly 30 calendar days using Strategy 1 filters but with a custom timeline exit shift.",
            bullets: [
                { label: "Step 1: Universe Selection", text: "Fetches the universe of stocks comprising the Dow 30, Nasdaq 100, and S&P 500 from the Top Tickers page (~170 tickers)." },
                { label: "Step 2: Signal Filtering & Ranking", text: "Applies the exact same 10-indicator screener logic as Strategy 1 to filter down candidates, then ranks by 1-Wk Strategy Value to select the top 5." },
                { label: "Step 3: Trade Execution (Entry & Exit)", text: "Simulates entering positions at 3:00 PM on T+1 with $2,000 per position (max $10,000 daily budget). Liquidates all positions at 2:50 PM on T+2 (holding for nearly 24 hours)." },
                { label: "Step 4: ROI Calculation", text: "Accumulates daily gains/losses across the 30-day window to calculate Total Profit and ROI relative to the $10,000 max daily capital allocation." }
            ]
        },
        {
            id: "backtest-30d-strategy4",
            icon: <Activity className="w-5 h-5 text-cyan-500" />,
            title: "30-Day Strategy 4 Backtesting",
            badge: "Historical Simulation (VWAP + ATR Band)",
            description: "Runs a daily historical simulation using all Strategy 1 filters plus an upper 14-day VWAP ATR ceiling so entries stay tightly above Willy VWAP without chasing overextended breakouts.",
            formula: "Willy VWAP < Close Price < (Willy VWAP + 14-Day ATR)",
            bullets: [
                { label: "Step 1: Universe Selection", text: "Fetches the universe of stocks comprising the Dow 30, Nasdaq 100, and S&P 500 from the Top Tickers page (~170 tickers)." },
                { label: "Step 2: Strategy 1 Filters + Upper ATR Band", text: "Requires all 5 Strategy 1 conditions (Willy Market = Bull, 1-Wk Strategy Value > $10,000, -0.5 < MACD Hist < 0.5, MACD Slope > 0, 30 < RSI 14 < 70) PLUS Close Price < (Willy VWAP + 14-day VWAP ATR)." },
                { label: "Step 3: Rank & Select Top 5", text: "Ranks qualifying candidates by their 1-Wk Willy Backtest final value in descending order and selects the top 5 tickers." },
                { label: "Step 4: Trade Execution (Entry & Exit)", text: "Simulates entering positions at 3:00 PM on T+1 with $2,000 per position (max $10,000 daily budget). Liquidates all positions at 11:00 AM on T+2 (identical to Strategy 1)." },
                { label: "Step 5: ROI Calculation", text: "Accumulates daily gains/losses across the selected backtest window to calculate Total Profit, ROI, and benchmark comparisons (Dow, S&P 500, Nasdaq 100)." }
            ]
        },
        {
            id: "backtest-30d-strategy5",
            icon: <Activity className="w-5 h-5 text-amber-500" />,
            title: "30-Day Strategy 5 Backtesting (Strategy 005)",
            badge: "Historical Simulation (1-Day Momentum + Strat Avg > 60)",
            description: "Runs a daily historical simulation using the 4 Strategy 005 quantitative filters: Willy Market = Bull, 1-day Strategy Value > $10,000, Strat Avg > 60%, and Rec = Hold, ranking qualified candidates by 1-day Strategy Value descending.",
            formula: "Close > Willy VWAP  ∧  1-Day Value > $10,000  ∧  Strat Avg > 60%  ∧  Rec = Hold",
            bullets: [
                { label: "Step 1: Universe Selection", text: "Screens Dow 30, Nasdaq 100, and S&P 500 constituents from the Top Tickers universe." },
                { label: "Step 2: 4 Quantitative Momentum Filters", text: "Requires Willy Market = Bull (Close > Willy VWAP), 1-day Strategy Value > $10,000, Strat Avg > 60% (average match score across all 10 core quantitative strategies), and Rec = Hold (Close > Willy VWAP & Close Slope > 0)." },
                { label: "Step 3: Rank & Select Top 5", text: "Ranks qualifying candidates by their 1-day Strategy Value in descending order and selects the top 5 tickers." },
                { label: "Step 4: Trade Execution (Entry & Exit)", text: "Simulates entering positions at 3:00 PM on T+1 with $2,000 per position (max $10,000 daily budget) and liquidating at 11:00 AM on T+2." },
                { label: "Step 5: ROI Calculation", text: "Accumulates daily gains/losses across the selected lookback window to calculate Total Profit, ROI, and benchmark comparisons (Dow, S&P 500, Nasdaq 100)." }
            ]
        },
        {
            id: "backtest-30d-strategy6",
            icon: <Activity className="w-5 h-5 text-violet-500" />,
            title: "30-Day Strategy 6 Backtesting (Strategy 006)",
            badge: "Historical Simulation (1-Day Momentum + Strat Avg > 60 + VWAP ATR Band)",
            description: "Runs a daily historical simulation using all 5 Strategy 006 filters: Willy Market = Bull, 1-day Strategy Value > $10,000, Strat Avg > 60%, Rec = Hold, and Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR), ranking qualified candidates by 1-day Strategy Value descending.",
            formula: "Willy VWAP < Close < (Willy VWAP + 14D ATR)  ∧  1-Day Value > $10,000  ∧  Strat Avg > 60%  ∧  Rec = Hold",
            bullets: [
                { label: "Step 1: Universe Selection", text: "Screens Dow 30, Nasdaq 100, and S&P 500 constituents from the Top Tickers universe." },
                { label: "Step 2: 5 Quantitative Momentum Filters", text: "Requires Willy Market = Bull (Close > Willy VWAP), 1-day Strategy Value > $10,000, Strat Avg > 60%, Rec = Hold (Close > Willy VWAP & Close Slope > 0), PLUS Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)." },
                { label: "Step 3: Rank & Select Top 5", text: "Ranks qualifying candidates by their 1-day Strategy Value in descending order and selects the top 5 tickers." },
                { label: "Step 4: Trade Execution (Entry & Exit)", text: "Simulates entering positions at 3:00 PM on T+1 with $2,000 per position (max $10,000 daily budget) and liquidating at 11:00 AM on T+2." },
                { label: "Step 5: ROI Calculation", text: "Accumulates daily gains/losses across the selected lookback window to calculate Total Profit, ROI, and benchmark comparisons (Dow, S&P 500, Nasdaq 100)." }
            ]
        },
        {
            id: "options-backtest",
            icon: <Zap className="w-5 h-5 text-amber-500" />,
            title: "Options Strategy Backtesting & P&L Analytics",
            badge: "Synthetic Black-Scholes Engine",
            description: "Simulates buying At-The-Money (ATM) Call options on top-ranked screener candidates (Strategy 1) using a synthetic Black-Scholes pricing model with historical volatility, supporting multiple intraday holding horizons vs. a 'Hold to Expiry' baseline.",
            formula: "Call Premium = S · N(d1) - K · e^(-r·T) · N(d2) | d1 = [ln(S/K) + (r + σ²/2)T] / [σ√T]",
            bullets: [
                { label: "1. Screening & Candidate Selection", text: "Screens the entire universe on day T using the 5-layer Strategy 1 criteria (Willy Bull, 1-Wk Value > $10k, MACD Hist, MACD Slope > 0, RSI 30-70). Ranks candidates by 1-week momentum and selects the top 5." },
                { label: "2. Trade Entry & Pricing (T+1 3:00 PM)", text: "Simulates purchasing ATM Call options at 3:00 PM NY time. Strike K is rounded to standard ATM increments. Contracts are sized with $2,000 allocated per position (max $10,000 daily budget). Premium is computed via Black-Scholes using 30-day annualized realized volatility (σ) and 5.0% risk-free rate (r)." },
                { label: "3. Exit Strategies Supported", text: "• Intraday Exits (T+2, T+3, T+5, T+7, T+10, T+12, T+14, T+21): Positions exit at 11:00 AM NY time on T+N and are dynamically repriced via Black-Scholes with the updated underlying stock price and remaining time to expiry (T_rem).\n• Hold to Expiry: Positions are held until weekly expiry (~7 calendar days) and settled strictly at intrinsic value: max(S_exit - K, 0)." },
                { label: "4. Baseline Comparison & Relative Denominator", text: "For any selected lookback period, the engine concurrently evaluates the 'Hold to Expiry' baseline. Relative performance is calculated as: Relative % = [(Strategy P&L - Hold P&L) / |Hold P&L|] × 100%. This isolates the alpha generated by active holding-period optimization vs. passive expiration holding." },
                { label: "5. How to Analyze Results & P&L Dashboard", text: "• Options P&L ($ & %): Total dollar profit and cumulative ROI on capital.\n• Hold : [Hold to Expiry P&L]%: Baseline benchmark measuring theta decay drag vs. gamma capture.\n• S&P 500 Benchmark: Quantifies excess market alpha generated over passive equity index hold.\n• Leverage Multiple in Ledger: Evaluates the asymmetric payoff (often 2x–10x underlying move) vs. premium at risk." }
            ]
        },
        {
            id: "ai-agents-pipeline",
            icon: <Bot className="w-5 h-5 text-emerald-400" />,
            title: "Specialized AI Agents & Robinhood MCP Pipeline",
            badge: "Autonomous Agentic Trading & Fractional Sizing",
            description: "Institutional-grade dual-agent autonomous trading pipeline integrating the Backtester Agent, Broker Agent, and Robinhood Model Context Protocol (MCP) with flexible capital allocation (Default Two-Pass Dynamic Integer Sizing or precision Fractional Share Sizing up to 6 decimal places) and an institutional Risk Firewall.",
            formula: "Two-Pass Integer: Pass 1 Base + Pass 2 Residual | Fractional: $2,000 (if Cash ≥ $2,000 × N) else ⌊(Cash ÷ N) × 100⌋ / 100 | Sizing: round(Budget ÷ Price, 6)",
            customContent: (
                <div className="space-y-6 mt-4 text-sm text-foreground">
                    {/* Architecture Overview */}
                    <div className="bg-gradient-to-br from-emerald-950/40 via-black/40 to-indigo-950/40 p-5 rounded-xl border border-emerald-500/20 text-xs space-y-3 shadow-lg">
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-white text-sm flex items-center gap-2">
                                <Cpu className="w-4 h-4 text-emerald-400" />
                                Two-Phase Agentic Workflow (11:00 AM Morning Sell &amp; 14:00 EST Afternoon Buy)
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold">
                                Two-Phase Pipeline Ready
                            </span>
                        </div>
                        <p className="text-muted-foreground leading-relaxed">
                            The Strategic Alpha platform implements an autonomous multi-agent pipeline operating on a <strong className="text-emerald-400">Two-Phase Daily Schedule</strong> on trading days: <strong className="text-amber-400">Phase 1 (11:00 AM EST)</strong> automatically liquidates currently held shares brought in the prior market session across all modes (in both <strong className="text-amber-300">Approval</strong> and <strong className="text-rose-400">Auto</strong> modes, sells are 100% automatic without waiting for approval); <strong className="text-emerald-400">Phase 2 (14:00 EST)</strong> screens index setups and executes or queues stock buys (Approval mode queues buys for 1-click operator verification; Auto mode dispatches buys automatically).
                        </p>
                    </div>

                    {/* Section 1: Multi-Agent Orchestration */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>1. Multi-Agent Orchestration Engine</span>
                            <span className="text-xs font-mono font-normal text-muted-foreground">Linear Automated Pipeline</span>
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Backtester Agent */}
                            <div className="bg-card border border-emerald-500/30 p-4 rounded-xl space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-emerald-400 flex items-center gap-1.5 text-sm">
                                        <Sparkles className="w-4 h-4" /> 1. Backtester Agent
                                    </span>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                                        Daily @ 2:00 PM EST
                                    </span>
                                </div>
                                <p className="text-muted-foreground leading-relaxed">
                                    Scans constituent tickers across the <strong className="text-foreground">Dow 30, Nasdaq 100, and S&amp;P 500</strong> (~170 equities). Evaluates 5 quantitative screening layers:
                                </p>
                                <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                                    <li><strong className="text-foreground">Willy Dynamic VWAP:</strong> Price action confirmed in Bull market regime.</li>
                                    <li><strong className="text-foreground">1-Week Strategy Value:</strong> Minimum $10,000 threshold with positive slope trajectory.</li>
                                    <li><strong className="text-foreground">Momentum &amp; Velocity:</strong> Positive MACD Histogram and upward MACD Slope.</li>
                                    <li><strong className="text-foreground">RSI Range Guard:</strong> RSI(14) between 30 and 70 to exclude overextended extremes.</li>
                                    <li><strong className="text-foreground">ATM Option Sizing:</strong> Computes 30-day ATM Call strike, expiry, and contracts.</li>
                                </ul>
                            </div>

                            {/* Broker Agent */}
                            <div className="bg-card border border-indigo-500/30 p-4 rounded-xl space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-indigo-400 flex items-center gap-1.5 text-sm">
                                        <Briefcase className="w-4 h-4" /> 2. Broker Agent
                                    </span>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold">
                                        Integer &amp; Fractional Rebalancer
                                    </span>
                                </div>
                                <p className="text-muted-foreground leading-relaxed">
                                    Queries active portfolio state, liquidates stale holdings, and dynamically executes capital allocation across recommended setups:
                                </p>
                                <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                                    <li><strong className="text-foreground">Comparative Liquidation:</strong> Positions falling out of top rankings are sold first so proceeds add to deployable buying power.</li>
                                    <li><strong className="text-foreground">Two-Pass Dynamic Integer Sizing (Default):</strong> Calculates base integer allocation per candidate (<code className="text-foreground">floor(base_budget / price)</code>) and redistributes unallocated residual cash to top setups within concentration caps.</li>
                                    <li><strong className="text-foreground">$2,000 Full Fractional Rule:</strong> When Fractional Sizing is active and deployable cash covers $2,000 per stock (<code className="text-foreground">≥ $2,000 × N</code> for N qualified tickers), buys exactly <strong className="text-emerald-400">$2,000.00</strong> of fractional shares (<code className="text-foreground">round(2000 / price, 6)</code>) for each stock.</li>
                                    <li><strong className="text-foreground">Available ÷ N Fallback Rule:</strong> If available cash is below <code className="text-foreground">$2,000 × N</code>, divides available amount equally by the <strong className="text-indigo-400">number of tickers to buy (N)</strong> (<code className="text-foreground">⌊(Cash / N) × 100⌋ / 100</code>) and buys fractional shares of each stock for that computed dollar amount.</li>
                                    <li><strong className="text-foreground">Robinhood MCP Execution Protocol:</strong> Formats fractional share quantities up to 6 decimal places and routes fractional orders as <code className="text-foreground">market</code> orders during <code className="text-foreground">regular_hours</code>.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Institutional Risk Firewall Guardrails */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>2. Institutional Risk Firewall &amp; Execution Safeguards</span>
                            <span className="text-xs font-mono font-normal text-muted-foreground">Configurable via UI &amp; .env</span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="p-3.5 rounded-xl bg-card border border-red-500/30 space-y-1.5 text-xs">
                                <div className="font-bold text-red-400 flex items-center gap-1.5">
                                    <AlertTriangle className="w-4 h-4" /> Emergency Kill Switch
                                </div>
                                <p className="text-muted-foreground leading-relaxed">
                                    Instant 1-click execution freeze. Halts all manual order submissions and blocks automated daily agent pipeline dispatches immediately.
                                </p>
                            </div>

                            <div className="p-3.5 rounded-xl bg-card border border-emerald-500/30 space-y-1.5 text-xs">
                                <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                                    <DollarSign className="w-4 h-4" /> Daily Spend Limit
                                </div>
                                <p className="text-muted-foreground leading-relaxed">
                                    Maximum daily capital cap ($5,000 default). Accumulates daily spend and rejects BUY orders that exceed the cap. Resets automatically at midnight.
                                </p>
                            </div>

                            <div className="p-3.5 rounded-xl bg-card border border-indigo-500/30 space-y-1.5 text-xs">
                                <div className="font-bold text-indigo-400 flex items-center gap-1.5">
                                    <Shield className="w-4 h-4" /> Max Position Cap
                                </div>
                                <p className="text-muted-foreground leading-relaxed">
                                    Enforces a single-position allocation ceiling (15.0% default). Prevents portfolio over-concentration in any single stock or option.
                                </p>
                            </div>

                            <div className="p-3.5 rounded-xl bg-card border border-purple-500/30 space-y-1.5 text-xs">
                                <div className="font-bold text-purple-400 flex items-center gap-1.5">
                                    <RotateCcw className="w-4 h-4" /> State Persistence
                                </div>
                                <p className="text-muted-foreground leading-relaxed">
                                    All holdings, option contracts, and order history are persisted to <code className="text-foreground">rh_sandbox_state.json</code>, retaining complete audit logs across restarts.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Dual Execution Modes (Sandbox vs Live) */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>3. Dual Execution Architecture (Sandbox vs Live API)</span>
                            <span className="text-xs font-mono font-normal text-muted-foreground">Model Context Protocol (MCP) Standard</span>
                        </h4>
                        <div className="bg-card border border-border/40 p-4 rounded-xl space-y-3 text-xs sm:text-sm">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 space-y-1.5 text-xs">
                                    <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                                        <span>🛡️ Mode A: Sandbox Simulation (0% Risk)</span>
                                    </div>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Operates with virtual cash ($25,000 starting capital) in account <code className="text-foreground">RH-SIM-SANDBOX-001</code>. Simulates realistic order fills, bid/ask spreads, and options pricing without risking real capital. Supports 1-click sandbox reset.
                                    </p>
                                </div>

                                <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/20 space-y-1.5 text-xs">
                                    <div className="font-bold text-amber-300 flex items-center gap-1.5">
                                        <span>⚡ Mode B: Live Robinhood Agentic Trading</span>
                                    </div>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Routes trades to the official Robinhood Agentic Trading API with timestamped HMAC-SHA256 / ECDSA cryptographic request signatures (<code className="text-foreground">X-API-KEY</code>, <code className="text-foreground">X-SIGNATURE</code>, <code className="text-foreground">X-TIMESTAMP</code>).
                                    </p>
                                </div>
                            </div>

                            <div className="bg-muted/50 p-3 rounded-lg border border-border/40 text-xs space-y-1">
                                <p className="font-semibold text-foreground">Standardized MCP Tools Exposed:</p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                                    <div className="p-2 rounded bg-black/40 border border-white/5 text-emerald-400">
                                        robinhood_get_portfolio
                                    </div>
                                    <div className="p-2 rounded bg-black/40 border border-white/5 text-indigo-300">
                                        robinhood_place_stock_order
                                    </div>
                                    <div className="p-2 rounded bg-black/40 border border-white/5 text-purple-300">
                                        robinhood_place_option_order
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: "compare-charts-linear-fit",
            icon: <LineChart className="w-5 h-5 text-emerald-400" />,
            title: "Compare Matrix Metrics & Call Option Significance",
            badge: "Options Strategy & Metrics",
            description: "Detailed mathematical breakdown of Current Price, Linear Fit Slope, and Residual Standard Deviation computed in the Compare Charts tab, and their critical strategic significance for Call Option buyers.",
            customContent: (
                <div className="space-y-6 mt-4 text-sm text-foreground">
                    {/* Overview Box */}
                    <div className="bg-muted/50 p-4 rounded-lg border border-border/50 text-xs space-y-2">
                        <p className="font-semibold text-foreground text-sm">Compare Matrix Metrics Overview:</p>
                        <p className="text-muted-foreground leading-relaxed">
                            These three metrics evaluate price trajectory, trend velocity, and structural volatility over any chosen timeframe (1W to 5Y), providing options traders with quantitative precision for strike selection and timing.
                        </p>
                    </div>

                    {/* Section 1: Current Price */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>1. Current Price (S₀)</span>
                            <span className="text-xs font-mono font-normal text-muted-foreground">Latest Closing Price</span>
                        </h4>
                        <div className="bg-card border border-border/40 p-4 rounded-lg space-y-2 text-xs sm:text-sm">
                            <p className="text-muted-foreground leading-relaxed">
                                <strong className="text-foreground">Definition:</strong> The latest market closing price of the underlying equity for the selected observation window.
                            </p>
                            <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-md space-y-1.5 text-xs">
                                <p className="font-semibold text-emerald-400">Significance for Call Options:</p>
                                <ul className="space-y-1 text-muted-foreground list-disc pl-4">
                                    <li><strong className="text-foreground">Moneyness Determination:</strong> Dictates whether options are In-The-Money (ITM: S₀ &gt; K), At-The-Money (ATM: S₀ ≈ K), or Out-Of-The-Money (OTM: S₀ &lt; K).</li>
                                    <li><strong className="text-foreground">Intrinsic vs Extrinsic Value:</strong> Directly sets intrinsic value (max(S₀ − K, 0)). Higher current price relative to strike reduces extrinsic time-decay vulnerability.</li>
                                    <li><strong className="text-foreground">Delta (Δ) Acceleration:</strong> As S₀ increases past strike K, call Delta scales towards 1.0, capturing near 1:1 stock price gains.</li>
                                    <li><strong className="text-foreground">Breakeven Anchor:</strong> Essential anchor for calculating option breakeven price (Strike + Premium) and maximum downside risk (100% of premium paid).</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Linear Fit Slope */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>2. Linear Fit Slope (Slope, m)</span>
                            <span className="text-xs font-mono font-normal text-muted-foreground">m = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)²</span>
                        </h4>
                        <div className="bg-card border border-border/40 p-4 rounded-lg space-y-2 text-xs sm:text-sm">
                            <p className="text-muted-foreground leading-relaxed">
                                <strong className="text-foreground">Definition:</strong> The Ordinary Least Squares (OLS) linear trend slope measuring average dollar price change per trading day over the chosen period range.
                            </p>
                            <div className="bg-blue-500/10 border border-blue-500/30 p-3 rounded-md space-y-1.5 text-xs">
                                <p className="font-semibold text-blue-400">Significance for Call Options:</p>
                                <ul className="space-y-1 text-muted-foreground list-disc pl-4">
                                    <li><strong className="text-foreground">Directional Drift Velocity:</strong> Positive slope (m &gt; 0) confirms steady upward price momentum necessary to outpace daily Theta (Θ) time decay.</li>
                                    <li><strong className="text-foreground">Price Projection at Expiry:</strong> Enables estimating projected stock price by expiration date (S_exp ≈ S₀ + m · D_days) to verify if calls can reach breakeven before expiry.</li>
                                    <li><strong className="text-foreground">Delta/Gamma Expansion:</strong> Higher positive slope indicates strong price acceleration, maximizing rapid call premium expansion.</li>
                                    <li><strong className="text-foreground">Negative Slope Warning (m &lt; 0):</strong> Clear signal to avoid buying call options; downward trend velocity almost guarantees total option premium decay.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Residual Standard Deviation */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>3. Standard Deviation around Linear Fit (Std, σ_res)</span>
                            <span className="text-xs font-mono font-normal text-muted-foreground">Std = √(Σ(yᵢ − ŷᵢ)² / n)</span>
                        </h4>
                        <div className="bg-card border border-border/40 p-4 rounded-lg space-y-2 text-xs sm:text-sm">
                            <p className="text-muted-foreground leading-relaxed">
                                <strong className="text-foreground">Definition:</strong> The standard deviation of historical daily close prices relative to the linear regression trendline (ŷᵢ = m · xᵢ + c). It measures dispersion / noise around the core trend.
                            </p>
                            <div className="bg-purple-500/10 border border-purple-500/30 p-3 rounded-md space-y-1.5 text-xs">
                                <p className="font-semibold text-purple-400">Significance for Call Options:</p>
                                <ul className="space-y-1 text-muted-foreground list-disc pl-4">
                                    <li><strong className="text-foreground">Regression Channel Bands:</strong> Prices oscillating within ±2·Std define a natural price channel. Buying calls when stock is near the lower -1·Std or -2·Std channel boundary provides optimal risk-reward entry.</li>
                                    <li><strong className="text-foreground">Implied Volatility (IV) Mispricing Check:</strong> High residual Std indicates high realized volatility. If Option IV is low relative to high residual Std, call premiums are cheap/underpriced.</li>
                                    <li><strong className="text-foreground">Strike Selection &amp; Probability of Profit:</strong> Choosing strikes within 1·Std of projected trend price maximizes overall probability of profit (POP).</li>
                                    <li><strong className="text-foreground">Objective Stop-Loss Trigger:</strong> If price breaks below -2·Std from the linear fit line, structural trend collapse is confirmed, serving as a disciplined exit rule for call positions.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: "percentage-slope-std-metrics",
            icon: <Percent className="w-5 h-5 text-amber-400" />,
            title: "Normalized Percentage Metrics: Slope % & Std %",
            badge: "Normalized Volatility & Velocity",
            description: "Detailed mathematical breakdown of computation and strategic significance of Slope % and Std % metrics in the Compare Charts tab and Call Option Stats Matrix.",
            customContent: (
                <div className="space-y-6 mt-4 text-sm text-foreground">
                    {/* Overview Box */}
                    <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-lg text-xs space-y-2">
                        <p className="font-semibold text-amber-400 text-sm">Why Normalization Matters (Percentage vs Dollar Scale):</p>
                        <p className="text-muted-foreground leading-relaxed">
                            Raw linear fit slope (slope m, in dollars/day) and standard deviation (residual std dev, in dollars) depend directly on a stock&apos;s share price. A $5/day slope on a $500 stock represents a 1% daily move, whereas a $5/day slope on a $50 stock represents a 10% daily move. Expressing both slope and standard deviation as a percentage of the current share price (S₀) normalizes all securities on an equal footing, enabling cross-asset comparisons across stocks of vastly different prices.
                        </p>
                    </div>

                    {/* Section 1: Slope % */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>1. Slope % (Linear Fit Slope Percentage)</span>
                            <span className="text-xs font-mono font-normal text-amber-400">Slope % = (Slope × 100) / Current Price</span>
                        </h4>
                        <div className="bg-card border border-border/40 p-4 rounded-lg space-y-3 text-xs sm:text-sm">
                            <div>
                                <h5 className="font-semibold text-foreground">Computation Method:</h5>
                                <p className="text-muted-foreground mt-1 leading-relaxed">
                                    Calculated by taking the Ordinary Least Squares (OLS) linear regression slope m (dollar change per trading day over the selected timeframe, e.g., 2W or custom period) and dividing by the current closing stock price S₀, multiplied by 100:
                                </p>
                                <div className="bg-muted p-2.5 rounded-md font-mono text-xs text-center my-2 text-foreground font-semibold">
                                    Slope % = ( slope × 100 ) / stock_price
                                </div>
                            </div>

                            <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-md space-y-1.5 text-xs">
                                <p className="font-semibold text-emerald-400">Strategic Significance:</p>
                                <ul className="space-y-1 text-muted-foreground list-disc pl-4">
                                    <li><strong className="text-foreground">Cross-Asset Velocity Comparison:</strong> Allows traders to rank constituents of Dow 30, Nasdaq 100, and S&amp;P 500 by true percentage trend momentum regardless of whether the stock trades at $20 or $2,000.</li>
                                    <li><strong className="text-foreground">Theta Coverage Ratio:</strong> In option buying, positive Slope % must outpace the option&apos;s daily percentage theta decay ((Theta / Premium) × 100) to guarantee net positive return.</li>
                                    <li><strong className="text-foreground">2W Slope % (Call Option Matrix):</strong> Evaluates short-term 10-day linear momentum. Tickers with 2W Slope % &gt; +0.5% show rapid upside trend velocity ideal for 14-day to 30-day Call options.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Std % */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>2. Std % (Linear Fit Standard Deviation Percentage)</span>
                            <span className="text-xs font-mono font-normal text-amber-400">Std % = (Std × 100) / Current Price</span>
                        </h4>
                        <div className="bg-card border border-border/40 p-4 rounded-lg space-y-3 text-xs sm:text-sm">
                            <div>
                                <h5 className="font-semibold text-foreground">Computation Method:</h5>
                                <p className="text-muted-foreground mt-1 leading-relaxed">
                                    Calculated by taking the residual standard deviation (sigma_res) around the linear regression trendline over the observation window and dividing by the current closing price S₀, multiplied by 100:
                                </p>
                                <div className="bg-muted p-2.5 rounded-md font-mono text-xs text-center my-2 text-foreground font-semibold">
                                    Std % = ( std × 100 ) / stock_price
                                </div>
                            </div>

                            <div className="bg-purple-500/10 border border-purple-500/30 p-3 rounded-md space-y-1.5 text-xs">
                                <p className="font-semibold text-purple-400">Strategic Significance:</p>
                                <ul className="space-y-1 text-muted-foreground list-disc pl-4">
                                    <li><strong className="text-foreground">Normalized Noise &amp; Volatility:</strong> Measures structural dispersion around the trendline as a percentage of stock price. A low Std % (&lt; 1.5%) indicates a smooth, tight trend channel; a high Std % (&gt; 3.0%) indicates choppy, noisy price action.</li>
                                    <li><strong className="text-foreground">Risk-Adjusted Trend Efficiency (Slope % / Std % Ratio):</strong> Dividing Slope % by Std % produces a trend efficiency ratio (similar to a Sharpe ratio). Higher ratios signal high-conviction, low-noise momentum suitable for call buying.</li>
                                    <li><strong className="text-foreground">2W Std % (Call Option Matrix):</strong> Provides option buyers with a quick gauge of price dispersion over 10 trading days. Paired with 2W Slope %, it reveals whether price advances are steady or wildly volatile.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: "call-option-criteria-framework",
            icon: <Gauge className="w-5 h-5 text-emerald-400" />,
            title: "Call Option Criteria & Quant Selection Framework",
            badge: "Options Strategy & Backtesting",
            description: "Comprehensive quantitative framework for picking Call Option criteria: addressing stock prediction vs. option profit mismatch, indicator limitations, log-price regression modeling, 10-factor stock & 9-factor option selection criteria, option pricing & volatility expected move comparison, 3-stage screening sequence with exit rules, and rigorous backtesting requirements.",
            customContent: (
                <div className="space-y-6 mt-4 text-sm text-foreground">
                    {/* Section 0: Core Problem & Mismatch */}
                    <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-lg space-y-3">
                        <div className="flex items-center gap-2 text-rose-400 font-semibold text-base">
                            <ShieldAlert className="w-5 h-5" />
                            <span>The Fundamental Problem: Stock Forecast vs. Option Profit Mismatch</span>
                        </div>
                        <p className="text-muted-foreground leading-relaxed text-xs sm:text-sm">
                            The most important problem is that <strong className="text-foreground">you are predicting the stock, while your profit comes from the option</strong>. A stock can rise and the call can still lose money because of time decay, excessive implied volatility, or a wide bid–ask spread.
                        </p>
                        <div className="bg-muted/80 p-3 rounded-md border border-border/50 text-center font-mono text-xs text-foreground font-semibold">
                            ΔC ≈ Δ · ΔS + ½ Γ (ΔS)² + Vega · ΔIV + Theta · Δt
                        </div>
                        <div>
                            <p className="font-semibold text-foreground text-xs mb-1.5">Why a correct stock forecast can still lose:</p>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
                                <li className="bg-card/60 p-2 rounded border border-border/40"><strong className="text-foreground">1. Slow Upside:</strong> Stock rises too slowly to outpace daily time decay.</li>
                                <li className="bg-card/60 p-2 rounded border border-border/40"><strong className="text-foreground">2. Theta Dominance:</strong> Theta removes more value daily than Delta adds.</li>
                                <li className="bg-card/60 p-2 rounded border border-border/40"><strong className="text-foreground">3. IV Crush:</strong> Implied volatility declines after purchase, collapsing Vega value.</li>
                                <li className="bg-card/60 p-2 rounded border border-border/40"><strong className="text-foreground">4. High Slippage:</strong> Paid a large bid–ask spread on entry or exit.</li>
                                <li className="col-span-1 sm:col-span-2 bg-card/60 p-2 rounded border border-border/40"><strong className="text-foreground">5. Expected Move Shortfall:</strong> The stock rises, but not as much as the option market expected and priced in.</li>
                            </ul>
                        </div>
                    </div>

                    {/* Section 1: Evaluation of Current Indicators & Weaknesses */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5 flex items-center justify-between">
                            <span>1. What Current Trend Indicators Measure &amp; Their 3 Weaknesses</span>
                            <span className="text-xs font-mono font-normal text-sky-400">P_t = α + β·t + ε_t</span>
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Linear regression models fit <code className="bg-muted px-1 rounded font-mono text-xs">P_t = α + β·t + ε_t</code> where <strong>Slope β</strong> indicates recent trend direction/speed and <strong>Residual Std Dev (ε_t)</strong> measures trend smoothness. High positive slope + low residual deviation indicates a strong, relatively smooth recent rise. However, this has 3 critical weaknesses:
                        </p>
                        <div className="space-y-3 text-xs sm:text-sm">
                            {/* Weakness 1 */}
                            <div className="bg-card border border-border/50 p-3.5 rounded-lg space-y-1.5">
                                <h5 className="font-semibold text-amber-400 text-xs flex items-center gap-1.5">
                                    <span>Weakness 1: 10 Observations Are Insufficiently Stable</span>
                                </h5>
                                <p className="text-muted-foreground text-xs leading-relaxed">
                                    Two weeks provides only ~10 closing prices. One unusually strong or weak day can change the slope substantially.
                                </p>
                                <div className="bg-muted/50 p-2 rounded text-xs text-foreground font-medium">
                                    <strong>Remedy:</strong> Use the 2-week slope as a short-term indicator, but confirm it using <strong>20 trading days</strong>, <strong>50 or 60 trading days</strong>, and <strong>Market/Sector performance</strong>.
                                </div>
                            </div>

                            {/* Weakness 2 */}
                            <div className="bg-card border border-border/50 p-3.5 rounded-lg space-y-1.5">
                                <h5 className="font-semibold text-amber-400 text-xs flex items-center gap-1.5">
                                    <span>Weakness 2: Raw Slope Cannot Fairly Compare Differently Priced Stocks</span>
                                </h5>
                                <p className="text-muted-foreground text-xs leading-relaxed">
                                    Consider: A $20 stock rising $0.10 daily = <strong>0.50% daily</strong> vs. a $500 stock rising $0.50 daily = <strong>0.10% daily</strong>. The second stock has a larger dollar slope, but the first has a much stronger percentage trend.
                                </p>
                                <div className="bg-muted/50 p-2.5 rounded space-y-1 font-mono text-xs text-foreground">
                                    <div className="text-center font-semibold">Regress Logarithm of Adjusted Prices: ln(P_t) = α + β·t + ε_t</div>
                                    <div className="text-center text-sky-400">Projected 10-Trading-Day % Return = e^(10β) − 1</div>
                                </div>
                                <p className="text-xs text-muted-foreground italic">
                                    Log regression makes trend slopes directly comparable across tickers of any price level.
                                </p>
                            </div>

                            {/* Weakness 3 */}
                            <div className="bg-card border border-border/50 p-3.5 rounded-lg space-y-1.5">
                                <h5 className="font-semibold text-amber-400 text-xs flex items-center gap-1.5">
                                    <span>Weakness 3: Residual Deviation Measures Smoothness—Not Future Direction</span>
                                </h5>
                                <p className="text-muted-foreground text-xs leading-relaxed">
                                    A low residual standard deviation means the previous trend was smooth. It does not guarantee that the trend will continue.
                                </p>
                                <div className="bg-muted/50 p-2.5 rounded font-mono text-xs text-center text-emerald-400 font-semibold">
                                    Trend Score = ( Projected 10-Day Return ) / ( Residual Standard Deviation )
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Add either a <strong>Slope t-statistic</strong>, <strong>R²</strong>, or a <strong>Trend signal-to-noise ratio</strong>. A slope t-statistic is usually better than slope alone, although ordinary regression statistics should not be treated as exact probabilities for stock prices.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Recommended Stock-Selection Indicators */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">2. Recommended Stock-Selection Indicators</h4>
                        <p className="text-xs text-muted-foreground">Use your regression signal together with the following 10 factors:</p>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-2.5 w-1/3">Factor</th>
                                        <th className="p-2.5 w-2/3">What to Look For</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20 text-xs">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">20-day trend</td>
                                        <td className="p-2.5 text-muted-foreground">Positive log-price slope</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">60-day trend</td>
                                        <td className="p-2.5 text-muted-foreground">Positive or at least not strongly negative</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Trend confidence</td>
                                        <td className="p-2.5 text-muted-foreground">Positive slope with relatively high R² or slope t-statistic</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Moving averages</td>
                                        <td className="p-2.5 text-muted-foreground">Price above rising 20-day and 50-day averages</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Relative strength</td>
                                        <td className="p-2.5 text-muted-foreground">Stock outperforming SPY and its sector ETF</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Volume</td>
                                        <td className="p-2.5 text-muted-foreground">Up days or breakouts supported by above-average volume</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Resistance</td>
                                        <td className="p-2.5 text-muted-foreground">Sufficient room between current price and next resistance</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">ATR</td>
                                        <td className="p-2.5 text-muted-foreground">Enough normal movement to reach your price target</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Market condition</td>
                                        <td className="p-2.5 text-muted-foreground">Favorable S&amp;P 500 and sector trend</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Events</td>
                                        <td className="p-2.5 text-muted-foreground">Earnings and other major announcements identified</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Relative Strength Deep Dive */}
                        <div className="bg-sky-500/10 border border-sky-500/30 p-4 rounded-lg space-y-2 text-xs">
                            <h5 className="font-semibold text-sky-400 text-sm">Relative Strength is Particularly Useful</h5>
                            <p className="text-muted-foreground">Calculate 20-day relative strength differential:</p>
                            <div className="bg-muted p-2 rounded font-mono text-center text-foreground font-semibold">
                                RS₂₀ = R_(stock, 20) − R_(SPY, 20)
                            </div>
                            <p className="text-muted-foreground leading-relaxed">
                                Also compare the stock with its sector ETF. For example, a semiconductor stock should ideally outperform both <strong>SPY</strong> and <strong>SMH</strong> (or another appropriate semiconductor benchmark). A stock rising 3% while its sector rises 7% is showing relative weakness even though its slope is positive.
                            </p>
                        </div>
                    </div>

                    {/* Section 3: Option-Selection Layer */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">3. Option-Selection Layer</h4>
                        <p className="text-xs text-muted-foreground">After identifying a strong stock, evaluate the actual option contract:</p>
                        <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border/40">
                                    <tr>
                                        <th className="p-2.5 w-1/3">Option Factor</th>
                                        <th className="p-2.5 w-2/3">Practical Starting Preference</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20 text-xs">
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Expiration</td>
                                        <td className="p-2.5 text-muted-foreground">Approximately 21–35 days, even if holding for only two weeks</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Delta</td>
                                        <td className="p-2.5 text-muted-foreground">Approximately 0.55–0.70</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Strike</td>
                                        <td className="p-2.5 text-muted-foreground">At the money or slightly in the money</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Bid–ask spread</td>
                                        <td className="p-2.5 text-muted-foreground">Ideally no more than 5%–10% of midpoint</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Open interest</td>
                                        <td className="p-2.5 text-muted-foreground">Several hundred contracts or more</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Daily volume</td>
                                        <td className="p-2.5 text-muted-foreground">Consistent activity in that contract</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Implied volatility</td>
                                        <td className="p-2.5 text-muted-foreground">Not abnormally expensive</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Earnings</td>
                                        <td className="p-2.5 text-muted-foreground">Avoid unless earnings risk is explicitly part of the strategy</td>
                                    </tr>
                                    <tr className="hover:bg-muted/20">
                                        <td className="p-2.5 font-semibold text-foreground">Theta</td>
                                        <td className="p-2.5 text-muted-foreground">Acceptable relative to the option premium</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="bg-muted/40 p-3 rounded-lg border border-border/40 text-xs text-muted-foreground">
                            <strong className="text-foreground font-semibold">Cboe Liquidity Guidance:</strong> Cboe identifies option volume, open interest, and bid–ask spread as the three principal liquidity measures.
                        </div>

                        {/* Why 21-35 days */}
                        <div className="bg-purple-500/10 border border-purple-500/30 p-4 rounded-lg text-xs space-y-2">
                            <h5 className="font-semibold text-purple-400 text-sm">Why 21–35 Days May Be Preferable</h5>
                            <p className="text-muted-foreground leading-relaxed">
                                If your planned holding period is up to two weeks, buying an option with exactly 14 days remaining leaves little room for error. Theta accelerates near expiration. Buying 21–35 days and selling within your two-week window usually provides:
                            </p>
                            <ul className="space-y-1 text-muted-foreground list-disc pl-4">
                                <li>Less severe daily time decay</li>
                                <li>Additional time if the stock moves slowly</li>
                                <li>Better ability to exit before the final week</li>
                            </ul>
                            <p className="text-muted-foreground italic pt-1 border-t border-purple-500/20">
                                Note: It costs more premium upfront, so this choice should still be tested against your 14-day approach in backtests.
                            </p>
                        </div>
                    </div>

                    {/* Section 4: Forecast vs Market Implied Move */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">4. Compare Your Forecast with the Option Market’s Forecast</h4>
                        <p className="text-xs text-muted-foreground">Approximate the option-implied expected price move:</p>
                        <div className="bg-muted p-3 rounded-md font-mono text-xs text-center text-foreground font-semibold">
                            Expected Move ≈ P × IV × √(DTE / 365)
                        </div>
                        <div className="bg-card border border-border/50 p-4 rounded-lg text-xs space-y-2">
                            <p className="font-semibold text-foreground">Worked Example (14 DTE):</p>
                            <p className="text-muted-foreground">Suppose Stock Price = $100, IV = 36%, Days to Expiration (DTE) = 14:</p>
                            <div className="bg-muted/70 p-2 rounded font-mono text-center text-amber-400 font-bold">
                                100 × 0.36 × √(14 / 365) ≈ ±$7.05
                            </div>
                            <p className="text-muted-foreground leading-relaxed">
                                The options market is approximately pricing a move of about ±$7.05, not necessarily upward. If your model forecasts only a $2 increase while the call premium reflects a much larger expected move, the call may be too expensive. Higher IV generally means a higher option premium. <em>(Fidelity expiration and volatility guidance)</em>.
                            </p>
                        </div>
                    </div>

                    {/* Section 5: Stronger Screening Sequence & Exit Rules */}
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">5. Stronger Screening Sequence &amp; Exit Rules</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                            <div className="bg-emerald-500/10 border border-emerald-500/30 p-3.5 rounded-lg space-y-2">
                                <h5 className="font-semibold text-emerald-400 text-sm">Step 1: Stock Filter</h5>
                                <ul className="space-y-1.5 text-muted-foreground">
                                    <li>• Positive 20-day log-price slope</li>
                                    <li>• Positive or neutral 60-day slope</li>
                                    <li>• Positive relative strength vs SPY &amp; sector</li>
                                    <li>• Price above rising 20D &amp; 50D averages</li>
                                    <li>• Breakout / support bounce with high vol</li>
                                    <li>• Reasonable upside to next resistance</li>
                                    <li>• No earnings announcement during trade</li>
                                </ul>
                            </div>
                            <div className="bg-blue-500/10 border border-blue-500/30 p-3.5 rounded-lg space-y-2">
                                <h5 className="font-semibold text-blue-400 text-sm">Step 2: Option Filter</h5>
                                <ul className="space-y-1.5 text-muted-foreground">
                                    <li>• Select 21–35 DTE contracts</li>
                                    <li>• Choose ~0.55–0.70 Delta</li>
                                    <li>• Require narrow spread (≤5-10% mid)</li>
                                    <li>• Require adequate volume &amp; open interest</li>
                                    <li>• Reject expensive IV (unless strong catalyst)</li>
                                    <li>• Compare forecast move vs implied move</li>
                                </ul>
                            </div>
                            <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-lg space-y-2">
                                <h5 className="font-semibold text-amber-400 text-sm">Step 3: Exit Rules</h5>
                                <ul className="space-y-1.5 text-muted-foreground">
                                    <li>• <strong>Profit target:</strong> 25%–40% gain</li>
                                    <li>• <strong>Maximum loss:</strong> 20%–30% stop</li>
                                    <li>• Exit on close below technical support</li>
                                    <li>• Time stop if move fails in 3–5 trading days</li>
                                    <li>• Exit before final 7 days to expiration</li>
                                </ul>
                                <p className="text-[10px] text-muted-foreground italic pt-1 border-t border-amber-500/20">
                                    Percentages are backtest hypotheses—not universal rules.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Section 6: Backtesting Requirements & Bottom Line */}
                    <div className="bg-card border border-border p-4.5 rounded-lg space-y-4 text-xs sm:text-sm">
                        <h4 className="text-base font-semibold text-foreground border-b border-border/40 pb-1.5">6. Backtesting Requirements &amp; Bottom Line</h4>
                        <div className="space-y-2">
                            <h5 className="font-semibold text-foreground text-xs">To know whether the strategy genuinely works, enforce these requirements:</h5>
                            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground list-decimal pl-4">
                                <li>Calculate signals strictly using point-in-time data available at trade generation.</li>
                                <li>Enter on the following trading day, not at the same closing price used for the signal.</li>
                                <li>Use historical option bid and ask prices for realistic entry/exit execution.</li>
                                <li>Include realistic transaction commissions and bid–ask slippage.</li>
                                <li>Include delisted stocks to avoid survivorship bias.</li>
                                <li>Separate earnings trades from normal non-earnings trades.</li>
                                <li>Use walk-forward testing rather than choosing parameters from the entire dataset.</li>
                                <li>Test bullish, bearish, sideways, and high-volatility market periods.</li>
                                <li>Compare performance against simple benchmarks (e.g. buying SPY calls or basic 20D momentum).</li>
                            </ol>
                        </div>

                        <div className="bg-muted/50 p-3 rounded-lg border border-border/40 text-xs">
                            <span className="font-semibold text-foreground">Core Metrics to Measure:</span> Average profit per trade, Median profit, Win rate, Average gain vs. average loss, Maximum drawdown, and Percentage of total profit generated by the top few trades.
                        </div>

                        {/* Bottom Line */}
                        <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-lg space-y-2 text-xs">
                            <h5 className="font-semibold text-emerald-400 text-sm">Bottom Line</h5>
                            <p className="text-muted-foreground leading-relaxed">
                                Keep your two-week slope and residual deviation, but treat them as only one part of the signal. The most useful additions are:
                            </p>
                            <p className="font-mono text-foreground font-semibold text-center bg-card/80 p-2 rounded border border-emerald-500/20">
                                Normalized log-price slope + longer-term trend confirmation + relative strength + volume + resistance/ATR + option liquidity + implied-volatility valuation + Theta control.
                            </p>
                            <p className="text-foreground font-medium pt-1">
                                <strong className="text-emerald-400">The highest-priority improvement</strong> is to backtest the specific options actually purchased, because good stock selection does not automatically produce profitable call-option selection.
                            </p>
                        </div>
                    </div>
                </div>
            )
        }
    ];

    const filteredItems = glossaryItems.filter(item => {
        const query = searchQuery.toLowerCase();
        return (
            item.title.toLowerCase().includes(query) ||
            item.badge?.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query) ||
            (item.bullets && item.bullets.some(b => b.label.toLowerCase().includes(query) || b.text.toLowerCase().includes(query))) ||
            (item.formula && item.formula.toLowerCase().includes(query)) ||
            (item.id === 'afternoon-buy-strategies' && "Afternoon Buy Strategies Brokers Pipeline Strategy 001 Strategy 002 Strategy 003 Strategy 004 Strategy 005 Strategy 006 strategy_001 strategy_002 strategy_003 strategy_004 strategy_005 strategy_006 VWAP Band 1.00 1.02 1.04 ATR 14-day Hold Rec Momentum 1-day Strat Avg 60".toLowerCase().includes(query)) ||
            (item.id === 'danaher-fundamental-data' && "Danaher Corporation Fundamental Trading Data Company Profile Valuation Metrics Financial Highlights Trading Information Beta Forward P/E Market Cap Revenue FCF Margin Short Name Long Name Sector Industry Exchange Country Website Debt".toLowerCase().includes(query)) ||
            (item.id === 'call-option-stats-matrix' && "Call Option Stats Matrix 14 Indicators Checklist Trend Support Volume RSI MACD ATR RS SPY Spread Delta Theta Earnings Expected Move".toLowerCase().includes(query)) ||
            (item.id === 'compare-charts-linear-fit' && "Compare Matrix Indicators Call Option Significance Current Price Linear Fit Slope Standard Deviation Residual Volatility Strike Selection Delta Theta".toLowerCase().includes(query)) ||
            (item.id === 'percentage-slope-std-metrics' && "Normalized Percentage Metrics Slope Percent Std Percent Slope % Std % Compare Charts Call Option Stats Matrix Linear Fit Trend Velocity Volatility Ratio".toLowerCase().includes(query)) ||
            (item.id === 'call-option-criteria-framework' && "Call Option Criteria Selection Framework Forecast Option Profit Mismatch Delta Gamma Vega Theta Time Decay Implied Volatility Log Price Slope Regression Relative Strength Liquidity Expected Move DTE Exit Rules Backtesting Requirements".toLowerCase().includes(query)) ||
            (item.id === 'xgboost' && "Dynamic Factor (XGBoost) Quantitative Machine Learning Predict Alpha".toLowerCase().includes(query)) ||
            (item.id === 'macd' && "MACD Moving Average Convergence Divergence Momentum Indicator".toLowerCase().includes(query)) ||
            (item.id === 'rsi' && "RSI Relative Strength Index Momentum Oscillator".toLowerCase().includes(query)) ||
            (item.id === 'willy-vwap' && "WillyAlgo Indicator Dynamic Swing VWAP Volume Weighted Average Price".toLowerCase().includes(query)) ||
            (item.id === 'willy-market-state' && "Willy Market State Bull Bear VWAP Phase Classification".toLowerCase().includes(query)) ||
            (item.id === 'ranking-score' && "Ranking Score Composite Comparison Metric".toLowerCase().includes(query)) ||
            (item.id === 'buy-screener' && "Buy Screener Top Tickers Filtering Selection Logic Metrics".toLowerCase().includes(query)) ||
            (item.id === 'backtest-30d' && "30-Day Strategy 1 Backtesting Model Historical Simulation Universe Selection Trades ROI".toLowerCase().includes(query)) ||
            (item.id === 'backtest-30d-strategy2' && "30-Day Strategy 2 Backtesting Model Historical Simulation Universe Selection Trades ROI Aggressive Bull Market".toLowerCase().includes(query)) ||
            (item.id === 'backtest-30d-strategy3' && "30-Day Strategy 3 Backtesting Model Historical Simulation Universe Selection Trades ROI Timeline Shift 2:50 PM".toLowerCase().includes(query)) ||
            (item.id === 'backtest-30d-strategy4' && "30-Day Strategy 4 Backtesting Model Historical Simulation Universe Selection Trades ROI VWAP ATR Band 14 day".toLowerCase().includes(query)) ||
            (item.id === 'backtest-30d-strategy5' && "30-Day Strategy 5 Backtesting Strategy 005 Model Historical Simulation Universe Selection Trades ROI 1-day Strat Avg 60 Hold Rec".toLowerCase().includes(query)) ||
            (item.id === 'backtest-30d-strategy6' && "30-Day Strategy 6 Backtesting Strategy 006 Model Historical Simulation Universe Selection Trades ROI 1-day Strat Avg 60 Hold Rec VWAP ATR Band 14 day".toLowerCase().includes(query)) ||
            (item.id === 'options-backtest' && "Options Strategy Backtesting Black-Scholes Call Premium Strike Expiry Intraday Relative Hold Baseline P&L Leverage Theta Volatility".toLowerCase().includes(query)) ||
            (item.id === 'options-alpha-rank' && "Options Alpha Rank Stage 1 Stage 2 Bullish Tickers Call Option Greeks Efficiency Delta Theta Ratio Daily Decay DTE 30 45 Bid Ask Liquidity".toLowerCase().includes(query)) ||
            (item.id === 'ai-agents-pipeline' && "Backtester Agent Broker Agent Robinhood MCP Model Context Protocol Sandbox Automated 2:00 PM EST Rebalance Stock Option Calls Fractional Shares Two-Pass Integer Sizing 2000 Divide by N v20261115 v20261123 v20261124 v20261125 Two-Phase 11:00 AM Morning Sell".toLowerCase().includes(query))
        );
    });

    return (
        <div className="space-y-8 animate-in fade-in pb-12 w-full max-w-5xl mx-auto mt-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2 pt-2">
                    <h2 className="text-3xl font-bold tracking-tight">Strategy Glossary</h2>
                    <p className="text-muted-foreground">Detailed methodology definitions, formulas, and ML logic driving the Strategic Alpha dashboard.</p>
                </div>
                <div className="relative w-full md:w-72">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search strategy..."
                        className="w-full pl-9 bg-background"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {filteredItems.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground border rounded-lg bg-card/50">
                    No strategy found matching &quot;{searchQuery}&quot;.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredItems.map((item) => (
                        <Card key={item.id} className={`flex flex-col h-full ${item.id === 'xgboost' || item.id === 'danaher-fundamental-data' || item.id === 'compare-charts-linear-fit' || item.id === 'percentage-slope-std-metrics' || item.id === 'call-option-criteria-framework' || item.id === 'options-alpha-rank' || item.id === 'ai-agents-pipeline' ? 'md:col-span-2 shadow-md border-primary/40 bg-card' : 'bg-card'}`}>
                            <CardHeader className="pb-3 border-b border-border/10">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {item.icon}
                                        <CardTitle className="text-lg">{item.title}</CardTitle>
                                    </div>
                                    {item.badge && <Badge variant={item.id === 'xgboost' || item.id === 'danaher-fundamental-data' ? 'default' : 'secondary'}>{item.badge}</Badge>}
                                </div>
                            </CardHeader>
                            <CardContent className="pt-4 flex-grow text-sm space-y-4">
                                <p className="text-muted-foreground leading-relaxed">{item.description}</p>

                                {item.formula && (
                                    <div className="bg-muted px-4 py-3 rounded-md border text-center font-mono opacity-90 text-xs text-foreground font-medium tracking-wide">
                                        {item.formula}
                                    </div>
                                )}

                                {item.bullets && item.bullets.length > 0 && (
                                    <ul className="space-y-3">
                                        {item.bullets.map((bullet, idx) => (
                                            <li key={idx} className="flex gap-2">
                                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
                                                <div>
                                                    <span className="font-semibold text-foreground block">{bullet.label}</span>
                                                    <span className="text-muted-foreground block leading-relaxed">{bullet.text}</span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {item.customContent}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
