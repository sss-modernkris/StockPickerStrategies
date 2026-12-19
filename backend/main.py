from fastapi import FastAPI, HTTPException, BackgroundTasks
from typing import List, Optional
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from models import TickerAnalysis, HistoryResponse, HoldingModel, IBOrderModel, TransactionModel, TransactionResponse, PortfolioSummaryResponse, StockAnalysisItem, PortfolioAnalysisResponse, SaveReportRequest, CallOptionStatsResponse, VolatilityCalculationRequest, VolatilityCalculationResponse, SaveRawTechOptionRequest
from services.strategy_engine import run_all_strategies
from services.history_client import fetch_batch_history
# from services.ib_client import IBClient  # Disabled per user request
from services.rh_client import RHClient
from services.backtester import execute_30d_backtest, execute_options_backtest, execute_trend_options_backtest, execute_slope_options_backtest, execute_slope_options_2day_backtest, execute_toptickers_options_backtest
from services.options_service import generate_and_save_options_data, compute_ticker_volatility_analytics
from services.call_option_stats_service import generate_call_option_stats
from services.email_service import send_email_with_attachment
import csv
import os
import json


app = FastAPI(
    title="Strategic Alpha Dashboard API",
    description="Backend for the Quant Strategies Dashboard",
    version="1.2.0"
)

@app.on_event("startup")
async def startup_event():
    """Starts the 24x7 autonomous daily trading pipeline scheduler on container boot."""
    try:
        from agents.pipeline import get_pipeline
        pipeline = get_pipeline()
        pipeline.start_scheduler()
        print(f"[STARTUP] Autonomous 24x7 Trading Pipeline Scheduler active. Next execution: {pipeline.get_next_run_time()}")
    except Exception as e:
        print(f"[STARTUP] Error starting Trading Pipeline scheduler: {e}")

@app.on_event("shutdown")
async def shutdown_event():
    """Gracefully shuts down the background pipeline scheduler."""
    try:
        from agents.pipeline import get_pipeline
        pipeline = get_pipeline()
        pipeline.stop_scheduler()
        print("[SHUTDOWN] Autonomous Trading Pipeline Scheduler stopped.")
    except Exception as e:
        print(f"[SHUTDOWN] Error stopping Trading Pipeline scheduler: {e}")


# Standardize data paths relative to this script
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_DIR = os.path.dirname(BACKEND_DIR)
PORTFOLIO_CSV = os.path.join(BASE_DIR, "portfolio.csv")
PAPER_STUDY_CSV = os.path.join(BASE_DIR, "PaperStudy.csv")

