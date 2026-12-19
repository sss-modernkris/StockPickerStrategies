"use client";

import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '@/lib/api';
import { TickerAnalysis } from '@/lib/types';
import { ComparisonTable, runWillyBacktest } from './ComparisonTable';
import { CallOptionStatsModal } from './CallOptionStatsModal';
import { Button } from '@/components/ui/button';
import { Loader2, TrendingUp, Info, Check, Flame } from 'lucide-react';

interface TopTickersPanelProps {
  analysisData: Record<string, TickerAnalysis>;
  onUpdateAnalysisData: React.Dispatch<React.SetStateAction<Record<string, TickerAnalysis>>>;
}

const INDEXES = [
  { name: 'Dow 30', filename: 'DOW100.csv', displayName: 'Dow Jones 30' },
  { name: 'Nasdaq 100', filename: 'Nasdaq100.csv', displayName: 'Nasdaq 100' },
  { name: 'S&P 500', filename: 'SP100.csv', displayName: 'S&P 500' }
];

export function TopTickersPanel({ analysisData, onUpdateAnalysisData }: TopTickersPanelProps) {
  const [selectedFiles, setSelectedFiles] = useState<string[]>(['DOW100.csv']);
  const [indexTickers, setIndexTickers] = useState<string[]>([]);
  const [loadingTickers, setLoadingTickers] = useState<boolean>(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState<boolean>(false);
  const [showCallStatsModal, setShowCallStatsModal] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number }>({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  // Screen/Filtering state variables
  const [screenedTickers, setScreenedTickers] = useState<string[]>([]);
  const [screenRun, setScreenRun] = useState<boolean>(false);
  const [screenSaveStatus, setScreenSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [selectedBuyStrategyId, setSelectedBuyStrategyId] = useState<string>('strategy_001');
  const [lastRunBuyStrategyId, setLastRunBuyStrategyId] = useState<string>('strategy_001');
  const [buyScreenStrategies, setBuyScreenStrategies] = useState<Array<{
    id: string;
    name: string;
    subtitle: string;
    label: string;
    description: string;
    filters?: string[];
  }>>([
    {
      id: 'strategy_001',
      name: 'Strategy 001',
      subtitle: '1-Week Momentum Screener (5 Filters)',
      label: 'Strategy 001 — 1-Week Momentum Screener (5 Filters)',
      description: 'Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, MACD Hist in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70).',
      filters: [
        'Willy Market = Bull (Close > Willy VWAP)',
        '1-Week Strategy Value > $10,000',
        'MACD Histogram in (-0.5, 0.5)',
        'MACD Slope > 0',
        'RSI(14) in (30, 70)',
      ],
    },
    {
      id: 'strategy_002',
      name: 'Strategy 002',
      subtitle: '1-Week Momentum + Tight VWAP Band & Hold Rec (7 Filters)',
      label: 'Strategy 002 — 1-Week Momentum + Tight VWAP Band & Hold Rec (7 Filters)',
      description: 'Strategy 001 filters + Price/Willy VWAP in (1.00, 1.02) + Rec = Hold (Close > Willy VWAP & Close Slope > 0).',
      filters: [
        'Willy Market = Bull (Close > Willy VWAP)',
        '1-Week Strategy Value > $10,000',
        'Price / Willy VWAP in (1.00, 1.02)',
        'Rec = Hold (Close > Willy VWAP & Close Slope > 0)',
        'MACD Histogram in (-0.5, 0.5)',
        'MACD Slope > 0',
        'RSI(14) in (30, 70)',
      ],
    },
    {
      id: 'strategy_003',
      name: 'Strategy 003',
      subtitle: '1-Week Momentum + VWAP Band 1.00–1.04 & Hold Rec (7 Filters)',
      label: 'Strategy 003 — 1-Week Momentum + VWAP Band 1.00–1.04 & Hold Rec (7 Filters)',
      description: 'Strategy 001 filters + Price/Willy VWAP in (1.00, 1.04) + Rec = Hold (Close > Willy VWAP & Close Slope > 0).',
      filters: [
        'Willy Market = Bull (Close > Willy VWAP)',
        '1-Week Strategy Value > $10,000',
        'Price / Willy VWAP in (1.00, 1.04)',
        'Rec = Hold (Close > Willy VWAP & Close Slope > 0)',
        'MACD Histogram in (-0.5, 0.5)',
        'MACD Slope > 0',
        'RSI(14) in (30, 70)',
      ],
    },
    {
      id: 'strategy_004',
      name: 'Strategy 004',
      subtitle: '1-Week Momentum + Dynamic VWAP ATR Band & Hold Rec (7 Filters)',
      label: 'Strategy 004 — 1-Week Momentum + Dynamic VWAP ATR Band & Hold Rec (7 Filters)',
      description: 'Strategy 001 filters + Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR) + Rec = Hold (Close > Willy VWAP & Close Slope > 0).',
      filters: [
        'Willy Market = Bull (Close > Willy VWAP)',
        '1-Week Strategy Value > $10,000',
        'Price / Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)',
        'Rec = Hold (Close > Willy VWAP & Close Slope > 0)',
        'MACD Histogram in (-0.5, 0.5)',
        'MACD Slope > 0',
        'RSI(14) in (30, 70)',
      ],
    },
    {
      id: 'strategy_005',
      name: 'Strategy 005',
      subtitle: '1-Day Momentum + Strat Avg > 60 & Hold Rec (4 Filters)',
      label: 'Strategy 005 — 1-Day Momentum + Strat Avg > 60 & Hold Rec (4 Filters)',
      description: 'Willy Market Bull (Close > Willy VWAP), 1-day Strategy Value > $10,000, Strat Avg > 60, and Rec = Hold (Close > Willy VWAP & Close Slope > 0).',
      filters: [
        'Willy Market = Bull (Close > Willy VWAP)',
        '1-day Strategy Value > $10,000',
        'Strat Avg > 60',
        'Rec = Hold (Close > Willy VWAP & Close Slope > 0)',
      ],
    },
    {
      id: 'strategy_006',
      name: 'Strategy 006',
      subtitle: '1-Day Momentum + Strat Avg > 60 + Dynamic VWAP ATR Band & Hold Rec (5 Filters)',
      label: 'Strategy 006 — 1-Day Momentum + Strat Avg > 60 + Dynamic VWAP ATR Band & Hold Rec (5 Filters)',
      description: 'Willy Market Bull (Close > Willy VWAP), 1-day Strategy Value > $10,000, Strat Avg > 60, Rec = Hold (Close > Willy VWAP & Close Slope > 0), and Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR).',
      filters: [
        'Willy Market = Bull (Close > Willy VWAP)',
        '1-day Strategy Value > $10,000',
        'Strat Avg > 60',
        'Rec = Hold (Close > Willy VWAP & Close Slope > 0)',
        'Price / Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)',
      ],
    },
  ]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/agents/strategies`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && Array.isArray(data.strategies) && data.strategies.length > 0) {
          setBuyScreenStrategies(data.strategies);
        }
      })
      .catch(() => {
        // Fallback strategy list already populated
      });
  }, []);

  // Backtesting state variables
  const [backtestPeriod, setBacktestPeriod] = useState<'1d' | '2d' | '1w' | '1m' | '3m' | '6m' | '1y'>('1m');
  const [backtestLoading, setBacktestLoading] = useState<boolean>(false);
  const [backtestResult, setBacktestResult] = useState<any>(null);
  const [showLedger, setShowLedger] = useState<boolean>(false);
  const [backtestError, setBacktestError] = useState<string | null>(null);
  const [csvSaving, setCsvSaving] = useState<boolean>(false);
  const [csvSaveSuccess, setCsvSaveSuccess] = useState<boolean>(false);

  // Strategy 2 State variables
  const [backtest2Loading, setBacktest2Loading] = useState<boolean>(false);
  const [backtest2Result, setBacktest2Result] = useState<any>(null);
  const [showLedger2, setShowLedger2] = useState<boolean>(false);
  const [backtest2Error, setBacktest2Error] = useState<string | null>(null);
  const [csvSaving2, setCsvSaving2] = useState<boolean>(false);
  const [csvSaveSuccess2, setCsvSaveSuccess2] = useState<boolean>(false);

  // Strategy 3 State variables
  const [backtest3Loading, setBacktest3Loading] = useState<boolean>(false);
  const [backtest3Result, setBacktest3Result] = useState<any>(null);
  const [showLedger3, setShowLedger3] = useState<boolean>(false);
  const [backtest3Error, setBacktest3Error] = useState<string | null>(null);
  const [csvSaving3, setCsvSaving3] = useState<boolean>(false);
  const [csvSaveSuccess3, setCsvSaveSuccess3] = useState<boolean>(false);

  // Strategy 4 State variables
  const [backtest4Loading, setBacktest4Loading] = useState<boolean>(false);
  const [backtest4Result, setBacktest4Result] = useState<any>(null);
  const [showLedger4, setShowLedger4] = useState<boolean>(false);
  const [backtest4Error, setBacktest4Error] = useState<string | null>(null);
  const [csvSaving4, setCsvSaving4] = useState<boolean>(false);
  const [csvSaveSuccess4, setCsvSaveSuccess4] = useState<boolean>(false);

  // Strategy 5 State variables (Strategy 005)
  const [backtest5Loading, setBacktest5Loading] = useState<boolean>(false);
  const [backtest5Result, setBacktest5Result] = useState<any>(null);
  const [showLedger5, setShowLedger5] = useState<boolean>(false);
  const [backtest5Error, setBacktest5Error] = useState<string | null>(null);
  const [csvSaving5, setCsvSaving5] = useState<boolean>(false);
  const [csvSaveSuccess5, setCsvSaveSuccess5] = useState<boolean>(false);

  // Strategy 6 State variables (Strategy 006)
  const [backtest6Loading, setBacktest6Loading] = useState<boolean>(false);
  const [backtest6Result, setBacktest6Result] = useState<any>(null);
  const [showLedger6, setShowLedger6] = useState<boolean>(false);
  const [backtest6Error, setBacktest6Error] = useState<string | null>(null);
  const [csvSaving6, setCsvSaving6] = useState<boolean>(false);
  const [csvSaveSuccess6, setCsvSaveSuccess6] = useState<boolean>(false);

  // Options Strategy State variables
  const [backtestOptionsLoading, setBacktestOptionsLoading] = useState<boolean>(false);
  const [backtestOptionsResult, setBacktestOptionsResult] = useState<any>(null);
  const [showOptionsLedger, setShowOptionsLedger] = useState<boolean>(false);
  const [backtestOptionsError, setBacktestOptionsError] = useState<string | null>(null);
  const [csvSavingOptions, setCsvSavingOptions] = useState<boolean>(false);
  const [csvSaveSuccessOptions, setCsvSaveSuccessOptions] = useState<boolean>(false);
  const [optionsExitMode, setOptionsExitMode] = useState<string>('intraday_2');

  // Trend-Filtered Options Strategy State variables
  const [backtestTrendOptionsLoading, setBacktestTrendOptionsLoading] = useState<boolean>(false);
  const [backtestTrendOptionsResult, setBacktestTrendOptionsResult] = useState<any>(null);
  const [showTrendOptionsLedger, setShowTrendOptionsLedger] = useState<boolean>(false);
  const [backtestTrendOptionsError, setBacktestTrendOptionsError] = useState<string | null>(null);
  const [csvSavingTrendOptions, setCsvSavingTrendOptions] = useState<boolean>(false);
  const [csvSaveSuccessTrendOptions, setCsvSaveSuccessTrendOptions] = useState<boolean>(false);

  // Slope-Filtered Options Strategy State variables
  const [backtestSlopeOptionsLoading, setBacktestSlopeOptionsLoading] = useState<boolean>(false);
  const [backtestSlopeOptionsResult, setBacktestSlopeOptionsResult] = useState<any>(null);
  const [showSlopeOptionsLedger, setShowSlopeOptionsLedger] = useState<boolean>(false);
  const [backtestSlopeOptionsError, setBacktestSlopeOptionsError] = useState<string | null>(null);
  const [csvSavingSlopeOptions, setCsvSavingSlopeOptions] = useState<boolean>(false);
  const [csvSaveSuccessSlopeOptions, setCsvSaveSuccessSlopeOptions] = useState<boolean>(false);
  const [slopeMatrixPeriod, setSlopeMatrixPeriod] = useState<string>('2w');

  // Slope-Filtered 2-Day Options Strategy State variables
  const [backtestSlope2DayOptionsLoading, setBacktestSlope2DayOptionsLoading] = useState<boolean>(false);
  const [backtestSlope2DayOptionsResult, setBacktestSlope2DayOptionsResult] = useState<any>(null);
  const [showSlope2DayOptionsLedger, setShowSlope2DayOptionsLedger] = useState<boolean>(false);
  const [backtestSlope2DayOptionsError, setBacktestSlope2DayOptionsError] = useState<string | null>(null);
  const [csvSavingSlope2DayOptions, setCsvSavingSlope2DayOptions] = useState<boolean>(false);
  const [csvSaveSuccessSlope2DayOptions, setCsvSaveSuccessSlope2DayOptions] = useState<boolean>(false);
  const [slope2DayMatrixPeriod, setSlope2DayMatrixPeriod] = useState<string>('2w');

  // Top Tickers 5-Point Screener Call Options Strategy State variables
  const [backtestTopTickersOptionsLoading, setBacktestTopTickersOptionsLoading] = useState<boolean>(false);
  const [backtestTopTickersOptionsResult, setBacktestTopTickersOptionsResult] = useState<any>(null);
  const [showTopTickersOptionsLedger, setShowTopTickersOptionsLedger] = useState<boolean>(false);
  const [backtestTopTickersOptionsError, setBacktestTopTickersOptionsError] = useState<string | null>(null);
  const [csvSavingTopTickersOptions, setCsvSavingTopTickersOptions] = useState<boolean>(false);
  const [csvSaveSuccessTopTickersOptions, setCsvSaveSuccessTopTickersOptions] = useState<boolean>(false);


  // Options Data Generator State Variables
  const [optionsDataLoading, setOptionsDataLoading] = useState<boolean>(false);
  const [optionsDataResult, setOptionsDataResult] = useState<any>(null);
  const [optionsDataError, setOptionsDataError] = useState<string | null>(null);

  const fetchOptionsData = async () => {
    setOptionsDataLoading(true);
    setOptionsDataError(null);
    setOptionsDataResult(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/get-options-data`, {
        method: 'POST'
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || `Request failed with status ${res.status}`);
      }
      const data = await res.json();
      setOptionsDataResult(data);
    } catch (err: any) {
      console.error("Options data fetch error:", err);
      setOptionsDataError(err.message || "Failed to fetch options data.");
    } finally {
      setOptionsDataLoading(false);
    }
  };

  // Use a ref to keep track of the active request combination key to prevent race conditions/overlapping states
  const activeFilesKeyRef = useRef<string>(selectedFiles.sort().join(','));

  const run30DayBacktest = async () => {
    setBacktestLoading(true);
    setBacktestError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d?period=${backtestPeriod}`);
      if (!res.ok) {
        throw new Error(`Backtest failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktestResult(data);
      setShowLedger(true);
    } catch (err: any) {
      console.error(err);
      setBacktestError(err.message || "Failed to run backtest.");
    } finally {
      setBacktestLoading(false);
    }
  };

  // 1. Load the consolidated list of tickers for all selected indices
  useEffect(() => {
    const sortedFilesKey = [...selectedFiles].sort().join(',');
    activeFilesKeyRef.current = sortedFilesKey;

    if (selectedFiles.length === 0) {
      setIndexTickers([]);
      setLoadingTickers(false);
      setLoadingAnalysis(false);
      return;
    }

    setIndexTickers([]);
    setLoadingTickers(true);
    setLoadingAnalysis(false);
    setError(null);
    setProgress({ current: 0, total: 0 });

    const fetchAllIndexTickers = async () => {
      try {
        const promises = selectedFiles.map(async (file) => {
          const res = await fetch(`${API_BASE_URL}/api/portfolio?filename=${file}`);
          if (!res.ok) {
            throw new Error(`Failed to load index portfolio file: ${file}`);
          }
          const data = await res.json();
          return data.tickers || [];
        });

        const results = await Promise.all(promises);

        // Ensure we only process if this is still the active combination
        if (activeFilesKeyRef.current !== sortedFilesKey) return;

        const allSymbols = new Set<string>();
        results.forEach((tickers) => {
          tickers.forEach((t: string) => {
            if (t) {
              allSymbols.add(t.trim().toUpperCase());
            }
          });
        });

        const uniqueTickers = Array.from(allSymbols).sort();
        setIndexTickers(uniqueTickers);
      } catch (err: any) {
        if (activeFilesKeyRef.current !== sortedFilesKey) return;
        setError(err.message || "Failed to load index tickers.");
        setLoadingTickers(false);
      }
    };

    fetchAllIndexTickers();
  }, [selectedFiles]);

  // 2. Fetch analysis data in small chunks (e.g., 10 tickers) to avoid server timeout and heavy loads
  useEffect(() => {
    if (indexTickers.length === 0) return;

    const unfetched = indexTickers.filter(t => !analysisData[t]);
    const totalCount = indexTickers.length;
    const fetchedCount = totalCount - unfetched.length;
    const sortedFilesKey = [...selectedFiles].sort().join(',');

    setProgress({ current: fetchedCount, total: totalCount });

    if (unfetched.length === 0) {
      setLoadingTickers(false);
      setLoadingAnalysis(false);
      return;
    }

    setLoadingAnalysis(true);
    let isSubscribed = true;

    const fetchInChunks = async () => {
      const chunkSize = 10;
      const chunks: string[][] = [];
      for (let i = 0; i < unfetched.length; i += chunkSize) {
        chunks.push(unfetched.slice(i, i + chunkSize));
      }

      let currentProgress = fetchedCount;

      for (const chunk of chunks) {
        if (!isSubscribed || activeFilesKeyRef.current !== sortedFilesKey) break;

        try {
          const tickersParam = chunk.join(',');
          const res = await fetch(`${API_BASE_URL}/api/analyze-batch?tickers=${tickersParam}`);
          if (!res.ok) {
            throw new Error(`Batch analysis failed (Status ${res.status})`);
          }
          const data = await res.json();

          if (!isSubscribed || activeFilesKeyRef.current !== sortedFilesKey) break;

          onUpdateAnalysisData(prev => ({
            ...prev,
            ...data
          }));

          currentProgress += chunk.length;
          setProgress({ current: currentProgress, total: totalCount });
        } catch (err: any) {
          console.error("Error fetching chunk:", err);
          if (isSubscribed && activeFilesKeyRef.current === sortedFilesKey) {
            setError(`Warning: Some tickers failed to analyze. Details: ${err.message}`);
          }
        }
      }

      if (isSubscribed && activeFilesKeyRef.current === sortedFilesKey) {
        setLoadingTickers(false);
        setLoadingAnalysis(false);
      }
    };

    fetchInChunks();

    return () => {
      isSubscribed = false;
    };
  }, [indexTickers, selectedFiles, onUpdateAnalysisData, analysisData]);

  // Reset screen outputs when index selections or tickers change
  useEffect(() => {
    setScreenRun(false);
    setScreenedTickers([]);
    setScreenSaveStatus('idle');
  }, [selectedFiles, indexTickers]);

  const runScreen = () => {
    setError(null);
    setScreenSaveStatus('idle');

    const CORE_STRATEGY_NAMES = [
      "WillyAlgo Indicator",
      "CAN SLIM",
      "FCF Yield",
      "GARP",
      "Low-Vol/Quality",
      "Pure Growth/Value",
      "Fundamental/Technical",
      "Sentiment/Quant",
      "Earnings Momentum",
      "Dividend Value",
    ];

    const matched: Array<{ ticker: string; rankValue: number }> = [];

    indexTickers.forEach(ticker => {
      const data = analysisData[ticker];
      if (!data || data.error) return;

      const priceHistory = data.price_history;
      if (!priceHistory || priceHistory.length === 0) return;

      const currentPrice = priceHistory[priceHistory.length - 1].close;
      const prevPrice = priceHistory.length >= 2 ? priceHistory[priceHistory.length - 2].close : null;
      const willyVwap = data.technical_indicators?.willy_vwap ?? null;
      if (currentPrice === null || currentPrice === undefined || willyVwap === null || willyVwap <= 0) return;

      // Filter 1 (All strategies): Willy Market = Bull (Close > Willy VWAP)
      if (currentPrice <= willyVwap) return;

      const closeSlope = prevPrice !== null && prevPrice !== undefined ? currentPrice - prevPrice : null;
      const rec = closeSlope !== null && currentPrice > willyVwap && closeSlope > 0 ? "Hold" : "Sell";

      if (selectedBuyStrategyId === 'strategy_005' || selectedBuyStrategyId === 'strategy_006') {
        // Strategy 005 (4 filters) & Strategy 006 (5 filters: + Dynamic VWAP ATR Band)
        // 1. Willy Market = Bull (already checked above)
        // 2. 1-day Strategy Value > $10,000
        const backtest1d = runWillyBacktest(priceHistory, 10000, '1d');
        if (backtest1d.finalValue <= 10000) return;

        // 3. Strat Avg > 60
        const stratMap = (data.strategies || []).reduce((acc: Record<string, number>, s: any) => {
          acc[s.strategy_name] = s.match_percentage;
          return acc;
        }, {});
        const stratSum = CORE_STRATEGY_NAMES.reduce((sum, name) => sum + (stratMap[name] || 0), 0);
        const stratAvg = CORE_STRATEGY_NAMES.length > 0 ? stratSum / CORE_STRATEGY_NAMES.length : 0;
        if (stratAvg <= 60) return;

        // 4. Rec = Hold (Close > Willy VWAP & Close Slope > 0)
        if (rec !== "Hold") return;

        // 5. (Strategy 006) Price / Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)
        if (selectedBuyStrategyId === 'strategy_006') {
          const willyVwapAtrPct = data.technical_indicators?.willy_vwap_atr ?? null;
          if (willyVwapAtrPct === null || willyVwapAtrPct <= 0) return;
          const priceToWillyVwap = currentPrice / willyVwap;
          const upperRatio = 1.00 + (willyVwapAtrPct / 100.0);
          if (!(priceToWillyVwap > 1.00 && priceToWillyVwap < upperRatio)) return;
        }

        matched.push({ ticker, rankValue: backtest1d.finalValue });
        return;
      }

      // Strategies 001 – 004
      // 2. 1-Week Strategy Value > $10,000
      const backtest1w = runWillyBacktest(priceHistory, 10000, '1w');
      if (backtest1w.finalValue <= 10000) return;

      const priceToWillyVwap = currentPrice / willyVwap;

      // Strategy 002: Price/Willy VWAP in (1.00, 1.02) & Rec = Hold
      if (selectedBuyStrategyId === 'strategy_002') {
        if (!(priceToWillyVwap > 1.00 && priceToWillyVwap < 1.02)) return;
        if (rec !== "Hold") return;
      }

      // Strategy 003: Price/Willy VWAP in (1.00, 1.04) & Rec = Hold
      if (selectedBuyStrategyId === 'strategy_003') {
        if (!(priceToWillyVwap > 1.00 && priceToWillyVwap < 1.04)) return;
        if (rec !== "Hold") return;
      }

      // Strategy 004: Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR) & Rec = Hold
      if (selectedBuyStrategyId === 'strategy_004') {
        const willyVwapAtrPct = data.technical_indicators?.willy_vwap_atr ?? null;
        if (willyVwapAtrPct === null || willyVwapAtrPct <= 0) return;
        const upperRatio = 1.00 + (willyVwapAtrPct / 100.0);
        if (!(priceToWillyVwap > 1.00 && priceToWillyVwap < upperRatio)) return;
        if (rec !== "Hold") return;
      }

      // MACD Hist in (-0.5, 0.5)
      const macdLine = data.technical_indicators?.macd_line ?? null;
      const macdSignal = data.technical_indicators?.macd_signal ?? null;
      if (macdLine === null || macdSignal === null) return;
      const macdHist = macdLine - macdSignal;
      if (macdHist <= -0.5 || macdHist >= 0.5) return;

      // MACD Slope > 0
      const macdSlope = data.technical_indicators?.macd_slope ?? null;
      if (macdSlope === null || macdSlope <= 0) return;

      // RSI(14) in (30, 70)
      const rsi = data.technical_indicators?.rsi_14 ?? null;
      if (rsi === null || rsi <= 30 || rsi >= 70) return;

      matched.push({ ticker, rankValue: backtest1w.finalValue });
    });

    // Rank qualified stocks by Strategy Value descending (1-Week for 001–004, 1-Day for 005)
    matched.sort((a, b) => b.rankValue - a.rankValue);

    setScreenedTickers(matched.map(m => m.ticker));
    setLastRunBuyStrategyId(selectedBuyStrategyId);
    setScreenRun(true);
  };

  const saveScreenedTickers = async () => {
    if (screenedTickers.length === 0) return;

    setScreenSaveStatus('saving');
    try {
      const csvContent = "Symbol\n" + screenedTickers.join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: 'Top_Tickers_to_buy.csv',
          content: csvContent
        })
      });

      if (!res.ok) {
        throw new Error(`Failed to save CSV (Status ${res.status})`);
      }

      setScreenSaveStatus('saved');
    } catch (err: any) {
      console.error("Save screen error:", err);
      setError(`Failed to save buy list: ${err.message}`);
      setScreenSaveStatus('error');
    }
  };

  const saveBacktestLedgerCsv = async () => {
    if (!backtestResult || !backtestResult.trades || backtestResult.trades.length === 0) return;

    setCsvSaving(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Buy Price",
        "Sell Price",
        "Shares",
        "Profit",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily Profit ($)",
        "Daily Profit (%)"
      ];

      const rows: string[] = [];
      backtestResult.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date,
            day.buy_date,
            day.sell_date,
            "N/A",
            "0",
            "0",
            "0",
            "0",
            dowRet,
            spRet,
            ndxRet,
            day.daily_profit.toFixed(2),
            dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.buy_price.toFixed(2),
              t.sell_price.toFixed(2),
              t.shares.toFixed(2),
              t.profit.toFixed(2),
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: 'Backtest_Ledger.csv',
          content: csvContent
        })
      });

      if (!res.ok) {
        throw new Error(`Failed to save CSV (Status ${res.status})`);
      }

      setCsvSaveSuccess(true);
      setTimeout(() => setCsvSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSaving(false);
    }
  };

  const run30DayBacktest2 = async () => {
    setBacktest2Loading(true);
    setBacktest2Error(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/strategy2?period=${backtestPeriod}`);
      if (!res.ok) {
        throw new Error(`Backtest Strategy 2 failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktest2Result(data);
      setShowLedger2(true);
    } catch (err: any) {
      console.error(err);
      setBacktest2Error(err.message || "Failed to run Strategy 2 backtest.");
    } finally {
      setBacktest2Loading(false);
    }
  };

  const saveBacktestLedgerCsv2 = async () => {
    if (!backtest2Result || !backtest2Result.trades || backtest2Result.trades.length === 0) return;

    setCsvSaving2(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Buy Price",
        "Sell Price",
        "Shares",
        "Profit",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily Profit ($)",
        "Daily Profit (%)"
      ];

      const rows: string[] = [];
      backtest2Result.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date,
            day.buy_date,
            day.sell_date,
            "N/A",
            "0",
            "0",
            "0",
            "0",
            dowRet,
            spRet,
            ndxRet,
            day.daily_profit.toFixed(2),
            dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.buy_price.toFixed(2),
              t.sell_price.toFixed(2),
              t.shares.toFixed(2),
              t.profit.toFixed(2),
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: 'Backtest_Ledger_Strategy2.csv',
          content: csvContent
        })
      });

      if (!res.ok) {
        throw new Error(`Failed to save CSV (Status ${res.status})`);
      }

      setCsvSaveSuccess2(true);
      setTimeout(() => setCsvSaveSuccess2(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Strategy 2 backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSaving2(false);
    }
  };

  const run30DayBacktest3 = async () => {
    setBacktest3Loading(true);
    setBacktest3Error(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/strategy3?period=${backtestPeriod}`);
      if (!res.ok) {
        throw new Error(`Backtest Strategy 3 failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktest3Result(data);
      setShowLedger3(true);
    } catch (err: any) {
      console.error(err);
      setBacktest3Error(err.message || "Failed to run Strategy 3 backtest.");
    } finally {
      setBacktest3Loading(false);
    }
  };

  const run30DayBacktest4 = async () => {
    setBacktest4Loading(true);
    setBacktest4Error(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/strategy4?period=${backtestPeriod}`);
      if (!res.ok) {
        throw new Error(`Backtest Strategy 4 failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktest4Result(data);
      setShowLedger4(true);
    } catch (err: any) {
      console.error(err);
      setBacktest4Error(err.message || "Failed to run Strategy 4 backtest.");
    } finally {
      setBacktest4Loading(false);
    }
  };

  const run30DayBacktest5 = async () => {
    setBacktest5Loading(true);
    setBacktest5Error(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/strategy5?period=${backtestPeriod}`);
      if (!res.ok) {
        throw new Error(`Backtest Strategy 5 failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktest5Result(data);
      setShowLedger5(true);
    } catch (err: any) {
      console.error(err);
      setBacktest5Error(err.message || "Failed to run Strategy 5 backtest.");
    } finally {
      setBacktest5Loading(false);
    }
  };

  const run30DayBacktest6 = async () => {
    setBacktest6Loading(true);
    setBacktest6Error(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/strategy6?period=${backtestPeriod}`);
      if (!res.ok) {
        throw new Error(`Backtest Strategy 6 failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktest6Result(data);
      setShowLedger6(true);
    } catch (err: any) {
      console.error(err);
      setBacktest6Error(err.message || "Failed to run Strategy 6 backtest.");
    } finally {
      setBacktest6Loading(false);
    }
  };

  const runOptionsBacktest = async () => {
    setBacktestOptionsLoading(true);
    setBacktestOptionsError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/options?period=${backtestPeriod}&exit_mode=${optionsExitMode}`);
      if (!res.ok) {
        throw new Error(`Options Backtest failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktestOptionsResult(data);
      setShowOptionsLedger(true);
    } catch (err: any) {
      console.error(err);
      setBacktestOptionsError(err.message || "Failed to run Options backtest.");
    } finally {
      setBacktestOptionsLoading(false);
    }
  };

  const saveBacktestLedgerCsv3 = async () => {
    if (!backtest3Result || !backtest3Result.trades || backtest3Result.trades.length === 0) return;

    setCsvSaving3(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Buy Price",
        "Sell Price",
        "Shares",
        "Profit",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily Profit ($)",
        "Daily Profit (%)"
      ];

      const rows: string[] = [];
      backtest3Result.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date,
            day.buy_date,
            day.sell_date,
            "N/A",
            "0",
            "0",
            "0",
            "0",
            dowRet,
            spRet,
            ndxRet,
            day.daily_profit.toFixed(2),
            dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.buy_price.toFixed(2),
              t.sell_price.toFixed(2),
              t.shares.toFixed(2),
              t.profit.toFixed(2),
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: 'Backtest_Ledger_Strategy3.csv',
          content: csvContent
        })
      });

      if (!res.ok) {
        throw new Error(`Failed to save CSV (Status ${res.status})`);
      }

      setCsvSaveSuccess3(true);
      setTimeout(() => setCsvSaveSuccess3(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Strategy 3 backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSaving3(false);
    }
  };

  const saveBacktestLedgerCsv4 = async () => {
    if (!backtest4Result || !backtest4Result.trades || backtest4Result.trades.length === 0) return;

    setCsvSaving4(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Buy Price",
        "Sell Price",
        "Shares",
        "Profit",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily Profit ($)",
        "Daily Profit (%)"
      ];

      const rows: string[] = [];
      backtest4Result.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date,
            day.buy_date,
            day.sell_date,
            "N/A",
            "0",
            "0",
            "0",
            "0",
            dowRet,
            spRet,
            ndxRet,
            day.daily_profit.toFixed(2),
            dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.buy_price.toFixed(2),
              t.sell_price.toFixed(2),
              t.shares.toFixed(2),
              t.profit.toFixed(2),
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: 'Backtest_Ledger_Strategy4.csv',
          content: csvContent
        })
      });

      if (!res.ok) {
        throw new Error(`Failed to save CSV (Status ${res.status})`);
      }

      setCsvSaveSuccess4(true);
      setTimeout(() => setCsvSaveSuccess4(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Strategy 4 backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSaving4(false);
    }
  };

  const saveBacktestLedgerCsv5 = async () => {
    if (!backtest5Result || !backtest5Result.trades || backtest5Result.trades.length === 0) return;

    setCsvSaving5(true);
    try {
      const headers = [
        "Screen Date",
        "Entry Date (3:00 PM)",
        "Exit Date (11:00 AM)",
        "Ticker",
        "Buy Price",
        "Sell Price",
        "Shares",
        "Ticker Profit ($)",
        "Dow Jones 30 (%)",
        "S&P 500 (%)",
        "Nasdaq 100 (%)",
        "Daily Total Profit ($)",
        "Daily Return (%)"
      ];

      const rows: string[] = [];
      backtest5Result.trades.forEach((day: any) => {
        const dowRet = day.dow_return !== undefined ? day.dow_return.toFixed(2) : "0.00";
        const spRet = day.sp_return !== undefined ? day.sp_return.toFixed(2) : "0.00";
        const ndxRet = day.nasdaq_return !== undefined ? day.nasdaq_return.toFixed(2) : "0.00";
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date,
            day.buy_date,
            day.sell_date,
            "N/A",
            "0",
            "0",
            "0",
            "0",
            dowRet,
            spRet,
            ndxRet,
            day.daily_profit.toFixed(2),
            dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.buy_price.toFixed(2),
              t.sell_price.toFixed(2),
              t.shares.toFixed(2),
              t.profit.toFixed(2),
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: 'Backtest_Ledger_Strategy5.csv',
          content: csvContent
        })
      });

      if (!res.ok) {
        throw new Error(`Failed to save CSV (Status ${res.status})`);
      }

      setCsvSaveSuccess5(true);
      setTimeout(() => setCsvSaveSuccess5(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Strategy 5 backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSaving5(false);
    }
  };

  const saveBacktestLedgerCsv6 = async () => {
    if (!backtest6Result || !backtest6Result.trades || backtest6Result.trades.length === 0) return;

    setCsvSaving6(true);
    try {
      const headers = [
        "Screen Date",
        "Entry Date (3:00 PM)",
        "Exit Date (11:00 AM)",
        "Ticker",
        "Buy Price",
        "Sell Price",
        "Shares",
        "Ticker Profit ($)",
        "Dow Jones 30 (%)",
        "S&P 500 (%)",
        "Nasdaq 100 (%)",
        "Daily Total Profit ($)",
        "Daily Return (%)"
      ];

      const rows: string[] = [];
      backtest6Result.trades.forEach((day: any) => {
        const dowRet = day.dow_return !== undefined ? day.dow_return.toFixed(2) : "0.00";
        const spRet = day.sp_return !== undefined ? day.sp_return.toFixed(2) : "0.00";
        const ndxRet = day.nasdaq_return !== undefined ? day.nasdaq_return.toFixed(2) : "0.00";
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date,
            day.buy_date,
            day.sell_date,
            "N/A",
            "0",
            "0",
            "0",
            "0",
            dowRet,
            spRet,
            ndxRet,
            day.daily_profit.toFixed(2),
            dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.buy_price.toFixed(2),
              t.sell_price.toFixed(2),
              t.shares.toFixed(2),
              t.profit.toFixed(2),
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: 'Backtest_Ledger_Strategy6.csv',
          content: csvContent
        })
      });

      if (!res.ok) {
        throw new Error(`Failed to save CSV (Status ${res.status})`);
      }

      setCsvSaveSuccess6(true);
      setTimeout(() => setCsvSaveSuccess6(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Strategy 6 backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSaving6(false);
    }
  };

  const saveOptionsBacktestCsv = async () => {
    if (!backtestOptionsResult || !backtestOptionsResult.trades || backtestOptionsResult.trades.length === 0) return;

    setCsvSavingOptions(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Strike",
        "Expiry Date",
        "Underlying Entry",
        "Underlying Exit",
        "Underlying Move (%)",
        "Entry Premium",
        "Exit Premium",
        "Contracts",
        "Cost of Position",
        "Exit Value",
        "Option P&L ($)",
        "Leverage Multiple",
        "IV Used",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily P&L ($)",
        "Daily P&L (%)"
      ];

      const rows: string[] = [];
      backtestOptionsResult.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date, day.buy_date, day.sell_date,
            "N/A", "0", "N/A", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0",
            dowRet, spRet, ndxRet, day.daily_profit.toFixed(2), dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.strike.toFixed(2),
              t.expiry_date,
              t.underlying_entry.toFixed(2),
              t.underlying_exit.toFixed(2),
              t.underlying_pct_change.toFixed(2),
              t.entry_premium.toFixed(4),
              t.exit_premium.toFixed(4),
              t.contracts,
              t.cost_of_position.toFixed(2),
              t.exit_value.toFixed(2),
              t.profit.toFixed(2),
              t.leverage_multiple.toFixed(4),
              (t.iv_used * 100).toFixed(1) + "%",
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: 'Backtest_Ledger_Options.csv', content: csvContent })
      });

      if (!res.ok) throw new Error(`Failed to save CSV (Status ${res.status})`);

      setCsvSaveSuccessOptions(true);
      setTimeout(() => setCsvSaveSuccessOptions(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Options backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSavingOptions(false);
    }
  };

  const runTrendOptionsBacktest = async () => {
    setBacktestTrendOptionsLoading(true);
    setBacktestTrendOptionsError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/options-trend?period=${backtestPeriod}`);
      if (!res.ok) {
        throw new Error(`Trend Options Backtest failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktestTrendOptionsResult(data);
      setShowTrendOptionsLedger(true);
    } catch (err: any) {
      console.error(err);
      setBacktestTrendOptionsError(err.message || "Failed to run Trend Options backtest.");
    } finally {
      setBacktestTrendOptionsLoading(false);
    }
  };

  const saveTrendOptionsBacktestCsv = async () => {
    if (!backtestTrendOptionsResult || !backtestTrendOptionsResult.trades || backtestTrendOptionsResult.trades.length === 0) return;

    setCsvSavingTrendOptions(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Strike",
        "Expiry Date",
        "Underlying Entry",
        "Underlying Exit",
        "Underlying Move (%)",
        "Trend Score",
        "Slope %",
        "Std %",
        "Entry Premium",
        "Exit Premium",
        "Contracts",
        "Cost of Position",
        "Exit Value",
        "Option P&L ($)",
        "Leverage Multiple",
        "IV Used",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily P&L ($)",
        "Daily P&L (%)"
      ];

      const rows: string[] = [];
      backtestTrendOptionsResult.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date, day.buy_date, day.sell_date,
            "N/A", "0", "N/A", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0",
            dowRet, spRet, ndxRet, day.daily_profit.toFixed(2), dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.strike.toFixed(2),
              t.expiry_date,
              t.underlying_entry.toFixed(2),
              t.underlying_exit.toFixed(2),
              t.underlying_pct_change.toFixed(2),
              (t.trend_score ?? 0.0).toFixed(4),
              (t.slope_pct ?? 0.0).toFixed(2) + "%",
              (t.std_pct ?? 0.0).toFixed(2) + "%",
              t.entry_premium.toFixed(4),
              t.exit_premium.toFixed(4),
              t.contracts,
              t.cost_of_position.toFixed(2),
              t.exit_value.toFixed(2),
              t.profit.toFixed(2),
              t.leverage_multiple.toFixed(4),
              (t.iv_used * 100).toFixed(1) + "%",
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: 'Backtest_Ledger_Options_Trend.csv', content: csvContent })
      });

      if (!res.ok) throw new Error(`Failed to save CSV (Status ${res.status})`);

      setCsvSaveSuccessTrendOptions(true);
      setTimeout(() => setCsvSaveSuccessTrendOptions(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Trend Options backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSavingTrendOptions(false);
    }
  };

  const runSlopeOptionsBacktest = async () => {
    setBacktestSlopeOptionsLoading(true);
    setBacktestSlopeOptionsError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/options-slope?period=${backtestPeriod}&slope_period=${slopeMatrixPeriod}`);
      if (!res.ok) {
        throw new Error(`Slope Options Backtest failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktestSlopeOptionsResult(data);
      setShowSlopeOptionsLedger(true);
    } catch (err: any) {
      console.error(err);
      setBacktestSlopeOptionsError(err.message || "Failed to run Slope Options backtest.");
    } finally {
      setBacktestSlopeOptionsLoading(false);
    }
  };

  const saveSlopeOptionsBacktestCsv = async () => {
    if (!backtestSlopeOptionsResult || !backtestSlopeOptionsResult.trades || backtestSlopeOptionsResult.trades.length === 0) return;

    setCsvSavingSlopeOptions(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Strike",
        "Expiry Date",
        "Underlying Entry",
        "Underlying Exit",
        "Underlying Move (%)",
        "Slope %",
        "Std %",
        "Trend Score",
        "Entry Premium",
        "Exit Premium",
        "Contracts",
        "Cost of Position",
        "Exit Value",
        "Option P&L ($)",
        "Leverage Multiple",
        "IV Used",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily P&L ($)",
        "Daily P&L (%)"
      ];

      const rows: string[] = [];
      backtestSlopeOptionsResult.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date, day.buy_date, day.sell_date,
            "N/A", "0", "N/A", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0",
            dowRet, spRet, ndxRet, day.daily_profit.toFixed(2), dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.strike.toFixed(2),
              t.expiry_date,
              t.underlying_entry.toFixed(2),
              t.underlying_exit.toFixed(2),
              t.underlying_pct_change.toFixed(2),
              (t.slope_pct ?? 0.0).toFixed(2) + "%",
              (t.std_pct ?? 0.0).toFixed(2) + "%",
              (t.trend_score ?? 0.0).toFixed(4),
              t.entry_premium.toFixed(4),
              t.exit_premium.toFixed(4),
              t.contracts,
              t.cost_of_position.toFixed(2),
              t.exit_value.toFixed(2),
              t.profit.toFixed(2),
              t.leverage_multiple.toFixed(4),
              (t.iv_used * 100).toFixed(1) + "%",
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: 'Backtest_Ledger_Options_Slope.csv', content: csvContent })
      });

      if (!res.ok) throw new Error(`Failed to save CSV (Status ${res.status})`);

      setCsvSaveSuccessSlopeOptions(true);
      setTimeout(() => setCsvSaveSuccessSlopeOptions(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Slope Options backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSavingSlopeOptions(false);
    }
  };

  const runSlope2DayOptionsBacktest = async () => {
    setBacktestSlope2DayOptionsLoading(true);
    setBacktestSlope2DayOptionsError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/options-slope-2day?period=${backtestPeriod}&slope_period=${slope2DayMatrixPeriod}`);
      if (!res.ok) {
        throw new Error(`Slope 2-Day Options Backtest failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktestSlope2DayOptionsResult(data);
      setShowSlope2DayOptionsLedger(true);
    } catch (err: any) {
      console.error(err);
      setBacktestSlope2DayOptionsError(err.message || "Failed to run Slope 2-Day Options backtest.");
    } finally {
      setBacktestSlope2DayOptionsLoading(false);
    }
  };

  const saveSlope2DayOptionsBacktestCsv = async () => {
    if (!backtestSlope2DayOptionsResult || !backtestSlope2DayOptionsResult.trades || backtestSlope2DayOptionsResult.trades.length === 0) return;

    setCsvSavingSlope2DayOptions(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Strike",
        "Expiry Date",
        "Underlying Entry",
        "Underlying Exit",
        "Underlying Move (%)",
        "Slope %",
        "Std %",
        "Trend Score",
        "Entry Premium",
        "Exit Premium",
        "Contracts",
        "Cost of Position",
        "Exit Value",
        "Option P&L ($)",
        "Leverage Multiple",
        "IV Used",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily P&L ($)",
        "Daily P&L (%)"
      ];

      const rows: string[] = [];
      backtestSlope2DayOptionsResult.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date, day.buy_date, day.sell_date,
            "N/A", "0", "N/A", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0",
            dowRet, spRet, ndxRet, day.daily_profit.toFixed(2), dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.strike.toFixed(2),
              t.expiry_date,
              t.underlying_entry.toFixed(2),
              t.underlying_exit.toFixed(2),
              t.underlying_pct_change.toFixed(2),
              (t.slope_pct ?? 0.0).toFixed(2) + "%",
              (t.std_pct ?? 0.0).toFixed(2) + "%",
              (t.trend_score ?? 0.0).toFixed(4),
              t.entry_premium.toFixed(4),
              t.exit_premium.toFixed(4),
              t.contracts,
              t.cost_of_position.toFixed(2),
              t.exit_value.toFixed(2),
              t.profit.toFixed(2),
              t.leverage_multiple.toFixed(4),
              (t.iv_used * 100).toFixed(1) + "%",
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: 'Backtest_Ledger_Options_Slope_2Day.csv', content: csvContent })
      });

      if (!res.ok) throw new Error(`Failed to save CSV (Status ${res.status})`);

      setCsvSaveSuccessSlope2DayOptions(true);
      setTimeout(() => setCsvSaveSuccessSlope2DayOptions(false), 3000);
    } catch (err: any) {
      console.error(err);
    } finally {
      setCsvSavingSlope2DayOptions(false);
    }
  };

  const runTopTickersOptionsBacktest = async () => {
    setBacktestTopTickersOptionsLoading(true);
    setBacktestTopTickersOptionsError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/backtest-30d/options-toptickers?period=${backtestPeriod}`);
      if (!res.ok) {
        throw new Error(`Top Tickers Options Backtest failed (Status ${res.status})`);
      }
      const data = await res.json();
      setBacktestTopTickersOptionsResult(data);
      setShowTopTickersOptionsLedger(true);
    } catch (err: any) {
      console.error(err);
      setBacktestTopTickersOptionsError(err.message || "Failed to run Top Tickers Options backtest.");
    } finally {
      setBacktestTopTickersOptionsLoading(false);
    }
  };

  const saveTopTickersOptionsBacktestCsv = async () => {
    if (!backtestTopTickersOptionsResult || !backtestTopTickersOptionsResult.trades || backtestTopTickersOptionsResult.trades.length === 0) return;

    setCsvSavingTopTickersOptions(true);
    try {
      const headers = [
        "Screen Date",
        "Buy Date",
        "Sell Date",
        "Ticker",
        "Strike",
        "Expiry Date",
        "Underlying Entry",
        "Underlying Exit",
        "Underlying Move (%)",
        "1-Wk Willy Value ($)",
        "Entry Premium",
        "Exit Premium",
        "Contracts",
        "Cost of Position",
        "Exit Value",
        "Option P&L ($)",
        "Leverage Multiple",
        "IV Used",
        "Dow Return (%)",
        "S&P Return (%)",
        "Nasdaq Return (%)",
        "Daily P&L ($)",
        "Daily P&L (%)"
      ];

      const rows: string[] = [];
      backtestTopTickersOptionsResult.trades.forEach((day: any) => {
        const dowRet = (day.dow_return ?? 0.0).toFixed(2);
        const spRet = (day.sp_return ?? 0.0).toFixed(2);
        const ndxRet = (day.nasdaq_return ?? 0.0).toFixed(2);
        const dailyProfitPct = ((day.daily_profit / 10000.0) * 100.0).toFixed(2);

        if (!day.tickers || day.tickers.length === 0) {
          rows.push([
            day.screen_date, day.buy_date, day.sell_date,
            "N/A", "0", "N/A", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0",
            dowRet, spRet, ndxRet, day.daily_profit.toFixed(2), dailyProfitPct
          ].map(v => `"${v}"`).join(","));
        } else {
          day.tickers.forEach((t: any) => {
            rows.push([
              day.screen_date,
              day.buy_date,
              day.sell_date,
              t.ticker,
              t.strike.toFixed(2),
              t.expiry_date,
              t.underlying_entry.toFixed(2),
              t.underlying_exit.toFixed(2),
              t.underlying_pct_change.toFixed(2),
              (t.strategy_value ?? 0.0).toFixed(2),
              t.entry_premium.toFixed(4),
              t.exit_premium.toFixed(4),
              t.contracts,
              t.cost_of_position.toFixed(2),
              t.exit_value.toFixed(2),
              t.profit.toFixed(2),
              t.leverage_multiple.toFixed(4),
              (t.iv_used * 100).toFixed(1) + "%",
              dowRet,
              spRet,
              ndxRet,
              day.daily_profit.toFixed(2),
              dailyProfitPct
            ].map(v => `"${v}"`).join(","));
          });
        }
      });

      const csvContent = [headers.map(h => `"${h}"`).join(","), ...rows].join("\n") + "\n";

      const res = await fetch(`${API_BASE_URL}/api/save_csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: 'Backtest_Ledger_TopTickers_Options.csv', content: csvContent })
      });

      if (!res.ok) throw new Error(`Failed to save CSV (Status ${res.status})`);

      setCsvSaveSuccessTopTickersOptions(true);
      setTimeout(() => setCsvSaveSuccessTopTickersOptions(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to save Top Tickers Options backtest ledger CSV: ${err.message}`);
    } finally {
      setCsvSavingTopTickersOptions(false);
    }
  };

  // Filter global analysisData to only show tickers belonging to the selected indexes

  const filteredData = indexTickers.reduce((acc, ticker) => {
    if (analysisData[ticker]) {
      acc[ticker] = analysisData[ticker];
    }
    return acc;
  }, {} as Record<string, TickerAnalysis>);

  const activeIndexNames = selectedFiles
    .map(file => INDEXES.find(idx => idx.filename === file)?.name)
    .filter(Boolean)
    .join(', ');

  return (
    <div className="space-y-6">
      {/* Index Selector Header */}
      <div className="flex flex-col gap-4 p-4 rounded-xl border bg-card/40 backdrop-blur-md shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Index Selection
            </h2>
            <p className="text-sm text-muted-foreground">
              Select one or more benchmark indexes to run comparative quantitative analyses on all combined components.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-fit">
            <div className="flex bg-muted/60 p-1.5 rounded-lg border gap-1.5">
              {INDEXES.map((idx) => {
                const isSelected = selectedFiles.includes(idx.filename);
                return (
                  <Button
                    key={idx.filename}
                    variant={isSelected ? 'secondary' : 'ghost'}
                    onClick={() => {
                      setSelectedFiles(prev => {
                        if (prev.includes(idx.filename)) {
                          // Keep at least one selected to avoid empty views
                          if (prev.length === 1) return prev;
                          return prev.filter(f => f !== idx.filename);
                        } else {
                          return [...prev, idx.filename];
                        }
                      });
                    }}
                    size="sm"
                    className={`rounded-md font-semibold px-4 transition-all flex items-center gap-1.5 ${isSelected
                        ? 'bg-primary/20 text-primary border border-primary/30 shadow-sm hover:bg-primary/30'
                        : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    {idx.name}
                  </Button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!loadingTickers && !loadingAnalysis && indexTickers.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Buy Screen Strategy"
                    value={selectedBuyStrategyId}
                    onChange={(e) => setSelectedBuyStrategyId(e.target.value)}
                    title={buyScreenStrategies.find(s => s.id === selectedBuyStrategyId)?.description || ''}
                    className="h-8 rounded-md border border-primary/30 bg-background px-2.5 text-xs font-semibold text-foreground shadow-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {buyScreenStrategies.map((strat) => (
                      <option key={strat.id} value={strat.id}>
                        {strat.name}
                      </option>
                    ))}
                  </select>
                  <Button
                    onClick={runScreen}
                    size="sm"
                    variant="outline"
                    className="rounded-md border-primary/30 hover:bg-primary/10 text-primary font-bold px-4 shadow-sm"
                  >
                    Run Buy Screen
                  </Button>
                </div>
              )}

              <Button
                onClick={fetchOptionsData}
                disabled={optionsDataLoading}
                size="sm"
                variant="outline"
                className="rounded-md border-indigo-500/40 hover:bg-indigo-500/10 text-indigo-400 font-bold px-4 shadow-sm flex items-center gap-2"
              >
                {optionsDataLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Fetching Options Data...
                  </>
                ) : (
                  <>Get Options Data</>
                )}
              </Button>

              <Button
                onClick={() => setShowCallStatsModal(true)}
                size="sm"
                variant="outline"
                className="rounded-md border-amber-500/40 hover:bg-amber-500/10 text-amber-400 font-bold px-4 shadow-sm flex items-center gap-1.5"
              >
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                Call Option Stats
              </Button>
            </div>
          </div>
        </div>

        <CallOptionStatsModal
          isOpen={showCallStatsModal}
          onClose={() => setShowCallStatsModal(false)}
        />

        {/* Options Data Feedback Banner */}
        {optionsDataLoading && (
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg text-indigo-300 text-sm flex items-center gap-3 animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400 flex-shrink-0" />
            <span>Fetching 1W, 2W, and 3W Call & Put options data for Dow 30, Nasdaq 100, and S&P 500 constituents...</span>
          </div>
        )}

        {optionsDataResult && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>
                <strong>{optionsDataResult.message}</strong> Saved to <code className="bg-emerald-950/60 px-1.5 py-0.5 rounded font-mono text-xs text-emerald-200">OptionsData.csv</code> at {optionsDataResult.timestamp}.
              </span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setOptionsDataResult(null)}
              className="h-6 px-2 text-xs text-emerald-400 hover:text-emerald-200"
            >
              Dismiss
            </Button>
          </div>
        )}

        {optionsDataError && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm flex items-center justify-between gap-3">
            <span><strong>Options Data Error:</strong> {optionsDataError}</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setOptionsDataError(null)}
              className="h-6 px-2 text-xs text-destructive hover:text-destructive/80"
            >
              Dismiss
            </Button>
          </div>
        )}

        {/* Strategy Backtesting Controls */}
        {indexTickers.length > 0 && (
          <div className="border-t pt-3 mt-1 border-muted-foreground/10 space-y-3">
            {/* Timeframe Selector */}
            <div className="flex items-center justify-between gap-3 flex-wrap bg-muted/30 p-2 rounded-lg border border-muted-foreground/10">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">
                Strategy Backtest Timeframe:
              </span>
              <div className="flex bg-muted/80 p-1 rounded-md border gap-1 flex-wrap">
                {[
                  { label: '1 Day', value: '1d' },
                  { label: '2 Days', value: '2d' },
                  { label: '1 Wk', value: '1w' },
                  { label: '1 Mo', value: '1m' },
                  { label: '3 Mo', value: '3m' },
                  { label: '6 Mo', value: '6m' },
                  { label: '1 Yr', value: '1y' }
                ].map((tf) => (
                  <Button
                    key={tf.value}
                    variant={backtestPeriod === tf.value ? 'secondary' : 'ghost'}
                    onClick={() => setBacktestPeriod(tf.value as any)}
                    size="sm"
                    className={`h-7 px-3 text-xs font-bold rounded-sm transition-all ${backtestPeriod === tf.value
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {tf.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Strategy 1 Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={run30DayBacktest}
                  disabled={backtestLoading}
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-md shadow-sm w-full sm:w-auto"
                >
                  {backtestLoading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  {backtestLoading ? "Running Backtest..." : `Run ${backtestPeriod.toUpperCase()} Strategy 1 Backtest`}
                </Button>
                <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                  <span>
                    Total Profit:{" "}
                    <span className={backtestResult ? (backtestResult.total_profit >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      ${backtestResult ? backtestResult.total_profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                    </span>{" "}
                    (
                    <span className={backtestResult ? (backtestResult.roi_pct >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtestResult ? backtestResult.roi_pct.toFixed(2) : "0.00"}%
                    </span>
                    )
                  </span>
                  {backtestResult && backtestResult.sp500_pct_change !== undefined && (
                    <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                      S&P 500:{" "}
                      <span className={backtestResult.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {backtestResult.sp500_pct_change >= 0 ? "+" : ""}{backtestResult.sp500_pct_change.toFixed(2)}%
                      </span>
                    </span>
                  )}
                </span>
              </div>
              {backtestResult && (
                <Button
                  variant="ghost"
                  onClick={() => setShowLedger(!showLedger)}
                  size="sm"
                  className="rounded-md font-semibold text-primary hover:bg-primary/10 self-end sm:self-auto"
                >
                  {showLedger ? "Hide Trade Ledger" : "Show Trade Ledger"}
                </Button>
              )}
            </div>

            {/* Strategy 2 Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-muted-foreground/5">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={run30DayBacktest2}
                  disabled={backtest2Loading}
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-md shadow-sm w-full sm:w-auto"
                >
                  {backtest2Loading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  {backtest2Loading ? "Running Backtest..." : `Run ${backtestPeriod.toUpperCase()} Strategy 2 Backtest`}
                </Button>
                <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                  <span>
                    ROI:{" "}
                    <span className={backtest2Result ? (backtest2Result.total_profit >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest2Result ? (backtest2Result.total_profit >= 0 ? "+" : "-") : ""}${backtest2Result ? Math.abs(backtest2Result.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                    </span>{" "}
                    (
                    <span className={backtest2Result ? (backtest2Result.roi_pct >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest2Result ? (backtest2Result.roi_pct >= 0 ? "+" : "-") : ""}{backtest2Result ? Math.abs(backtest2Result.roi_pct).toFixed(1) : "0.0"}%
                    </span>
                    )
                  </span>
                  {backtest2Result && backtest2Result.sp500_pct_change !== undefined && (
                    <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                      S&P 500:{" "}
                      <span className={backtest2Result.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {backtest2Result.sp500_pct_change >= 0 ? "+" : ""}{backtest2Result.sp500_pct_change.toFixed(2)}%
                      </span>
                    </span>
                  )}
                </span>
              </div>
              {backtest2Result && (
                <Button
                  variant="ghost"
                  onClick={() => setShowLedger2(!showLedger2)}
                  size="sm"
                  className="rounded-md font-semibold text-primary hover:bg-primary/10 self-end sm:self-auto"
                >
                  {showLedger2 ? "Hide Trade Ledger" : "Show Trade Ledger"}
                </Button>
              )}
            </div>

            {/* Strategy 3 Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-muted-foreground/5">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={run30DayBacktest3}
                  disabled={backtest3Loading}
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-md shadow-sm w-full sm:w-auto"
                >
                  {backtest3Loading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  {backtest3Loading ? "Running Backtest..." : `Run ${backtestPeriod.toUpperCase()} Strategy 3 Backtest`}
                </Button>
                <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                  <span>
                    ROI:{" "}
                    <span className={backtest3Result ? (backtest3Result.total_profit >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest3Result ? (backtest3Result.total_profit >= 0 ? "+" : "-") : ""}${backtest3Result ? Math.abs(backtest3Result.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                    </span>{" "}
                    (
                    <span className={backtest3Result ? (backtest3Result.roi_pct >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest3Result ? (backtest3Result.roi_pct >= 0 ? "+" : "-") : ""}{backtest3Result ? Math.abs(backtest3Result.roi_pct).toFixed(1) : "0.0"}%
                    </span>
                    )
                  </span>
                  {backtest3Result && backtest3Result.sp500_pct_change !== undefined && (
                    <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                      S&P 500:{" "}
                      <span className={backtest3Result.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {backtest3Result.sp500_pct_change >= 0 ? "+" : ""}{backtest3Result.sp500_pct_change.toFixed(2)}%
                      </span>
                    </span>
                  )}
                </span>
              </div>
              {backtest3Result && (
                <Button
                  variant="ghost"
                  onClick={() => setShowLedger3(!showLedger3)}
                  size="sm"
                  className="rounded-md font-semibold text-primary hover:bg-primary/10 self-end sm:self-auto"
                >
                  {showLedger3 ? "Hide Trade Ledger" : "Show Trade Ledger"}
                </Button>
              )}
            </div>

            {/* Strategy 4 Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-muted-foreground/5">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={run30DayBacktest4}
                  disabled={backtest4Loading}
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-md shadow-sm w-full sm:w-auto"
                  title="Strategy 1 filters + Close Price < (Willy VWAP + 14-day VWAP ATR), exit at 11:00 AM on T+2"
                >
                  {backtest4Loading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  {backtest4Loading ? "Running Backtest..." : `Run ${backtestPeriod.toUpperCase()} Strategy 4 Backtest`}
                </Button>
                <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                  <span>
                    ROI:{" "}
                    <span className={backtest4Result ? (backtest4Result.total_profit >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest4Result ? (backtest4Result.total_profit >= 0 ? "+" : "-") : ""}${backtest4Result ? Math.abs(backtest4Result.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                    </span>{" "}
                    (
                    <span className={backtest4Result ? (backtest4Result.roi_pct >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest4Result ? (backtest4Result.roi_pct >= 0 ? "+" : "-") : ""}{backtest4Result ? Math.abs(backtest4Result.roi_pct).toFixed(1) : "0.0"}%
                    </span>
                    )
                  </span>
                  {backtest4Result && backtest4Result.sp500_pct_change !== undefined && (
                    <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                      S&P 500:{" "}
                      <span className={backtest4Result.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {backtest4Result.sp500_pct_change >= 0 ? "+" : ""}{backtest4Result.sp500_pct_change.toFixed(2)}%
                      </span>
                    </span>
                  )}
                </span>
              </div>
              {backtest4Result && (
                <Button
                  variant="ghost"
                  onClick={() => setShowLedger4(!showLedger4)}
                  size="sm"
                  className="rounded-md font-semibold text-primary hover:bg-primary/10 self-end sm:self-auto"
                >
                  {showLedger4 ? "Hide Trade Ledger" : "Show Trade Ledger"}
                </Button>
              )}
            </div>

            {/* Strategy 5 Row (Strategy 005) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-muted-foreground/5">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={run30DayBacktest5}
                  disabled={backtest5Loading}
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-md shadow-sm w-full sm:w-auto"
                  title="Strategy 005: Willy Market = Bull, 1-day Strategy Value > $10,000, Strat Avg > 60, Rec = Hold; Top 5 by 1-day Strategy Value, exit at 11:00 AM on T+2"
                >
                  {backtest5Loading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  {backtest5Loading ? "Running Backtest..." : `Run ${backtestPeriod.toUpperCase()} Strategy 5 Backtest`}
                </Button>
                <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                  <span>
                    ROI:{" "}
                    <span className={backtest5Result ? (backtest5Result.total_profit >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest5Result ? (backtest5Result.total_profit >= 0 ? "+" : "-") : ""}${backtest5Result ? Math.abs(backtest5Result.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                    </span>{" "}
                    (
                    <span className={backtest5Result ? (backtest5Result.roi_pct >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest5Result ? (backtest5Result.roi_pct >= 0 ? "+" : "-") : ""}{backtest5Result ? Math.abs(backtest5Result.roi_pct).toFixed(1) : "0.0"}%
                    </span>
                    )
                  </span>
                  {backtest5Result && backtest5Result.sp500_pct_change !== undefined && (
                    <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                      S&P 500:{" "}
                      <span className={backtest5Result.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {backtest5Result.sp500_pct_change >= 0 ? "+" : ""}{backtest5Result.sp500_pct_change.toFixed(2)}%
                      </span>
                    </span>
                  )}
                </span>
              </div>
              {backtest5Result && (
                <Button
                  variant="ghost"
                  onClick={() => setShowLedger5(!showLedger5)}
                  size="sm"
                  className="rounded-md font-semibold text-primary hover:bg-primary/10 self-end sm:self-auto"
                >
                  {showLedger5 ? "Hide Trade Ledger" : "Show Trade Ledger"}
                </Button>
              )}
            </div>

            {/* Strategy 6 Row (Strategy 006) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-muted-foreground/5">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={run30DayBacktest6}
                  disabled={backtest6Loading}
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-md shadow-sm w-full sm:w-auto"
                  title="Strategy 006: Willy Market = Bull, 1-day Strategy Value > $10,000, Strat Avg > 60, Rec = Hold, Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR); Top 5 by 1-day Strategy Value, exit at 11:00 AM on T+2"
                >
                  {backtest6Loading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  {backtest6Loading ? "Running Backtest..." : `Run ${backtestPeriod.toUpperCase()} Strategy 6 Backtest`}
                </Button>
                <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                  <span>
                    ROI:{" "}
                    <span className={backtest6Result ? (backtest6Result.total_profit >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest6Result ? (backtest6Result.total_profit >= 0 ? "+" : "-") : ""}${backtest6Result ? Math.abs(backtest6Result.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                    </span>{" "}
                    (
                    <span className={backtest6Result ? (backtest6Result.roi_pct >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                      {backtest6Result ? (backtest6Result.roi_pct >= 0 ? "+" : "-") : ""}{backtest6Result ? Math.abs(backtest6Result.roi_pct).toFixed(1) : "0.0"}%
                    </span>
                    )
                  </span>
                  {backtest6Result && backtest6Result.sp500_pct_change !== undefined && (
                    <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                      S&P 500:{" "}
                      <span className={backtest6Result.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {backtest6Result.sp500_pct_change >= 0 ? "+" : ""}{backtest6Result.sp500_pct_change.toFixed(2)}%
                      </span>
                    </span>
                  )}
                </span>
              </div>
              {backtest6Result && (
                <Button
                  variant="ghost"
                  onClick={() => setShowLedger6(!showLedger6)}
                  size="sm"
                  className="rounded-md font-semibold text-primary hover:bg-primary/10 self-end sm:self-auto"
                >
                  {showLedger6 ? "Hide Trade Ledger" : "Show Trade Ledger"}
                </Button>
              )}
            </div>

            {/* Options Strategy Row */}
            <div className="flex flex-col gap-2 pt-3 border-t-2 border-amber-500/20 mt-1">
              {/* Exit Mode Toggle */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-500/80 font-mono">Options Exit:</span>
                <div className="flex bg-muted/80 p-0.5 rounded-md border gap-0.5 flex-wrap">
                  {[
                    { label: 'T+2 Intraday', value: 'intraday_2' },
                    { label: 'T+3 Intraday', value: 'intraday_3' },
                    { label: 'T+5 Intraday', value: 'intraday_5' },
                    { label: 'T+7 Intraday', value: 'intraday_7' },
                    { label: 'T+10 Intraday', value: 'intraday_10' },
                    { label: 'T+12 Intraday', value: 'intraday_12' },
                    { label: 'T+14 Intraday', value: 'intraday_14' },
                    { label: 'T+21 Intraday', value: 'intraday_21' },
                    { label: 'Hold to Expiry', value: 'expiry' }
                  ].map((mode) => (
                    <Button
                      key={mode.value}
                      variant={optionsExitMode === mode.value ? 'secondary' : 'ghost'}
                      onClick={() => setOptionsExitMode(mode.value)}
                      size="sm"
                      className={`h-6 px-2.5 text-xs font-bold rounded-sm transition-all ${
                        optionsExitMode === mode.value
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {mode.label}
                    </Button>
                  ))}
                </div>
              </div>
              {/* Options run row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    onClick={runOptionsBacktest}
                    disabled={backtestOptionsLoading}
                    size="sm"
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-md shadow-sm w-full sm:w-auto"
                  >
                    {backtestOptionsLoading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                    {backtestOptionsLoading ? "Running Options..." : `Run ${backtestPeriod.toUpperCase()} Options Backtest (Calls)`}
                  </Button>
                  <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                    <span>
                      Options P&L:{" "}
                      <span className={backtestOptionsResult ? (backtestOptionsResult.total_profit >= 0 ? "text-amber-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                        {backtestOptionsResult ? (backtestOptionsResult.total_profit >= 0 ? "+" : "-") : ""}${backtestOptionsResult ? Math.abs(backtestOptionsResult.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                      </span>{" "}
                      (
                      <span className={backtestOptionsResult ? (backtestOptionsResult.roi_pct >= 0 ? "text-amber-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                        {backtestOptionsResult ? (backtestOptionsResult.roi_pct >= 0 ? "+" : "-") : ""}{backtestOptionsResult ? Math.abs(backtestOptionsResult.roi_pct).toFixed(1) : "0.0"}%
                      </span>
                      )
                    </span>
                    {backtestOptionsResult && backtestOptionsResult.hold_roi_pct !== undefined && (
                      <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                        Hold :{" "}
                        <span className={backtestOptionsResult.hold_roi_pct >= 0 ? "text-amber-400 font-bold" : "text-red-500 font-bold"}>
                          {backtestOptionsResult.hold_roi_pct >= 0 ? "+" : ""}{backtestOptionsResult.hold_roi_pct.toFixed(2)}%
                        </span>
                      </span>
                    )}
                    {backtestOptionsResult && backtestOptionsResult.sp500_pct_change !== undefined && (
                      <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                        S&P 500:{" "}
                        <span className={backtestOptionsResult.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                          {backtestOptionsResult.sp500_pct_change >= 0 ? "+" : ""}{backtestOptionsResult.sp500_pct_change.toFixed(2)}%
                        </span>
                      </span>
                    )}
                    {backtestOptionsResult && (
                      <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal text-amber-500/80">
                        Mode: {backtestOptionsResult.mode_label || (backtestOptionsResult.exit_mode === 'expiry' ? 'Hold to Expiry' : (backtestOptionsResult.exit_mode?.includes('intraday') ? `T+${backtestOptionsResult.exit_mode.replace(/\D/g, '') || '2'} Intraday` : backtestOptionsResult.exit_mode))}
                      </span>
                    )}
                  </span>
                </div>
                {backtestOptionsResult && (
                  <Button
                    variant="ghost"
                    onClick={() => setShowOptionsLedger(!showOptionsLedger)}
                    size="sm"
                    className="rounded-md font-semibold text-amber-500 hover:bg-amber-500/10 self-end sm:self-auto"
                  >
                    {showOptionsLedger ? "Hide Options Ledger" : "Show Options Ledger"}
                  </Button>
                )}
              </div>
            </div>

            {/* Trend-Filtered 1-Month Call Options Strategy Row */}
            <div className="flex flex-col gap-2 pt-3 border-t-2 border-emerald-500/20 mt-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    onClick={runTrendOptionsBacktest}
                    disabled={backtestTrendOptionsLoading}
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-md shadow-sm w-full sm:w-auto"
                  >
                    {backtestTrendOptionsLoading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                    {backtestTrendOptionsLoading ? "Running Trend Options..." : `Run ${backtestPeriod.toUpperCase()} Trend Call Options Backtest (1-Mo Exp, 1-Wk Hold)`}
                  </Button>
                  <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                    <span>
                      Trend Options P&L:{" "}
                      <span className={backtestTrendOptionsResult ? (backtestTrendOptionsResult.total_profit >= 0 ? "text-emerald-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                        {backtestTrendOptionsResult ? (backtestTrendOptionsResult.total_profit >= 0 ? "+" : "-") : ""}${backtestTrendOptionsResult ? Math.abs(backtestTrendOptionsResult.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                      </span>{" "}
                      (
                      <span className={backtestTrendOptionsResult ? (backtestTrendOptionsResult.roi_pct >= 0 ? "text-emerald-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                        {backtestTrendOptionsResult ? (backtestTrendOptionsResult.roi_pct >= 0 ? "+" : "-") : ""}{backtestTrendOptionsResult ? Math.abs(backtestTrendOptionsResult.roi_pct).toFixed(1) : "0.0"}%
                      </span>
                      )
                    </span>
                    {backtestTrendOptionsResult && backtestTrendOptionsResult.sp500_pct_change !== undefined && (
                      <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                        S&P 500:{" "}
                        <span className={backtestTrendOptionsResult.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                          {backtestTrendOptionsResult.sp500_pct_change >= 0 ? "+" : ""}{backtestTrendOptionsResult.sp500_pct_change.toFixed(2)}%
                        </span>
                      </span>
                    )}
                  </span>
                </div>
                {backtestTrendOptionsResult && (
                  <Button
                    variant="ghost"
                    onClick={() => setShowTrendOptionsLedger(!showTrendOptionsLedger)}
                    size="sm"
                    className="rounded-md font-semibold text-emerald-400 hover:bg-emerald-500/10 self-end sm:self-auto"
                  >
                    {showTrendOptionsLedger ? "Hide Trend Options Ledger" : "Show Trend Options Ledger"}
                  </Button>
                )}
              </div>
            </div>

            {/* Slope % Filtered 1-Month Call Options Strategy Row */}
            <div className="flex flex-col gap-2 pt-3 border-t-2 border-cyan-500/20 mt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400/80 font-mono">Matrix Slope Window:</span>
                <div className="flex bg-muted/80 p-0.5 rounded-md border gap-0.5">
                  {[
                    { label: '1Wk', value: '1w' },
                    { label: '2Wk', value: '2w' },
                    { label: '4Wk', value: '4w' },
                    { label: '6Wk', value: '6w' },
                    { label: '3 months', value: '3m' },
                    { label: '6 months', value: '6m' },
                  ].map((p) => (
                    <Button
                      key={p.value}
                      variant={slopeMatrixPeriod === p.value ? 'secondary' : 'ghost'}
                      onClick={() => setSlopeMatrixPeriod(p.value)}
                      size="sm"
                      className={`h-6 px-2 text-xs font-bold rounded-sm transition-all ${
                        slopeMatrixPeriod === p.value
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {p.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    onClick={runSlopeOptionsBacktest}
                    disabled={backtestSlopeOptionsLoading}
                    size="sm"
                    className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-md shadow-sm w-full sm:w-auto"
                  >
                    {backtestSlopeOptionsLoading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                    {backtestSlopeOptionsLoading ? "Running Slope Options..." : `Run ${backtestPeriod.toUpperCase()} Slope % Call Options Backtest (1-Mo Exp, 1-Wk Hold)`}
                  </Button>
                  <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                    <span>
                      Slope Options P&L:{" "}
                      <span className={backtestSlopeOptionsResult ? (backtestSlopeOptionsResult.total_profit >= 0 ? "text-cyan-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                        {backtestSlopeOptionsResult ? (backtestSlopeOptionsResult.total_profit >= 0 ? "+" : "-") : ""}${backtestSlopeOptionsResult ? Math.abs(backtestSlopeOptionsResult.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                      </span>{" "}
                      (
                      <span className={backtestSlopeOptionsResult ? (backtestSlopeOptionsResult.roi_pct >= 0 ? "text-cyan-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                        {backtestSlopeOptionsResult ? (backtestSlopeOptionsResult.roi_pct >= 0 ? "+" : "-") : ""}{backtestSlopeOptionsResult ? Math.abs(backtestSlopeOptionsResult.roi_pct).toFixed(1) : "0.0"}%
                      </span>
                      )
                    </span>
                    {backtestSlopeOptionsResult && backtestSlopeOptionsResult.sp500_pct_change !== undefined && (
                      <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                        S&P 500:{" "}
                        <span className={backtestSlopeOptionsResult.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                          {backtestSlopeOptionsResult.sp500_pct_change >= 0 ? "+" : ""}{backtestSlopeOptionsResult.sp500_pct_change.toFixed(2)}%
                        </span>
                      </span>
                    )}
                    {backtestSlopeOptionsResult && (
                      <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal text-cyan-400/80">
                        Matrix Window: {slopeMatrixPeriod.toUpperCase()}
                      </span>
                    )}
                  </span>
                </div>
                {backtestSlopeOptionsResult && (
                  <Button
                    variant="ghost"
                    onClick={() => setShowSlopeOptionsLedger(!showSlopeOptionsLedger)}
                    size="sm"
                    className="rounded-md font-semibold text-cyan-400 hover:bg-cyan-500/10 self-end sm:self-auto"
                  >
                    {showSlopeOptionsLedger ? "Hide Slope Options Ledger" : "Show Slope Options Ledger"}
                  </Button>
                )}
              </div>
            </div>

            {/* Slope % Filtered 1-Month Call Options Strategy Row (2-Day Hold) */}
            <div className="flex flex-col gap-2 pt-3 border-t-2 border-teal-500/20 mt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-400/80 font-mono">Matrix Slope Window:</span>
                <div className="flex bg-muted/80 p-0.5 rounded-md border gap-0.5">
                  {[
                    { label: '1Wk', value: '1w' },
                    { label: '2Wk', value: '2w' },
                    { label: '4Wk', value: '4w' },
                    { label: '6Wk', value: '6w' },
                    { label: '3 months', value: '3m' },
                    { label: '6 months', value: '6m' },
                  ].map((p) => (
                    <Button
                      key={p.value}
                      variant={slope2DayMatrixPeriod === p.value ? 'secondary' : 'ghost'}
                      onClick={() => setSlope2DayMatrixPeriod(p.value)}
                      size="sm"
                      className={`h-6 px-2 text-xs font-bold rounded-sm transition-all ${
                        slope2DayMatrixPeriod === p.value
                          ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30 shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {p.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    onClick={runSlope2DayOptionsBacktest}
                    disabled={backtestSlope2DayOptionsLoading}
                    size="sm"
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-md shadow-sm w-full sm:w-auto"
                  >
                    {backtestSlope2DayOptionsLoading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                    {backtestSlope2DayOptionsLoading ? "Running 2-Day Options..." : `Run ${backtestPeriod.toUpperCase()} Slope % Call Options Backtest (1-Mo Exp, 2-Day Hold)`}
                  </Button>
                  <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                    <span>
                      Slope 2-Day Options P&L:{" "}
                      <span className={backtestSlope2DayOptionsResult ? (backtestSlope2DayOptionsResult.total_profit >= 0 ? "text-teal-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                        {backtestSlope2DayOptionsResult ? (backtestSlope2DayOptionsResult.total_profit >= 0 ? "+" : "-") : ""}${backtestSlope2DayOptionsResult ? Math.abs(backtestSlope2DayOptionsResult.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                      </span>{" "}
                      (
                      <span className={backtestSlope2DayOptionsResult ? (backtestSlope2DayOptionsResult.roi_pct >= 0 ? "text-teal-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                        {backtestSlope2DayOptionsResult ? (backtestSlope2DayOptionsResult.roi_pct >= 0 ? "+" : "-") : ""}{backtestSlope2DayOptionsResult ? Math.abs(backtestSlope2DayOptionsResult.roi_pct).toFixed(1) : "0.0"}%
                      </span>
                      )
                    </span>
                    {backtestSlope2DayOptionsResult && backtestSlope2DayOptionsResult.sp500_pct_change !== undefined && (
                      <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                        S&P 500:{" "}
                        <span className={backtestSlope2DayOptionsResult.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                          {backtestSlope2DayOptionsResult.sp500_pct_change >= 0 ? "+" : ""}{backtestSlope2DayOptionsResult.sp500_pct_change.toFixed(2)}%
                        </span>
                      </span>
                    )}
                    {backtestSlope2DayOptionsResult && (
                      <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal text-teal-400/80">
                        Matrix Window: {slope2DayMatrixPeriod.toUpperCase()}
                      </span>
                    )}
                  </span>
                </div>
                {backtestSlope2DayOptionsResult && (
                  <Button
                    variant="ghost"
                    onClick={() => setShowSlope2DayOptionsLedger(!showSlope2DayOptionsLedger)}
                    size="sm"
                    className="rounded-md font-semibold text-teal-400 hover:bg-teal-500/10 self-end sm:self-auto"
                  >
                    {showSlope2DayOptionsLedger ? "Hide 2-Day Slope Options Ledger" : "Show 2-Day Slope Options Ledger"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Top Tickers 5-Point Screener 1-Wk Call Option Strategy Backtest Card */}
        <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 space-y-3 mt-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={runTopTickersOptionsBacktest}
                disabled={backtestTopTickersOptionsLoading}
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-md shadow-sm w-full sm:w-auto"
              >
                {backtestTopTickersOptionsLoading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {backtestTopTickersOptionsLoading ? "Running Top Tickers Call Options..." : `Run ${backtestPeriod.toUpperCase()} Top Tickers 5-Point Call Options Backtest (30-Day Exp, 1-Wk Hold)`}
              </Button>
              <span className="text-sm font-semibold text-muted-foreground font-mono flex items-center gap-2 flex-wrap">
                <span>
                  Top Tickers Options P&L:{" "}
                  <span className={backtestTopTickersOptionsResult ? (backtestTopTickersOptionsResult.total_profit >= 0 ? "text-indigo-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                    {backtestTopTickersOptionsResult ? (backtestTopTickersOptionsResult.total_profit >= 0 ? "+" : "-") : ""}${backtestTopTickersOptionsResult ? Math.abs(backtestTopTickersOptionsResult.total_profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                  </span>{" "}
                  (
                  <span className={backtestTopTickersOptionsResult ? (backtestTopTickersOptionsResult.roi_pct >= 0 ? "text-indigo-400 font-bold" : "text-red-500 font-bold") : "text-muted-foreground"}>
                    {backtestTopTickersOptionsResult ? (backtestTopTickersOptionsResult.roi_pct >= 0 ? "+" : "-") : ""}{backtestTopTickersOptionsResult ? Math.abs(backtestTopTickersOptionsResult.roi_pct).toFixed(1) : "0.0"}%
                  </span>
                  )
                </span>
                {backtestTopTickersOptionsResult && backtestTopTickersOptionsResult.sp500_pct_change !== undefined && (
                  <span className="text-xs border-l pl-2 border-muted-foreground/30 font-normal">
                    S&P 500:{" "}
                    <span className={backtestTopTickersOptionsResult.sp500_pct_change >= 0 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                      {backtestTopTickersOptionsResult.sp500_pct_change >= 0 ? "+" : ""}{backtestTopTickersOptionsResult.sp500_pct_change.toFixed(2)}%
                    </span>
                  </span>
                )}
              </span>
            </div>
            {backtestTopTickersOptionsResult && (
              <Button
                variant="ghost"
                onClick={() => setShowTopTickersOptionsLedger(!showTopTickersOptionsLedger)}
                size="sm"
                className="rounded-md font-semibold text-indigo-400 hover:bg-indigo-500/10 self-end sm:self-auto"
              >
                {showTopTickersOptionsLedger ? "Hide Top Tickers Options Ledger" : "Show Top Tickers Options Ledger"}
              </Button>
            )}
          </div>
        </div>
      </div>


      {backtestError && (
        <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-lg flex items-start gap-3">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtestError}</div>
        </div>
      )}

      {showLedger && backtestResult && (
        <div className="p-5 rounded-xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-muted-foreground/10">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                30-Day Strategy 1 Backtest Trade Ledger
              </h3>
              <p className="text-xs text-muted-foreground">
                Chronological ledger of executed entries and exits based on the 10-Indicator Buy Screen (Top 5 Tickers ranked by 1-Wk Strategy Value).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveBacktestLedgerCsv}
                disabled={csvSaving}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${csvSaveSuccess
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                  }`}
              >
                {csvSaving && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccess ? 'Saved successfully!' : 'Save to Backtest_Ledger.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowLedger(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-lg border">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-muted/70 sticky top-0 z-10 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3 font-semibold border-b">Screen Date</th>
                  <th className="p-3 font-semibold border-b">Entry Date (3:00 PM)</th>
                  <th className="p-3 font-semibold border-b">Exit Date (11:00 AM)</th>
                  <th className="p-3 font-semibold border-b">Tickers Traded & Details</th>
                  <th className="p-3 font-semibold border-b text-right">Dow Jones 30</th>
                  <th className="p-3 font-semibold border-b text-right">S&P 500</th>
                  <th className="p-3 font-semibold border-b text-right">Nasdaq 100</th>
                  <th className="p-3 font-semibold border-b text-right">Daily Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtestResult.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border bg-card/50 flex flex-col gap-0.5 shadow-xs"
                          >
                            <span className="font-bold text-primary">{t.ticker}</span>
                            <span className="text-[10px] text-muted-foreground">
                              Buy: ${t.buy_price.toFixed(2)} | Sell: ${t.sell_price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Shares: {t.shares.toFixed(2)}
                            </span>
                            <span className={`font-semibold font-mono ${t.profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                              {t.profit >= 0 ? "+" : ""}${t.profit.toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {day.tickers.length === 0 && (
                          <span className="text-xs text-muted-foreground italic">No tickers matched screens on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${day.dow_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.dow_return >= 0 ? "+" : ""}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.sp_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.sp_return >= 0 ? "+" : ""}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.nasdaq_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.nasdaq_return >= 0 ? "+" : ""}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${day.daily_profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.daily_profit >= 0 ? "+" : ""}${day.daily_profit.toFixed(2)} ({day.daily_profit >= 0 ? "+" : ""}{((day.daily_profit / 10000.0) * 100.0).toFixed(2)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtest2Error && (
        <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtest2Error}</div>
        </div>
      )}

      {showLedger2 && backtest2Result && (
        <div className="p-5 rounded-xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-muted-foreground/10">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                30-Day Strategy 2 Backtest Trade Ledger
              </h3>
              <p className="text-xs text-muted-foreground">
                Chronological ledger of executed entries and exits based on Strategy 2 (Willy Market == Bull, ranked by 1-Wk Strategy Value).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveBacktestLedgerCsv2}
                disabled={csvSaving2}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${csvSaveSuccess2
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                  }`}
              >
                {csvSaving2 && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccess2 ? 'Saved successfully!' : 'Save to Backtest_Ledger.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowLedger2(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-lg border">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-muted/70 sticky top-0 z-10 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3 font-semibold border-b">Screen Date</th>
                  <th className="p-3 font-semibold border-b">Entry Date (3:00 PM)</th>
                  <th className="p-3 font-semibold border-b">Exit Date (11:00 AM)</th>
                  <th className="p-3 font-semibold border-b">Tickers Traded & Details</th>
                  <th className="p-3 font-semibold border-b text-right">Dow Jones 30</th>
                  <th className="p-3 font-semibold border-b text-right">S&P 500</th>
                  <th className="p-3 font-semibold border-b text-right">Nasdaq 100</th>
                  <th className="p-3 font-semibold border-b text-right">Daily Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtest2Result.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border bg-card/50 flex flex-col gap-0.5 shadow-xs"
                          >
                            <span className="font-bold text-primary">{t.ticker}</span>
                            <span className="text-[10px] text-muted-foreground">
                              Buy: ${t.buy_price.toFixed(2)} | Sell: ${t.sell_price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Shares: {t.shares.toFixed(2)}
                            </span>
                            <span className={`font-semibold font-mono ${t.profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                              {t.profit >= 0 ? "+" : ""}${t.profit.toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {day.tickers.length === 0 && (
                          <span className="text-xs text-muted-foreground italic">No tickers matched screens on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${day.dow_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.dow_return >= 0 ? "+" : ""}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.sp_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.sp_return >= 0 ? "+" : ""}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.nasdaq_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.nasdaq_return >= 0 ? "+" : ""}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${day.daily_profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.daily_profit >= 0 ? "+" : ""}${day.daily_profit.toFixed(2)} ({day.daily_profit >= 0 ? "+" : ""}{((day.daily_profit / 10000.0) * 100.0).toFixed(2)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtest3Error && (
        <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtest3Error}</div>
        </div>
      )}

      {showLedger3 && backtest3Result && (
        <div className="p-5 rounded-xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-muted-foreground/10">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                30-Day Strategy 3 Backtest Trade Ledger
              </h3>
              <p className="text-xs text-muted-foreground">
                Chronological ledger of executed entries and exits based on Strategy 3 (Strategy 1 filters, exit at 2:50 PM on T+2).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveBacktestLedgerCsv3}
                disabled={csvSaving3}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${csvSaveSuccess3
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                  }`}
              >
                {csvSaving3 && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccess3 ? 'Saved successfully!' : 'Save to Backtest_Ledger_Strategy3.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowLedger3(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-lg border">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-muted/70 sticky top-0 z-10 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3 font-semibold border-b">Screen Date</th>
                  <th className="p-3 font-semibold border-b">Entry Date (3:00 PM)</th>
                  <th className="p-3 font-semibold border-b">Exit Date (2:50 PM)</th>
                  <th className="p-3 font-semibold border-b">Tickers Traded & Details</th>
                  <th className="p-3 font-semibold border-b text-right">Dow Jones 30</th>
                  <th className="p-3 font-semibold border-b text-right">S&P 500</th>
                  <th className="p-3 font-semibold border-b text-right">Nasdaq 100</th>
                  <th className="p-3 font-semibold border-b text-right">Daily Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtest3Result.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border bg-card/50 flex flex-col gap-0.5 shadow-xs"
                          >
                            <span className="font-bold text-primary">{t.ticker}</span>
                            <span className="text-[10px] text-muted-foreground">
                              Buy: ${t.buy_price.toFixed(2)} | Sell: ${t.sell_price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Shares: {t.shares.toFixed(2)}
                            </span>
                            <span className={`font-semibold font-mono ${t.profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                              {t.profit >= 0 ? "+" : ""}${t.profit.toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {day.tickers.length === 0 && (
                          <span className="text-xs text-muted-foreground italic">No tickers matched screens on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${day.dow_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.dow_return >= 0 ? "+" : ""}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.sp_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.sp_return >= 0 ? "+" : ""}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.nasdaq_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.nasdaq_return >= 0 ? "+" : ""}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${day.daily_profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.daily_profit >= 0 ? "+" : ""}${day.daily_profit.toFixed(2)} ({day.daily_profit >= 0 ? "+" : ""}{((day.daily_profit / 10000.0) * 100.0).toFixed(2)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtest4Error && (
        <div className="bg-destructive/15 text-destructive border border-destructive/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtest4Error}</div>
        </div>
      )}

      {showLedger4 && backtest4Result && (
        <div className="p-5 rounded-xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-muted-foreground/10">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                {backtestPeriod.toUpperCase()} Strategy 4 Backtest Trade Ledger
              </h3>
              <p className="text-xs text-muted-foreground">
                Chronological ledger of executed entries and exits based on Strategy 4 (Strategy 1 filters + Close &lt; Willy VWAP + 14-day VWAP ATR, exit at 11:00 AM on T+2).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveBacktestLedgerCsv4}
                disabled={csvSaving4}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${csvSaveSuccess4
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                  }`}
              >
                {csvSaving4 && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccess4 ? 'Saved successfully!' : 'Save to Backtest_Ledger_Strategy4.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowLedger4(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-lg border">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-muted/70 sticky top-0 z-10 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3 font-semibold border-b">Screen Date</th>
                  <th className="p-3 font-semibold border-b">Entry Date (3:00 PM)</th>
                  <th className="p-3 font-semibold border-b">Exit Date (11:00 AM)</th>
                  <th className="p-3 font-semibold border-b">Tickers Traded & Details</th>
                  <th className="p-3 font-semibold border-b text-right">Dow Jones 30</th>
                  <th className="p-3 font-semibold border-b text-right">S&P 500</th>
                  <th className="p-3 font-semibold border-b text-right">Nasdaq 100</th>
                  <th className="p-3 font-semibold border-b text-right">Daily Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtest4Result.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border bg-card/50 flex flex-col gap-0.5 shadow-xs"
                          >
                            <span className="font-bold text-primary">{t.ticker}</span>
                            <span className="text-[10px] text-muted-foreground">
                              Buy: ${t.buy_price.toFixed(2)} | Sell: ${t.sell_price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Shares: {t.shares.toFixed(2)}
                            </span>
                            <span className={`font-semibold font-mono ${t.profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                              {t.profit >= 0 ? "+" : ""}${t.profit.toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {day.tickers.length === 0 && (
                          <span className="text-xs text-muted-foreground italic">No tickers matched screens on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${day.dow_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.dow_return >= 0 ? "+" : ""}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.sp_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.sp_return >= 0 ? "+" : ""}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.nasdaq_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.nasdaq_return >= 0 ? "+" : ""}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${day.daily_profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.daily_profit >= 0 ? "+" : ""}${day.daily_profit.toFixed(2)} ({day.daily_profit >= 0 ? "+" : ""}{((day.daily_profit / 10000.0) * 100.0).toFixed(2)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtest5Error && (
        <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtest5Error}</div>
        </div>
      )}

      {showLedger5 && backtest5Result && (
        <div className="p-5 rounded-xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-muted-foreground/10">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                {backtestPeriod.toUpperCase()} Strategy 5 Backtest Trade Ledger (Strategy 005)
              </h3>
              <p className="text-xs text-muted-foreground">
                Chronological ledger of executed entries and exits based on Strategy 005 (Willy Market = Bull, 1-day Strategy Value &gt; $10,000, Strat Avg &gt; 60, Rec = Hold; Top 5 by 1-day Strategy Value, exit at 11:00 AM on T+2).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveBacktestLedgerCsv5}
                disabled={csvSaving5}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${csvSaveSuccess5
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                  }`}
              >
                {csvSaving5 && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccess5 ? 'Saved successfully!' : 'Save to Backtest_Ledger_Strategy5.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowLedger5(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-lg border">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-muted/70 sticky top-0 z-10 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3 font-semibold border-b">Screen Date</th>
                  <th className="p-3 font-semibold border-b">Entry Date (3:00 PM)</th>
                  <th className="p-3 font-semibold border-b">Exit Date (11:00 AM)</th>
                  <th className="p-3 font-semibold border-b">Tickers Traded & Details</th>
                  <th className="p-3 font-semibold border-b text-right">Dow Jones 30</th>
                  <th className="p-3 font-semibold border-b text-right">S&P 500</th>
                  <th className="p-3 font-semibold border-b text-right">Nasdaq 100</th>
                  <th className="p-3 font-semibold border-b text-right">Daily Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtest5Result.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border bg-card/50 flex flex-col gap-0.5 shadow-xs"
                          >
                            <span className="font-bold text-primary">{t.ticker}</span>
                            <span className="text-[10px] text-muted-foreground">
                              Buy: ${t.buy_price.toFixed(2)} | Sell: ${t.sell_price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Shares: {t.shares.toFixed(2)}
                            </span>
                            <span className={`font-semibold font-mono ${t.profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                              {t.profit >= 0 ? "+" : ""}${t.profit.toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {day.tickers.length === 0 && (
                          <span className="text-xs text-muted-foreground italic">No tickers matched screens on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${day.dow_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.dow_return >= 0 ? "+" : ""}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.sp_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.sp_return >= 0 ? "+" : ""}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.nasdaq_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.nasdaq_return >= 0 ? "+" : ""}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${day.daily_profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.daily_profit >= 0 ? "+" : ""}${day.daily_profit.toFixed(2)} ({day.daily_profit >= 0 ? "+" : ""}{((day.daily_profit / 10000.0) * 100.0).toFixed(2)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtest6Error && (
        <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtest6Error}</div>
        </div>
      )}

      {showLedger6 && backtest6Result && (
        <div className="p-5 rounded-xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-muted-foreground/10">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                {backtestPeriod.toUpperCase()} Strategy 6 Backtest Trade Ledger (Strategy 006)
              </h3>
              <p className="text-xs text-muted-foreground">
                Chronological ledger of executed entries and exits based on Strategy 006 (Willy Market = Bull, 1-day Strategy Value &gt; $10,000, Strat Avg &gt; 60, Rec = Hold, Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR); Top 5 by 1-day Strategy Value, exit at 11:00 AM on T+2).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveBacktestLedgerCsv6}
                disabled={csvSaving6}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${csvSaveSuccess6
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                  }`}
              >
                {csvSaving6 && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccess6 ? 'Saved successfully!' : 'Save to Backtest_Ledger_Strategy6.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowLedger6(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-lg border">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-muted/70 sticky top-0 z-10 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3 font-semibold border-b">Screen Date</th>
                  <th className="p-3 font-semibold border-b">Entry Date (3:00 PM)</th>
                  <th className="p-3 font-semibold border-b">Exit Date (11:00 AM)</th>
                  <th className="p-3 font-semibold border-b">Tickers Traded & Details</th>
                  <th className="p-3 font-semibold border-b text-right">Dow Jones 30</th>
                  <th className="p-3 font-semibold border-b text-right">S&P 500</th>
                  <th className="p-3 font-semibold border-b text-right">Nasdaq 100</th>
                  <th className="p-3 font-semibold border-b text-right">Daily Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtest6Result.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border bg-card/50 flex flex-col gap-0.5 shadow-xs"
                          >
                            <span className="font-bold text-primary">{t.ticker}</span>
                            <span className="text-[10px] text-muted-foreground">
                              Buy: ${t.buy_price.toFixed(2)} | Sell: ${t.sell_price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Shares: {t.shares.toFixed(2)}
                            </span>
                            <span className={`font-semibold font-mono ${t.profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                              {t.profit >= 0 ? "+" : ""}${t.profit.toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {day.tickers.length === 0 && (
                          <span className="text-xs text-muted-foreground italic">No tickers matched screens on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${day.dow_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.dow_return >= 0 ? "+" : ""}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.sp_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.sp_return >= 0 ? "+" : ""}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${day.nasdaq_return >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.nasdaq_return >= 0 ? "+" : ""}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${day.daily_profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {day.daily_profit >= 0 ? "+" : ""}${day.daily_profit.toFixed(2)} ({day.daily_profit >= 0 ? "+" : ""}{((day.daily_profit / 10000.0) * 100.0).toFixed(2)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtestOptionsError && (
        <div className="bg-amber-500/10 text-amber-400 border border-amber-500/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtestOptionsError}</div>
        </div>
      )}

      {showOptionsLedger && backtestOptionsResult && (
        <div className="p-5 rounded-xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-amber-500/20">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2 text-amber-400">
                <Check className="w-5 h-5 text-amber-400" />
                Options Backtest Ledger — ATM Weekly Calls
              </h3>
              <p className="text-xs text-muted-foreground">
                Black-Scholes synthetic pricing. Same Strategy 1 screening (5 filters). $2,000/position. Exit mode:{" "}
                <span className="font-bold text-amber-500">
                  {backtestOptionsResult.exit_mode === 'expiry' ? 'Hold to weekly expiry (intrinsic value at T+7)' : `${backtestOptionsResult.mode_label || 'Intraday'} 11:00 AM (BS re-priced)`}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveOptionsBacktestCsv}
                disabled={csvSavingOptions}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${
                  csvSaveSuccessOptions
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-amber-500 hover:bg-amber-600 text-white'
                }`}
              >
                {csvSavingOptions && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccessOptions ? 'Saved!' : 'Save to Backtest_Ledger_Options.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowOptionsLedger(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto rounded-lg border border-amber-500/20">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-amber-500/10 sticky top-0 z-10 text-xs uppercase text-amber-400/80">
                <tr>
                  <th className="p-3 font-semibold border-b border-amber-500/20">Screen Date</th>
                  <th className="p-3 font-semibold border-b border-amber-500/20">Entry Date</th>
                  <th className="p-3 font-semibold border-b border-amber-500/20">Exit Date</th>
                  <th className="p-3 font-semibold border-b border-amber-500/20">Options Traded</th>
                  <th className="p-3 font-semibold border-b border-amber-500/20 text-right">Dow</th>
                  <th className="p-3 font-semibold border-b border-amber-500/20 text-right">S&P</th>
                  <th className="p-3 font-semibold border-b border-amber-500/20 text-right">Nasdaq</th>
                  <th className="p-3 font-semibold border-b border-amber-500/20 text-right">Daily P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtestOptionsResult.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-amber-500/5 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers && day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border border-amber-500/20 bg-amber-500/5 flex flex-col gap-0.5 shadow-xs min-w-[120px]"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-amber-400">{t.ticker}</span>
                              <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1 py-0.5 rounded font-mono">
                                ${t.strike} C
                              </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Exp: {t.expiry_date}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Prem: ${t.entry_premium.toFixed(2)} → ${t.exit_premium.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {t.contracts}x contracts · IV: {(t.iv_used * 100).toFixed(0)}%
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Stock: {t.underlying_pct_change >= 0 ? '+' : ''}{t.underlying_pct_change.toFixed(2)}%
                            </span>
                            <span className={`font-semibold font-mono text-xs ${
                              t.profit >= 0 ? 'text-amber-400' : 'text-red-500'
                            }`}>
                              {t.profit >= 0 ? '+' : ''}${t.profit.toFixed(2)}
                              {' '}({t.leverage_multiple >= 0 ? '+' : ''}{(t.leverage_multiple * 100).toFixed(1)}%)
                            </span>
                          </div>
                        ))}
                        {(!day.tickers || day.tickers.length === 0) && (
                          <span className="text-xs text-muted-foreground italic">No options traded on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.dow_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.dow_return >= 0 ? '+' : ''}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.sp_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.sp_return >= 0 ? '+' : ''}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.nasdaq_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.nasdaq_return >= 0 ? '+' : ''}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${
                      day.daily_profit >= 0 ? 'text-amber-400' : 'text-red-500'
                    }`}>
                      {day.daily_profit >= 0 ? '+' : ''}${day.daily_profit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtestTrendOptionsError && (
        <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtestTrendOptionsError}</div>
        </div>
      )}

      {showTrendOptionsLedger && backtestTrendOptionsResult && (
        <div className="p-5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-emerald-500/20">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2 text-emerald-400">
                <Check className="w-5 h-5 text-emerald-400" />
                Trend-Filtered Call Options Ledger — 1-Month Expiry (1-Week Hold)
              </h3>
              <p className="text-xs text-muted-foreground">
                Black-Scholes pricing. Tickers filtered by Trend (Slope % / Std %), Volume, RSI, MACD. Ranked by Trend Score. $2,000/position. Exits 1 week later with 23 days to expiry.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveTrendOptionsBacktestCsv}
                disabled={csvSavingTrendOptions}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${
                  csvSaveSuccessTrendOptions
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                {csvSavingTrendOptions && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccessTrendOptions ? 'Saved!' : 'Save to Backtest_Ledger_Options_Trend.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowTrendOptionsLedger(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto rounded-lg border border-emerald-500/20">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-emerald-500/10 sticky top-0 z-10 text-xs uppercase text-emerald-400/80">
                <tr>
                  <th className="p-3 font-semibold border-b border-emerald-500/20">Screen Date</th>
                  <th className="p-3 font-semibold border-b border-emerald-500/20">Entry Date</th>
                  <th className="p-3 font-semibold border-b border-emerald-500/20">Exit Date</th>
                  <th className="p-3 font-semibold border-b border-emerald-500/20">Options Traded & Trend Details</th>
                  <th className="p-3 font-semibold border-b border-emerald-500/20 text-right">Dow</th>
                  <th className="p-3 font-semibold border-b border-emerald-500/20 text-right">S&P</th>
                  <th className="p-3 font-semibold border-b border-emerald-500/20 text-right">Nasdaq</th>
                  <th className="p-3 font-semibold border-b border-emerald-500/20 text-right">Daily P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtestTrendOptionsResult.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-emerald-500/5 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers && day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border border-emerald-500/20 bg-emerald-500/5 flex flex-col gap-0.5 shadow-xs min-w-[130px]"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-emerald-400">{t.ticker}</span>
                              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1 py-0.5 rounded font-mono">
                                ${t.strike} C
                              </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Trend Score: +{t.trend_score.toFixed(2)} (Slope: +{t.slope_pct.toFixed(2)}%, Std: {t.std_pct.toFixed(2)}%)
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Exp: {t.expiry_date}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Prem: ${t.entry_premium.toFixed(2)} → ${t.exit_premium.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {t.contracts}x contracts · IV: {(t.iv_used * 100).toFixed(0)}%
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Stock: {t.underlying_pct_change >= 0 ? '+' : ''}{t.underlying_pct_change.toFixed(2)}%
                            </span>
                            <span className={`font-semibold font-mono text-xs ${
                              t.profit >= 0 ? 'text-emerald-400' : 'text-red-500'
                            }`}>
                              {t.profit >= 0 ? '+' : ''}${t.profit.toFixed(2)}
                              {' '}({t.leverage_multiple >= 0 ? '+' : ''}{(t.leverage_multiple * 100).toFixed(1)}%)
                            </span>
                          </div>
                        ))}
                        {(!day.tickers || day.tickers.length === 0) && (
                          <span className="text-xs text-muted-foreground italic">No options traded on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.dow_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.dow_return >= 0 ? '+' : ''}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.sp_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.sp_return >= 0 ? '+' : ''}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.nasdaq_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.nasdaq_return >= 0 ? '+' : ''}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${
                      day.daily_profit >= 0 ? 'text-emerald-400' : 'text-red-500'
                    }`}>
                      {day.daily_profit >= 0 ? '+' : ''}${day.daily_profit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtestSlopeOptionsError && (
        <div className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtestSlopeOptionsError}</div>
        </div>
      )}

      {showSlopeOptionsLedger && backtestSlopeOptionsResult && (
        <div className="p-5 rounded-xl border border-cyan-500/20 bg-cyan-500/5 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-cyan-500/20">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2 text-cyan-400">
                <Check className="w-5 h-5 text-cyan-400" />
                Slope % Filtered Call Options Ledger — 1-Month Expiry (1-Week Hold, {slopeMatrixPeriod.toUpperCase()} Matrix Window)
              </h3>
              <p className="text-xs text-muted-foreground">
                Black-Scholes pricing. Tickers filtered by Slope %, Volume, RSI, MACD. Ranked by Slope % descending. $2,000/position. Exits 1 week later with 23 days to expiry.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveSlopeOptionsBacktestCsv}
                disabled={csvSavingSlopeOptions}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${
                  csvSaveSuccessSlopeOptions
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-cyan-600 hover:bg-cyan-700 text-white'
                }`}
              >
                {csvSavingSlopeOptions && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccessSlopeOptions ? 'Saved!' : 'Save to Backtest_Ledger_Options_Slope.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowSlopeOptionsLedger(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto rounded-lg border border-cyan-500/20">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-cyan-500/10 sticky top-0 z-10 text-xs uppercase text-cyan-400/80">
                <tr>
                  <th className="p-3 font-semibold border-b border-cyan-500/20">Screen Date</th>
                  <th className="p-3 font-semibold border-b border-cyan-500/20">Entry Date</th>
                  <th className="p-3 font-semibold border-b border-cyan-500/20">Exit Date</th>
                  <th className="p-3 font-semibold border-b border-cyan-500/20">Options Traded & Slope % Details</th>
                  <th className="p-3 font-semibold border-b border-cyan-500/20 text-right">Dow</th>
                  <th className="p-3 font-semibold border-b border-cyan-500/20 text-right">S&P</th>
                  <th className="p-3 font-semibold border-b border-cyan-500/20 text-right">Nasdaq</th>
                  <th className="p-3 font-semibold border-b border-cyan-500/20 text-right">Daily P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtestSlopeOptionsResult.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-cyan-500/5 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers && day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border border-cyan-500/20 bg-cyan-500/5 flex flex-col gap-0.5 shadow-xs min-w-[130px]"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-cyan-400">{t.ticker}</span>
                              <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-1 py-0.5 rounded font-mono">
                                ${t.strike} C
                              </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Slope %: +{t.slope_pct.toFixed(2)}% (Std %: {t.std_pct.toFixed(2)}%, Trend: +{t.trend_score.toFixed(2)})
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Exp: {t.expiry_date}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Prem: ${t.entry_premium.toFixed(2)} → ${t.exit_premium.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {t.contracts}x contracts · IV: {(t.iv_used * 100).toFixed(0)}%
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Stock: {t.underlying_pct_change >= 0 ? '+' : ''}{t.underlying_pct_change.toFixed(2)}%
                            </span>
                            <span className={`font-semibold font-mono text-xs ${
                              t.profit >= 0 ? 'text-cyan-400' : 'text-red-500'
                            }`}>
                              {t.profit >= 0 ? '+' : ''}${t.profit.toFixed(2)}
                              {' '}({t.leverage_multiple >= 0 ? '+' : ''}{(t.leverage_multiple * 100).toFixed(1)}%)
                            </span>
                          </div>
                        ))}
                        {(!day.tickers || day.tickers.length === 0) && (
                          <span className="text-xs text-muted-foreground italic">No options traded on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.dow_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.dow_return >= 0 ? '+' : ''}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.sp_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.sp_return >= 0 ? '+' : ''}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.nasdaq_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.nasdaq_return >= 0 ? '+' : ''}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${
                      day.daily_profit >= 0 ? 'text-cyan-400' : 'text-red-500'
                    }`}>
                      {day.daily_profit >= 0 ? '+' : ''}${day.daily_profit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtestSlope2DayOptionsError && (
        <div className="bg-teal-500/10 text-teal-400 border border-teal-500/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtestSlope2DayOptionsError}</div>
        </div>
      )}

      {showSlope2DayOptionsLedger && backtestSlope2DayOptionsResult && (
        <div className="p-5 rounded-xl border border-teal-500/20 bg-teal-500/5 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-teal-500/20">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2 text-teal-400">
                <Check className="w-5 h-5 text-teal-400" />
                Slope % Filtered Call Options Ledger — 1-Month Expiry (2-Day Hold, {slope2DayMatrixPeriod.toUpperCase()} Matrix Window)
              </h3>
              <p className="text-xs text-muted-foreground">
                Black-Scholes pricing. Tickers filtered by Slope %, Volume, RSI, MACD. Ranked by Slope % descending. $2,000/position. Exits 2 days later with 28 days to expiry.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveSlope2DayOptionsBacktestCsv}
                disabled={csvSavingSlope2DayOptions}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${
                  csvSaveSuccessSlope2DayOptions
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-teal-600 hover:bg-teal-700 text-white'
                }`}
              >
                {csvSavingSlope2DayOptions && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccessSlope2DayOptions ? 'Saved!' : 'Save to Backtest_Ledger_Options_Slope_2Day.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowSlope2DayOptionsLedger(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto rounded-lg border border-teal-500/20">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-teal-500/10 sticky top-0 z-10 text-xs uppercase text-teal-400/80">
                <tr>
                  <th className="p-3 font-semibold border-b border-teal-500/20">Screen Date</th>
                  <th className="p-3 font-semibold border-b border-teal-500/20">Entry Date</th>
                  <th className="p-3 font-semibold border-b border-teal-500/20">Exit Date</th>
                  <th className="p-3 font-semibold border-b border-teal-500/20">Options Traded & Slope % Details</th>
                  <th className="p-3 font-semibold border-b border-teal-500/20 text-right">Dow</th>
                  <th className="p-3 font-semibold border-b border-teal-500/20 text-right">S&P</th>
                  <th className="p-3 font-semibold border-b border-teal-500/20 text-right">Nasdaq</th>
                  <th className="p-3 font-semibold border-b border-teal-500/20 text-right">Daily P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtestSlope2DayOptionsResult.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-teal-500/5 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers && day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border border-teal-500/20 bg-teal-500/5 flex flex-col gap-0.5 shadow-xs min-w-[130px]"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-teal-400">{t.ticker}</span>
                              <span className="text-[10px] bg-teal-500/20 text-teal-400 px-1 py-0.5 rounded font-mono">
                                ${t.strike} C
                              </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Slope %: +{t.slope_pct.toFixed(2)}% (Std %: {t.std_pct.toFixed(2)}%, Trend: +{t.trend_score.toFixed(2)})
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Exp: {t.expiry_date}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Prem: ${t.entry_premium.toFixed(2)} → ${t.exit_premium.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {t.contracts}x contracts · IV: {(t.iv_used * 100).toFixed(0)}%
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Stock: {t.underlying_pct_change >= 0 ? '+' : ''}{t.underlying_pct_change.toFixed(2)}%
                            </span>
                            <span className={`font-semibold font-mono text-xs ${
                              t.profit >= 0 ? 'text-teal-400' : 'text-red-500'
                            }`}>
                              {t.profit >= 0 ? '+' : ''}${t.profit.toFixed(2)}
                              {' '}({t.leverage_multiple >= 0 ? '+' : ''}{(t.leverage_multiple * 100).toFixed(1)}%)
                            </span>
                          </div>
                        ))}
                        {(!day.tickers || day.tickers.length === 0) && (
                          <span className="text-xs text-muted-foreground italic">No options traded on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.dow_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.dow_return >= 0 ? '+' : ''}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.sp_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.sp_return >= 0 ? '+' : ''}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.nasdaq_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.nasdaq_return >= 0 ? '+' : ''}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${
                      day.daily_profit >= 0 ? 'text-teal-400' : 'text-red-500'
                    }`}>
                      {day.daily_profit >= 0 ? '+' : ''}${day.daily_profit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {backtestTopTickersOptionsError && (
        <div className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 p-4 rounded-lg flex items-start gap-3 mt-4">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{backtestTopTickersOptionsError}</div>
        </div>
      )}

      {showTopTickersOptionsLedger && backtestTopTickersOptionsResult && (
        <div className="p-5 rounded-xl border border-indigo-500/20 bg-indigo-500/5 backdrop-blur-md shadow-sm space-y-4 mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 border-indigo-500/20">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2 text-indigo-400">
                <Check className="w-5 h-5 text-indigo-400" />
                Top Tickers 5-Point Screener Call Options Ledger — 30-Day Expiry (1-Wk Hold)
              </h3>
              <p className="text-xs text-muted-foreground">
                Black-Scholes pricing. Tickers filtered by 5-Point Top Tickers Buy Screener. Ranked by 1-Wk Willy Backtest value. $2,000/position (max $10,000 daily budget). Liquidated at 11:00 AM on T+5.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={saveTopTickersOptionsBacktestCsv}
                disabled={csvSavingTopTickersOptions}
                size="sm"
                className={`font-bold rounded-md shadow-sm transition-all duration-300 ${
                  csvSaveSuccessTopTickersOptions
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {csvSavingTopTickersOptions && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {csvSaveSuccessTopTickersOptions ? 'Saved!' : 'Save to Backtest_Ledger_TopTickers_Options.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowTopTickersOptionsLedger(false)}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto rounded-lg border border-indigo-500/20">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-indigo-500/10 sticky top-0 z-10 text-xs uppercase text-indigo-400/80">
                <tr>
                  <th className="p-3 font-semibold border-b border-indigo-500/20">Screen Date</th>
                  <th className="p-3 font-semibold border-b border-indigo-500/20">Entry Date</th>
                  <th className="p-3 font-semibold border-b border-indigo-500/20">Exit Date</th>
                  <th className="p-3 font-semibold border-b border-indigo-500/20">Options Traded & 1-Wk Willy Value</th>
                  <th className="p-3 font-semibold border-b border-indigo-500/20 text-right">Dow</th>
                  <th className="p-3 font-semibold border-b border-indigo-500/20 text-right">S&P</th>
                  <th className="p-3 font-semibold border-b border-indigo-500/20 text-right">Nasdaq</th>
                  <th className="p-3 font-semibold border-b border-indigo-500/20 text-right">Daily P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {backtestTopTickersOptionsResult.trades.map((day: any, dIdx: number) => (
                  <tr key={dIdx} className="hover:bg-indigo-500/5 transition-colors">
                    <td className="p-3 font-medium font-mono">{day.screen_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.buy_date}</td>
                    <td className="p-3 font-mono text-muted-foreground">{day.sell_date}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {day.tickers && day.tickers.map((t: any, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="text-xs p-2 rounded-md border border-indigo-500/20 bg-indigo-500/5 flex flex-col gap-0.5 shadow-xs min-w-[130px]"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-indigo-400">{t.ticker}</span>
                              <span className="text-[10px] bg-indigo-500/20 text-indigo-400 px-1 py-0.5 rounded font-mono">
                                ${t.strike} C
                              </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              1-Wk Willy Val: ${t.strategy_value.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Exp: {t.expiry_date}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Prem: ${t.entry_premium.toFixed(2)} → ${t.exit_premium.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {t.contracts}x contracts · IV: {(t.iv_used * 100).toFixed(0)}%
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Stock: {t.underlying_pct_change >= 0 ? '+' : ''}{t.underlying_pct_change.toFixed(2)}%
                            </span>
                            <span className={`font-semibold font-mono text-xs ${
                              t.profit >= 0 ? 'text-indigo-400' : 'text-red-500'
                            }`}>
                              {t.profit >= 0 ? '+' : ''}${t.profit.toFixed(2)}
                              {' '}({t.leverage_multiple >= 0 ? '+' : ''}{(t.leverage_multiple * 100).toFixed(1)}%)
                            </span>
                          </div>
                        ))}
                        {(!day.tickers || day.tickers.length === 0) && (
                          <span className="text-xs text-muted-foreground italic">No options traded on this day</span>
                        )}
                      </div>
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.dow_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.dow_return >= 0 ? '+' : ''}{day.dow_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.sp_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.sp_return >= 0 ? '+' : ''}{day.sp_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      day.nasdaq_return >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {day.nasdaq_return >= 0 ? '+' : ''}{day.nasdaq_return.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${
                      day.daily_profit >= 0 ? 'text-indigo-400' : 'text-red-500'
                    }`}>
                      {day.daily_profit >= 0 ? '+' : ''}${day.daily_profit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


      {screenRun && (() => {
        const activeStrat = buyScreenStrategies.find(s => s.id === lastRunBuyStrategyId);
        return (
        <div className="p-5 rounded-xl border bg-card/60 backdrop-blur-md shadow-sm space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                Buy Screen Results — {activeStrat?.name || 'Strategy 001'}
              </h3>
              <p className="text-xs text-muted-foreground">
                Screened {indexTickers.length} tickers using {activeStrat?.label || 'Strategy 001'}: {activeStrat?.filters ? activeStrat.filters.join(', ') : activeStrat?.description}. Ranked by {(lastRunBuyStrategyId === 'strategy_005' || lastRunBuyStrategyId === 'strategy_006') ? '1-Day' : '1-Week'} Strategy Value descending.
              </p>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Button
                onClick={saveScreenedTickers}
                disabled={screenedTickers.length === 0 || screenSaveStatus === 'saving'}
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white font-bold rounded-md shadow-sm"
              >
                {screenSaveStatus === 'saving' && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {screenSaveStatus === 'saved' ? 'Saved successfully!' : 'Save to Top_Tickers_to_buy.csv'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setScreenRun(false);
                  setScreenSaveStatus('idle');
                }}
                size="sm"
                className="rounded-md"
              >
                Dismiss
              </Button>
            </div>
          </div>

          {screenedTickers.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {screenedTickers.map((ticker, idx) => (
                <span
                  key={ticker}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
                    idx < 5
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      : 'bg-green-500/10 text-green-500 border-green-500/20'
                  }`}
                >
                  {idx < 5 ? `#${idx + 1} ` : ''}{ticker}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic pt-1">
              No tickers matched all {activeStrat?.name || 'selected strategy'} criteria.
            </p>
          )}

          {screenSaveStatus === 'saved' && (
            <div className="text-xs font-semibold text-green-500 flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 p-2.5 rounded-lg w-fit">
              <Check className="w-4 h-4" />
              Saved to Top_Tickers_to_buy.csv & dispatched email notification!
            </div>
          )}
        </div>
        );
      })()}

      {error && (
        <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-lg flex items-start gap-3">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {/* Loading Progress State */}
      {(loadingTickers || loadingAnalysis) && (
        <div className="flex flex-col items-center justify-center p-12 border border-dashed rounded-xl bg-card/25 backdrop-blur-sm space-y-4 min-h-[400px]">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <div className="text-center space-y-1">
            <h3 className="font-semibold text-lg">
              Analyzing Combined Indexes ({activeIndexNames})...
            </h3>
            <p className="text-sm text-muted-foreground">
              Processed {progress.current} of {progress.total} tickers
            </p>
          </div>
          <div className="w-64 bg-muted h-2 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300 ease-out"
              style={{ width: `${progress.total > 0 ? (progress.current / progress.total) * 100 : 0}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground max-w-sm text-center">
            Stocks are analyzed in consecutive batch chunks to prevent server timeouts. Existing cache is automatically reused.
          </span>
        </div>
      )}

      {/* Comparison Grid */}
      {!loadingTickers && !loadingAnalysis && Object.keys(filteredData).length > 0 && (
        <div className="h-[calc(100vh-250px)] min-h-[950px]">
          <ComparisonTable analysisData={filteredData} />
        </div>
      )}

      {!loadingTickers && !loadingAnalysis && Object.keys(filteredData).length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 border border-dashed rounded-xl bg-card/25 backdrop-blur-sm min-h-[300px] text-muted-foreground">
          No tickers available to display. Please select at least one index above.
        </div>
      )}
    </div>
  );
}
