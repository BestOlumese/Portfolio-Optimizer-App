"use client";

import { useState } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import { Activity, AlertTriangle, TrendingUp, ShieldAlert, DollarSign } from "lucide-react";

export default function QuantDashboard() {
  const [tickers, setTickers] = useState<string[]>(["AAPL", "MSFT", "GOOGL", "NVDA"]);
  const [newTicker, setNewTicker] = useState("");
  const [startDate, setStartDate] = useState("2024-01-02");
  const [endDate, setEndDate] = useState("2025-12-31");
  const [investment, setInvestment] = useState(10000);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState("");

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  const handleAddTicker = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && newTicker.trim() !== "") {
      const upperTicker = newTicker.trim().toUpperCase();
      if (!tickers.includes(upperTicker)) {
        setTickers([...tickers, upperTicker]);
      }
      setNewTicker("");
    }
  };

  const removeTicker = (t: string) => {
    setTickers(tickers.filter((ticker) => ticker !== t));
  };

  const runEngine = async () => {
    setLoading(true);
    setError("");
    setResults(null);

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/optimize", {
        tickers,
        start_date: startDate,
        end_date: endDate,
        initial_investment: investment,
      });
      setResults(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Engine failed to process request.");
    } finally {
      setLoading(false);
    }
  };

  const formatChartData = (allocation: Record<string, number>) => {
    return Object.entries(allocation).map(([name, value]) => ({ name, value }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="border-b border-slate-800 pb-6">
          <h1 className="text-4xl font-bold text-white flex items-center gap-3">
            <Activity className="text-emerald-500" size={36} />
            Algorithmic Portfolio Optimizer
          </h1>
          <p className="text-slate-400 mt-2 text-lg">
            Markowitz Optimization & Stochastic Risk Modeling
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
            <h2 className="text-xl font-semibold text-white border-b border-slate-800 pb-2">Simulation Parameters</h2>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Asset Basket (Press Enter)</label>
              <input
                type="text"
                value={newTicker}
                onChange={(e) => setNewTicker(e.target.value)}
                onKeyDown={handleAddTicker}
                placeholder="e.g. TSLA"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-emerald-500 uppercase"
              />
              <div className="flex flex-wrap gap-2 mt-3">
                {tickers.map((t) => (
                  <span key={t} className="bg-slate-800 px-3 py-1 rounded-full text-sm flex items-center gap-2 border border-slate-700">
                    {t}
                    <button onClick={() => removeTicker(t)} className="text-red-400 hover:text-red-300 font-bold">×</button>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Initial Capital ($)</label>
              <input
                type="number"
                value={investment}
                onChange={(e) => setInvestment(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              onClick={runEngine}
              disabled={loading || tickers.length < 2}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-900/20"
            >
              {loading ? "Crunching Matrices..." : "Run Optimization Engine"}
            </button>

            {error && (
              <div className="bg-red-950/50 border border-red-900 text-red-400 p-4 rounded-lg flex items-start gap-3 text-sm">
                <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-6">
            {!results && !loading && (
              <div className="h-full min-h-[400px] border-2 border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-500">
                Configure parameters and run the engine to view mathematics.
              </div>
            )}

            {loading && (
              <div className="h-full min-h-[400px] border border-slate-800 rounded-xl flex flex-col items-center justify-center text-emerald-500 bg-slate-900 space-y-4">
                <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
                <p className="animate-pulse">Solving linear programming models...</p>
              </div>
            )}

            {results && !loading && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-slate-400 text-sm mb-1">Expected Annual Return</p>
                        <h3 className="text-3xl font-bold text-emerald-400">+{results.future_projections.expected_annual_return_percent}%</h3>
                      </div>
                      <TrendingUp className="text-emerald-500/50" size={24} />
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-slate-400 text-sm mb-1">Expected Volatility</p>
                        <h3 className="text-3xl font-bold text-amber-400">{results.future_projections.expected_annual_risk_percent}%</h3>
                      </div>
                      <Activity className="text-amber-500/50" size={24} />
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-red-900/50 p-6 rounded-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10"><ShieldAlert size={64} className="text-red-500" /></div>
                    <div className="relative z-10">
                      <p className="text-slate-400 text-sm mb-1">30-Day Value at Risk (95%)</p>
                      <h3 className="text-3xl font-bold text-red-400">-${Math.abs(results.stress_test_30_days.value_at_risk_95).toLocaleString()}</h3>
                      <p className="text-xs text-slate-500 mt-2">Monte Carlo Simulation</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl min-h-[350px] flex flex-col">
                    <h3 className="text-lg font-semibold mb-4 border-b border-slate-800 pb-2">Mathematical Allocation</h3>
                    <div className="flex-1">
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie data={formatChartData(results.allocation)} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                            {formatChartData(results.allocation).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => `${value}%`} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <h3 className="text-lg font-semibold mb-6 border-b border-slate-800 pb-2 flex items-center justify-between">
                      Historical Backtest
                      {results.historical_backtest.outperformed_market ? (
                         <span className="text-xs font-bold bg-emerald-900/50 text-emerald-400 px-2 py-1 rounded">BEAT S&P 500</span>
                      ) : (
                         <span className="text-xs font-bold bg-red-900/50 text-red-400 px-2 py-1 rounded">UNDERPERFORMED</span>
                      )}
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center bg-slate-950 p-4 rounded-lg border border-slate-800">
                        <span className="text-slate-400">Final Portfolio Value</span>
                        <span className="text-xl font-bold text-white flex items-center"><DollarSign size={16} className="text-emerald-500 mr-1"/>{results.historical_backtest.final_portfolio_value.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-950 p-4 rounded-lg border border-slate-800">
                        <span className="text-slate-400">Final S&P 500 Value</span>
                        <span className="text-xl font-bold text-slate-300 flex items-center"><DollarSign size={16} className="text-slate-500 mr-1"/>{results.historical_backtest.final_benchmark_value.toLocaleString()}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                          <p className="text-xs text-slate-500 mb-1">Max Drawdown</p>
                          <p className="font-bold text-red-400">{results.historical_backtest.max_drawdown_percent}%</p>
                        </div>
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                          <p className="text-xs text-slate-500 mb-1">Sharpe Ratio</p>
                          <p className="font-bold text-blue-400">{results.historical_backtest.sharpe_ratio}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl mt-6">
                  <h3 className="text-lg font-semibold mb-4 border-b border-slate-800 pb-2 flex items-center gap-2">
                    <TrendingUp className="text-emerald-500" size={20} />
                    Historical Growth: Algorithm vs S&P 500
                  </h3>
                  <div className="h-[400px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={results.historical_backtest.history}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="date" stroke="#64748b" tickFormatter={(tick) => tick.substring(0, 7)} minTickGap={30} />
                        <YAxis stroke="#64748b" domain={['auto', 'auto']} tickFormatter={(tick) => `$${tick.toLocaleString()}`} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} itemStyle={{ color: '#e2e8f0' }} formatter={(value: number) => `$${value.toLocaleString()}`} labelFormatter={(label) => `Date: ${label}`} />
                        <Legend verticalAlign="top" height={36} />
                        <Line type="monotone" dataKey="portfolio" name="Optimized Portfolio (Your Math)" stroke="#10b981" strokeWidth={3} dot={false} />
                        <Line type="monotone" dataKey="benchmark" name="S&P 500 (Market Benchmark)" stroke="#64748b" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}