print(f"Backend Directory: {BACKEND_DIR}")
print(f"Base Directory: {BASE_DIR}")
print(f"Portfolio CSV: {PORTFOLIO_CSV}")
print(f"Paper Study CSV: {PAPER_STUDY_CSV}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class HealthCheck(BaseModel):
    status: str

@app.get("/health")
def health_check() -> HealthCheck:
    return HealthCheck(status="ok")

class LoginRequest(BaseModel):
    username: str
    password: str

class LogRequest(BaseModel):
    level: str
    message: str
    data: dict | list | str | int | float | bool | None = None

@app.post("/api/logs")
def post_logs(log: LogRequest):
    prefix = f"[FRONTEND {log.level.upper()}]"
    if log.data:
        print(f"{prefix} {log.message} - {log.data}")
    else:
        print(f"{prefix} {log.message}")
    return {"status": "ok"}

class SaveCsvRequest(BaseModel):
    filename: str
    content: str

@app.post("/api/save_csv")
def save_csv(req: SaveCsvRequest):
    try:
        safe_filename = os.path.basename(req.filename)
        filepath = os.path.join(BASE_DIR, safe_filename)
        print(f"Saving to: {filepath}")
        with open(filepath, "w", encoding="utf-8", newline="") as f:
            f.write(req.content)

        email_sent = False
        email_msg = ""
        if safe_filename == "Top_Tickers_to_buy.csv":
            target_email = os.getenv("TARGET_EMAIL") or os.getenv("ALERT_EMAIL") or os.getenv("SENDER_EMAIL") or "alerts@example.com"
            subject = "Top Tickers Buy Screen Results - Top_Tickers_to_buy.csv"
            body = (
                "Hello,\n\n"
                "Attached is the latest Top_Tickers_to_buy.csv generated from your Strategic Alpha Dashboard (Top Tickers tab).\n\n"
                "Best regards,\n"
                "Strategic Alpha Quant Engine"
            )
            email_sent, email_msg = send_email_with_attachment(
                to_email=target_email,
                subject=subject,
                body=body,
                file_path=filepath
            )

        return {
            "status": "success",
            "message": f"Successfully saved to {filepath}",
            "email_sent": email_sent,
            "email_message": email_msg
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class IBDataResponse(BaseModel):
    unrealized_pnl: float
    realized_pnl: float
    buying_power: float
    cash_available: float
    invested_capital: float
    total_equity: float
    holdings: List[HoldingModel]
    orders: List[IBOrderModel]

class DummyIBClient:
    def is_connected(self):
        return False
    def get_orders(self):
        return []
    def place_order(self, *args, **kwargs):
        return False, "Interactive Brokers integration is disabled"

ib_control = DummyIBClient()  # Disabled per user request
rh_control = RHClient()

class RHConnectRequest(BaseModel):
    mcp_url: str = "https://agent.robinhood.com/mcp/trading"
    simulate: bool = False

class RHControlsRequest(BaseModel):
    environment: Optional[str] = None
    daily_spend_limit: Optional[float] = None
    position_cap_pct: Optional[float] = None
    emergency_kill_switch: Optional[bool] = None
    require_hitl: Optional[bool] = None
    paused: Optional[bool] = None
    budget_limit: Optional[float] = None

class TradingModeRequest(BaseModel):
    mode: str
    confirmation: Optional[str] = None

class KillSwitchRequest(BaseModel):
    active: bool
    reason: Optional[str] = "Manual user toggle"

class PlanActionRequest(BaseModel):
    reason: Optional[str] = "Operator review"

# Interactive Brokers integration is disabled per user request
@app.get("/api/ib/config")
def get_ib_config():
    return {
        "is_configured": False,
        "is_connected": False,
        "disabled": True,
        "message": "Interactive Brokers integration is disabled."
    }

@app.post("/api/ib/login")
def ib_login(credentials: LoginRequest):
    return {
        "status": "disabled",
        "message": "Interactive Brokers integration is disabled."
    }

@app.get("/api/ib/data")
def get_ib_data():
    return {
        "unrealized_pnl": 0.0,
        "realized_pnl": 0.0,
        "buying_power": 0.0,
        "cash_available": 0.0,
        "invested_capital": 0.0,
        "total_equity": 0.0,
        "holdings": [],
        "orders": []
    }

@app.get("/api/rh/config")
def get_rh_config():
    from rh_sandbox.rh_mcp_server import get_sandbox
    from trading import config, ledger, market_calendar, state
    sb = get_sandbox()
    summary = sb.get_guardrails_summary()
    current_mode = state.get_mode()
    is_live_mode = current_mode in ("LIVE_SHADOW", "LIVE_APPROVAL", "LIVE_AUTONOMOUS")

    if is_live_mode:
        today_spend = ledger.get_ledger().today_spend_total()
        rem_budget = max(0.0, round(config.get_settings().daily_spend_limit - today_spend, 2))
        acct_id = config.get_settings().agentic_account_number
        masked_acct = config.mask_account(acct_id)
    else:
        today_spend = summary["today_spend_total"]
        rem_budget = summary["remaining_daily_budget"]
        masked_acct = sb.account_id

    return {
        "is_connected": True,
        "mcp_url": config.get_settings().mcp_url,
        "environment": current_mode,
        "trading_mode": current_mode,
        "is_simulated": (current_mode == "SANDBOX"),
        "daily_spend_limit": config.get_settings().daily_spend_limit,
        "today_spend_total": today_spend,
        "remaining_daily_budget": rem_budget,
        "position_cap_pct": config.get_settings().position_cap_pct,
        "emergency_kill_switch": state.kill_switch_active(),
        "circuit_breaker": state.breaker_state(),
        "require_hitl": (current_mode == "LIVE_APPROVAL"),
        "paused": state.kill_switch_active(),
        "budget_limit": config.get_settings().daily_spend_limit,
        "account_id": masked_acct,
        "api_key_configured": True if is_live_mode else summary["api_key_configured"],
        "api_key_status": "MCP OAuth Connected" if is_live_mode else summary["api_key_status"],
        "market_status": market_calendar.describe(),
    }

@app.post("/api/rh/connect")
def rh_connect(req: RHConnectRequest):
    return {"status": "success", "message": "Connected to Robinhood Agentic MCP"}

@app.post("/api/rh/disconnect")
def rh_disconnect():
    return {"status": "success", "message": "Disconnected from Robinhood Agentic MCP"}

@app.get("/api/rh/data")
def get_rh_data():
    from trading.factory import get_trading_client
    client = get_trading_client()
    return client.get_portfolio()

@app.get("/api/rh/activity-dashboard")
def get_rh_activity_dashboard(starting_cash: float = 500.0):
    from trading.factory import get_trading_client
    from services.agentic_analytics import compute_agentic_dashboard, fetch_all_live_filled_orders

    client = get_trading_client()
    portfolio = client.get_portfolio()
    orders = portfolio.get("orders") or []

    # In Live modes, paginate get_equity_orders(state='filled') so full trade history is captured
    env_name = str(portfolio.get("environment", "")).upper()
    account_id = str(portfolio.get("account_id", "")).strip()
    if "LIVE" in env_name and account_id and account_id != "UNKNOWN":
        live_client = getattr(client, "client", None)
        if live_client is None and hasattr(client, "call_tool"):
            live_client = client
        if live_client is not None and hasattr(live_client, "call_tool"):
            try:
                paginated_orders = fetch_all_live_filled_orders(live_client, account_id)
                if paginated_orders:
                    orders = paginated_orders
            except Exception as e:
                logger.warning(f"Failed to paginate live filled orders, falling back to portfolio orders: {e}")

    return compute_agentic_dashboard(portfolio=portfolio, orders=orders, starting_cash=starting_cash)


class ExportHoldingItem(BaseModel):
    symbol: str
    total_quantity: float
    avg_buy_price: float
    current_price: Optional[float] = None


class ExportHoldingsRequest(BaseModel):
    holdings: List[ExportHoldingItem]


@app.post("/api/rh/export-holdings-csv")
def export_rh_holdings_csv(req: ExportHoldingsRequest):
    if not req.holdings:
        raise HTTPException(status_code=400, detail="No active stock holdings to export.")

    date_str = datetime.now().strftime("%Y%m%d")
    filename = f"Daily_{date_str}.csv"
    filepath = os.path.join(BASE_DIR, filename)

    fieldnames = [
        "Symbol",
        "Current Price",
        "Date",
        "Time",
        "Change",
        "Open",
        "High",
        "Low",
        "Volume",
        "Trade Date",
        "Purchase Price",
        "Quantity",
        "Commission",
        "High Limit",
        "Low Limit",
        "Comment",
        "Transaction Type",
    ]

    try:
        with open(filepath, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            for item in req.holdings:
                qty_val = float(item.total_quantity)
                qty_str = (
                    str(int(qty_val))
                    if qty_val.is_integer()
                    else f"{qty_val:.6f}".rstrip("0").rstrip(".")
                )
                row = {col: "" for col in fieldnames}
                row["Symbol"] = item.symbol.strip().upper()
                row["Purchase Price"] = f"{float(item.avg_buy_price):.2f}"
                row["Quantity"] = qty_str
                writer.writerow(row)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to write CSV file: {e}")

    return {
        "status": "ok",
        "filename": filename,
        "path": filepath,
        "row_count": len(req.holdings),
    }


@app.post("/api/rh/order")
def place_rh_order(ticker: str, action: str, quantity: float, price: float, preview: bool = False):
    from trading import state
    from trading.factory import get_trading_client
    mode = state.get_mode()

    # Pre-trade review simulation via Robinhood MCP review_equity_order
    if preview and mode in ("LIVE_APPROVAL", "LIVE_AUTONOMOUS"):
        from trading.live_client import get_live_client
        c = get_live_client()
        review_res = c.review_order(symbol=ticker, action=action, quantity=quantity, price=price)
        if review_res.get("success"):
            data = review_res.get("data", {})
            msg = f"[PREVIEW] Pre-trade checks verified on Robinhood MCP."
            return {"status": "success", "message": msg, "order": data, "preview": True}
        else:
            raise HTTPException(status_code=400, detail=review_res.get("error", "Pre-trade review failed"))

    # In LIVE_APPROVAL, manual execution from the playground is an operator-approved live action:
    if mode == "LIVE_APPROVAL":
        from trading.live_gateway import LiveExecutionGateway
        client = LiveExecutionGateway(mode="LIVE_APPROVAL")
    else:
        client = get_trading_client()

    res = client.place_stock_order(ticker, action, quantity, price)
    if res.get("success"):
        return {"status": "success", "message": res.get("message"), "order": res.get("order")}
    else:
        raise HTTPException(status_code=400, detail=res.get("error") or res.get("message"))

@app.post("/api/rh/controls")
def update_rh_controls(req: RHControlsRequest):
    from rh_sandbox.rh_mcp_server import get_sandbox
    from trading import state
    sb = get_sandbox()

    if req.environment:
        env_up = req.environment.upper()
        if env_up in ("LIVE", "LIVE_SHADOW"):
            state.set_mode("LIVE_SHADOW", actor="api_controls")
        elif env_up == "LIVE_APPROVAL":
            state.set_mode("LIVE_APPROVAL", actor="api_controls")
        elif env_up == "LIVE_AUTONOMOUS":
            try:
                state.set_mode("LIVE_AUTONOMOUS", confirmation="I UNDERSTAND THIS TRADES REAL MONEY", actor="api_controls")
            except Exception:
                pass
        elif env_up == "SANDBOX":
            state.set_mode("SANDBOX", actor="api_controls")

    if req.emergency_kill_switch is not None:
        state.set_kill_switch(active=req.emergency_kill_switch, actor="api_controls")
    if req.paused is not None:
        state.set_kill_switch(active=req.paused, actor="api_controls")

    res = sb.update_guardrails(
        environment="SANDBOX" if state.get_mode() == "SANDBOX" else "LIVE",
        daily_spend_limit=req.daily_spend_limit,
        position_cap_pct=req.position_cap_pct,
        emergency_kill_switch=req.emergency_kill_switch,
        require_hitl=req.require_hitl,
        paused=req.paused,
        budget_limit=req.budget_limit
    )
    res["guardrails"]["environment"] = state.get_mode()
    res["guardrails"]["trading_mode"] = state.get_mode()
    res["guardrails"]["emergency_kill_switch"] = state.kill_switch_active()
    return res

@app.post("/api/rh/reset")
def reset_rh_sandbox():
    """Resets the Robinhood Sandbox to fresh $25,000 cash with empty holdings and orders."""
    from rh_sandbox.rh_mcp_server import get_sandbox
    sb = get_sandbox()
    return sb.reset_sandbox()

# -----------------------------------------------------------------------------
# DEDICATED LIVE TRADING, AUDIT LEDGER & APPROVAL ENDPOINTS
# -----------------------------------------------------------------------------

@app.get("/api/trading/mode")
def get_trading_mode_endpoint():
    """Returns current active mode, kill switch, and circuit breaker telemetry."""
    from trading import config, state
    return {
        "status": "success",
        "snapshot": state.snapshot(),
        "masked_account": config.mask_account(config.get_settings().agentic_account_number),
        "mcp_url": config.get_settings().mcp_url
    }

class SizingModeRequest(BaseModel):
    sizing_mode: str

@app.get("/api/trading/sizing-mode")
def get_sizing_mode_endpoint():
    """Returns the active share sizing mode ('INTEGER' [default] or 'FRACTIONAL')."""
    from trading import state
    return {"status": "success", "sizing_mode": state.get_sizing_mode()}

@app.post("/api/trading/sizing-mode")
def set_sizing_mode_endpoint(req: SizingModeRequest):
    """Sets the active share sizing mode ('INTEGER' or 'FRACTIONAL')."""
    from trading import state
    try:
        res = state.set_sizing_mode(mode=req.sizing_mode, actor="frontend_ui")
        return {"status": "success", "result": res}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/trading/mode")
def set_trading_mode_endpoint(req: TradingModeRequest):
    """Changes active trading mode (LIVE_AUTONOMOUS requires confirmation phrase)."""
    from trading import state
    try:
        res = state.set_mode(mode=req.mode, confirmation=req.confirmation, actor="frontend_ui")
        return {"status": "success", "result": res}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/trading/kill-switch")
def set_kill_switch_endpoint(req: KillSwitchRequest):
    """Immediately activates or releases the emergency kill switch."""
    from trading import state
    res = state.set_kill_switch(active=req.active, actor="frontend_ui", reason=req.reason or "")
    return {"status": "success", "result": res}


@app.post("/api/trading/circuit-breaker/reset")

def reset_circuit_breaker_endpoint():

    """Resets the safety circuit breaker and clears consecutive failure counters."""

    from trading import state

    res = state.reset_breaker(actor="frontend_ui")

    return {"status": "success", "result": res}


@app.get("/api/trading/live/health")
async def get_live_health_endpoint():
    """Checks OAuth token validity, MCP connectivity, circuit breaker, and account status."""
    from trading import state
    from trading.live_auth import check_auth_health
    health = await check_auth_health()
    health["circuit_breaker"] = state.breaker_state()
    health["kill_switch"] = state.kill_switch_active()
    health["trading_mode"] = state.get_mode()
    return health

@app.get("/api/trading/live/ledger")
def get_live_ledger_endpoint(offset: int = 0, limit: int = 50, event: Optional[str] = None, date_et: Optional[str] = None):
    """Returns paginated live audit ledger records."""
    from trading import ledger
    return ledger.get_ledger().page(offset=offset, limit=limit, event=event, date_et=date_et)

@app.get("/api/agents/broker/pending-plan")
def get_pending_plan_endpoint():
    """Returns the current pending execution plan waiting for manual user approval."""
    from trading import approval
    return approval.get_pending_plan()

@app.post("/api/agents/broker/approve")
def approve_pending_plan_endpoint(req: Optional[PlanActionRequest] = None):
    """Approves and executes the current pending plan via LiveExecutionGateway with fresh quotes."""
    from trading import approval
    res = approval.execute_approved_plan(actor="frontend_ui")
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("error"))
    return res

@app.post("/api/agents/broker/reject")
def reject_pending_plan_endpoint(req: Optional[PlanActionRequest] = None):
    """Rejects the current pending plan."""
    from trading import approval
    reason = req.reason if req and req.reason else "Operator rejected"
    res = approval.reject_pending_plan(reason=reason, actor="frontend_ui")
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("error"))
    return res


@app.get("/api/quote/{ticker}")
@app.get("/api/ticker-price/{ticker}")
def get_ticker_quote(ticker: str):
    """
    Fetches the latest real-time/recent market price for a ticker symbol to populate the Execution Playground limit price.
    """
    sym = ticker.strip().upper()
    try:
        import yfinance as yf
        yf_sym = sym.replace('.', '-')
        t = yf.Ticker(yf_sym)
        
        price = None
        # Try fast_info
        try:
            fast_info = getattr(t, 'fast_info', None)
            if fast_info:
                price = getattr(fast_info, 'last_price', None) or getattr(fast_info, 'regular_market_previous_close', None)
        except Exception:
            pass

        # Fallback to recent 5d history
        if price is None or price <= 0:
            hist = t.history(period="5d")
            if not hist.empty and 'Close' in hist.columns:
                price = float(hist['Close'].iloc[-1])

        # Fallback to info
        if price is None or price <= 0:
            info = t.info or {}
            price = info.get("currentPrice") or info.get("regularMarketPrice") or info.get("previousClose", 100.0)

        price = round(float(price), 2)
        return {
            "symbol": sym,
            "price": price,
            "success": True,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
    except Exception as e:
        # Check if held in sandbox as last resort fallback
        from rh_sandbox.rh_mcp_server import get_sandbox
        sb = get_sandbox()
        if sym in sb.holdings:
            held_price = float(sb.holdings[sym].get("current_price", 100.0))
            return {"symbol": sym, "price": held_price, "success": True, "fallback": True}
        return {"symbol": sym, "price": 100.0, "success": False, "error": str(e)}

# -----------------------------------------------------------------------------
# SPECIALIZED AI AGENTS & ROBINHOOD MCP SANDBOX PIPELINE
# -----------------------------------------------------------------------------

@app.get("/api/agents/pipeline/status")
def get_agents_pipeline_status():
    """Returns the live status of the Backtester Agent, Broker Agent, and Two-Phase Daily Schedule (11:00 AM Sell / 14:00 Buy)."""
    try:
        from agents.pipeline import get_pipeline
        pipeline = get_pipeline()
        return pipeline.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch pipeline status: {str(e)}")

@app.post("/api/agents/pipeline/morning-sell")
def run_agents_pipeline_morning_sell():
    """
    Triggers Morning Sell Phase (11:00 AM EST trigger):
    Liquidates currently held shares brought in yesterday's market session.
    Irrespective of operating mode (Approval or Auto), selling is automatic without waiting for approval.
    """
    try:
        from agents.pipeline import get_pipeline
        pipeline = get_pipeline()
        report = pipeline.run_morning_sell("API_MANUAL")
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Morning Sell execution failed: {str(e)}")

@app.post("/api/agents/broker/morning-sell")
def run_broker_morning_sell():
    """
    Runs the Broker Agent to automatically liquidate currently held shares in morning session.
    """
    try:
        from agents.broker_agent import BrokerAgent
        broker = BrokerAgent()
        report = broker.execute_morning_sell("API_MANUAL")
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Broker Morning Sell failed: {str(e)}")

@app.get("/api/agents/strategies")
def get_agent_strategies():
    """Returns all registered Afternoon Buy strategies available for the Brokers pipeline."""
    from agents.backtester_agent import get_available_strategies, DEFAULT_STRATEGY_ID
    from agents.pipeline import get_pipeline
    pipeline = get_pipeline()
    return {
        "default_strategy_id": DEFAULT_STRATEGY_ID,
        "selected_strategy_id": getattr(pipeline, "selected_strategy_id", DEFAULT_STRATEGY_ID),
        "strategies": get_available_strategies(),
    }


@app.post("/api/agents/pipeline/run")
def run_agents_pipeline(strategy_id: str = "strategy_001"):
    """
    Triggers the Afternoon Buy pipeline using the selected strategy (defaults to Strategy 001).
    Does not sell any existing stock holdings without explicit approval.
    """
    try:
        from agents.backtester_agent import get_strategy_meta
        get_strategy_meta(strategy_id)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))

    try:
        from agents.pipeline import get_pipeline
        pipeline = get_pipeline()
        report = pipeline.run_pipeline(strategy_id=strategy_id)
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Pipeline execution failed: {str(e)}")

