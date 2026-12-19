"""
Backtester Agent
Automates daily stock screening and 1-week systematic backtesting on the major indices (Dow 30, Nasdaq 100, S&P 500).
Generates actionable stock and options execution signals for the Broker Agent.
"""

import csv
import datetime
import logging
import math
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any, Dict, List, Optional, Tuple

import pandas as pd
import numpy as np

# Adjust path for backend modules
BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.dirname(BACKEND_DIR)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from services.backtester import (
    load_universe_tickers,
    get_backtest_data,
    run_willy_backtest_py,
    get_atm_strike,
    black_scholes_call,
    calc_historical_volatility
)

logger = logging.getLogger("BacktesterAgent")

DEFAULT_STRATEGY_ID = "strategy_001"

AFTERNOON_BUY_STRATEGIES: List[Dict[str, Any]] = [
    {
        "id": "strategy_001",
        "name": "Strategy 001",
        "subtitle": "1-Week Momentum Screener (5 Filters)",
        "label": "Strategy 001 — 1-Week Momentum Screener (5 Filters)",
        "description": (
            "Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 5 quantitative momentum filters: "
            "Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, "
            "MACD Histogram in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70). "
            "Ranks qualified stocks by 1-Week Strategy Value descending and selects the Top 5 candidates."
        ),
        "filters": [
            "Willy Market = Bull (Close > Willy VWAP)",
            "1-Week Strategy Value > $10,000",
            "MACD Histogram in (-0.5, 0.5)",
            "MACD Slope > 0",
            "RSI(14) in (30, 70)",
        ],
    },
    {
        "id": "strategy_002",
        "name": "Strategy 002",
        "subtitle": "1-Week Momentum + VWAP Band & Hold Rec (7 Filters)",
        "label": "Strategy 002 — 1-Week Momentum + VWAP Band & Hold Rec (7 Filters)",
        "description": (
            "Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 7 quantitative momentum filters: "
            "Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, "
            "Price/Willy VWAP in (1.00, 1.02), Rec = Hold, "
            "MACD Histogram in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70). "
            "Ranks qualified stocks by 1-Week Strategy Value descending and selects the Top 5 candidates."
        ),
        "filters": [
            "Willy Market = Bull (Close > Willy VWAP)",
            "1-Week Strategy Value > $10,000",
            "Price / Willy VWAP in (1.00, 1.02)",
            "Rec = Hold (Close > Willy VWAP & Close Slope > 0)",
            "MACD Histogram in (-0.5, 0.5)",
            "MACD Slope > 0",
            "RSI(14) in (30, 70)",
        ],
    },
    {
        "id": "strategy_003",
        "name": "Strategy 003",
        "subtitle": "1-Week Momentum + VWAP Band 1.00–1.04 & Hold Rec (7 Filters)",
        "label": "Strategy 003 — 1-Week Momentum + VWAP Band 1.00–1.04 & Hold Rec (7 Filters)",
        "description": (
            "Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 7 quantitative momentum filters: "
            "Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, "
            "Price/Willy VWAP in (1.00, 1.04), Rec = Hold, "
            "MACD Histogram in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70). "
            "Ranks qualified stocks by 1-Week Strategy Value descending and selects the Top 5 candidates."
        ),
        "filters": [
            "Willy Market = Bull (Close > Willy VWAP)",
            "1-Week Strategy Value > $10,000",
            "Price / Willy VWAP in (1.00, 1.04)",
            "Rec = Hold (Close > Willy VWAP & Close Slope > 0)",
            "MACD Histogram in (-0.5, 0.5)",
            "MACD Slope > 0",
            "RSI(14) in (30, 70)",
        ],
    },
    {
        "id": "strategy_004",
        "name": "Strategy 004",
        "subtitle": "1-Week Momentum + Dynamic VWAP ATR Band & Hold Rec (7 Filters)",
        "label": "Strategy 004 — 1-Week Momentum + Dynamic VWAP ATR Band & Hold Rec (7 Filters)",
        "description": (
            "Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 7 quantitative momentum filters: "
            "Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, "
            "Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR), Rec = Hold, "
            "MACD Histogram in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70). "
            "Ranks qualified stocks by 1-Week Strategy Value descending and selects the Top 5 candidates."
        ),
        "filters": [
            "Willy Market = Bull (Close > Willy VWAP)",
            "1-Week Strategy Value > $10,000",
            "Price / Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)",
            "Rec = Hold (Close > Willy VWAP & Close Slope > 0)",
            "MACD Histogram in (-0.5, 0.5)",
            "MACD Slope > 0",
            "RSI(14) in (30, 70)",
        ],
    },
    {
        "id": "strategy_005",
        "name": "Strategy 005",
        "subtitle": "1-Day Momentum + Strat Avg > 60 & Hold Rec (4 Filters)",
        "label": "Strategy 005 — 1-Day Momentum + Strat Avg > 60 & Hold Rec (4 Filters)",
        "description": (
            "Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 4 quantitative momentum filters: "
            "Willy Market Bull (Close > Willy VWAP), 1-day Strategy Value > $10,000, "
            "Strat Avg > 60, and Rec = Hold (Close > Willy VWAP & Close Slope > 0). "
            "Ranks qualified stocks by 1-day Strategy Value descending and selects the Top 5 candidates."
        ),
        "filters": [
            "Willy Market = Bull (Close > Willy VWAP)",
            "1-day Strategy Value > $10,000",
            "Strat Avg > 60",
            "Rec = Hold (Close > Willy VWAP & Close Slope > 0)",
        ],
    },
    {
        "id": "strategy_006",
        "name": "Strategy 006",
        "subtitle": "1-Day Momentum + Strat Avg > 60 + Dynamic VWAP ATR Band & Hold Rec (5 Filters)",
        "label": "Strategy 006 — 1-Day Momentum + Strat Avg > 60 + Dynamic VWAP ATR Band & Hold Rec (5 Filters)",
        "description": (
            "Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 5 quantitative momentum filters: "
            "Willy Market Bull (Close > Willy VWAP), 1-day Strategy Value > $10,000, "
            "Strat Avg > 60, Rec = Hold (Close > Willy VWAP & Close Slope > 0), and "
            "Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR). "
            "Ranks qualified stocks by 1-day Strategy Value descending and selects the Top 5 candidates."
        ),
        "filters": [
            "Willy Market = Bull (Close > Willy VWAP)",
            "1-day Strategy Value > $10,000",
            "Strat Avg > 60",
            "Rec = Hold (Close > Willy VWAP & Close Slope > 0)",
            "Price / Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)",
        ],
    },
]

