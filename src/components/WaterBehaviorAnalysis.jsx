import { useState, useMemo, useEffect } from 'react'
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine
} from 'recharts'
import { Info, AlertTriangle, Droplets, Activity, Zap, CheckCircle2 } from 'lucide-react'

const WaterBehaviorAnalysis = ({ zones = [], selectedTaluka, selectedZone, selectedDMA }) => {
  const [timeRange, setTimeRange] = useState('24h') // 24h, 7d, 30d
  const [chartData, setChartData] = useState([])
  const [metrics, setMetrics] = useState({ stability: 0, drops: 0, avgFlow: 0 })
  const [insight, setInsight] = useState({ message: '', type: 'neutral' })

  // --- 1. DATA GENERATION ENGINE ---
  useEffect(() => {
    // Generate deterministic seed based on selection
    const seed = (selectedTaluka?.length || 0) + (selectedZone?.id?.length || 0) + (selectedDMA?.id?.length || 0);

    // Config based on selection depth
    const basePressure = selectedDMA ? 35 : selectedZone ? 42 : 48; // DMAs have lower pressure usually
    const baseFlow = selectedDMA ? 800 : selectedZone ? 2500 : 8000; // Flow scales up with hierarchy

    // Generate Data Points
    const points = timeRange === '24h' ? 24 : timeRange === '7d' ? 14 : 30;
    const interval = timeRange === '24h' ? 1 : 12; // hours

    const data = [];
    let pressureDrops = 0;
    let flowSum = 0;

    for (let i = 0; i < points; i++) {
      // Time Label
      const date = new Date();
      date.setHours(date.getHours() - ((points - 1 - i) * interval));
      const timeLabel = timeRange === '24h'
        ? date.toLocaleTimeString([], { hour: '2-digit', hour12: true })
        : date.toLocaleDateString([], { day: 'numeric', month: 'short' });

      // Simulate Pattern (Morning/Evening Peaks)
      const hour = date.getHours();
      const isPeak = (hour >= 7 && hour <= 10) || (hour >= 18 && hour <= 21);

      let flow = baseFlow;
      let pressure = basePressure;

      // Apply Logic: High Demand = High Flow + Lower Pressure
      if (isPeak) {
        flow *= 1.4;
        pressure *= 0.85;
      } else {
        flow *= 0.6;
        pressure *= 1.1;
      }

      // Add Noise (Deterministic)
      const noise = Math.sin(i + seed) * (baseFlow * 0.1);
      flow += noise;
      pressure += (noise / 100); // Slight pressure fluctuation

      // Simulate Anomalies based on Seed
      if (seed % 3 === 0 && i === 5) { // Leak Pattern
        flow *= 1.5; // Huge flow
        pressure *= 0.6; // Huge drop
      }

      flow = Math.max(0, flow);
      pressure = Math.max(0, pressure);

      if (pressure < 30) pressureDrops++;
      flowSum += flow;

      data.push({
        time: timeLabel,
        pressure: parseFloat(pressure.toFixed(1)),
        flow: Math.round(flow),
        minThreshold: 30
      });
    }

    setChartData(data);

    // Calculate Metrics
    setMetrics({
      stability: Math.max(0, 100 - (pressureDrops * 8)),
      drops: pressureDrops,
      avgFlow: Math.round(flowSum / points)
    });

    // Valid Insights
    if (pressureDrops > 2) {
      setInsight({
        message: "Frequent pressure drops detected during peak hours. Possible localized leaks.",
        type: 'warning'
      });
    } else if (metrics.stability > 90) {
      setInsight({
        message: "System behavior is stable. Pressure and flow within optimal ranges.",
        type: 'success'
      });
    } else {
      setInsight({
        message: "Minor fluctuations observed. Monitor tail-end sensors.",
        type: 'neutral'
      });
    }

  }, [selectedTaluka, selectedZone, selectedDMA, timeRange]);


  return (
    <div className="bg-white rounded-lg border border-municipal-gray-200 shadow-sm flex flex-col animate-fade-in">

      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Activity className="text-blue-600" size={20} />
            Water Behavior Analysis
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Correlating Flow vs. Pressure to detect anomalies in
            <span className="font-semibold text-blue-600 ml-1">
              {selectedDMA?.name || selectedZone?.name || selectedTaluka || "Solapur District"}
            </span>
          </p>
        </div>

        {/* Time Range Selector */}
        <div className="flex bg-gray-100 p-1 rounded-lg">
          {['24h', '7d', '30d'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${timeRange === range
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
                }`}
            >
              {range.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Content Layout (2 Columns) */}
      <div className="flex flex-col lg:flex-row">

        {/* LEFT: Main Graph (70%) */}
        <div className="lg:w-[70%] p-6 border-r border-gray-100 min-h-[400px]">
          <div className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFlowBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748b" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#64748b" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  dy={10}
                />
                {/* Left Y-Axis: Pressure (Red) */}
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#ef4444', fontSize: 11 }}
                  label={{ value: 'Pressure (PSI)', angle: -90, position: 'insideLeft', fill: '#ef4444', fontSize: 11 }}
                  domain={[0, 80]}
                />
                {/* Right Y-Axis: Flow (Blue) */}
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  label={{ value: 'Flow Rate (L/min)', angle: 90, position: 'insideRight', fill: '#64748b', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ color: '#1e293b', fontWeight: 'bold' }}
                />
                <Legend verticalAlign="top" height={36} />

                <Bar
                  yAxisId="right"
                  dataKey="flow"
                  name="Flow Rate"
                  fill="url(#colorFlowBar)"
                  barSize={12}
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="pressure"
                  name="Pressure"
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={false}
                />
                {/* Minimum Threshold Line */}
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="minThreshold"
                  name="Min Safe Limit"
                  stroke="#f59e0b"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RIGHT: Insights Panel (30%) */}
        <div className="lg:w-[30%] p-6 bg-gray-50 flex flex-col gap-5">

          {/* 1. AI Insight Card */}
          <div className={`p-4 rounded-xl border-l-4 shadow-sm border border-gray-100 bg-white ${insight.type === 'warning' ? 'border-l-amber-500' :
              insight.type === 'success' ? 'border-l-green-500' :
                'border-l-blue-500'
            }`}>
            <div className="flex items-center gap-2 mb-2">
              <Zap size={16} className={
                insight.type === 'warning' ? 'text-amber-500' :
                  insight.type === 'success' ? 'text-green-500' : 'text-blue-500'
              } fill="currentColor" fillOpacity={0.2} />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">AI Insight</span>
            </div>
            <p className="text-sm font-medium text-gray-800 leading-snug">
              {insight.message}
            </p>
          </div>

          {/* 2. Zone Health Metrics */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Zone Health</h3>

            <div className="space-y-4">
              {/* Score */}
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Stability Score</span>
                <span className={`text-lg font-bold ${metrics.stability > 80 ? 'text-green-600' : 'text-amber-600'
                  }`}>{metrics.stability}/100</span>
              </div>
              {/* Progress Bar */}
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-1000 ${metrics.stability > 80 ? 'bg-green-500' : 'bg-amber-500'
                    }`}
                  style={{ width: `${metrics.stability}%` }}
                ></div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="bg-white border border-gray-200 p-2 rounded-lg text-center shadow-sm">
                  <p className="text-[10px] uppercase text-gray-500 font-bold">Drops</p>
                  <p className="text-xl font-bold text-red-700">{metrics.drops}</p>
                </div>
                <div className="bg-white border border-gray-200 p-2 rounded-lg text-center shadow-sm">
                  <p className="text-[10px] uppercase text-gray-500 font-bold">Avg Flow</p>
                  <p className="text-sm font-bold text-gray-800 truncate">{metrics.avgFlow}</p>
                  <p className="text-[9px] text-gray-400">L/min</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Analysis Tip */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 mt-auto shadow-sm">
            <div className="flex gap-3">
              <Info size={18} className="text-gray-400 shrink-0 mt-0.5" />
              <p className="text-xs text-gray-600 leading-relaxed font-medium">
                <strong>Tip:</strong> Consistent low pressure with high flow usually indicates a burst pipe. Check for ground seepage near main junctions.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}

export default WaterBehaviorAnalysis