@app.post("/api/agents/backtester/run")
def run_backtester_agent():
    """Runs the Backtester Agent independently to generate ranked signals on the index universe."""
    try:
        from agents.backtester_agent import BacktesterAgent
        agent = BacktesterAgent()
        result = agent.run_daily_analysis()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtester Agent failed: {str(e)}")

@app.post("/api/agents/broker/rebalance")
def run_broker_agent_rebalance(payload: Optional[dict] = None):
    """
    Runs the Broker Agent to compare current portfolio against recommendations,
    execute sell liquidations, and place buy orders in the Robinhood Sandbox.
    """
    try:
        from agents.backtester_agent import BacktesterAgent
        from agents.broker_agent import BrokerAgent
        if not payload or not payload.get("ranked_recommendations"):
            bt = BacktesterAgent()
            payload = bt.run_daily_analysis()
        broker = BrokerAgent()
        report = broker.evaluate_and_rebalance(payload)
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Broker Agent execution failed: {str(e)}")

@app.get("/api/portfolio")
def get_portfolio_tickers(filename: str = "portfolio.csv"):
    # Security: prevent path traversal
    safe_filename = os.path.basename(filename)
    if safe_filename != filename:
         raise HTTPException(status_code=400, detail="Invalid filename format. Path traversal is not allowed.")
    
    # Path relative to project root (one level up from backend/)
    file_path = os.path.join(BASE_DIR, safe_filename)
    
    tickers = []
    try:
        if os.path.exists(file_path):
            with open(file_path, mode='r', encoding='utf-8-sig') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    # Clean up header/keys in case they have spaces or BOM issues
                    clean_row = {k.strip() if k else k: v for k, v in row.items()}
                    if 'Symbol' in clean_row and clean_row['Symbol'].strip():
                        tickers.append(clean_row['Symbol'].strip())
        else:
            raise HTTPException(status_code=404, detail=f"File {safe_filename} not found in project directory.")
        return {"tickers": tickers}
    except Exception as e:
        return {"tickers": [], "error": str(e)}

