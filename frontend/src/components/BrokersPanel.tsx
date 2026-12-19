import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Lock, RefreshCcw, Unlock, Database, DollarSign, Briefcase, 
  TrendingUp, Cpu, Sliders, Play, Pause, PlayCircle, Shield, 
  ArrowUpRight, Landmark, Badge, CheckCircle2, AlertTriangle, ToggleLeft,
  Bot, Sparkles, Clock, ArrowRight, FileSpreadsheet, Layers, Activity, Check, Loader2, Zap, RotateCcw,
  Eye, AlertCircle, XCircle, X, Scale, Download
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import { logger } from '@/lib/logger';
import { IBOrder } from '@/lib/types';

// Custom Robinhood interfaces
interface RHConfig {
  is_connected: boolean;
  mcp_url: string;
  environment: string;
  trading_mode?: string;
  is_simulated: boolean;
  daily_spend_limit: number;
  today_spend_total: number;
  remaining_daily_budget: number;
  position_cap_pct: number;
  emergency_kill_switch: boolean;
  circuit_breaker?: {
    open: boolean;
    consecutive_failures: number;
    reason?: string | null;
  };
  require_hitl: boolean;
  paused: boolean;
  budget_limit: number;
  account_id: string;
  api_key_configured: boolean;
  api_key_status?: {
    valid: boolean;
    mode: string;
    message: string;
    account: string;
    api_key_masked?: string;
  };
  market_status?: {
    now_et: string;
    is_trading_day: boolean;
    session_open: string | null;
    session_close: string | null;
    market_open: boolean;
    broker_rest_window: boolean;
    calendar_source: string;
  };
}

interface RHData {
  error?: string;
  unrealized_pnl: number;
  realized_pnl: number;
  buying_power: number;
  cash_available: number;
  invested_capital: number;
  total_equity: number;
  holdings: Array<{
    symbol: string;
    total_quantity: number;
    avg_buy_price: number;
    current_price: number;
    total_value: number;
    unrealized_pnl: number;
  }>;
  option_positions?: Array<{
    position_id: string;
    symbol: string;
    option_type: string;
    strike: number;
    expiry_date: string;
    contracts: number;
    entry_premium: number;
    current_premium: number;
    market_value: number;
    cost_basis: number;
    unrealized_pnl: number;
    unrealized_pnl_pct: number;
  }>;
  queued_orders?: Array<{
    order_id: string;
    symbol: string;
    ticker?: string;
    action: string;
    side?: string;
    quantity: number;
    total_quantity?: number;
    price: number;
    status: string;
    timestamp: string;
    created_at?: string;
  }>;
  orders?: any[];
}

export interface PipelineStatus {
  pipeline_active: boolean;
  is_running: boolean;
  scheduler_enabled?: boolean;
  scheduler_running?: boolean;
  scheduled_time_est: string;
  morning_sell_time_est?: string;
  afternoon_buy_time_est?: string;
  schedule_description: string;
  next_run_time_est?: string;
  last_run_time: string | null;
  last_morning_sell_time?: string | null;
  last_morning_sell_summary?: string | null;
  last_trigger_source?: string | null;
  has_report: boolean;
  last_summary: string;
  agents: {
    backtester: { name: string; status: string; strategy: string };
    broker: { name: string; status: string; target_api: string };
  };
}

export interface PipelineReport {
  success: boolean;
  pipeline_name: string;
  execution_timestamp: string;
  total_duration_sec: number;
  schedule_target: string;
  stage_1_backtester: {
    agent: string;
    universe_scanned: number;
    total_qualified: number;
    ranked_recommendations: Array<{
      rank: number;
      symbol: string;
      strategy_value_1w: number;
      strategy_value_1d?: number;
      strategy_return_pct: number;
      strat_avg?: number;
      current_price: number;
      willy_market: string;
      willy_vwap: number;
      macd_hist: number;
      macd_slope: number;
      rsi_14: number;
      stock_signal: { action: string; target_price: number; suggested_budget: number; suggested_shares: number };
      option_signal: { action: string; option_type: string; strike: number; expiry_date: string; estimated_premium: number; contracts: number; estimated_position_cost: number };
    }>;
  };
  stage_2_broker: {
    agent: string;
    environment: string;
    initial_cash: number;
    liquidation_proceeds: number;
    effective_buying_power: number;
    final_cash_remaining: number;
    total_portfolio_equity: number;
    execution_summary: string;
    actions: {
      sells: Array<{ symbol: string; action: string; quantity: number; price: number; proceeds: number; status: string; mcp_response: string }>;
      buys_stock: Array<{
        symbol: string;
        action: string;
        quantity: number;
        target_quantity?: number;
        price: number;
        total_cost: number;
        rank: number;
        status: string;
        partial_fill?: boolean;
        mcp_response: string;
      }>;
      buys_options: Array<{
        symbol: string;
        option_type: string;
        strike: number;
        expiry_date: string;
        contracts: number;
        target_contracts?: number;
        premium: number;
        total_cost: number;
        rank: number;
        status: string;
        partial_fill?: boolean;
        mcp_response: string;
      }>;
    };
  };
}