_STRAT_AVG_CACHE: Dict[str, Tuple[float, float]] = {}
_STRAT_AVG_TTL_SECONDS = 3600


def _compute_strat_avg(ticker: str) -> Optional[float]:
    """
    Computes the 10-strategy average match percentage (Strat Avg) matching ComparisonTable.tsx:
    WillyAlgo Indicator, CAN SLIM, FCF Yield, GARP, Low-Vol/Quality, Pure Growth/Value,
    Fundamental/Technical, Sentiment/Quant, Earnings Momentum, and Dividend Value.
    Results are cached in-memory for 1 hour.
    """
    now = time.time()
    cached = _STRAT_AVG_CACHE.get(ticker)
    if cached is not None and (now - cached[0]) < _STRAT_AVG_TTL_SECONDS:
        return cached[1]

    try:
        from services.finance_client import fetch_ticker_data
        from strategies.can_slim import evaluate_can_slim
        from strategies.fcf_yield import evaluate_fcf_yield
        from strategies.garp import evaluate_garp
        from strategies.low_vol_quality import evaluate_low_vol
        from strategies.pure_growth import evaluate_pure_growth
        from strategies.fundamental_technical import evaluate_fund_tech
        from strategies.sentiment_quant import evaluate_sentiment
        from strategies.earnings_momentum import evaluate_earnings_mom
        from strategies.dividend_aristocrat import evaluate_dividend
        from strategies.willy_algo import evaluate_willy_algo

        data = fetch_ticker_data(ticker)
        evaluators = [
            evaluate_willy_algo,
            evaluate_can_slim,
            evaluate_fcf_yield,
            evaluate_garp,
            evaluate_low_vol,
            evaluate_pure_growth,
            evaluate_fund_tech,
            evaluate_sentiment,
            evaluate_earnings_mom,
            evaluate_dividend,
        ]
        scores = [float(fn(data).match_percentage) for fn in evaluators]
        avg_score = round(sum(scores) / len(scores), 1) if scores else 0.0
        _STRAT_AVG_CACHE[ticker] = (now, avg_score)
        return avg_score
    except Exception as e:
        logger.debug(f"[BacktesterAgent] Failed to compute Strat Avg for {ticker}: {e}")
        return None