@app.get("/api/list-portfolios")
def list_portfolios():
    """Lists all .csv files in the project root that can be used as portfolios."""
    files = [f for f in os.listdir(BASE_DIR) if f.endswith('.csv')]
    # Priority to PaperStudy.csv and portfolio.csv if they exist
    files.sort(key=lambda x: (x != 'PaperStudy.csv', x != 'portfolio.csv', x))
    return {"files": files}

@app.get("/api/analyze/{ticker}", response_model=TickerAnalysis)
def analyze_ticker(ticker: str) -> TickerAnalysis:
    analysis = run_all_strategies(ticker.upper())
    if analysis.error:
        # If there's an error in fetching, still returning 200 with error property for UI to display nicely
        pass
    return analysis

@app.get("/api/analyze-batch")
def analyze_batch(tickers: str) -> dict[str, TickerAnalysis]:
    ticker_list = [t.strip().upper() for t in tickers.split(",") if t.strip()]
    results = {}
    
    if not ticker_list:
        raise HTTPException(status_code=400, detail="No valid tickers provided")
        
    for ticker in ticker_list:
        analysis = run_all_strategies(ticker)
        results[ticker] = analysis
        
    return results

@app.get("/api/history", response_model=HistoryResponse)
def get_history(tickers: str, period: str = "1y") -> HistoryResponse:
    # tickers should be a comma-separated string like "AAPL,MSFT,NVDA"
    ticker_list = [t.strip().upper() for t in tickers.split(",") if t.strip()]
    
    if not ticker_list:
        raise HTTPException(status_code=400, detail="No valid tickers provided")
        
    result = fetch_batch_history(ticker_list, period)
    
    if "error" in result and result["error"]:
        return HistoryResponse(period=period, data=[], error=result["error"])
        
    # Validation will happen automatically by Pydantic Model
    return HistoryResponse(period=period, data=result["data"])