const formatMoney = (val: number | null | undefined) => {
  if (val == null) return '--';
  return val < 0
    ? `-$${Math.abs(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatShares = (val: number | null | undefined) => {
  if (val == null) return '0';
  const num = Number(val);
  if (Number.isInteger(num)) return num.toString();
  return parseFloat(num.toFixed(6)).toString();
};

export function BrokersPanel() {
  const [activeTab] = useState<'rh'>('rh'); // Robinhood Agentic AI active (IB disabled per user request)

  // --- Robinhood Agentic AI State ---
  const [rhConfig, setRhConfig] = useState<RHConfig | null>(null);
  const [rhData, setRhData] = useState<RHData | null>(null);
  const [rhMcpUrl, setRhMcpUrl] = useState('https://agent.robinhood.com/mcp/trading');
  const [rhSimulate, setRhSimulate] = useState(true);
  const [rhLoading, setRhLoading] = useState(false);
  const [accountRefreshing, setAccountRefreshing] = useState(false);
  const [lastAccountSync, setLastAccountSync] = useState<string | null>(null);
  
  // Guardrail Controls State
  const [rhEnvironment, setRhEnvironment] = useState<string>('SANDBOX');
  const [rhDailyLimitInput, setRhDailyLimitInput] = useState('5000');
  const [rhPositionCapInput, setRhPositionCapInput] = useState('15');
  const [rhKillSwitch, setRhKillSwitch] = useState(false);
  const [rhRequireHitl, setRhRequireHitl] = useState(true);
  const [guardrailsSaving, setGuardrailsSaving] = useState(false);
  const [sizingMode, setSizingMode] = useState<'INTEGER' | 'FRACTIONAL'>('INTEGER');
  const [sizingModeLoading, setSizingModeLoading] = useState(false);
  const isLive = rhEnvironment !== 'SANDBOX';

  // Live Trading, Approval & Ledger State
  const [pendingPlan, setPendingPlan] = useState<any>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planActionMsg, setPlanActionMsg] = useState<string | null>(null);
  const [planActionError, setPlanActionError] = useState<string | null>(null);
  const [liveLedgerRecords, setLiveLedgerRecords] = useState<any[]>([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [autonomousConfirmOpen, setAutonomousConfirmOpen] = useState(false);
  const [autonomousInput, setAutonomousInput] = useState('');

  // --- Automated AI Pipeline State ---
  const [pipelineStatus, setPipelineStatus] = useState<PipelineStatus | null>(null);
  const [pipelineLoading, setPipelineLoading] = useState<boolean>(false);
  const [morningSellLoading, setMorningSellLoading] = useState<boolean>(false);
  const [pipelineReport, setPipelineReport] = useState<PipelineReport | null>(null);

  // Controls & Manual Orders State
  const [rhBudgetInput, setRhBudgetInput] = useState('5000');
  const [tradeTicker, setTradeTicker] = useState('NVDA');
  const [tradeAction, setTradeAction] = useState<'BUY' | 'SELL'>('BUY');
  const [tradeQty, setTradeQty] = useState('10');
  const [tradeInputMode, setTradeInputMode] = useState<'QTY' | 'CASH'>('QTY');
  const [tradeCash, setTradeCash] = useState('2000');
  const [tradePrice, setTradePrice] = useState('125.00');
  const [priceLoading, setPriceLoading] = useState(false);
  const [tradeError, setTradeError] = useState<string | null>(null);
  const [tradeSuccess, setTradeSuccess] = useState<string | null>(null);
  const [tradePreviewing, setTradePreviewing] = useState<boolean>(false);
  const [tradePreviewData, setTradePreviewData] = useState<any>(null);

  // Global messages
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [csvExportNotice, setCsvExportNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Afternoon Buy Strategy selection
  const [availableStrategies, setAvailableStrategies] = useState<Array<{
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
      description: 'Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 5 quantitative momentum filters: Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, MACD Histogram in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70). Ranks qualified stocks by 1-Week Strategy Value descending and selects the Top 5 candidates.',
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
      subtitle: '1-Week Momentum + VWAP Band & Hold Rec (7 Filters)',
      label: 'Strategy 002 — 1-Week Momentum + VWAP Band & Hold Rec (7 Filters)',
      description: 'Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 7 quantitative momentum filters: Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, Price/Willy VWAP in (1.00, 1.02), Rec = Hold, MACD Histogram in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70). Ranks qualified stocks by 1-Week Strategy Value descending and selects the Top 5 candidates.',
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
      description: 'Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 7 quantitative momentum filters: Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, Price/Willy VWAP in (1.00, 1.04), Rec = Hold, MACD Histogram in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70). Ranks qualified stocks by 1-Week Strategy Value descending and selects the Top 5 candidates.',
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
      description: 'Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 7 quantitative momentum filters: Willy Market Bull (Close > Willy VWAP), 1-Week Strategy Value > $10,000, Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR), Rec = Hold, MACD Histogram in (-0.5, 0.5), MACD Slope > 0, and RSI(14) in (30, 70). Ranks qualified stocks by 1-Week Strategy Value descending and selects the Top 5 candidates.',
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
      description: 'Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 4 quantitative momentum filters: Willy Market Bull (Close > Willy VWAP), 1-day Strategy Value > $10,000, Strat Avg > 60, and Rec = Hold (Close > Willy VWAP & Close Slope > 0). Ranks qualified stocks by 1-day Strategy Value descending and selects the Top 5 candidates.',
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
      description: 'Screens Dow 30, Nasdaq 100, and S&P 500 constituents using 5 quantitative momentum filters: Willy Market Bull (Close > Willy VWAP), 1-day Strategy Value > $10,000, Strat Avg > 60, Rec = Hold (Close > Willy VWAP & Close Slope > 0), and Price/Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR). Ranks qualified stocks by 1-day Strategy Value descending and selects the Top 5 candidates.',
      filters: [
        'Willy Market = Bull (Close > Willy VWAP)',
        '1-day Strategy Value > $10,000',
        'Strat Avg > 60',
        'Rec = Hold (Close > Willy VWAP & Close Slope > 0)',
        'Price / Willy VWAP in (1.00, 1.00 + 14-day VWAP ATR)',
      ],
    },
  ]);
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>('strategy_001');

  const fetchAgentStrategies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/agents/strategies`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.strategies) && data.strategies.length > 0) {
          setAvailableStrategies(data.strategies);
          if (data.selected_strategy_id) {
            setSelectedStrategyId(data.selected_strategy_id);
          }
        }
      }
    } catch (err) {
      logger.error('Failed to fetch afternoon buy strategies', err);
    }
  };

  const handleExportHoldingsCsv = async () => {
    const holdings = rhData?.holdings || [];
    if (holdings.length === 0) {
      setCsvExportNotice({ type: 'err', text: 'No active stock holdings to save.' });
      return;
    }
    try {
      setExportingCsv(true);
      setCsvExportNotice(null);
      const res = await fetch(`${API_BASE_URL}/api/rh/export-holdings-csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          holdings: holdings.map((h) => ({
            symbol: h.symbol,
            total_quantity: h.total_quantity,
            avg_buy_price: h.avg_buy_price,
            current_price: h.current_price,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCsvExportNotice({
          type: 'ok',
          text: `Saved ${data.filename} (${data.row_count} stock${data.row_count === 1 ? '' : 's'}) to project directory.`,
        });
      } else {
        setCsvExportNotice({
          type: 'err',
          text: data.detail || 'Failed to save holdings CSV.',
        });
      }
    } catch (err) {
      logger.error('Failed to export active holdings CSV', err);
      setCsvExportNotice({ type: 'err', text: 'Network error while saving CSV.' });
    } finally {
      setExportingCsv(false);
    }
  };

  // --- Fetching & Configuration logic ---

  // Robinhood Config & Data Checks
  const checkRhConfig = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/rh/config`);
      if (res.ok) {
        const data: RHConfig = await res.json();
        setRhConfig(data);
        setRhMcpUrl(data.mcp_url);
        setRhEnvironment(data.environment || 'SANDBOX');
        setRhDailyLimitInput((data.daily_spend_limit || 5000).toString());
        setRhPositionCapInput((data.position_cap_pct || 15).toString());
        setRhKillSwitch(Boolean(data.emergency_kill_switch || data.paused));
        setRhRequireHitl(Boolean(data.require_hitl));
        if (data.is_connected) {
          fetchRhData();
        }
      }
    } catch (err) {
      logger.error("Failed to check Robinhood config", err);
    }
  };

  const handleSaveGuardrails = async (overrides?: { environment?: 'SANDBOX' | 'LIVE'; emergency_kill_switch?: boolean }) => {
    try {
      setGuardrailsSaving(true);
      setError(null);
      setSuccessMsg(null);

      const targetEnv = overrides?.environment ?? rhEnvironment;
      const targetKill = overrides?.emergency_kill_switch ?? rhKillSwitch;
      const dailyLim = parseFloat(rhDailyLimitInput) || 5000;
      const posCap = parseFloat(rhPositionCapInput) || 15;

      const payload = {
        environment: targetEnv,
        daily_spend_limit: dailyLim,
        position_cap_pct: posCap,
        emergency_kill_switch: targetKill,
        require_hitl: rhRequireHitl,
        paused: targetKill
      };

      const res = await fetch(`${API_BASE_URL}/api/rh/controls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setSuccessMsg(
          targetKill 
            ? "EMERGENCY KILL SWITCH ACTIVATED: Trading execution is halted!" 
            : `Guardrails updated: Environment=${targetEnv}, Daily Limit=$${dailyLim.toLocaleString()}, Position Cap=${posCap}%`
        );
        checkRhConfig();
        fetchRhData();
      } else {
        const errData = await res.json();
        setError(errData.detail || "Failed to update guardrails.");
      }
    } catch (err) {
      setError("Error saving guardrail settings.");
    } finally {
      setGuardrailsSaving(false);
    }
  };

  const fetchSizingMode = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/trading/sizing-mode`);
      if (res.ok) {
        const data = await res.json();
        if (data.sizing_mode) {
          setSizingMode(data.sizing_mode);
        }
      }
    } catch (e) {
      // ignore
    }
  };

  const handleSwitchSizingMode = async (mode: 'INTEGER' | 'FRACTIONAL') => {
    try {
      setSizingModeLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE_URL}/api/trading/sizing-mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sizing_mode: mode, actor: 'BrokersPanel' })
      });
      if (res.ok) {
        const data = await res.json();
        setSizingMode(data.sizing_mode || mode);
        setSuccessMsg(
          mode === 'INTEGER'
            ? 'Switched to Two-Pass Dynamic Integer Sizing (Default).'
            : 'Switched to Fractional Share Sizing ($2,000 / Available ÷ N tickers).'
        );
        fetchPipelineStatus();
      } else {
        const errData = await res.json();
        setError(errData.detail || 'Failed to switch share sizing mode.');
      }
    } catch (e) {
      setError('Error changing share sizing mode.');
    } finally {
      setSizingModeLoading(false);
    }
  };

  const fetchPendingPlan = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/agents/broker/pending-plan`);
      if (res.ok) {
        const data = await res.json();
        setPendingPlan(data.has_plan ? data : null);
      }
    } catch (e) {
      // ignore
    }
  };

  const handleApprovePlan = async () => {
    try {
      setPlanLoading(true);
      setError(null);
      setPlanActionError(null);
      setPlanActionMsg(null);
      const res = await fetch(`${API_BASE_URL}/api/agents/broker/approve`, { method: 'POST' });
      if (res.ok) {
        setPlanActionMsg("Plan approved! Live orders submitted through LiveExecutionGateway.");
        fetchPendingPlan();
        fetchRhData();
        fetchLiveLedger();
      } else {
        const err = await res.json();
        setPlanActionError(err.detail || "Failed to approve plan.");
      }
    } catch (e) {
      setPlanActionError("Network error approving plan.");
    } finally {
      setPlanLoading(false);
    }
  };

  const handleRejectPlan = async () => {
    try {
      setPlanLoading(true);
      setError(null);
      setPlanActionError(null);
      setPlanActionMsg(null);
      const res = await fetch(`${API_BASE_URL}/api/agents/broker/reject`, { method: 'POST' });
      if (res.ok) {
        setPlanActionMsg("Plan rejected.");
        fetchPendingPlan();
        fetchLiveLedger();
      } else {
        const err = await res.json();
        setPlanActionError(err.detail || "Failed to reject plan.");
      }
    } catch (e) {
      setPlanActionError("Network error rejecting plan.");
    } finally {
      setPlanLoading(false);
    }
  };

  const fetchLiveLedger = async () => {
    try {
      setLedgerLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/trading/live/ledger?limit=30`);
      if (res.ok) {
        const data = await res.json();
        setLiveLedgerRecords(data.records || []);
      }
    } catch (e) {
      // ignore
    } finally {
      setLedgerLoading(false);
    }
  };

  const handleSwitchMode = async (mode: string, confirmation?: string) => {
    try {
      setGuardrailsSaving(true);
      setError(null);
      const res = await fetch(`${API_BASE_URL}/api/trading/mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, confirmation })
      });
      if (res.ok) {
        setRhEnvironment(mode);
        setSuccessMsg(`Operating mode switched to ${mode}.`);
        setAutonomousConfirmOpen(false);
        setAutonomousInput('');
        checkRhConfig();
        fetchRhData();
        fetchLiveLedger();
        fetchPendingPlan();
      } else {
        const err = await res.json();
        setError(err.detail || "Failed to change mode.");
      }
    } catch (e) {
      setError("Error changing trading mode.");
    } finally {
      setGuardrailsSaving(false);
    }
  };

  const handleToggleKillSwitch = async () => {
    const nextState = !rhKillSwitch;
    setRhKillSwitch(nextState);
    try {
      const res = await fetch(`${API_BASE_URL}/api/trading/kill-switch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: nextState, reason: "Manual UI toggle" })
      });
      if (res.ok) {
        setSuccessMsg(nextState ? "EMERGENCY KILL SWITCH ENGAGED! All trading halted." : "Kill switch released.");
        checkRhConfig();
      }
    } catch (e) {
      handleSaveGuardrails({ emergency_kill_switch: nextState });
    }
  };

  const handleRhConnect = async () => {
    try {
      setRhLoading(true);
      setError(null);
      setSuccessMsg(null);
      const res = await fetch(`${API_BASE_URL}/api/rh/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mcp_url: rhMcpUrl, simulate: rhSimulate })
      });

      if (res.ok) {
        const data = await res.json();
        setSuccessMsg(data.message);
        checkRhConfig();
      } else {
        const errData = await res.json();
        setError(errData.detail || "Failed to connect to Robinhood Agentic server.");
      }
    } catch (err) {
      setError("Error connecting to Robinhood Agentic server.");
    } finally {
      setRhLoading(false);
    }
  };

  const handleRhDisconnect = async () => {
    try {
      setRhLoading(true);
      setError(null);
      setSuccessMsg(null);
      const res = await fetch(`${API_BASE_URL}/api/rh/disconnect`, { method: 'POST' });
      if (res.ok) {
        setRhData(null);
        setRhConfig(null);
        setSuccessMsg("Disconnected from Robinhood Agentic AI.");
      } else {
        setError("Failed to disconnect.");
      }
    } catch (err) {
      setError("Error disconnecting.");
    } finally {
      setRhLoading(false);
    }
  };

  const fetchRhData = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/rh/data?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setRhData(data);
        setLastAccountSync(new Date().toLocaleTimeString());
        return data;
      }
      return null;
    } catch (err) {
      logger.error("Failed to fetch Robinhood portfolio data", err);
      return null;
    }
  };

  const handleRefreshAccountData = async () => {
    try {
      setAccountRefreshing(true);
      setError(null);
      const [data] = await Promise.all([
        fetchRhData(),
        checkRhConfig()
      ]);
      if (!data) {
        setError("Failed to refresh account balances and active holdings.");
      } else if (data.error) {
        setError(`Account refresh returned an error: ${data.error}`);
      } else {
        setSuccessMsg("Account balances and active holdings refreshed from live account.");
      }
    } catch (err) {
      setError("Network error while refreshing account balances and holdings.");
    } finally {
      setAccountRefreshing(false);
    }
  };

  const handleRhResetSandbox = async () => {
    if (!window.confirm("Are you sure you want to reset the Robinhood Sandbox? This will clear all holdings, option contracts, and orders, resetting cash to $25,000.")) {
      return;
    }
    try {
      setRhLoading(true);
      setError(null);
      setSuccessMsg(null);
      const res = await fetch(`${API_BASE_URL}/api/rh/reset`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setSuccessMsg(data.message || "Robinhood Sandbox reset successfully to $25,000 cash.");
        setPipelineReport(null);
        fetchRhData();
      } else {
        setError("Failed to reset sandbox.");
      }
    } catch (err) {
      setError("Error resetting sandbox.");
    } finally {
      setRhLoading(false);
    }
  };

  const resolveTradeQuantity = (price: number): { qty: number | null; error?: string } => {
    if (tradeInputMode === 'CASH') {
      const cash = parseFloat(tradeCash);
      if (isNaN(cash) || cash <= 0) {
        return { qty: null, error: "Please enter a valid positive cash amount." };
      }
      const computed =
        sizingMode === 'FRACTIONAL'
          ? Number((cash / price).toFixed(6))
          : Math.floor(cash / price);
      if (computed <= 0) {
        return {
          qty: null,
          error: `Cash amount ($${cash.toFixed(2)}) is less than 1 whole share at $${price.toFixed(2)} (switch to Fractional sizing or increase cash).`,
        };
      }
      return { qty: computed };
    }

    const qty = parseFloat(tradeQty);
    if (isNaN(qty) || qty <= 0) {
      return { qty: null, error: "Please enter a valid positive quantity." };
    }
    return { qty };
  };

  const handleRhTradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTradeError(null);
    setTradeSuccess(null);

    const normalizedTicker = tradeTicker.trim().toUpperCase();
    if (!normalizedTicker) {
      setTradeError("Please enter or select a valid ticker symbol.");
      return;
    }

    const price = parseFloat(tradePrice);
    if (isNaN(price) || price <= 0) {
      setTradeError("Please enter a valid positive price.");
      return;
    }

    const resolved = resolveTradeQuantity(price);
    if (resolved.qty === null) {
      setTradeError(resolved.error || "Please enter a valid positive quantity.");
      return;
    }
    const qty = resolved.qty;

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/rh/order?ticker=${encodeURIComponent(normalizedTicker)}&action=${tradeAction}&quantity=${qty}&price=${price}`,
        { method: 'POST' }
      );

      if (res.ok) {
        const result = await res.json();
        setTradeSuccess(result.message);
        setTradePreviewData(null);
        fetchRhData();
        fetchLiveLedger();
      } else {
        const errData = await res.json();
        setTradeError(errData.detail || "Trade failed.");
        fetchLiveLedger();
      }
    } catch (err) {
      setTradeError("An error occurred executing the trade.");
      fetchLiveLedger();
    }
  };

  const handleRhTradePreview = async () => {
    setTradeError(null);
    setTradeSuccess(null);
    setTradePreviewData(null);

    const normalizedTicker = tradeTicker.trim().toUpperCase();
    if (!normalizedTicker) {
      setTradeError("Please enter or select a valid ticker symbol.");
      return;
    }

    const price = parseFloat(tradePrice);
    if (isNaN(price) || price <= 0) {
      setTradeError("Please enter a valid positive price.");
      return;
    }

    const resolved = resolveTradeQuantity(price);
    if (resolved.qty === null) {
      setTradeError(resolved.error || "Please enter a valid positive quantity.");
      return;
    }
    const qty = resolved.qty;

    try {
      setTradePreviewing(true);
      const res = await fetch(
        `${API_BASE_URL}/api/rh/order?ticker=${encodeURIComponent(normalizedTicker)}&action=${tradeAction}&quantity=${qty}&price=${price}&preview=true`,
        { method: 'POST' }
      );

      if (res.ok) {
        const result = await res.json();
        setTradeSuccess(result.message);
        setTradePreviewData(result.order);
        fetchLiveLedger();
      } else {
        const errData = await res.json();
        setTradeError(errData.detail || "Preview checks failed.");
        fetchLiveLedger();
      }
    } catch (err) {
      setTradeError("An error occurred running the pre-trade review.");
      fetchLiveLedger();
    } finally {
      setTradePreviewing(false);
    }
  };

  const fetchTickerPrice = async (symbol: string) => {
    if (!symbol) return;
    try {
      setPriceLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/quote/${encodeURIComponent(symbol.trim().toUpperCase())}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.price != null && !isNaN(Number(data.price))) {
          setTradePrice(Number(data.price).toFixed(2));
        }
      }
    } catch (err) {
      logger.error("Failed to fetch quote for " + symbol, err);
    } finally {
      setPriceLoading(false);
    }
  };

  const handleTickerChange = (newTicker: string) => {
    setTradeTicker(newTicker);
    fetchTickerPrice(newTicker);
  };

  const fetchPipelineStatus = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/agents/pipeline/status`);
      if (res.ok) {
        const data: PipelineStatus = await res.json();
        setPipelineStatus(data);
      }
    } catch (err) {
      logger.error("Failed to fetch pipeline status", err);
    }
  };

  const handleRunMorningSell = async () => {
    try {
      setMorningSellLoading(true);
      setError(null);
      setSuccessMsg(null);
      const res = await fetch(`${API_BASE_URL}/api/agents/pipeline/morning-sell`, { method: 'POST' });
      if (res.ok) {
        const report = await res.json();
        setSuccessMsg(
          report.summary || 
          `Morning Sell completed: Liquidated ${report.holdings_count || 0} holdings for ${formatMoney(report.total_proceeds)}.`
        );
        fetchRhData();
        fetchPipelineStatus();
      } else {
        const err = await res.json();
        setError(err.detail || "Morning Sell execution failed.");
      }
    } catch (e) {
      setError("Error triggering morning sell execution.");
    } finally {
      setMorningSellLoading(false);
    }
  };

  const handleRunPipeline = async () => {
    try {
      setPipelineLoading(true);
      setError(null);
      setSuccessMsg(null);
      setPlanActionError(null);
      setPlanActionMsg(null);
      const res = await fetch(
        `${API_BASE_URL}/api/agents/pipeline/run?strategy_id=${encodeURIComponent(selectedStrategyId)}`,
        { method: 'POST' }
      );
      if (res.ok) {
        const report: PipelineReport = await res.json();
        setPipelineReport(report);

        const activeStrat = availableStrategies.find((s) => s.id === selectedStrategyId);
        const stratLabel = activeStrat ? activeStrat.name : selectedStrategyId;

        // Dynamic success message according to the active operating mode
        const mode = (report as any).trading_mode || rhEnvironment;
        let modeMsg = `Afternoon Buys (${stratLabel}) executed in Robinhood MCP Sandbox (existing holdings preserved).`;
        if (mode === 'LIVE_APPROVAL') {
          modeMsg = `Afternoon Buys (${stratLabel}) completed! Proposed plan is queued below for your review & approval (no unapproved sells executed).`;
          setPlanActionMsg(`New Afternoon Buy plan generated using ${stratLabel}. Review proposed trades and approve or reject below.`);
        } else if (mode === 'LIVE_AUTONOMOUS') {
          modeMsg = `Afternoon Buys (${stratLabel}) executed in Live Autonomous mode via Robinhood MCP (no existing stocks sold without approval).`;
        } else if (mode === 'LIVE_SHADOW') {
          modeMsg = `Afternoon Buys (${stratLabel}) executed in Live Shadow mode! Shadow orders recorded to live ledger.`;
        }
        setSuccessMsg(modeMsg);

        fetchRhData();
        fetchPipelineStatus();
        fetchPendingPlan();
        fetchLiveLedger();
      } else {
        const errData = await res.json();
        setError(errData.detail || "Pipeline execution failed.");
      }
    } catch (err) {
      setError("Network error occurred during pipeline execution.");
    } finally {
      setPipelineLoading(false);
    }
  };

  useEffect(() => {
    checkRhConfig();
    fetchPipelineStatus();
    fetchAgentStrategies();
    fetchTickerPrice(tradeTicker);
    fetchPendingPlan();
    fetchLiveLedger();
    fetchSizingMode();

    const interval = setInterval(() => {
      fetchPendingPlan();
      fetchLiveLedger();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header Selector & Global Alert messages */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card/40 backdrop-blur-md p-4 rounded-xl border border-white/5 shadow-lg">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">Broker Connections</h2>
          <p className="text-xs text-muted-foreground">Link and manage your brokerage platforms & AI trading agents</p>
        </div>
        <div className="flex items-center gap-2 bg-black/45 px-3 py-1.5 rounded-lg border border-emerald-500/30">
          <Cpu className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-xs text-white">Robinhood Agentic AI</span>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-400 font-bold">Active</span>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm p-4 rounded-lg font-medium flex items-center gap-2 shadow-inner">
          <CheckCircle2 className="w-4 h-4" /> {successMsg}
        </div>
      )}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-4 rounded-lg font-medium flex items-center gap-2 shadow-inner">
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}

      {/* -------------------- ROBINHOOD AGENTIC TAB -------------------- */}
      {activeTab === 'rh' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* ========================================================================= */}
          {/* SPECIALIZED AI AGENTS & ROBINHOOD MCP SANDBOX AUTOMATED PIPELINE */}
          {/* ========================================================================= */}
          <Card className="bg-gradient-to-br from-emerald-950/30 via-black/50 to-indigo-950/30 backdrop-blur-md border-emerald-500/20 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
            <CardHeader className="pb-4 border-b border-white/5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                      <Bot className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <CardTitle className="text-white text-lg font-bold flex items-center gap-2">
                        Specialized AI Agents &amp; Robinhood MCP Pipeline
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {rhEnvironment}
                        </span>
                      </CardTitle>
                      <CardDescription className="text-xs text-muted-foreground">
                        Two-Phase Daily Schedule: Automatic Morning Sell @ 11:00 AM EST (liquidates held shares) &amp; Afternoon Buy @ 14:00 EST (Backtester screening &amp; capital allocation).
                      </CardDescription>
                    </div>
                  </div>
                </div>

                {/* Status and Trigger Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/40 border border-emerald-500/20 text-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-muted-foreground text-[11px]">24x7 Schedule:</span>
                    <span className="font-semibold text-white text-[11px]">
                      {pipelineStatus?.next_run_time_est ? `Next: ${pipelineStatus.next_run_time_est}` : "11:00 AM / 2:00 PM EST"}
                    </span>
                  </div>

                  <Button
                    onClick={handleRunMorningSell}
                    disabled={morningSellLoading || pipelineLoading}
                    className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider px-4 h-9 rounded-md shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5"
                    title="Liquidate all currently held shares in morning session @ 11:00 AM EST (Automatic in all modes without waiting for approval)"
                  >
                    {morningSellLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Selling...
                      </>
                    ) : (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        Morning Sell (11:00 AM)
                      </>
                    )}
                  </Button>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Select Afternoon Buy Strategy"
                      value={selectedStrategyId}
                      onChange={(e) => setSelectedStrategyId(e.target.value)}
                      disabled={pipelineLoading || morningSellLoading}
                      className="h-9 rounded-md bg-black/50 border border-emerald-500/35 text-xs font-semibold text-white px-3 pr-7 focus:outline-none focus:ring-1 focus:ring-emerald-400 cursor-pointer"
                      title="Select screening strategy for Run Afternoon Buys"
                    >
                      {availableStrategies.map((strat) => (
                        <option key={strat.id} value={strat.id} className="bg-zinc-950 text-white">
                          {strat.name} — {strat.subtitle}
                        </option>
                      ))}
                    </select>

                    <Button
                      onClick={handleRunPipeline}
                      disabled={pipelineLoading || morningSellLoading}
                      className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider px-5 h-9 rounded-md shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                      title="Run Afternoon Buy Pipeline @ 14:00 EST using the selected strategy (never sells existing stocks without approval)"
                    >
                      {pipelineLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Running Pipeline...
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 fill-black" />
                          Run Afternoon Buys (14:00)
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 pt-5">
              {/* Dual Agent Architectures Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Agent 1: Backtester */}
                {(() => {
                  const activeStrat = availableStrategies.find((s) => s.id === selectedStrategyId) || availableStrategies[0];
                  return (
                    <div className="p-4 rounded-xl bg-black/35 border border-white/5 space-y-3 relative overflow-hidden">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-emerald-400" />
                          <span className="text-sm font-bold text-white">1. Backtester Agent</span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {activeStrat?.name || 'Strategy 001'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {activeStrat?.description}
                      </p>
                      {activeStrat?.filters && activeStrat.filters.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {activeStrat.filters.map((flt, fIdx) => (
                            <span
                              key={fIdx}
                              className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-300"
                            >
                              {fIdx + 1}. {flt}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground pt-1 border-t border-white/5">
                        <span className="text-emerald-400 font-mono font-medium">Output:</span> Top 5 ranked signals (by 1-Wk Strategy Value) &amp; ATM Call option sizing payload
                      </div>
                    </div>
                  );
                })()}

                {/* Agent 2: Broker */}
                <div className="p-4 rounded-xl bg-black/35 border border-white/5 space-y-3 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-indigo-400" />
                      <span className="text-sm font-bold text-white">2. Broker Agent</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      Robinhood MCP ({rhEnvironment})
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Evaluates current portfolio holdings against incoming recommendations and deploys available cash into top picks. <strong className="text-white">Never sells existing stocks without explicit approval</strong> during Afternoon Buys.
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground pt-1 border-t border-white/5">
                    <span className="text-indigo-400 font-mono font-medium">Target:</span> Account <span className="font-mono text-white">RH-SIM-SANDBOX-001</span> (0% capital risk)
                  </div>
                </div>
              </div>

              {/* Pipeline Run Results Display */}
              {pipelineReport && (
                <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs">
                    <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      Pipeline executed in {pipelineReport.total_duration_sec}s at {pipelineReport.execution_timestamp}
                    </div>
                    <div className="text-muted-foreground text-[11px] mt-1 md:mt-0">
                      {pipelineReport.stage_2_broker.execution_summary}
                    </div>
                  </div>

                  {/* Stage 1 Recommendations Table */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                        Stage 1: Backtester Recommended Candidates ({pipelineReport.stage_1_backtester.total_qualified} Qualified)
                      </div>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        Universe: {pipelineReport.stage_1_backtester.universe_scanned} tickers
                      </span>
                    </div>

                    <div className="rounded-lg border border-white/10 overflow-x-auto bg-black/40">
                      <Table>
                        <TableHeader className="bg-black/60">
                          <TableRow className="border-white/10">
                            <TableHead className="text-xs text-white">Rank</TableHead>
                            <TableHead className="text-xs text-white">Symbol</TableHead>
                            <TableHead className="text-xs text-right text-white">Price</TableHead>
                            <TableHead className="text-xs text-right text-white">
                              {(pipelineReport.stage_1_backtester.strategy_id === 'strategy_005' || pipelineReport.stage_1_backtester.strategy_id === 'strategy_006') ? '1-Day Strategy Value' : '1-Wk Strategy Value'}
                            </TableHead>
                            <TableHead className="text-xs text-right text-white">
                              {(pipelineReport.stage_1_backtester.strategy_id === 'strategy_005' || pipelineReport.stage_1_backtester.strategy_id === 'strategy_006') ? '1-Day Return' : '1-Wk Return'}
                            </TableHead>
                            {(pipelineReport.stage_1_backtester.strategy_id === 'strategy_005' || pipelineReport.stage_1_backtester.strategy_id === 'strategy_006') && (
                              <TableHead className="text-xs text-right text-white">Strat Avg</TableHead>
                            )}
                            <TableHead className="text-xs text-white">Willy Market</TableHead>
                            <TableHead className="text-xs text-white">Stock Target</TableHead>
                            <TableHead className="text-xs text-white">ATM Call Option Target</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pipelineReport.stage_1_backtester.ranked_recommendations.map((rec) => (
                            <TableRow key={rec.rank} className="border-white/5 hover:bg-white/5">
                              <TableCell className="font-bold text-amber-400">#{rec.rank}</TableCell>
                              <TableCell className="font-bold text-white text-sm">{rec.symbol}</TableCell>
                              <TableCell className="text-right font-medium text-emerald-400">{formatMoney(rec.current_price)}</TableCell>
                              <TableCell className="text-right font-mono text-white">
                                {formatMoney(rec.strategy_value_1d ?? rec.strategy_value_1w)}
                              </TableCell>
                              <TableCell className="text-right font-bold text-emerald-400">+{rec.strategy_return_pct}%</TableCell>
                              {(pipelineReport.stage_1_backtester.strategy_id === 'strategy_005' || pipelineReport.stage_1_backtester.strategy_id === 'strategy_006') && (
                                <TableCell className="text-right font-mono text-amber-300">
                                  {rec.strat_avg != null ? `${rec.strat_avg.toFixed(1)}%` : '—'}
                                </TableCell>
                              )}
                              <TableCell>
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                  {rec.willy_market}
                                </span>
                              </TableCell>
                              <TableCell className="text-xs text-white/90 font-mono">
                                BUY {formatShares(rec.stock_signal.suggested_shares)} shs ({formatMoney(rec.stock_signal.suggested_budget)})
                              </TableCell>
                              <TableCell className="text-xs text-indigo-300 font-mono">
                                {rec.option_signal.contracts}x ${rec.option_signal.strike} CALL exp {rec.option_signal.expiry_date} @ ${rec.option_signal.estimated_premium}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  {/* Stage 2 Broker Execution Summary */}
                  <div className="space-y-3 pt-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                      Stage 2: Broker Rebalancing Actions &amp; Sandbox Fills
                    </div>

                    {/* Capital Flow Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 rounded-lg bg-black/30 border border-white/5">
                        <div className="text-[10px] text-muted-foreground uppercase font-semibold">Initial Cash</div>
                        <div className="text-sm font-bold text-white font-mono">{formatMoney(pipelineReport.stage_2_broker.initial_cash)}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-black/30 border border-white/5">
                        <div className="text-[10px] text-muted-foreground uppercase font-semibold">Sell Proceeds (Liquidated)</div>
                        <div className="text-sm font-bold text-emerald-400 font-mono">+{formatMoney(pipelineReport.stage_2_broker.liquidation_proceeds)}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-black/30 border border-white/5">
                        <div className="text-[10px] text-muted-foreground uppercase font-semibold">Effective Buying Power</div>
                        <div className="text-sm font-bold text-indigo-400 font-mono">{formatMoney(pipelineReport.stage_2_broker.effective_buying_power)}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-black/30 border border-white/5">
                        <div className="text-[10px] text-muted-foreground uppercase font-semibold">Final Cash Remaining</div>
                        <div className="text-sm font-bold text-white font-mono">{formatMoney(pipelineReport.stage_2_broker.final_cash_remaining)}</div>
                      </div>
                    </div>

                    {/* Action Logs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {/* Sells */}
                      <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-2">
                        <div className="font-bold text-destructive flex items-center gap-1.5">
                          <span>Liquidated Positions ({pipelineReport.stage_2_broker.actions.sells.length})</span>
                        </div>
                        {pipelineReport.stage_2_broker.actions.sells.length === 0 ? (
                          <div className="text-muted-foreground text-[11px]">No holdings required liquidation.</div>
                        ) : (
                          <div className="space-y-1 font-mono text-[11px]">
                            {pipelineReport.stage_2_broker.actions.sells.map((s, i) => (
                              <div key={i} className="flex justify-between items-center text-muted-foreground">
                                <span>SELL {s.quantity} {s.symbol} @ {formatMoney(s.price)}</span>
                                <span className="text-emerald-400">+{formatMoney(s.proceeds)} ({s.status})</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Buys (Stocks & Options) */}
                      <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-2">
                        <div className="font-bold text-emerald-400 flex items-center justify-between">
                          <span>Purchased Stocks &amp; Options ({pipelineReport.stage_2_broker.actions.buys_stock.length + pipelineReport.stage_2_broker.actions.buys_options.length})</span>
                          <span className="text-[10px] text-muted-foreground font-normal">Stage 1 Sizing &amp; Fills</span>
                        </div>
                        <div className="space-y-1.5 font-mono text-[11px]">
                          {pipelineReport.stage_2_broker.actions.buys_stock.map((b, i) => {
                            const isPartial = b.status === 'PARTIAL' || (b.target_quantity != null && b.quantity < b.target_quantity && b.quantity > 0);
                            const isSkipped = b.status === 'SKIPPED' || b.quantity === 0;
                            return (
                              <div key={`stk-${i}`} className="flex justify-between items-center text-muted-foreground bg-black/25 px-2 py-1.5 rounded border border-white/5">
                                <div className="flex items-center gap-1.5">
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                    isSkipped 
                                      ? 'bg-zinc-800 text-zinc-400 border border-zinc-700' 
                                      : isPartial 
                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  }`}>
                                    {b.status}
                                  </span>
                                  <span className="text-white font-semibold">
                                    BUY {formatShares(b.quantity)}{b.target_quantity && b.target_quantity !== b.quantity ? `/${formatShares(b.target_quantity)}` : ''} shs {b.symbol}
                                  </span>
                                  <span className="text-zinc-400 text-[10px]">@{formatMoney(b.price)}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-white font-semibold">{formatMoney(b.total_cost)}</span>
                                </div>
                              </div>
                            );
                          })}
                          {pipelineReport.stage_2_broker.actions.buys_options.map((o, i) => {
                            const isPartial = o.status === 'PARTIAL' || (o.target_contracts != null && o.contracts < o.target_contracts && o.contracts > 0);
                            const isSkipped = o.status === 'SKIPPED' || o.contracts === 0;
                            return (
                              <div key={`opt-${i}`} className="flex justify-between items-center text-indigo-300 bg-black/25 px-2 py-1.5 rounded border border-white/5">
                                <div className="flex items-center gap-1.5">
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                    isSkipped 
                                      ? 'bg-zinc-800 text-zinc-400 border border-zinc-700' 
                                      : isPartial 
                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                                        : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                  }`}>
                                    {o.status}
                                  </span>
                                  <span className="text-indigo-200 font-semibold">
                                    BUY {o.contracts}{o.target_contracts && o.target_contracts !== o.contracts ? `/${o.target_contracts}` : ''}x {o.symbol} ${o.strike} CALL
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-white font-semibold">{formatMoney(o.total_cost)}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ========================================================================= */}
          {/* ROBINHOOD AGENTIC TRADING RISK FIREWALL & GUARDRAILS CONTROL CENTER */}
          {/* ========================================================================= */}
          <Card className="bg-gradient-to-br from-black/60 via-card/40 to-black/60 backdrop-blur-md border border-white/10 shadow-2xl overflow-hidden">
            <CardHeader className="pb-3 border-b border-white/5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-base font-bold flex items-center gap-2">
                      Agentic Risk Firewall &amp; Execution Guardrails
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border font-semibold ${
                        rhEnvironment === 'LIVE_AUTONOMOUS' 
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                          : rhEnvironment === 'LIVE_APPROVAL'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : rhEnvironment === 'LIVE_SHADOW'
                              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      }`}>
                        {rhEnvironment === 'LIVE_AUTONOMOUS' 
                          ? '⚡ LIVE AUTONOMOUS (REAL MONEY)' 
                          : rhEnvironment === 'LIVE_APPROVAL'
                            ? '⏳ LIVE APPROVAL (HITL GATEWAY)'
                            : rhEnvironment === 'LIVE_SHADOW'
                              ? '👁️ LIVE SHADOW (REAL DATA, SIM ORDERS)'
                              : '🛡️ SANDBOX SIMULATION (0% RISK)'}
                      </span>
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground">
                      Enforce institutional safety limits, daily spend caps, position allocation ceilings, and emergency controls.
                    </CardDescription>
                  </div>
                </div>

                {/* Emergency Kill Switch Button */}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleKillSwitch()}
                  disabled={guardrailsSaving}
                  className={`h-9 font-bold text-xs flex items-center gap-2 transition-all ${
                    rhKillSwitch
                      ? 'bg-red-600 hover:bg-red-500 text-white border-red-500 shadow-lg shadow-red-600/30 animate-pulse'
                      : 'bg-red-950/40 hover:bg-red-900/60 text-red-400 border-red-500/30 hover:text-white'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                  {rhKillSwitch ? '🚨 KILL SWITCH ENGAGED (TRADING HALTED)' : 'EMERGENCY KILL SWITCH'}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="pt-4 space-y-4">
              {/* Guardrail Controls Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Operating Environment Switcher (4 Modes) */}
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-emerald-400" /> Operating Mode
                  </label>
                  <div className="grid grid-cols-2 gap-1 pt-0.5">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSwitchMode('SANDBOX')}
                      disabled={guardrailsSaving}
                      className={`h-7 px-1.5 text-[11px] font-semibold ${
                        rhEnvironment === 'SANDBOX'
                          ? 'bg-emerald-500 text-black hover:bg-emerald-400 font-bold shadow-md shadow-emerald-500/20'
                          : 'bg-black/40 text-muted-foreground hover:text-white border border-white/5'
                      }`}
                      title="Internal sandbox simulator (0% real money risk)"
                    >
                      🛡️ Sandbox
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSwitchMode('LIVE_SHADOW')}
                      disabled={guardrailsSaving}
                      className={`h-7 px-1.5 text-[11px] font-semibold ${
                        rhEnvironment === 'LIVE_SHADOW'
                          ? 'bg-cyan-500 text-black hover:bg-cyan-400 font-bold shadow-md shadow-cyan-500/20'
                          : 'bg-black/40 text-muted-foreground hover:text-white border border-white/5'
                      }`}
                      title="Live Robinhood MCP: Real quotes & portfolio, shadow simulated orders"
                    >
                      👁️ Shadow
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSwitchMode('LIVE_APPROVAL')}
                      disabled={guardrailsSaving}
                      className={`h-7 px-1.5 text-[11px] font-semibold ${
                        rhEnvironment === 'LIVE_APPROVAL'
                          ? 'bg-amber-500 text-black hover:bg-amber-400 font-bold shadow-md shadow-amber-500/20'
                          : 'bg-black/40 text-muted-foreground hover:text-white border border-white/5'
                      }`}
                      title="Live Robinhood MCP: Plans queued for HITL human approval"
                    >
                      ⏳ Approval
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setAutonomousInput('');
                        setAutonomousConfirmOpen(true);
                      }}
                      disabled={guardrailsSaving}
                      className={`h-7 px-1.5 text-[11px] font-semibold ${
                        rhEnvironment === 'LIVE_AUTONOMOUS'
                          ? 'bg-rose-600 text-white hover:bg-rose-500 font-bold shadow-md shadow-rose-600/30 animate-pulse'
                          : 'bg-black/40 text-rose-400/80 hover:text-rose-300 border border-rose-500/20'
                      }`}
                      title="Autonomous live trading with real money via Robinhood Agentic MCP"
                    >
                      ⚡ Auto
                    </Button>
                  </div>
                </div>

                {/* 2. Daily Spend Limit */}
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Daily Spend Cap ($)</label>
                    <span className="text-[10px] font-mono text-emerald-400">
                      Rem: {formatMoney(rhConfig?.remaining_daily_budget ?? 5000)}
                    </span>
                  </div>
                  <Input
                    type="number"
                    step="100"
                    value={rhDailyLimitInput}
                    onChange={(e) => setRhDailyLimitInput(e.target.value)}
                    className="bg-black/60 border-white/10 rounded-md text-white h-8 text-xs font-mono"
                    placeholder="5000"
                  />
                  <div className="w-full bg-white/5 rounded-full h-1.5 mt-1 overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full transition-all" 
                      style={{ width: `${Math.min(100, ((rhConfig?.today_spend_total || 0) / (parseFloat(rhDailyLimitInput) || 5000)) * 100)}%` }} 
                    />
                  </div>
                </div>

                {/* 3. Position Equity Cap */}
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Max Position Cap (%)</label>
                    <span className="text-[10px] font-mono text-indigo-400">Max Single Asset</span>
                  </div>
                  <Input
                    type="number"
                    step="1"
                    min="1"
                    max="100"
                    value={rhPositionCapInput}
                    onChange={(e) => setRhPositionCapInput(e.target.value)}
                    className="bg-black/60 border-white/10 rounded-md text-white h-8 text-xs font-mono"
                    placeholder="15"
                  />
                  <div className="text-[10px] text-muted-foreground">
                    Max {rhPositionCapInput}% equity per stock/option
                  </div>
                </div>

                {/* 4. Actions & Telemetry */}
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground text-[10px] uppercase font-bold">API Status:</span>
                    <span className="text-emerald-400 font-mono text-[10px] font-semibold truncate max-w-[120px]">
                      {rhConfig?.api_key_status?.mode || 'Active'}
                    </span>
                  </div>
                  <Button
                    onClick={() => handleSaveGuardrails()}
                    disabled={guardrailsSaving}
                    className="w-full h-8 text-xs font-bold uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 text-white mt-2 shadow-md shadow-indigo-600/20"
                  >
                    {guardrailsSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Save Guardrails'}
                  </Button>
                </div>
              </div>

              {/* Share Capital Allocation & Sizing Mode Switcher */}
              <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-indigo-400" /> Share Sizing Strategy
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                      sizingMode === 'INTEGER' 
                        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30' 
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }`}>
                      {sizingMode === 'INTEGER' ? 'Two-Pass Dynamic Integer (Default)' : 'Fractional ($2k / Avail÷N)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {sizingMode === 'INTEGER'
                      ? 'Sizes whole integer shares with Two-Pass Dynamic Allocation and residual re-investment. Rebalances using limit orders.'
                      : 'Allocates $2,000 per stock if funds ≥ $2,000 × N tickers, else Available ÷ N tickers. Precision round(budget / price, 6). Routes market orders during regular hours.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleSwitchSizingMode('INTEGER')}
                    disabled={sizingModeLoading}
                    className={`h-8 px-3 text-xs font-semibold ${
                      sizingMode === 'INTEGER'
                        ? 'bg-blue-600 text-white hover:bg-blue-500 font-bold shadow-md shadow-blue-600/20'
                        : 'bg-black/40 text-muted-foreground hover:text-white border border-white/10'
                    }`}
                    title="Two-Pass Dynamic Integer Allocation (Default retail integer share sizing)"
                  >
                    🔢 Integer (Default)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleSwitchSizingMode('FRACTIONAL')}
                    disabled={sizingModeLoading}
                    className={`h-8 px-3 text-xs font-semibold ${
                      sizingMode === 'FRACTIONAL'
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500 font-bold shadow-md shadow-emerald-600/20'
                        : 'bg-black/40 text-muted-foreground hover:text-white border border-white/10'
                    }`}
                    title="Fractional Share Sizing ($2,000/stock or Available ÷ N tickers, market orders)"
                  >
                    ✂️ Fractional ($2k / Avail÷N)
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ========================================================================= */}
          {/* BROKER AGENT PENDING APPROVAL NOTIFICATION & QUEUE CARD */}
          {/* ========================================================================= */}

          {/* Plan Status Banner (Approve / Reject / Expired feedback placed directly above plan) */}
          {(planActionMsg || planActionError) && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
              {planActionMsg && (
                <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-sm p-3.5 rounded-xl font-medium flex items-center justify-between shadow-xl backdrop-blur-md">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
                    <span>{planActionMsg}</span>
                  </div>
                  <button
                    onClick={() => setPlanActionMsg(null)}
                    className="p-1 rounded-md text-emerald-300 hover:text-white hover:bg-emerald-500/20 transition-colors"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              {planActionError && (
                <div className="bg-rose-500/20 border border-rose-500/50 text-rose-200 text-sm p-3.5 rounded-xl font-medium flex items-center justify-between shadow-xl backdrop-blur-md">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-400" />
                    <span className="font-semibold">{planActionError}</span>
                  </div>
                  <button
                    onClick={() => setPlanActionError(null)}
                    className="p-1 rounded-md text-rose-300 hover:text-white hover:bg-rose-500/20 transition-colors"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Live Approval empty state banner when no pending plan is queued */}
          {rhEnvironment === 'LIVE_APPROVAL' && (!pendingPlan || !pendingPlan.has_plan) && (
            <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-center justify-between text-xs text-amber-200/80 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>
                  <strong>Live Approval Mode Active:</strong> No pending execution plans awaiting review. Click &quot;Run Daily Pipeline Now&quot; above to trigger analysis and queue a new rebalance proposal.
                </span>
              </div>
            </div>
          )}

          {/* Pending Approval Queue Card */}
          {pendingPlan && pendingPlan.has_plan && (
            <Card className="bg-gradient-to-br from-amber-950/40 via-card/50 to-amber-950/20 border-amber-500/40 shadow-2xl backdrop-blur-md overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
              <CardHeader className="pb-3 border-b border-amber-500/20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg border ${pendingPlan.is_expired ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-amber-500/20 border-amber-500/40 text-amber-300'}`}>
                      <Clock className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <CardTitle className="text-white text-base font-bold flex items-center gap-2">
                        Broker Agent Pending Approval Plan
                        {pendingPlan.is_expired ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold">
                            EXPIRED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                            TTL: {Math.max(0, Math.floor(pendingPlan.seconds_remaining || 0))}s remaining
                          </span>
                        )}
                      </CardTitle>
                      <CardDescription className="text-xs text-amber-200/70">
                        Plan ID: <span className="font-mono text-white">{pendingPlan.plan?.plan_id}</span> | Created: {pendingPlan.plan?.created_at ? new Date(pendingPlan.plan.created_at).toLocaleTimeString() : '--'} | Target Mode: {pendingPlan.plan?.mode || 'LIVE_APPROVAL'}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRejectPlan}
                      disabled={planLoading}
                      className="bg-black/40 text-rose-400 border-rose-500/30 hover:bg-rose-500/20 hover:text-white text-xs font-bold h-9"
                    >
                      <XCircle className="w-4 h-4 mr-1.5" />
                      Reject Plan
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleApprovePlan}
                      disabled={planLoading || pendingPlan.is_expired}
                      className={`font-bold text-xs h-9 shadow-lg ${
                        pendingPlan.is_expired 
                          ? 'bg-zinc-700 opacity-60 cursor-not-allowed text-zinc-300' 
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                      }`}
                      title={pendingPlan.is_expired ? pendingPlan.plan?.expiration_reason || "Plan expired" : "Approve and execute plan"}
                    >
                      {planLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <CheckCircle2 className="w-4 h-4 mr-1.5" />}
                      {pendingPlan.is_expired ? 'Plan Expired' : 'Approve & Execute via Live Gateway'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                {pendingPlan.is_expired && (
                  <div className="p-3.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs font-medium flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <span>
                      <strong>Notice:</strong> {pendingPlan.plan?.expiration_reason || "Plan expired: passed daily market close cutoff (15:55 ET)"}. Please reject this plan or click &quot;Run Daily Pipeline Now&quot; above to generate a fresh one.
                    </span>
                  </div>
                )}
                {/* Planned Liquidations */}
                {((pendingPlan.plan?.liquidations && pendingPlan.plan.liquidations.length > 0) || (pendingPlan.plan?.planned_actions?.sells && pendingPlan.plan.planned_actions.sells.length > 0)) && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" /> Planned Liquidations ({((pendingPlan.plan?.liquidations || pendingPlan.plan?.planned_actions?.sells) || []).length})
                    </div>
                    <div className="rounded-md border border-white/10 overflow-x-auto bg-black/40">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-white/10">
                            <TableHead className="text-xs text-white">Symbol</TableHead>
                            <TableHead className="text-xs text-right text-white">Quantity</TableHead>
                            <TableHead className="text-xs text-right text-white">Current Price</TableHead>
                            <TableHead className="text-xs text-right text-white">Est. Proceeds</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(pendingPlan.plan?.liquidations || pendingPlan.plan?.planned_actions?.sells || []).map((liq: any, idx: number) => (
                            <TableRow key={idx} className="border-white/5">
                              <TableCell className="font-bold text-rose-300">{liq.symbol}</TableCell>
                              <TableCell className="text-right font-mono text-white">{liq.quantity}</TableCell>
                              <TableCell className="text-right font-mono text-muted-foreground">{formatMoney(liq.current_price ?? liq.price)}</TableCell>
                              <TableCell className="text-right font-mono font-semibold text-emerald-400">{formatMoney(liq.estimated_proceeds ?? (liq.quantity * (liq.current_price ?? liq.price ?? 0)))}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {/* Planned Buys */}
                {((pendingPlan.plan?.buys && pendingPlan.plan.buys.length > 0) || (pendingPlan.plan?.planned_actions?.buys_stock && pendingPlan.plan.planned_actions.buys_stock.length > 0)) && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" /> Planned Stock Buys ({((pendingPlan.plan?.buys || pendingPlan.plan?.planned_actions?.buys_stock) || []).length})
                    </div>
                    <div className="rounded-md border border-white/10 overflow-x-auto bg-black/40">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-white/10">
                            <TableHead className="text-xs text-white">Rank</TableHead>
                            <TableHead className="text-xs text-white">Symbol</TableHead>
                            <TableHead className="text-xs text-right text-white">Quantity</TableHead>
                            <TableHead className="text-xs text-right text-white">Target Price</TableHead>
                            <TableHead className="text-xs text-right text-white">Est. Total Cost</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(pendingPlan.plan?.buys || pendingPlan.plan?.planned_actions?.buys_stock || []).map((b: any, idx: number) => (
                            <TableRow key={idx} className="border-white/5">
                              <TableCell className="font-mono text-muted-foreground text-xs">#{b.rank || (idx + 1)}</TableCell>
                              <TableCell className="font-bold text-emerald-300">{b.symbol}</TableCell>
                              <TableCell className="text-right font-mono text-white">{formatShares(b.quantity)}</TableCell>
                              <TableCell className="text-right font-mono text-muted-foreground">{formatMoney(b.target_price ?? b.price)}</TableCell>
                              <TableCell className="text-right font-mono font-semibold text-white">{formatMoney(b.total_cost ?? ((b.quantity ?? 0) * (b.target_price ?? b.price ?? 0)))}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                        <TableFooter className="bg-black/60 border-t border-white/10 font-bold">
                          <TableRow className="border-none">
                            <TableCell colSpan={4} className="text-xs text-white">
                              Total Planned Stock Buys
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-emerald-400">
                              {formatMoney(
                                (pendingPlan.plan?.buys || pendingPlan.plan?.planned_actions?.buys_stock || []).reduce(
                                  (acc: number, curr: any) => acc + (curr.total_cost ?? ((curr.quantity ?? 0) * (curr.target_price ?? curr.price ?? 0))),
                                  0
                                )
                              )}
                            </TableCell>
                          </TableRow>
                        </TableFooter>
                      </Table>
                    </div>
                    <div className="flex flex-wrap items-center justify-between text-xs font-mono text-muted-foreground pt-1 px-1">
                      <span>Available Deployable Cash: <strong className="text-white">{formatMoney(pendingPlan.plan?.effective_buying_power ?? ((pendingPlan.plan?.initial_cash ?? 0) + (pendingPlan.plan?.liquidation_proceeds ?? 0)))}</strong></span>
                      <span>Projected Remaining Cash: <strong className="text-emerald-300">{formatMoney(pendingPlan.plan?.final_cash_remaining ?? Math.max(0, (pendingPlan.plan?.effective_buying_power ?? ((pendingPlan.plan?.initial_cash ?? 0) + (pendingPlan.plan?.liquidation_proceeds ?? 0))) - (pendingPlan.plan?.buys || pendingPlan.plan?.planned_actions?.buys_stock || []).reduce((acc: number, curr: any) => acc + (curr.total_cost ?? ((curr.quantity ?? 0) * (curr.target_price ?? curr.price ?? 0))), 0)))}</strong></span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Account PNL Summary Metric Cards */}
          {rhData?.error && (
            <div className="p-3 mb-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-400" />
              <div>
                <span className="font-semibold text-amber-200">Robinhood MCP Live Portfolio Offline:</span>
                <p className="text-[11px] text-amber-300/80 mt-0.5 font-mono break-all">{rhData.error}</p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Cash and equity show $0.00 because live balances could not be fetched from the Robinhood Trading MCP server. Check your OAuth token authentication.
                </p>
              </div>
            </div>
          )}

          {/* Account Balances & Active Holdings Header with On-Demand Refresh */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-bold text-white tracking-tight">Account Balances &amp; Active Holdings</h3>
              {lastAccountSync && (
                <span className="text-[10px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-white/5 border border-white/10">
                  Last synced: {lastAccountSync}
                </span>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRefreshAccountData}
              disabled={accountRefreshing}
              className="h-8 px-3 text-xs font-semibold bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20 hover:text-emerald-200 flex items-center gap-1.5 w-fit"
              title="Fetch latest cash available, equity, and active stock holdings directly from your account"
            >
              <RefreshCcw className={`w-3.5 h-3.5 ${accountRefreshing ? 'animate-spin' : ''}`} />
              {accountRefreshing ? 'Refreshing Account...' : 'Refresh Balances & Holdings'}
            </Button>
          </div>

          {rhData ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in slide-in-from-bottom-3 duration-300">
              <Card className="bg-gradient-to-br from-emerald-500/5 to-transparent border-white/5 shadow-lg relative overflow-hidden">
                <div className="absolute right-3 top-3 opacity-10"><DollarSign className="w-12 h-12 text-emerald-400" /></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cash Available</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white font-mono">{formatMoney(rhData.cash_available)}</div>
                  <p className="text-[10px] text-muted-foreground">
                    {rhEnvironment.startsWith('LIVE') ? 'Robinhood Live Buying Power' : 'Sandbox Buying Power (RH-SIM-SANDBOX-001)'}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-indigo-500/5 to-transparent border-white/5 shadow-lg relative overflow-hidden">
                <div className="absolute right-3 top-3 opacity-10"><Briefcase className="w-12 h-12 text-indigo-400" /></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Invested Capital</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white font-mono">{formatMoney(rhData.invested_capital)}</div>
                  <p className="text-[10px] text-muted-foreground">Market value of active stock &amp; option holdings</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500/5 to-transparent border-white/5 shadow-lg relative overflow-hidden">
                <div className="absolute right-3 top-3 opacity-10"><TrendingUp className="w-12 h-12 text-purple-400" /></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Net Equity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white font-mono">{formatMoney(rhData.total_equity)}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`text-[10px] font-bold flex items-center ${rhData.unrealized_pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {rhData.unrealized_pnl >= 0 ? <ArrowUpRight className="w-3 h-3" /> : null}
                      P&L: {formatMoney(rhData.unrealized_pnl)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="text-center py-12 border rounded-xl bg-card/25 border-dashed border-white/10 text-muted-foreground backdrop-blur-md">
              <Cpu className="w-10 h-10 mx-auto mb-3 text-emerald-400 animate-pulse" />
              <div className="font-semibold text-sm text-white/90">Robinhood MCP Active ({rhEnvironment} Mode)</div>
              <p className="text-xs text-muted-foreground/80 mt-1 max-w-sm mx-auto">
                Ready for autonomous daily execution. Click &quot;Run Daily Pipeline Now&quot; above to rebalance.
              </p>
            </div>
          )}

          {/* Holdings: Stocks & Option Positions */}
          {rhData && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Stock Holdings Table */}
              <Card className="lg:col-span-2 bg-card/30 backdrop-blur-md border-white/5 shadow-2xl">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-white text-base">
                        Active Stock Holdings
                      </CardTitle>
                      <CardDescription>
                        {isLive 
                          ? 'Real equities held in your Robinhood MCP brokerage account' 
                          : 'Simulated equities controlled by the AI Broker Agent sandbox policy'}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        isLive 
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {isLive ? `Robinhood MCP (${rhEnvironment})` : 'Sandbox Simulation'}
                      </span>
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-white/5 text-white border border-white/10 font-semibold">
                        {(rhData.holdings || []).length} Held
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRefreshAccountData}
                        disabled={accountRefreshing}
                        className="h-7 px-2 text-[11px] text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 flex items-center gap-1"
                        title="Refresh active holdings and account balances"
                      >
                        <RefreshCcw className={`w-3 h-3 ${accountRefreshing ? 'animate-spin' : ''}`} />
                        Refresh
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleExportHoldingsCsv}
                        disabled={exportingCsv || !rhData.holdings || rhData.holdings.length === 0}
                        className="h-7 px-2.5 text-[11px] bg-sky-500/10 border-sky-500/30 text-sky-300 hover:bg-sky-500/20 hover:text-sky-200 flex items-center gap-1"
                        title="Save active stock holdings to Daily_YYYYMMDD.csv in the project directory"
                      >
                        {exportingCsv ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Download className="w-3 h-3" />
                        )}
                        {exportingCsv ? 'Saving...' : 'Save CSV'}
                      </Button>
                      {rhData.queued_orders && rhData.queued_orders.length > 0 && (
                        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3 animate-pulse" />
                          {rhData.queued_orders.length} Queued
                        </span>
                      )}
                    </div>
                  </div>
                  {csvExportNotice && (
                    <div
                      className={`mt-2 px-3 py-1.5 rounded-md text-xs flex items-center justify-between border ${
                        csvExportNotice.type === 'ok'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-destructive/15 border-destructive/30 text-red-300'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {csvExportNotice.type === 'ok' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {csvExportNotice.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCsvExportNotice(null)}
                        className="opacity-70 hover:opacity-100 ml-2"
                        aria-label="Dismiss CSV export notice"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {/* Queued Orders Info Notice (when orders are queued outside regular hours) */}
                  {rhData.queued_orders && rhData.queued_orders.length > 0 && (!rhData.holdings || rhData.holdings.length === 0) && (
                    <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-lg flex items-start gap-2.5 text-xs text-amber-200 mb-4">
                      <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
                      <div className="space-y-1">
                        <div className="font-semibold text-amber-300">
                          {rhData.queued_orders.length} Stock Buy Order{rhData.queued_orders.length > 1 ? 's' : ''} Queued in Robinhood MCP:
                        </div>
                        <div className="text-[11px] text-amber-200/80 leading-relaxed">
                          Your buy orders for <strong className="text-white">{rhData.queued_orders.map((q: any) => q.symbol || q.ticker).join(', ')}</strong> were successfully received by Robinhood. Because the regular NYSE session is currently closed, Robinhood has queued them for execution. When regular market hours open (Monday 9:30 AM ET), these orders will execute and appear as active holdings.
                        </div>
                      </div>
                    </div>
                  )}

                  {!rhData.holdings || rhData.holdings.length === 0 ? (
                    (!rhData.queued_orders || rhData.queued_orders.length === 0) ? (
                      <div className="text-center py-10 text-muted-foreground border rounded-lg bg-black/25 border-dashed border-white/5 text-xs">
                        {isLive 
                          ? 'No active stock positions held in your Robinhood MCP account. Orders placed will appear here once submitted or filled.' 
                          : 'No active stock positions. Run the AI Pipeline or execute orders to seed this sandbox portfolio.'}
                      </div>
                    ) : null
                  ) : (
                    <div className="rounded-md border border-white/5 overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-black/35">
                          <TableRow className="border-white/5">
                            <TableHead className="text-xs text-white">Ticker</TableHead>
                            <TableHead className="text-xs text-right text-white">Quantity</TableHead>
                            <TableHead className="text-xs text-right text-white">Avg Cost</TableHead>
                            <TableHead className="text-xs text-right text-white">Last Price</TableHead>
                            <TableHead className="text-xs text-right text-white">Market Value</TableHead>
                            <TableHead className="text-xs text-right text-white">Unrealized P&L</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(rhData.holdings || []).map((h, idx) => (
                            <TableRow key={idx} className="border-white/5 hover:bg-white/5">
                              <TableCell className="font-bold text-white">{h.symbol}</TableCell>
                              <TableCell className="text-right text-white/95 font-mono">{formatShares(h.total_quantity)}</TableCell>
                              <TableCell className="text-right text-muted-foreground">{formatMoney(h.avg_buy_price)}</TableCell>
                              <TableCell className="text-right font-medium text-emerald-400">{formatMoney(h.current_price)}</TableCell>
                              <TableCell className="text-right font-semibold text-white">{formatMoney(h.total_value)}</TableCell>
                              <TableCell className={`text-right font-bold ${h.unrealized_pnl < 0 ? 'text-destructive' : 'text-emerald-400'}`}>
                                {h.unrealized_pnl > 0 ? '+' : ''}{formatMoney(h.unrealized_pnl)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}

                  {/* Queued Orders Sub-Table */}
                  {rhData.queued_orders && rhData.queued_orders.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-white/10 space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          Orders Queued for Market Open ({rhData.queued_orders.length})
                        </div>
                        <span className="text-[10px] font-mono text-amber-300/80 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                          Awaiting Regular Session Open (Mon 9:30 AM ET)
                        </span>
                      </div>
                      <div className="rounded-md border border-amber-500/25 overflow-x-auto bg-black/35">
                        <Table>
                          <TableHeader className="bg-amber-500/10">
                            <TableRow className="border-amber-500/20">
                              <TableHead className="text-xs text-amber-200">Ticker</TableHead>
                              <TableHead className="text-xs text-amber-200">Action</TableHead>
                              <TableHead className="text-xs text-right text-amber-200">Quantity</TableHead>
                              <TableHead className="text-xs text-right text-amber-200">Limit Price</TableHead>
                              <TableHead className="text-xs text-right text-amber-200">Est. Total</TableHead>
                              <TableHead className="text-xs text-amber-200">Status</TableHead>
                              <TableHead className="text-xs text-amber-200">Time Placed</TableHead>
                              <TableHead className="text-xs text-amber-200">Robinhood Order ID</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {rhData.queued_orders.map((qOrd: any, idx: number) => {
                              const sym = qOrd.symbol || qOrd.ticker || '--';
                              const qty = qOrd.quantity != null ? qOrd.quantity : (qOrd.total_quantity || 1);
                              const price = qOrd.price || 0;
                              const totalCost = qty * price;
                              return (
                                <TableRow key={qOrd.order_id || idx} className="border-white/5 hover:bg-white/5">
                                  <TableCell className="font-bold text-white text-sm">{sym}</TableCell>
                                  <TableCell>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                      {qOrd.action || qOrd.side || 'BUY'}
                                    </span>
                                  </TableCell>
                                  <TableCell className="text-right text-white font-mono">{qty} sh</TableCell>
                                  <TableCell className="text-right text-emerald-400 font-mono font-medium">{formatMoney(price)}</TableCell>
                                  <TableCell className="text-right text-white font-mono font-semibold">{formatMoney(totalCost)}</TableCell>
                                  <TableCell>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                      ● {qOrd.status || 'QUEUED'}
                                    </span>
                                  </TableCell>
                                  <TableCell className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                                    {qOrd.timestamp || qOrd.created_at || '--'}
                                  </TableCell>
                                  <TableCell className="text-xs font-mono text-muted-foreground truncate max-w-[120px]" title={qOrd.order_id}>
                                    {qOrd.order_id ? qOrd.order_id.slice(0, 10) + '...' : '--'}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  )}

                  {/* Active Option Positions Sub-Table */}
                  {rhData.option_positions && rhData.option_positions.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-white/5 space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5" />
                          Active Option Contracts ({rhData.option_positions.length})
                        </div>
                      </div>
                      <div className="rounded-md border border-white/5 overflow-x-auto bg-black/20">
                        <Table>
                          <TableHeader className="bg-black/40">
                            <TableRow className="border-white/5">
                              <TableHead className="text-xs text-white">Contract</TableHead>
                              <TableHead className="text-xs text-white">Expiry</TableHead>
                              <TableHead className="text-xs text-right text-white">Contracts</TableHead>
                              <TableHead className="text-xs text-right text-white">Entry Prem</TableHead>
                              <TableHead className="text-xs text-right text-white">Market Value</TableHead>
                              <TableHead className="text-xs text-right text-white">Unrealized P&L</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {rhData.option_positions.map((opt, idx) => (
                              <TableRow key={idx} className="border-white/5 hover:bg-white/5">
                                <TableCell className="font-bold text-indigo-300">
                                  {opt.symbol} ${opt.strike} {opt.option_type}
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground font-mono">{opt.expiry_date}</TableCell>
                                <TableCell className="text-right text-white font-mono">{opt.contracts}x</TableCell>
                                <TableCell className="text-right text-muted-foreground">{formatMoney(opt.entry_premium)}</TableCell>
                                <TableCell className="text-right font-semibold text-white">{formatMoney(opt.market_value)}</TableCell>
                                <TableCell className={`text-right font-bold ${opt.unrealized_pnl < 0 ? 'text-destructive' : 'text-emerald-400'}`}>
                                  {opt.unrealized_pnl > 0 ? '+' : ''}{formatMoney(opt.unrealized_pnl)}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Manual Execution Playground Tool */}
              <Card className="bg-card/30 backdrop-blur-md border-white/5 shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-white text-base flex items-center justify-between">
                    <span>Execution Playground</span>
                    <div className="flex items-center gap-1.5">
                      {rhConfig?.market_status && (
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          rhConfig.market_status.market_open
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        }`} title={rhConfig.market_status.market_open ? "Regular NYSE market session open (9:30 AM - 4:00 PM ET)" : "Outside regular NYSE market session hours"}>
                          {rhConfig.market_status.market_open ? "● NYSE Open" : "○ NYSE Closed"}
                        </span>
                      )}
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        isLive 
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {rhEnvironment}
                      </span>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    {isLive 
                      ? 'Push ad-hoc orders directly to your Robinhood MCP trading account' 
                      : 'Push ad-hoc test orders directly to the local Sandbox environment'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRhTradeSubmit} className="space-y-4">
                    {isLive && rhConfig?.market_status && !rhConfig.market_status.market_open && (
                      <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs p-2.5 rounded-md flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="leading-relaxed">
                          <span className="font-semibold">NYSE Regular Market Hours Closed: </span>
                          Live orders placed now will be transmitted to Robinhood and queued for execution when the market opens. Track execution updates below in the Live Gateway Audit Ledger.
                        </div>
                      </div>
                    )}
                    {tradeError && (
                      <div className="bg-destructive/10 border border-destructive/20 text-destructive text-xs p-3 rounded-md font-medium">
                        {tradeError}
                      </div>
                    )}
                    {tradeSuccess && (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs p-3 rounded-md font-medium">
                        {tradeSuccess}
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Ticker Symbol</label>
                        <span className="text-[10px] text-emerald-400 font-mono">
                          {priceLoading ? "Fetching quote..." : `Price: $${tradePrice}`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="text"
                          placeholder="Type ticker (e.g. PLTR, AMD)"
                          value={tradeTicker}
                          onChange={(e) => setTradeTicker(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                          onBlur={() => {
                            const sym = tradeTicker.trim().toUpperCase();
                            if (sym) fetchTickerPrice(sym);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const sym = tradeTicker.trim().toUpperCase();
                              if (sym) fetchTickerPrice(sym);
                            }
                          }}
                          className="bg-black/45 border-white/10 rounded-md text-white h-9 text-xs font-mono font-semibold uppercase"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => fetchTickerPrice(tradeTicker.trim().toUpperCase())}
                          disabled={priceLoading || !tradeTicker.trim()}
                          className="h-9 px-3 text-[11px] bg-black/45 border-white/10 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 shrink-0"
                          title="Fetch live quote for typed ticker"
                        >
                          {priceLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Quote'}
                        </Button>
                      </div>
                      <select 
                        value={
                          [
                            ...(pipelineReport?.stage_1_backtester.ranked_recommendations?.map((r) => r.symbol) || []),
                            ...(rhData?.holdings?.map((h) => h.symbol) || []),
                            'NVDA', 'TSLA', 'AAPL', 'MSFT', 'AMZN', 'GOOGL', 'META', 'AVGO',
                            'BMY', 'DOW', 'NOW', 'DXCM', 'VZ', 'F', 'JPM', 'SPY', 'QQQ'
                          ].includes(tradeTicker)
                            ? tradeTicker
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) handleTickerChange(e.target.value);
                        }}
                        className="w-full bg-black/45 border-white/10 rounded-md h-9 text-xs text-white px-2 focus:border-emerald-500/50 font-medium"
                      >
                        <option value="">— Or select from quick list —</option>
                        {/* Recommendations from Stage 1 if available */}
                        {pipelineReport?.stage_1_backtester.ranked_recommendations && pipelineReport.stage_1_backtester.ranked_recommendations.length > 0 && (
                          <optgroup label="Stage 1 Recommendations">
                            {pipelineReport.stage_1_backtester.ranked_recommendations.map((r) => (
                              <option key={`rec-${r.symbol}`} value={r.symbol}>
                                {r.symbol} (#{r.rank} - ${r.current_price.toFixed(2)})
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {/* Active Holdings */}
                        {rhData?.holdings && rhData.holdings.length > 0 && (
                          <optgroup label="Current Holdings">
                            {rhData.holdings.map((h) => (
                              <option key={`hld-${h.symbol}`} value={h.symbol}>
                                {h.symbol} (Held: {h.total_quantity} shs @ ${h.current_price.toFixed(2)})
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {/* Standard Popular Equities */}
                        <optgroup label="Standard Equities">
                          <option value="NVDA">NVDA (NVIDIA)</option>
                          <option value="TSLA">TSLA (Tesla)</option>
                          <option value="AAPL">AAPL (Apple)</option>
                          <option value="MSFT">MSFT (Microsoft)</option>
                          <option value="AMZN">AMZN (Amazon)</option>
                          <option value="GOOGL">GOOGL (Alphabet)</option>
                          <option value="META">META (Meta)</option>
                          <option value="AVGO">AVGO (Broadcom)</option>
                          <option value="BMY">BMY (Bristol-Myers)</option>
                          <option value="DOW">DOW (Dow Inc)</option>
                          <option value="NOW">NOW (ServiceNow)</option>
                          <option value="DXCM">DXCM (DexCom)</option>
                          <option value="VZ">VZ (Verizon)</option>
                          <option value="F">F (Ford)</option>
                          <option value="JPM">JPM (JPMorgan Chase)</option>
                          <option value="SPY">SPY (S&P 500 ETF)</option>
                          <option value="QQQ">QQQ (Invesco QQQ)</option>
                        </optgroup>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant={tradeAction === 'BUY' ? 'default' : 'ghost'}
                        onClick={() => setTradeAction('BUY')}
                        className={`h-9 text-xs font-semibold rounded-md ${
                          tradeAction === 'BUY' 
                            ? 'bg-emerald-500 text-black hover:bg-emerald-400' 
                            : 'bg-black/25 text-white border border-white/10 hover:bg-white/5'
                        }`}
                      >
                        BUY
                      </Button>
                      <Button
                        type="button"
                        variant={tradeAction === 'SELL' ? 'default' : 'ghost'}
                        onClick={() => setTradeAction('SELL')}
                        className={`h-9 text-xs font-semibold rounded-md ${
                          tradeAction === 'SELL' 
                            ? 'bg-destructive text-white hover:bg-destructive/90' 
                            : 'bg-black/25 text-white border border-white/10 hover:bg-white/5'
                        }`}
                      >
                        SELL
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center gap-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            {tradeInputMode === 'CASH' ? 'Cash ($)' : 'Quantity'}
                          </label>
                          <div className="inline-flex rounded border border-white/10 bg-black/40 p-0.5 text-[10px]">
                            <button
                              type="button"
                              onClick={() => setTradeInputMode('QTY')}
                              className={`px-1.5 py-0.5 rounded font-semibold transition-colors ${
                                tradeInputMode === 'QTY'
                                  ? 'bg-emerald-500 text-black'
                                  : 'text-muted-foreground hover:text-white'
                              }`}
                            >
                              Qty
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const q = parseFloat(tradeQty);
                                const p = parseFloat(tradePrice);
                                if (!isNaN(q) && q > 0 && !isNaN(p) && p > 0 && (!tradeCash || parseFloat(tradeCash) <= 0)) {
                                  setTradeCash((q * p).toFixed(2));
                                }
                                setTradeInputMode('CASH');
                              }}
                              className={`px-1.5 py-0.5 rounded font-semibold transition-colors ${
                                tradeInputMode === 'CASH'
                                  ? 'bg-emerald-500 text-black'
                                  : 'text-muted-foreground hover:text-white'
                              }`}
                            >
                              Cash $
                            </button>
                          </div>
                        </div>
                        {tradeInputMode === 'CASH' ? (
                          <Input
                            type="number"
                            step="any"
                            placeholder="2000"
                            value={tradeCash}
                            onChange={(e) => setTradeCash(e.target.value)}
                            className="bg-black/45 border-white/10 rounded-md text-white h-9 text-xs font-mono"
                          />
                        ) : (
                          <Input
                            type="number"
                            step="any"
                            placeholder="10"
                            value={tradeQty}
                            onChange={(e) => setTradeQty(e.target.value)}
                            className="bg-black/45 border-white/10 rounded-md text-white h-9 text-xs"
                          />
                        )}
                        {(() => {
                          const p = parseFloat(tradePrice);
                          if (isNaN(p) || p <= 0) return null;
                          if (tradeInputMode === 'CASH') {
                            const c = parseFloat(tradeCash);
                            if (isNaN(c) || c <= 0) return null;
                            const estShares =
                              sizingMode === 'FRACTIONAL'
                                ? Number((c / p).toFixed(6))
                                : Math.floor(c / p);
                            const estCost = estShares * p;
                            return (
                              <div className="text-[10px] font-mono text-emerald-400/90 leading-tight">
                                Est: {formatShares(estShares)} shs ({formatMoney(estCost)})
                              </div>
                            );
                          }
                          const q = parseFloat(tradeQty);
                          if (isNaN(q) || q <= 0) return null;
                          return (
                            <div className="text-[10px] font-mono text-muted-foreground leading-tight">
                              Est. Total: {formatMoney(q * p)}
                            </div>
                          );
                        })()}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Limit Price ($)</label>
                          <button
                            type="button"
                            onClick={() => fetchTickerPrice(tradeTicker)}
                            disabled={priceLoading}
                            className="text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                            title="Fetch latest live stock quote"
                          >
                            <RotateCcw className={`w-2.5 h-2.5 ${priceLoading ? 'animate-spin' : ''}`} />
                            {priceLoading ? 'Fetching...' : 'Latest Quote'}
                          </button>
                        </div>
                        <div className="relative">
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="125.00"
                            value={tradePrice}
                            onChange={(e) => setTradePrice(e.target.value)}
                            className="bg-black/45 border-white/10 rounded-md text-white h-9 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={rhKillSwitch}
                      className={`w-full rounded-md font-bold text-xs h-9 uppercase tracking-wider shadow-md ${
                        rhKillSwitch 
                          ? 'bg-red-800/50 text-red-300 cursor-not-allowed'
                          : isLive
                            ? 'bg-amber-500 text-black hover:bg-amber-400'
                            : 'bg-emerald-500 text-black hover:bg-emerald-400'
                      }`}
                    >
                      {rhKillSwitch ? 'Blocked by Kill Switch' : 'Execute Order'}
                    </Button>

                    {isLive && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={tradePreviewing}
                        onClick={handleRhTradePreview}
                        className="w-full rounded-md font-semibold text-xs h-8 border-white/10 hover:bg-white/5 text-amber-300 flex items-center justify-center gap-1.5"
                      >
                        {tradePreviewing ? "Verifying with Robinhood MCP..." : "Pre-Check / Review Order (Dry Run)"}
                      </Button>
                    )}

                    {tradePreviewData && (
                      <div className="bg-black/45 border border-white/10 p-3 rounded-md space-y-2 text-xs font-mono">
                        <div className="text-[11px] text-muted-foreground uppercase font-sans font-bold flex items-center justify-between">
                          <span>Robinhood MCP Verification</span>
                          <span className="text-emerald-400 font-normal">Checks Passed</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-white">
                          <div>Symbol: <span className="font-bold">{tradePreviewData.data?.symbol || tradeTicker}</span></div>
                          <div>Side: <span className="font-bold">{tradePreviewData.data?.side?.toUpperCase() || tradeAction}</span></div>
                          <div>Qty: <span className="font-bold">{tradePreviewData.data?.quantity || tradeQty}</span></div>
                          <div>Limit: <span className="font-bold">${tradePreviewData.data?.limit_price || tradePrice}</span></div>
                        </div>
                        {tradePreviewData.data?.quote_data && (
                          <div className="text-[11px] text-muted-foreground border-t border-white/5 pt-1.5 flex justify-between">
                            <span>Bid: ${tradePreviewData.data.quote_data.bid_price}</span>
                            <span>Ask: ${tradePreviewData.data.quote_data.ask_price}</span>
                            <span>Last: ${tradePreviewData.data.quote_data.last_trade_price}</span>
                          </div>
                        )}
                        {tradePreviewData.data?.market_data_disclosure && (
                          <div className="text-[10px] text-muted-foreground italic border-t border-white/5 pt-1 leading-tight">
                            {tradePreviewData.data.market_data_disclosure}
                          </div>
                        )}
                      </div>
                    )}
                  </form>
                </CardContent>
              </Card>

            </div>
          )}

          {/* Robinhood Agentic Activity Ledger */}
          {rhData && (
            <Card className="bg-card/30 backdrop-blur-md border-white/5 shadow-2xl animate-in fade-in duration-300">
              <CardHeader className="pb-3 border-b border-white/5">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-white text-base flex items-center gap-2">
                      <Activity className="w-4 h-4 text-emerald-400" />
                      Agentic Activity Ledger
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {(rhData.orders || []).length} Executed Orders
                      </span>
                    </CardTitle>
                    <CardDescription>Live audit log of stock and option orders executed via Robinhood MCP</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {!isLive && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleRhResetSandbox} 
                        className="text-xs text-rose-400 border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 hover:text-rose-300 flex items-center gap-1.5 h-8"
                        title="Reset cash to $25,000 and clear all holdings & orders"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reset Sandbox
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={fetchRhData} className="text-xs text-muted-foreground flex items-center gap-1.5 hover:text-white h-8">
                      <RefreshCcw className="w-3.5 h-3.5" /> Refresh
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {!rhData.orders || rhData.orders.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground border rounded-lg bg-black/25 border-dashed border-white/5 text-xs">
                    No orders registered yet in this session. Execute the pipeline to populate the ledger.
                  </div>
                ) : (
                  <div className="rounded-md border border-white/5 overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-black/35">
                        <TableRow className="border-white/5">
                          <TableHead className="text-xs text-white">Date &amp; Time</TableHead>
                          <TableHead className="text-xs text-white">Mode</TableHead>
                          <TableHead className="text-xs text-white">Symbol / Contract</TableHead>
                          <TableHead className="text-xs text-white">Action</TableHead>
                          <TableHead className="text-xs text-right text-white">Amount (Filled/Total)</TableHead>
                          <TableHead className="text-xs text-right text-white">Price / Premium</TableHead>
                          <TableHead className="text-xs text-white">Status</TableHead>
                          <TableHead className="text-xs text-white">Order ID</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(rhData.orders || []).map((ord, idx) => (
                          <TableRow key={ord.order_id || idx} className="border-white/5 hover:bg-white/5">
                            <TableCell className="text-xs text-muted-foreground whitespace-nowrap font-mono">{ord.last_update || (ord as any).timestamp}</TableCell>
                            <TableCell>
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                                (ord as any).environment === 'LIVE'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}>
                                {(ord as any).environment || 'SANDBOX'}
                              </span>
                            </TableCell>
                            <TableCell className="font-bold text-white">
                              {(ord as any).asset_type === 'option' ? (
                                <span className="text-indigo-300 font-mono text-xs">
                                  {ord.ticker || ord.symbol} ${(ord as any).strike} {(ord as any).option_type}
                                </span>
                              ) : (
                                <span>{ord.ticker || ord.symbol}</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                ord.action === 'BUY' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-destructive/15 text-destructive border border-destructive/30'
                              }`}>
                                {ord.action}
                              </span>
                            </TableCell>
                            <TableCell className="text-right text-white font-mono">
                              <span className="font-semibold">{ord.filled || (ord as any).filled_quantity}</span>
                              <span className="text-muted-foreground text-xs"> / {ord.total_quantity || (ord as any).quantity}</span>
                            </TableCell>
                            <TableCell className="text-right font-medium text-emerald-400 font-mono">{formatMoney(ord.price)}</TableCell>
                            <TableCell>
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                {ord.status || 'FILLED'}
                              </span>
                            </TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">{ord.order_id}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Live Gateway Audit Ledger (JSONL) */}
          <Card className="bg-card/30 backdrop-blur-md border-white/5 shadow-2xl animate-in fade-in duration-300">
            <CardHeader className="pb-3 border-b border-white/5">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-white text-base flex items-center gap-2">
                    <Database className="w-4 h-4 text-cyan-400" />
                    Robinhood Live Gateway Audit Ledger
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {liveLedgerRecords.length} Events (ledger.jsonl)
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Append-only audit trail logging every pre-flight firewall check, execution fill, and human approval decision
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={fetchLiveLedger}
                  disabled={ledgerLoading}
                  className="text-xs text-muted-foreground flex items-center gap-1.5 hover:text-white h-8"
                >
                  <RefreshCcw className={`w-3.5 h-3.5 ${ledgerLoading ? 'animate-spin' : ''}`} />
                  Refresh Ledger
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {liveLedgerRecords.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border rounded-lg bg-black/25 border-dashed border-white/5 text-xs">
                  No events recorded in the live audit ledger yet.
                </div>
              ) : (
                <div className="rounded-md border border-white/5 overflow-x-auto max-h-96">
                  <Table>
                    <TableHeader className="bg-black/35 sticky top-0 z-10 backdrop-blur-md">
                      <TableRow className="border-white/5">
                        <TableHead className="text-xs text-white">Timestamp</TableHead>
                        <TableHead className="text-xs text-white">Event</TableHead>
                        <TableHead className="text-xs text-white">Mode</TableHead>
                        <TableHead className="text-xs text-white">Symbol / Target</TableHead>
                        <TableHead className="text-xs text-white">Side / Action</TableHead>
                        <TableHead className="text-xs text-right text-white">Qty</TableHead>
                        <TableHead className="text-xs text-right text-white">Price</TableHead>
                        <TableHead className="text-xs text-white">Status / Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {liveLedgerRecords.map((r, idx) => {
                        const d = r.details || {};
                        const symbol = d.symbol || d.ticker || r.symbol || '--';
                        const side = d.side || d.action || r.side || r.action || '--';
                        const qty = d.quantity != null ? d.quantity : (r.quantity != null ? r.quantity : (r.target_quantity != null ? r.target_quantity : '--'));
                        const price = d.price != null ? formatMoney(d.price) : (d.limit_price != null ? formatMoney(d.limit_price) : (r.price != null ? formatMoney(r.price) : (r.limit_price != null ? formatMoney(r.limit_price) : '--')));
                        const status = d.status || r.status || (r.event.includes('FAILED') || r.event.includes('BLOCKED') || r.event.includes('REJECTED') ? 'BLOCKED' : 'LOGGED');
                        const message = d.summary || d.reason || d.message || r.summary || r.reason || r.error || (r.order_id ? `Order ID: ${r.order_id}` : (r.client_order_id ? `Client ID: ${r.client_order_id}` : ''));

                        return (
                          <TableRow key={idx} className="border-white/5 hover:bg-white/5 text-xs">
                            <TableCell className="font-mono text-muted-foreground whitespace-nowrap">
                              {r.ts ? new Date(r.ts).toLocaleTimeString() : (r.timestamp ? new Date(r.timestamp).toLocaleTimeString() : '--')}
                            </TableCell>
                            <TableCell>
                              <span className="font-mono text-[10px] font-semibold text-cyan-300">
                                {r.event}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-white/5 border border-white/10 text-white">
                                {r.mode || '--'}
                              </span>
                            </TableCell>
                            <TableCell className="font-bold text-white">{symbol}</TableCell>
                            <TableCell>
                              {side !== '--' && (
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                  side === 'BUY' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                                }`}>
                                  {side}
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-right font-mono text-white">{qty}</TableCell>
                            <TableCell className="text-right font-mono text-emerald-400">{price}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5 max-w-xs">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase whitespace-nowrap ${
                                  status === 'FILLED' || status === 'EXECUTED' || status === 'SUCCESS'
                                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                    : status === 'QUEUED' || status === 'CONFIRMED' || status === 'PENDING' || status === 'QUEUING'
                                      ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                                      : status === 'BLOCKED' || status === 'REJECTED' || status === 'FAILED'
                                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                }`}>
                                  {status}
                                </span>
                                <span className="text-[11px] text-muted-foreground truncate" title={message}>
                                  {message}
                                </span>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      )}

      {/* Autonomous Confirmation Modal */}
      {autonomousConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-lg shadow-2xl border-rose-500/30 bg-black/95 backdrop-blur-md animate-in zoom-in-95 duration-200">
            <CardHeader className="border-b border-rose-500/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <CardTitle className="text-white text-lg font-bold">
                    Activate Autonomous Live Trading
                  </CardTitle>
                  <CardDescription className="text-xs text-rose-300/80">
                    REAL MONEY BROKERAGE EXECUTION
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="bg-rose-950/40 border border-rose-500/30 rounded-lg p-3.5 text-xs text-rose-200 space-y-2">
                <p className="font-semibold text-rose-100 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-rose-400" /> Warning: Unattended Real-Money Orders
                </p>
                <p className="leading-relaxed">
                  You are about to switch the Robinhood Broker Agent into <strong className="text-white">LIVE_AUTONOMOUS</strong> mode.
                  Real stock orders will be automatically submitted to your linked Robinhood Brokerage Account without manual confirmation.
                </p>
                <p className="text-[11px] text-rose-300">
                  Equities only. Governed by the Live Gateway firewall (kill switch, rest window, 0.5% max spread, daily spend limits).
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground block">
                  Type <span className="font-mono text-rose-300 font-bold select-all">&quot;I UNDERSTAND THIS TRADES REAL MONEY&quot;</span> to confirm:
                </label>
                <Input
                  type="text"
                  placeholder="I UNDERSTAND THIS TRADES REAL MONEY"
                  value={autonomousInput}
                  onChange={(e) => setAutonomousInput(e.target.value)}
                  className="bg-black/60 border-rose-500/30 text-white font-mono text-xs h-9"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setAutonomousConfirmOpen(false);
                    setAutonomousInput('');
                  }}
                  className="text-xs rounded-md text-white hover:bg-white/5"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleSwitchMode('LIVE_AUTONOMOUS', autonomousInput.trim())}
                  disabled={guardrailsSaving || autonomousInput.trim() !== "I UNDERSTAND THIS TRADES REAL MONEY"}
                  className="px-5 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 disabled:opacity-50"
                >
                  {guardrailsSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm & Enable Live Autonomous"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