def get_available_strategies() -> List[Dict[str, Any]]:
    """Returns metadata for all registered Afternoon Buy strategies."""
    return [dict(s) for s in AFTERNOON_BUY_STRATEGIES]


def get_strategy_meta(strategy_id: str) -> Dict[str, Any]:
    """Looks up strategy metadata by ID, raising ValueError if unknown."""
    for s in AFTERNOON_BUY_STRATEGIES:
        if s["id"] == strategy_id:
            return dict(s)
    valid_ids = [s["id"] for s in AFTERNOON_BUY_STRATEGIES]
    raise ValueError(f"Unknown strategy_id '{strategy_id}'. Valid strategies: {valid_ids}")


class BacktesterAgent:
    """Specialized AI Agent that systematically screens and backtests market universe daily."""

    def __init__(self, name: str = "Backtester Agent"):
        self.name = name
        self.trigger_schedule = "14:00 EST (Every Trading Day)"
        logger.info(f"{self.name} initialized. Trigger schedule: {self.trigger_schedule}")

    def run_daily_analysis(self, strategy_id: str = DEFAULT_STRATEGY_ID) -> Dict[str, Any]:
        """
        Dispatches daily screening & backtesting for the requested Afternoon Buy strategy.
        Supports Strategy 001 (5 filters), Strategy 002 (7 filters, VWAP 1.00-1.02),
        Strategy 003 (7 filters, VWAP 1.00-1.04), and Strategy 004 (7 filters, VWAP 1.00 to 1.00+14d VWAP ATR).
        """
        meta = get_strategy_meta(strategy_id)
        if strategy_id == "strategy_001":
            return self._run_momentum_strategy(meta, vwap_band=None, require_hold_rec=False)
        if strategy_id == "strategy_002":
            return self._run_momentum_strategy(meta, vwap_band=(1.00, 1.02), require_hold_rec=True)
        if strategy_id == "strategy_003":
            return self._run_momentum_strategy(meta, vwap_band=(1.00, 1.04), require_hold_rec=True)
        if strategy_id == "strategy_004":
            return self._run_momentum_strategy(meta, vwap_band=None, require_hold_rec=True, use_dynamic_atr_band=True)
        if strategy_id == "strategy_005":
            return self._run_1d_strat_avg_strategy(meta, use_dynamic_atr_band=False)
        if strategy_id == "strategy_006":
            return self._run_1d_strat_avg_strategy(meta, use_dynamic_atr_band=True)
        raise ValueError(f"Strategy '{strategy_id}' is registered but not implemented yet.")

    def _run_1d_strat_avg_strategy(self, meta: Dict[str, Any], use_dynamic_atr_band: bool = False) -> Dict[str, Any]:
        """
        Executes Strategy 005 (4 filters) or Strategy 006 (5 filters, adding Dynamic 14-day VWAP ATR band)
        on Dow 30, Nasdaq 100, and S&P 500 constituents:
        1. Willy Market = Bull (Close > Willy VWAP)
        2. 1-day Strategy Value > $10,000
        3. Strat Avg > 60
        4. Rec = Hold (Close > Willy VWAP & Close Slope > 0)
        5. (Strategy 006) Price / Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)
        Ranks qualified stocks by 1-day Strategy Value descending and selects the Top 5 candidates.
        """
        start_time = datetime.datetime.now()
        logger.info(f"[{self.name}] Starting systematic {meta['label']} backtest analysis...")

        tickers = load_universe_tickers()
        indicators, daily_data, _data_30m = get_backtest_data(tickers)

        if not indicators or daily_data is None or daily_data.empty:
            logger.error(f"[{self.name}] Failed to retrieve market indicator dataset.")
            return {
                "success": False,
                "error": "Market data unavailable for backtest execution",
                "timestamp": start_time.strftime("%Y-%m-%d %H:%M:%S EST"),
            }

        all_dates = sorted(list(daily_data.index))
        if len(all_dates) < 2:
            return {"success": False, "error": "Insufficient market history"}

        latest_date = all_dates[-1]

        # Stage A: Fast in-memory screening (Filters 1, 2, 4)
        pre_candidates: List[Dict[str, Any]] = []
        for ticker in tickers:
            df = indicators.get(ticker)
            if df is None or latest_date not in df.index:
                continue

            row = df.loc[latest_date]
            close = float(row.get("Close", 0.0))
            willy_vwap = float(row.get("willy_vwap", 0.0))
            if any(pd.isna(x) or x <= 0 for x in [close, willy_vwap]):
                continue

            # Filter 1: Willy Market = Bull (Close > Willy VWAP)
            if close <= willy_vwap:
                continue

            # Filter 4: Rec = Hold (Close > Willy VWAP & Close Slope > 0)
            df_up_to_latest = df.loc[:latest_date]
            closes_up_to_latest = df_up_to_latest["Close"].dropna()
            if len(closes_up_to_latest) < 2:
                continue
            prev_close = float(closes_up_to_latest.iloc[-2])
            close_slope = close - prev_close
            rec = "Hold" if (close > willy_vwap and close_slope > 0) else "Sell"
            if rec != "Hold":
                continue

            # Filter 2: 1-day Strategy Value > $10,000 (last 2 trading days slice, matching ComparisonTable 1d)
            slice_1d = df_up_to_latest.iloc[-2:]
            strat_val_1d = float(run_willy_backtest_py(slice_1d, 10000.0))
            if strat_val_1d <= 10000.0:
                continue

            # Optional Filter 5 (Strategy 006): Price / Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)
            price_to_willy_vwap = close / willy_vwap
            if use_dynamic_atr_band:
                atr_14_raw = row.get("atr_14", np.nan)
                if pd.isna(atr_14_raw) or float(atr_14_raw) <= 0:
                    continue
                vwap_atr_upper_ratio = 1.00 + (float(atr_14_raw) / willy_vwap)
                if not (1.00 < price_to_willy_vwap < vwap_atr_upper_ratio):
                    continue

            pre_candidates.append({
                "ticker": ticker,
                "row": row,
                "close": close,
                "willy_vwap": willy_vwap,
                "price_to_willy_vwap": price_to_willy_vwap,
                "closes_up_to_latest": closes_up_to_latest,
                "strat_val_1d": strat_val_1d,
                "rec": rec,
            })

        logger.info(
            f"[{self.name}] {meta['name']} pre-screened {len(pre_candidates)}/{len(tickers)} tickers "
            f"(Bull + 1D Value > $10k + Rec=Hold{' + VWAP ATR Band' if use_dynamic_atr_band else ''}). Evaluating Strat Avg > 60..."
        )

        # Stage B: Parallel Strat Avg > 60 evaluation (Filter 3)
        strat_avg_map: Dict[str, Optional[float]] = {}
        if pre_candidates:
            with ThreadPoolExecutor(max_workers=10) as pool:
                future_map = {
                    pool.submit(_compute_strat_avg, c["ticker"]): c["ticker"]
                    for c in pre_candidates
                }
                for fut in as_completed(future_map):
                    sym = future_map[fut]
                    try:
                        strat_avg_map[sym] = fut.result()
                    except Exception:
                        strat_avg_map[sym] = None

        from trading import state
        sizing_mode = state.get_sizing_mode() if hasattr(state, "get_sizing_mode") else "INTEGER"

        screened_candidates: List[Dict[str, Any]] = []
        for c in pre_candidates:
            ticker = c["ticker"]
            strat_avg = strat_avg_map.get(ticker)
            if strat_avg is None or strat_avg <= 60.0:
                continue

            row = c["row"]
            close = c["close"]
            willy_vwap = c["willy_vwap"]
            strat_val_1d = c["strat_val_1d"]
            atr_14_raw = row.get("atr_14", np.nan)
            willy_vwap_atr_pct = (
                round((float(atr_14_raw) / willy_vwap) * 100.0, 2)
                if pd.notna(atr_14_raw) and float(atr_14_raw) > 0
                else None
            )
            macd_hist = float(row.get("macd_hist", 0.0)) if pd.notna(row.get("macd_hist", np.nan)) else 0.0
            macd_slope = float(row.get("macd_slope", 0.0)) if pd.notna(row.get("macd_slope", np.nan)) else 0.0
            rsi_14 = float(row.get("rsi_14", 0.0)) if pd.notna(row.get("rsi_14", np.nan)) else 0.0

            sigma = calc_historical_volatility(c["closes_up_to_latest"], window=30)
            strike = get_atm_strike(close)
            call_premium = black_scholes_call(
                S=close,
                K=strike,
                T_years=7.0 / 365.0,
                r=0.05,
                sigma=sigma,
            )
            contracts = max(1, int(2000.0 / (call_premium * 100.0))) if call_premium > 0 else 1

            if sizing_mode == "FRACTIONAL":
                suggested_shares = round(2000.0 / close, 6) if close > 0 else 0.0
                suggested_budget = 2000.0
            else:
                suggested_shares = max(1, int(2000.0 / close)) if close > 0 else 0
                suggested_budget = round(suggested_shares * close, 2)

            screened_candidates.append({
                "symbol": ticker,
                "strategy_value_1d": float(strat_val_1d),
                "strategy_value_1w": float(strat_val_1d),
                "strategy_return_pct": round(((strat_val_1d - 10000.0) / 10000.0) * 100.0, 2),
                "strat_avg": float(strat_avg),
                "current_price": round(close, 2),
                "willy_market": "Bull",
                "willy_vwap": round(willy_vwap, 2),
                "price_to_willy_vwap": round(c["price_to_willy_vwap"], 4),
                "willy_vwap_atr_pct": willy_vwap_atr_pct,
                "rec": c["rec"],
                "macd_hist": round(macd_hist, 3),
                "macd_slope": round(macd_slope, 4),
                "rsi_14": round(rsi_14, 1),
                "iv": round(sigma, 3),
                "stock_signal": {
                    "action": "BUY",
                    "target_price": round(close, 2),
                    "suggested_budget": suggested_budget,
                    "suggested_shares": suggested_shares,
                },
                "option_signal": {
                    "action": "BUY",
                    "option_type": "CALL",
                    "strike": float(strike),
                    "expiry_date": (latest_date.date() + datetime.timedelta(days=7)).strftime("%Y-%m-%d"),
                    "estimated_premium": round(call_premium, 2),
                    "contracts": contracts,
                    "estimated_position_cost": round(contracts * call_premium * 100.0, 2),
                },
            })

        # Rank qualified stocks by 1-day Strategy Value descending and select Top 5
        screened_candidates.sort(key=lambda x: x["strategy_value_1d"], reverse=True)
        top_recommendations = screened_candidates[:5]
        for idx, item in enumerate(top_recommendations, 1):
            item["rank"] = idx

        end_time = datetime.datetime.now()
        execution_duration_sec = round((end_time - start_time).total_seconds(), 2)

        result_payload = {
            "success": True,
            "agent_name": self.name,
            "timestamp": start_time.strftime("%Y-%m-%d %H:%M:%S EST"),
            "trigger_schedule": self.trigger_schedule,
            "universe_scanned": len(tickers),
            "strategy_id": meta["id"],
            "strategy_name": meta["name"],
            "strategy": meta["label"],
            "total_qualified": len(screened_candidates),
            "top_ranked_count": len(top_recommendations),
            "ranked_recommendations": top_recommendations,
            "execution_duration_sec": execution_duration_sec,
            "summary_signal": (
                f"[{meta['name']}] Identified {len(top_recommendations)} high-viability setups "
                f"from {len(tickers)} scanned index constituents."
            ),
        }

        logger.info(
            f"[{self.name}] Completed Strategy 005 analysis: {len(top_recommendations)} recommendations "
            f"generated in {execution_duration_sec}s"
        )
        return result_payload

    def _run_momentum_strategy(
        self,
        meta: Dict[str, Any],
        vwap_band: Optional[Tuple[float, float]] = None,
        require_hold_rec: bool = False,
        use_dynamic_atr_band: bool = False,
    ) -> Dict[str, Any]:
        """
        Executes 1-Week lookback momentum screening on Dow 30, Nasdaq 100, and S&P 500 constituents.
        - Strategy 001: 5 core filters
        - Strategy 002: 5 core filters + Price/Willy VWAP in (1.00, 1.02) + Rec = Hold
        - Strategy 003: 5 core filters + Price/Willy VWAP in (1.00, 1.04) + Rec = Hold
        - Strategy 004: 5 core filters + Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR) + Rec = Hold
        """
        start_time = datetime.datetime.now()
        logger.info(f"[{self.name}] Starting systematic {meta['label']} backtest analysis...")

        # 1. Load universe tickers
        tickers = load_universe_tickers()
        indicators, daily_data, data_30m = get_backtest_data(tickers)

        if not indicators or daily_data is None or daily_data.empty:
            logger.error(f"[{self.name}] Failed to retrieve market indicator dataset.")
            return {
                "success": False,
                "error": "Market data unavailable for backtest execution",
                "timestamp": start_time.strftime("%Y-%m-%d %H:%M:%S EST")
            }

        all_dates = sorted(list(daily_data.index))
        if len(all_dates) < 5:
            return {"success": False, "error": "Insufficient market history"}

        latest_date = all_dates[-1]
        one_week_start = latest_date - datetime.timedelta(days=7)

        screened_candidates = []

        # 2. Apply Strategy Criteria
        for ticker in tickers:
            df = indicators.get(ticker)
            if df is None or latest_date not in df.index:
                continue

            row = df.loc[latest_date]
            close = float(row.get('Close', 0.0))
            willy_vwap = float(row.get('willy_vwap', 0.0))
            macd_hist = float(row.get('macd_hist', 0.0))
            macd_slope = float(row.get('macd_slope', 0.0))
            rsi_14 = float(row.get('rsi_14', 0.0))

            if any(pd.isna(x) or x <= 0 for x in [close, willy_vwap]):
                continue
            if any(pd.isna(x) for x in [macd_hist, macd_slope, rsi_14]):
                continue

            # Compute Price / Willy VWAP ratio and Action Recommendation (Rec) matching ComparisonTable.tsx
            price_to_willy_vwap = close / willy_vwap
            closes_up_to_latest = df.loc[:latest_date, 'Close'].dropna()
            if len(closes_up_to_latest) >= 2:
                prev_close = float(closes_up_to_latest.iloc[-2])
                close_slope = close - prev_close
                rec = "Hold" if (close > willy_vwap and close_slope > 0) else "Sell"
            else:
                close_slope = None
                rec = "N/A"

            # Filter 1: Willy Market = Bull (Price > Willy VWAP)
            if close <= willy_vwap:
                continue

            # Filter 2: 1-Week Strategy Value > $10,000
            slice_df = df.loc[one_week_start:latest_date]
            strat_val_1w = run_willy_backtest_py(slice_df, 10000.0)
            if strat_val_1w <= 10000.0:
                continue

            # Optional Filter (Strategy 002 / 003): Price/Willy VWAP in (low, high)
            if vwap_band is not None and not (vwap_band[0] < price_to_willy_vwap < vwap_band[1]):
                continue

            # Optional Filter (Strategy 004): Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)
            atr_14_raw = row.get('atr_14', np.nan)
            willy_vwap_atr_pct = (
                round((float(atr_14_raw) / willy_vwap) * 100.0, 2)
                if pd.notna(atr_14_raw) and float(atr_14_raw) > 0
                else None
            )
            if use_dynamic_atr_band:
                if pd.isna(atr_14_raw) or float(atr_14_raw) <= 0:
                    continue
                vwap_atr_upper_ratio = 1.00 + (float(atr_14_raw) / willy_vwap)
                if not (1.00 < price_to_willy_vwap < vwap_atr_upper_ratio):
                    continue

            # Optional Filter (Strategy 002): Rec = Hold
            if require_hold_rec and rec != "Hold":
                continue

            # Filter 3/5: MACD Hist in (-0.5, 0.5)
            if macd_hist <= -0.5 or macd_hist >= 0.5:
                continue

            # Filter 4/6: MACD Slope > 0
            if macd_slope <= 0:
                continue

            # Filter 5/7: RSI 14 in (30, 70)
            if rsi_14 <= 30 or rsi_14 >= 70:
                continue

            # Compute Historical Volatility (30-day realized)
            closes_history = closes_up_to_latest
            sigma = calc_historical_volatility(closes_history, window=30)
            strike = get_atm_strike(close)

            # Sizing & Option signal estimation (Weekly option ~7 DTE)
            total_T_years = 7.0 / 365.0
            r_rate = 0.05
            call_premium = black_scholes_call(
                S=close,
                K=strike,
                T_years=total_T_years,
                r=r_rate,
                sigma=sigma
            )

            # Contract sizing for $2,000 position
            contracts = int(2000.0 / (call_premium * 100.0)) if call_premium > 0 else 1
            if contracts < 1:
                contracts = 1

            # Dynamically check active sizing mode ('INTEGER' [default] vs 'FRACTIONAL')
            from trading import state
            sizing_mode = state.get_sizing_mode() if hasattr(state, "get_sizing_mode") else "INTEGER"
            if sizing_mode == "FRACTIONAL":
                suggested_shares = round(2000.0 / close, 6) if close > 0 else 0.0
                suggested_budget = 2000.0
            else:
                suggested_shares = max(1, int(2000.0 / close)) if close > 0 else 0
                suggested_budget = round(suggested_shares * close, 2)

            screened_candidates.append({
                "symbol": ticker,
                "strategy_value_1w": float(strat_val_1w),
                "strategy_return_pct": round(((strat_val_1w - 10000.0) / 10000.0) * 100.0, 2),
                "current_price": round(close, 2),
                "willy_market": "Bull",
                "willy_vwap": round(willy_vwap, 2),
                "price_to_willy_vwap": round(price_to_willy_vwap, 4),
                "willy_vwap_atr_pct": willy_vwap_atr_pct,
                "rec": rec,
                "macd_hist": round(macd_hist, 3),
                "macd_slope": round(macd_slope, 4),
                "rsi_14": round(rsi_14, 1),
                "iv": round(sigma, 3),
                "stock_signal": {
                    "action": "BUY",
                    "target_price": round(close, 2),
                    "suggested_budget": suggested_budget,
                    "suggested_shares": suggested_shares
                },
                "option_signal": {
                    "action": "BUY",
                    "option_type": "CALL",
                    "strike": float(strike),
                    "expiry_date": (latest_date.date() + datetime.timedelta(days=7)).strftime("%Y-%m-%d"),
                    "estimated_premium": round(call_premium, 2),
                    "contracts": contracts,
                    "estimated_position_cost": round(contracts * call_premium * 100.0, 2)
                }
            })

        # 3. Rank candidates by 1-Week Strategy Value in descending order
        screened_candidates.sort(key=lambda x: x["strategy_value_1w"], reverse=True)
        top_recommendations = screened_candidates[:5]

        # Assign ranks
        for idx, item in enumerate(top_recommendations, 1):
            item["rank"] = idx

        end_time = datetime.datetime.now()
        execution_duration_sec = round((end_time - start_time).total_seconds(), 2)

        result_payload = {
            "success": True,
            "agent_name": self.name,
            "timestamp": start_time.strftime("%Y-%m-%d %H:%M:%S EST"),
            "trigger_schedule": self.trigger_schedule,
            "universe_scanned": len(tickers),
            "strategy_id": meta["id"],
            "strategy_name": meta["name"],
            "strategy": meta["label"],
            "total_qualified": len(screened_candidates),
            "top_ranked_count": len(top_recommendations),
            "ranked_recommendations": top_recommendations,
            "execution_duration_sec": execution_duration_sec,
            "summary_signal": f"[{meta['name']}] Identified {len(top_recommendations)} high-viability setups from {len(tickers)} scanned index constituents."
        }

        logger.info(f"[{self.name}] Completed analysis: {len(top_recommendations)} recommendations generated in {execution_duration_sec}s")
        return result_payload

if __name__ == "__main__":
    agent = BacktesterAgent()
    res = agent.run_daily_analysis()
    import json
    print(json.dumps(res, indent=2))