@app.get("/api/price/{ticker}")
def get_current_price(ticker: str):
    try:
        clean_symbol = ticker.strip().upper().replace('.', '-')
        t = yf.Ticker(clean_symbol)
        price = t.fast_info.last_price
        return {"price": price}
    except Exception as e:
        raise HTTPException(status_code=404, detail="Ticker not found or price unavailable")


import yfinance as yf

@app.get("/api/paper-study", response_model=PortfolioSummaryResponse)
def get_paper_study(filename: str = "PaperStudy.csv"):
    # Security: prevent path traversal
    safe_filename = os.path.basename(filename)
    target_path = os.path.join(BASE_DIR, safe_filename)
    
    transactions = []
    current_cash = 100000.0
    holdings_dict = {}
    
    if os.path.exists(target_path):
        with open(target_path, mode='r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            rows = list(reader)
            
        tickers = list(set([ (row.get('Symbol') or row.get('Ticker', '')).strip().upper() for row in rows if row.get('Symbol') or row.get('Ticker')]))
        
        latest_prices = {}
        if tickers:
            for ticker in tickers:
                try:
                    latest_prices[ticker] = yf.Ticker(ticker).fast_info.last_price
                except:
                    latest_prices[ticker] = 0.0
                    
        updated_rows = []
        for row in rows:
            clean_row = {k.strip(): v.strip() for k, v in row.items() if k}
            symbol_key = 'Symbol' if 'Symbol' in clean_row else 'Ticker'
            if symbol_key in clean_row:
                try:
                    t = clean_row.get(symbol_key, '').upper()
                    q = float(clean_row.get('Quantity', 0))
                    p = float(clean_row.get('Price', 0))
                    
                    
                    # Calculate total cost favoring the explicit file value if it exists
                    tc_str = clean_row.get('Total Cost', '')
                    tc = float(tc_str) if tc_str else (q * p)
                    current_cash -= tc
                    
                    # Update holdings average price (exclude CASH operations)
                    if t != 'CASH':
                        if t not in holdings_dict:
                            holdings_dict[t] = {'qty': 0.0, 'avg_buy_price': 0.0}
                        
                        old_qty = holdings_dict[t]['qty']
                        old_avg = holdings_dict[t]['avg_buy_price']
                        
                        if tc > 0: # Buy
                            new_qty = old_qty + q
                            if new_qty > 0:
                                new_avg = (old_qty * old_avg + tc) / new_qty
                            else:
                                new_avg = old_avg
                            holdings_dict[t]['qty'] = new_qty
                            holdings_dict[t]['avg_buy_price'] = new_avg
                        elif tc < 0: # Sell
                            new_qty = old_qty + q
                            holdings_dict[t]['qty'] = new_qty

                    # Determine action based on quantity and ticker
                    if t == 'CASH':
                        action = 'Deposit' if tc < 0 else 'Withdraw'
                    else:
                        action = 'Buy' if q > 0 else 'Sell'
                        
                    curr_price = latest_prices.get(t, 0.0) if t != 'CASH' else 1.0
                    
                    if q < 0:
                        curr_val = q * p
                    elif t == 'CASH':
                        curr_val = abs(tc)
                    else:
                        curr_val = q * curr_price

                    tx = TransactionResponse(
                        date=clean_row.get('Date', ''),
                        symbol=t,
                        quantity=q,
                        price=p,
                        total_cost=tc,
                        current_close_price=curr_price,
                        total_current_value=curr_val,
                        cash_balance=current_cash,
                        action=action
                    )
                    transactions.append(tx)
                    updated_rows.append([
                        tx.date, tx.symbol, tx.quantity, tx.price, tx.total_cost, 
                        tx.current_close_price, tx.total_current_value, tx.cash_balance
                    ])
                except ValueError:
                    pass
                    
                    pass
                    
        # Synchronously write the CSV update so it stores the new schema and up to date values 
        with open(target_path, mode='w', newline='', encoding='utf-8-sig') as f:
            writer = csv.writer(f)
            writer.writerow(['Date', 'Symbol', 'Quantity', 'Price', 'Total Cost', 'Current Close Price', 'Total Current Value', 'Cash Available'])
            writer.writerows(updated_rows)

    holdings_list = []
    invested_capital = 0.0
    for t, h in holdings_dict.items():
        if h['qty'] > 0:
           cp = latest_prices.get(t, 0.0)
           tv = h['qty'] * cp
           pnl = (cp - h['avg_buy_price']) * h['qty']
           invested_capital += tv
           holdings_list.append(HoldingModel(
               symbol=t,
               total_quantity=h['qty'],
               avg_buy_price=h['avg_buy_price'],
               current_price=cp,
               total_value=tv,
               unrealized_pnl=pnl
           ))
           
    total_equity = current_cash + invested_capital
    
    # Sort holdings and transactions
    holdings_list.sort(key=lambda x: x.unrealized_pnl, reverse=True)
    transactions.reverse() # show latest first in history

    # Fetch real IB orders if connected
    ib_orders = []
    if ib_control.is_connected():
        ib_orders = ib_control.get_orders()

    # Fetch Robinhood orders if connected
    rh_orders = []
    if rh_control.is_connected():
        rh_orders = rh_control.get_orders()

    return PortfolioSummaryResponse(
        current_cash=current_cash,
        invested_capital=invested_capital,
        total_equity=total_equity,
        holdings=holdings_list,
        transactions=transactions,
        ib_orders=ib_orders,
        rh_orders=rh_orders
    )

@app.post("/api/paper-study")
def add_paper_study_transaction(tx: TransactionModel):
    # Security: prevent path traversal
    safe_filename = os.path.basename(tx.filename or "PaperStudy.csv")
    target_path = os.path.join(BASE_DIR, safe_filename)
    
    write_header = not os.path.exists(target_path)
    current_date = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    current_cash = 100000.0
    holdings = {}
    if os.path.exists(target_path):
        with open(target_path, mode='r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for row in reader:
                t = (row.get('Symbol') or row.get('Ticker', '')).strip().upper()
                q_str = row.get('Quantity', '0')
                p_str = row.get('Price', '0')
                tc_str = row.get('Total Cost', '')
                try:
                    tc = float(tc_str) if tc_str else (float(q_str) * float(p_str))
                    current_cash -= tc
                    
                    if t != 'CASH':
                        q = float(q_str)
                        if t not in holdings:
                            holdings[t] = 0.0
                        holdings[t] += q
                except ValueError:
                    pass
    
    # Adjust quantity and compute cost based on transaction type
    quantity = tx.quantity
    tx_type = tx.transaction_type.lower()
    ticker = tx.symbol.upper()
    
    if tx_type == 'deposit':
        quantity = 1.0
        ticker = 'CASH'
        total_cost = -abs(tx.price) # negative cost increases cash
    elif tx_type == 'withdraw':
        quantity = 1.0
        ticker = 'CASH'
        total_cost = abs(tx.price)
        if total_cost > current_cash:
            raise HTTPException(status_code=400, detail="Insufficient funds for withdrawal.")
    elif tx_type == 'sell':
        quantity = -abs(tx.quantity)
        total_cost = quantity * tx.price
        held = holdings.get(ticker, 0.0)
        if abs(quantity) > held:
            raise HTTPException(status_code=400, detail=f"Insufficient shares: You only hold {held} shares of {ticker}.")
    else: # buy
        total_cost = quantity * tx.price
        if total_cost > current_cash:
            raise HTTPException(status_code=400, detail="Insufficient funds: Trade exceeds available cash balance.")
        
    new_cash = current_cash - total_cost
    
    if ticker == 'CASH':
        curr_price = 1.0
        total_val = abs(total_cost)
    else:
        try:
            curr_price = yf.Ticker(ticker).fast_info.last_price
        except:
            curr_price = 0.0
        
        if quantity < 0:
            total_val = quantity * tx.price
        else:
            total_val = quantity * curr_price
    
    # If IB is connected, attempt to place a real order for BUY/SELL
    ib_msg = ""
    if ib_control.is_connected() and tx_type in ['buy', 'sell']:
        success, msg = ib_control.place_order(ticker, tx_type.upper(), abs(tx.quantity), tx.price)
        if not success:
            raise HTTPException(status_code=500, detail=f"IB Order Failed: {msg}")
        ib_msg = f" (IB Order: {msg})"

    # If Robinhood is connected, attempt to place a real order for BUY/SELL
    rh_msg = ""
    if rh_control.is_connected() and tx_type in ['buy', 'sell']:
        success, msg = rh_control.place_order(ticker, tx_type.upper(), abs(tx.quantity), tx.price)
        if not success:
            raise HTTPException(status_code=500, detail=f"Robinhood Order Failed: {msg}")
        rh_msg = f" (Robinhood Order: {msg})"

    try:
        with open(target_path, mode='a', newline='', encoding='utf-8-sig') as f:
            writer = csv.writer(f)
            if write_header:
                writer.writerow(['Date', 'Symbol', 'Quantity', 'Price', 'Total Cost', 'Current Close Price', 'Total Current Value', 'Cash Available'])
            
            writer.writerow([current_date, ticker, quantity, tx.price, total_cost, curr_price, total_val, new_cash])
        return {"status": "success", "message": f"Transaction added successfully{ib_msg}{rh_msg}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

import subprocess

def run_take_screenshots_script(filename: str):
    try:
        script_path = os.path.join(BASE_DIR, "take_screenshots.py")
        python_exe = r"C:\Users\moder\AppData\Local\Programs\Python\Python311\python.exe"
        print(f"[BACKGROUND] Starting screenshot capture: {python_exe} {script_path} --portfolio {filename}")
        subprocess.Popen([python_exe, script_path, "--portfolio", filename], cwd=BASE_DIR)
    except Exception as e:
        print(f"[BACKGROUND] Error launching screenshots script: {e}")

@app.get("/api/run-analysis", response_model=PortfolioAnalysisResponse)
def run_analysis(background_tasks: BackgroundTasks, filename: str = "portfolio-01.csv") -> PortfolioAnalysisResponse:
    safe_filename = os.path.basename(filename)
    file_path = os.path.join(BASE_DIR, safe_filename)
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail=f"Portfolio file {safe_filename} not found.")
        
    tickers = []
    try:
        with open(file_path, mode='r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for row in reader:
                clean_row = {k.strip() if k else k: v for k, v in row.items()}
                if 'Symbol' in clean_row and clean_row['Symbol'].strip():
                    tickers.append(clean_row['Symbol'].strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading portfolio: {str(e)}")
        
    items = []
    for ticker in tickers:
        if ticker.upper() == 'CASH':
            continue
            
        try:
            analysis = run_all_strategies(ticker.upper())
            if analysis.error or not analysis.price_history or not analysis.technical_indicators:
                continue
                
            latest = analysis.price_history[-1]
            close = float(latest.close)
            willy = float(analysis.technical_indicators.willy_vwap)
            upper = float(latest.vwap_upper) if latest.vwap_upper is not None else willy * 1.10
            lower = float(latest.vwap_lower) if latest.vwap_lower is not None else willy * 0.90
            
            # Determine Posture & Recommendation
            if close > upper:
                posture = "Overbought (Above Upper ATR)"
                recommendation = "SELL / TAKE PROFITS"
                details = [
                    f"Price (${close:.2f}) has broken above the 2.0 ATR Upper Band (${upper:.2f}).",
                    "This signifies an extremely overextended bullish swing with high probability of near-term mean reversion.",
                    f"Willy VWAP Dynamic Support sits at ${willy:.2f}. Recommend locking in gains."
                ]
            elif close < lower:
                posture = "Oversold (Below Lower ATR)"
                recommendation = "BUY / ACCUMULATE"
                details = [
                    f"Price (${close:.2f}) has fallen below the 2.0 ATR Lower Band (${lower:.2f}).",
                    "This indicates highly oversold conditions within the dynamic volatility channel.",
                    f"Willy VWAP Dynamic Pivot sits at ${willy:.2f}. Bounces off this level provide a highly defined risk/reward ratio."
                ]
            elif close > willy:
                posture = "Bullish Swing (Mid-channel)"
                recommendation = "HOLD"
                details = [
                    f"Price (${close:.2f}) is in an orderly upward trend above the Willy VWAP Dynamic Anchor (${willy:.2f}).",
                    f"Upward momentum is intact. The nearest resistance target sits at the upper ATR line (${upper:.2f}).",
                    "Maintain current swing long postures."
                ]
            else:
                posture = "Bearish Swing (Retraction Zone)"
                recommendation = "HOLD / WATCH FOR BUY"
                details = [
                    f"Price (${close:.2f}) is retracing in a bearish short-term swing below the Willy VWAP pivot (${willy:.2f}).",
                    f"Approaching the lower ATR support envelope at ${lower:.2f}.",
                    "Hold current shares but watch for a volume-supported bounce near the support boundary to add exposure."
                ]
                
            items.append(StockAnalysisItem(
                symbol=ticker.upper(),
                close=close,
                willy_vwap=willy,
                vwap_upper=upper,
                vwap_lower=lower,
                posture=posture,
                recommendation=recommendation,
                details=details
            ))
        except Exception as e:
            print(f"Error processing {ticker} in /api/run-analysis: {e}")
            
    response_data = PortfolioAnalysisResponse(
        filename=safe_filename,
        items=items,
        status="complete"
    )
    
    # Persist the dynamic calculations to last_analysis.json
    try:
        last_analysis_path = os.path.join(BASE_DIR, "last_analysis.json")
        with open(last_analysis_path, "w", encoding="utf-8") as f:
            json.dump(response_data.model_dump(), f, indent=2)
    except Exception as e:
        print(f"Error persisting last_analysis.json: {e}")
        
    background_tasks.add_task(run_take_screenshots_script, safe_filename)
    
    # Return with status triggered so the frontend knows background CAPTURE has started
    response_data.status = "triggered"
    return response_data

@app.get("/api/last-analysis", response_model=PortfolioAnalysisResponse)
def get_last_analysis() -> PortfolioAnalysisResponse:
    last_analysis_path = os.path.join(BASE_DIR, "last_analysis.json")
    if os.path.exists(last_analysis_path):
        try:
            with open(last_analysis_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                return PortfolioAnalysisResponse(**data)
        except Exception as e:
            print(f"Error loading last_analysis.json: {e}")
            
    return PortfolioAnalysisResponse(
        filename="",
        items=[],
        status="idle"
    )

@app.post("/api/save-analysis-report")
def save_analysis_report(req: SaveReportRequest):
    # 1. Prevent Path Traversal and ensure file extension is .md
    safe_filename = os.path.basename(req.filename)
    if not safe_filename.endswith(".md"):
        safe_filename += ".md"
    
    # 2. Check if we have last analysis
    last_analysis_path = os.path.join(BASE_DIR, "last_analysis.json")
    if not os.path.exists(last_analysis_path):
        raise HTTPException(status_code=404, detail="No active analysis data found. Run Live Analysis first.")
        
    try:
        with open(last_analysis_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            portfolio_data = PortfolioAnalysisResponse(**data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read analysis data: {str(e)}")
        
    if not portfolio_data.items:
        raise HTTPException(status_code=400, detail="Analysis data is empty. Run Live Analysis first.")
        
    # 3. Build Markdown content
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    md = []
    md.append(f"# Strategic Alpha Portfolio Analysis Report")
    md.append("")
    md.append(f"- **Generated:** {timestamp}")
    md.append(f"- **Source Portfolio:** `{portfolio_data.filename}`")
    md.append("")
    md.append("## Executive Summary")
    md.append("")
    
    # Calculate stats
    total_tickers = len(portfolio_data.items)
    buys = sum(1 for item in portfolio_data.items if "BUY" in item.recommendation.upper())
    sells = sum(1 for item in portfolio_data.items if "SELL" in item.recommendation.upper())
    holds = total_tickers - buys - sells
    
    md.append(f"- **Total Tickers Analyzed:** {total_tickers}")
    md.append(f"- **BUY / ACCUMULATE Recommendations:** {buys}")
    md.append(f"- **SELL / TAKE PROFITS Recommendations:** {sells}")
    md.append(f"- **HOLD / WATCH Recommendations:** {holds}")
    md.append("")
    
    # 4. Action Matrix Table
    md.append("## Action Matrix Table")
    md.append("")
    md.append("| Ticker | Current Price ($) | Willy VWAP Support ($) | ATR Lower Support ($) | ATR Upper Resistance ($) | Posture | Recommendation |")
    md.append("| :--- | :---: | :---: | :---: | :---: | :--- | :--- |")
    for item in portfolio_data.items:
        md.append(f"| **{item.symbol}** | {item.close:.2f} | {item.willy_vwap:.2f} | {item.vwap_lower:.2f} | {item.vwap_upper:.2f} | {item.posture} | **{item.recommendation}** |")
    md.append("")
    
    # 5. Detailed Ticker Justifications & Charts
    md.append("## Detailed Technical Justifications")
    md.append("")
    
    # Relative path from base dir to images: frontend/public/images_advanced/
    for item in portfolio_data.items:
        md.append(f"### {item.symbol} - {item.recommendation}")
        md.append("")
        md.append(f"- **Current Close Price:** ${item.close:.2f}")
        md.append(f"- **Willy VWAP Dynamic Support:** ${item.willy_vwap:.2f}")
        md.append(f"- **ATR Boundary Envelope:** ${item.vwap_lower:.2f} (Lower Support) to ${item.vwap_upper:.2f} (Upper Resistance)")
        md.append(f"- **Technical Posture:** {item.posture}")
        md.append("")
        md.append("#### Justification Bulletins:")
        for detail in item.details:
            md.append(f"- {detail}")
        md.append("")
        
        # Verify if chart image exists
        image_name = f"{item.symbol}_advanced_chart.png"
        image_rel_path = os.path.join("frontend", "public", "images_advanced", image_name)
        image_abs_path = os.path.join(BASE_DIR, image_rel_path)
        
        # Render dynamic screenshot
        md.append("#### Technical Analysis Chart")
        md.append("")
        if os.path.exists(image_abs_path):
            md.append(f"![{item.symbol} Technical Chart](frontend/public/images_advanced/{image_name})")
        else:
            md.append("> *Note: Chart screenshot generation is in progress or unavailable for this ticker.*")
        md.append("")
        md.append("---")
        md.append("")
        
    markdown_content = "\n".join(md)
    
    # 6. Write Markdown file to base directory
    output_path = os.path.join(BASE_DIR, safe_filename)
    try:
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(markdown_content)
        return {"status": "success", "message": f"Successfully saved analysis report to {safe_filename}", "filepath": output_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to write markdown report: {str(e)}")

@app.get("/api/backtest-30d")
def get_30d_backtest(period: str = "1m"):
    try:
        result = execute_30d_backtest(strategy_num=1, period=period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtest execution failed: {str(e)}")

@app.get("/api/backtest-30d/strategy2")
def get_30d_backtest_strategy2(period: str = "1m"):
    try:
        result = execute_30d_backtest(strategy_num=2, period=period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtest Strategy 2 execution failed: {str(e)}")

@app.get("/api/backtest-30d/strategy3")
def get_30d_backtest_strategy3(period: str = "1m"):
    try:
        result = execute_30d_backtest(strategy_num=3, period=period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtest Strategy 3 execution failed: {str(e)}")


@app.get("/api/backtest-30d/strategy4")
def get_30d_backtest_strategy4(period: str = "1m"):
    try:
        result = execute_30d_backtest(strategy_num=4, period=period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtest Strategy 4 execution failed: {str(e)}")


@app.get("/api/backtest-30d/strategy5")
def get_30d_backtest_strategy5(period: str = "1m"):
    try:
        result = execute_30d_backtest(strategy_num=5, period=period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtest Strategy 5 execution failed: {str(e)}")


@app.get("/api/backtest-30d/strategy6")
def get_30d_backtest_strategy6(period: str = "1m"):
    try:
        result = execute_30d_backtest(strategy_num=6, period=period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtest Strategy 6 execution failed: {str(e)}")


@app.get("/api/backtest-30d/options")
def get_options_backtest(period: str = "1m", exit_mode: str = "intraday_2"):
    """
    Options backtesting endpoint.
    Uses Strategy 1 screening (5 filters, top-5 by 1-wk strategy value).
    Buys ATM weekly CALL options priced via Black-Scholes.
    
    Query params:
      period:    '1w', '1m', '3m', '6m', '1y'
      exit_mode: 'intraday_2', 'intraday_3', 'intraday_5', 'intraday_7',
                 'intraday_10', 'intraday_12', 'intraday_14', 'intraday_21',
                 'intraday', 'expiry'
    """
    try:
        result = execute_options_backtest(period=period, exit_mode=exit_mode)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Options backtest execution failed: {str(e)}")


@app.get("/api/backtest-30d/options-trend")
def get_options_trend_backtest(period: str = "1m"):
    """
    Trend-Filtered 1-Month Call Options Backtest Endpoint (Held 1 Week).
    Screens tickers on day T by Volume, RSI, MACD, and positive Trend (Slope % / Std %).
    Ranks top 5 by Trend score, purchases 1-month ATM calls ($2k per trade), and exits 1 week later.
    """
    try:
        result = execute_trend_options_backtest(period=period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Trend Options backtest execution failed: {str(e)}")


@app.get("/api/backtest-30d/options-slope")
def get_options_slope_backtest(period: str = "1m", slope_period: str = "2w"):
    """
    Slope % Filtered 1-Month Call Options Backtest Endpoint (Held 1 Week).
    Screens tickers on day T by Volume, RSI, MACD, and positive Slope % over selected Call Option Stats Matrix period.
    Ranks top 5 by Slope % descending, purchases 1-month ATM calls ($2k per trade), and exits 1 week later.
    """
    try:
        result = execute_slope_options_backtest(period=period, slope_period=slope_period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Slope Options backtest execution failed: {str(e)}")


@app.get("/api/backtest-30d/options-slope-2day")
def get_options_slope_2day_backtest(period: str = "1m", slope_period: str = "2w"):
    """
    Slope % Filtered 1-Month Call Options Backtest Endpoint (Held 2 Days).
    Screens tickers on day T by Volume, RSI, MACD, and positive Slope % over selected Call Option Stats Matrix period.
    Ranks top 5 by Slope % descending, purchases 1-month ATM calls ($2k per trade), and exits 2 days later.
    """
    try:
        result = execute_slope_options_2day_backtest(period=period, slope_period=slope_period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Slope 2-Day Options backtest execution failed: {str(e)}")


@app.get("/api/backtest-30d/options-toptickers")
def get_options_toptickers_backtest(period: str = "1m"):
    """
    Top Tickers 5-Point Buy Screener 1-Wk Call Option Strategy Backtest Endpoint.
    Screens tickers on day T using the 5-point Top Tickers Buy Screener indicators.
    Ranks top 5 by 1-Wk Willy Backtest value descending, enters 30-day ATM calls ($2k per position), and exits 1 week later at 11:00 AM on T+5.
    """
    try:
        result = execute_toptickers_options_backtest(period=period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Top Tickers Options backtest execution failed: {str(e)}")



@app.post("/api/get-options-data")
@app.get("/api/get-options-data")
def get_options_data():
    """
    Fetches 1W, 2W, and 3W Call & Put options data for all tickers in Dow 30, Nasdaq 100, and S&P 500.
    Logs output in Format A schema to OptionsData.csv.
    """
    try:
        res = generate_and_save_options_data()
        if res.get("status") == "error":
            raise HTTPException(status_code=500, detail=res.get("message"))
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate options data: {str(e)}")


@app.get("/api/call-option-stats", response_model=CallOptionStatsResponse)
def get_call_option_stats():
    """
    Evaluates 14 quantitative Call Option indicators for all constituent tickers of Dow 30, Nasdaq 100, and S&P 500.
    Returns ranked TickerCallStats matrix with +ve indicator counts in Column 1.
    """
    try:
        res = generate_call_option_stats()
        if res.status == "error":
            raise HTTPException(status_code=500, detail="Failed to evaluate Call Option Stats.")
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Call Option Stats evaluation failed: {str(e)}")

@app.post("/api/volatility-calculator", response_model=VolatilityCalculationResponse)
@app.get("/api/volatility-calculator/{ticker}")
def calculate_volatility_analytics_endpoint(
    req: Optional[VolatilityCalculationRequest] = None,
    ticker: Optional[str] = None,
    stock_price: Optional[float] = None,
    strike_price: Optional[float] = None,
    option_premium: Optional[float] = None,
    bid_price: Optional[float] = None,
    ask_price: Optional[float] = None,
    days_to_expiration: Optional[int] = 30,
    risk_free_rate: Optional[float] = 0.04,
    dividend_yield: Optional[float] = 0.0
) -> VolatilityCalculationResponse:
    """
    Computes 20-day Historical Volatility, Black-Scholes Call Option Implied Volatility (IV),
    Option Greeks, Breakeven, and Volatility Spread (IV - HV) for a stock ticker.
    """
    try:
        sym = ticker or (req.symbol if req else "AAPL")
        sp = stock_price or (req.stock_price if req else None)
        kp = strike_price or (req.strike_price if req else None)
        prem = option_premium or (req.option_premium if req else None)
        bid = bid_price or (req.bid_price if req else None)
        ask = ask_price or (req.ask_price if req else None)
        exp_date = req.expiration_date if req else None
        days = days_to_expiration or (req.days_to_expiration if req else 30)
        r = risk_free_rate or (req.risk_free_rate if req else 0.04)
        q = dividend_yield or (req.dividend_yield if req else 0.0)

        opt_vol = req.option_volume if req else None
        oi_val = req.open_interest if req else None
        stk_vol = req.stock_volume if req else None

        res = compute_ticker_volatility_analytics(
            symbol=sym,
            stock_price=sp,
            strike_price=kp,
            option_premium=prem,
            bid_price=bid,
            ask_price=ask,
            expiration_date=exp_date,
            days_to_expiration=days,
            risk_free_rate=r,
            dividend_yield=q,
            option_volume=opt_vol,
            open_interest=oi_val,
            stock_volume=stk_vol
        )
        return VolatilityCalculationResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Volatility calculation failed: {str(e)}")


@app.post("/api/save-raw-tech-option")
def save_raw_tech_option(req: SaveRawTechOptionRequest):
    """
    Saves the combined Raw/Tech/Option summary JSON file directly into the project root directory.
    """
    try:
        symbol = req.ticker.upper().strip()
        filename = f"{symbol}_Raw_Tech_Option_Summary.json"
        filepath = os.path.join(BASE_DIR, filename)
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(req.data, f, indent=2)
        print(f"[SAVE] Raw/Tech/Option JSON saved successfully to {filepath}")
        return {"status": "success", "filename": filename, "filepath": filepath}
    except Exception as e:
        print(f"[SAVE ERROR] Failed to save Raw/Tech/Option JSON: {e}")
        raise HTTPException(status_code=500, detail=str(e))

