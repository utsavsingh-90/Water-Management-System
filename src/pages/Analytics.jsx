import { useData } from '../context/DataContext'
import { useState, useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  AlertTriangle,
  Droplets,
  AlertCircle,
  CheckCircle2,
  Activity,
  ArrowRight,
  Filter
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, ReferenceLine, AreaChart, Area } from 'recharts'

import WaterBehaviorAnalysis from '../components/WaterBehaviorAnalysis'

// --- CONSTANTS & CONFIGURATION ---

const TALUKAS = [
  "Madha", "North Solapur", "South Solapur", "Akkalkot", "Barshi",
  "Karmala", "Mohol", "Pandharpur", "Malshiras", "Mangalwedha", "Sangola"
];

// Zone Generation Logic (Deterministic for demo info)
const getZonesForTaluka = (taluka) => {
  if (taluka === 'all') return [];
  // Generate 8-13 zones based on taluka name length
  const count = (taluka.length % 6) + 8;
  return Array.from({ length: count }, (_, i) => ({
    id: `z-${taluka.substring(0, 2)}-${i + 1}`,
    name: `Zone ${i + 1} - ${['Central', 'Market', 'Industrial', 'Residential', 'Hospital', 'School', 'Station', 'Old City', 'Extension', 'MIDC'][i % 10]}`
  }));
};

const getDMAsForZone = (zoneId) => {
  if (zoneId === 'all') return [];
  // Generate 3-6 DMAs
  const count = (zoneId.length % 4) + 3;
  return Array.from({ length: count }, (_, i) => ({
    id: `${zoneId}-d${i + 1}`,
    name: `DMA ${i + 1}`
  }));
};

const Analytics = () => {
  const { zones, systemMetrics } = useData()
  const [timeRange, setTimeRange] = useState('6h') // Default to 6h for forecast focus
  const location = useLocation()

  // Handle Hash Scrolling - DISABLED
  // useEffect(() => {
  //   if (location.hash === '#simulation-section') {
  //     const element = document.getElementById('simulation-section');
  //     if (element) {
  //       setTimeout(() => {
  //         element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  //         // Optional: Add a flash effect
  //         element.classList.add('ring-4', 'ring-blue-100');
  //         setTimeout(() => element.classList.remove('ring-4', 'ring-blue-100'), 2000);
  //       }, 500); // Small delay to ensure render
  //     }
  //   }
  // }, [location]);

  // --- HIERARCHY STATE ---
  const [selectedTaluka, setSelectedTaluka] = useState('North Solapur')
  const [selectedZone, setSelectedZone] = useState('all')
  const [selectedDMA, setSelectedDMA] = useState('all')

  const [availableZones, setAvailableZones] = useState([])
  const [availableDMAs, setAvailableDMAs] = useState([])

  const [isHierarchyLoading, setIsHierarchyLoading] = useState(false)

  // --- SIMULATION STATE ---
  const [scenarioType, setScenarioType] = useState('increase_pressure')
  const [pressureAdjustment, setPressureAdjustment] = useState(0)

  // --- EFFECT: Update Zones when Taluka changes ---
  useEffect(() => {
    setIsHierarchyLoading(true);
    const zones = getZonesForTaluka(selectedTaluka);
    setAvailableZones(zones);
    setSelectedZone('all'); // Reset child
    setSelectedDMA('all');  // Reset grandchild

    // Simulate network delay
    setTimeout(() => setIsHierarchyLoading(false), 400);
  }, [selectedTaluka]);

  // --- EFFECT: Update DMAs when Zone changes ---
  useEffect(() => {
    if (selectedZone !== 'all') {
      setIsHierarchyLoading(true);
      const dmas = getDMAsForZone(selectedZone);
      setAvailableDMAs(dmas);
      setSelectedDMA('all');
      setTimeout(() => setIsHierarchyLoading(false), 300);
    } else {
      setAvailableDMAs([]);
      setSelectedDMA('all');
    }
  }, [selectedZone]);


  // --- DYNAMIC ANALYTICS CALCULATIONS ---

  // 1. Filter Metrics based on selection
  const currentScopeMetrics = useMemo(() => {
    // Determine base pressure based on selection "depth"
    // Taluka level: Avg 45, Zone: Avg 40, DMA: Avg 35 (just for variation)
    let base = 45;
    if (selectedDMA !== 'all') base = 32;
    else if (selectedZone !== 'all') base = 38;

    // Add "random" noise based on name chars
    const noise = (selectedTaluka.length + selectedZone.length) % 10;
    const avgPressure = base + noise + (pressureAdjustment * 0.8); // Adjustment affects avg

    return {
      avgPressure: avgPressure.toFixed(1),
      efficiency: Math.min(98, 75 + noise + (pressureAdjustment > 0 ? 5 : -5)).toFixed(1),
      activeAlerts: Math.max(0, 5 - Math.floor(pressureAdjustment / 2)),
    };
  }, [selectedTaluka, selectedZone, selectedDMA, pressureAdjustment]);


  // 2. Generate Forecast Data (Reactive)
  const forecastData = useMemo(() => {
    const data = [];
    const currentHour = new Date().getHours();

    // Deterministic seed
    const seed = (selectedTaluka.length * 2) + (selectedZone.length * 3) + (selectedDMA.length * 5);

    for (let i = 0; i <= 6; i++) {
      const hour = (currentHour + i) % 24;
      const timeLabel = `${hour}:00`;

      // Base curve: Morning peak (6-9) & Evening peak (18-21)
      let demandFactor = 1.0;
      if ((hour >= 6 && hour <= 9) || (hour >= 18 && hour <= 21)) demandFactor = 0.8; // High demand = Low Pressure
      else demandFactor = 1.2; // Low demand = High Pressure

      // Base Pressure
      let pressure = 40 * demandFactor;

      // Add Selection Noise
      pressure += (seed % 10) - 5;

      // Apply Operation Adjustment (Immediate simulator effect)
      pressure += pressureAdjustment;

      // Ensure realistic bounds
      pressure = Math.max(10, Math.min(90, pressure));

      data.push({
        time: timeLabel,
        pressure: parseFloat(pressure.toFixed(1)),
        minThreshold: 30, // Fixed Safety Threshold
        maxThreshold: 60,
        warning: pressure < 30 || pressure > 65
      });
    }
    return data;
  }, [selectedTaluka, selectedZone, selectedDMA, pressureAdjustment]);


  // 3. Risk & Impact Analysis
  const impactAnalysis = useMemo(() => {
    const minP = Math.min(...forecastData.map(d => d.pressure));
    const maxP = Math.max(...forecastData.map(d => d.pressure));

    let risk = "Normal";
    let riskColor = "#10b981"; // green

    if (minP < 25) { risk = "Critical Low"; riskColor = "#ef4444"; }
    else if (minP < 30) { risk = "Warning Low"; riskColor = "#f59e0b"; }
    else if (maxP > 70) { risk = "Critical High"; riskColor = "#ef4444"; }

    // Impact calculation
    const tailEndImprovement = Math.max(0, (pressureAdjustment * 2.5)).toFixed(1);
    const leakageRisk = pressureAdjustment > 5 ? "High" : pressureAdjustment > 2 ? "Moderate" : "Low";

    return { risk, riskColor, tailEndImprovement, leakageRisk, minP, maxP };
  }, [forecastData, pressureAdjustment]);


  // --- RENDER HELPERS ---

  return (
    <div className="space-y-6 pb-20 animate-fade-in">

      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Analytics & Decision Support</h1>
          <p className="text-sm text-gray-500 mt-1">Real-time hydraulic modeling and predictive operations.</p>
        </div>

        {/* Time Filter */}
        <div className="bg-white p-1 rounded-lg border border-gray-200 flex shadow-sm">
          {['6h', '24h', '7d'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${timeRange === range
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              {range === '6h' ? 'Next 6 Hours' : range === '24h' ? 'Past 24 Hours' : '7 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Hierarchical Selection Bar */}
      <div className="sticky top-0 z-50 bg-white p-5 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden mb-6">
        {isHierarchyLoading && (
          <div className="absolute top-0 left-0 w-full h-1 bg-blue-100 overflow-hidden">
            <div className="h-full bg-blue-500 animate-progress"></div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Taluka */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
              <Filter size={12} /> Taluka
            </label>
            <select
              value={selectedTaluka}
              onChange={(e) => setSelectedTaluka(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 transition-colors"
            >
              {TALUKAS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Zone */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
              <Activity size={12} /> Zone
            </label>
            <select
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
              disabled={!availableZones.length}
              className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <option value="all">Select Zone...</option>
              {availableZones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
          </div>

          {/* DMA */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
              <Droplets size={12} /> DMA (District Metered Area)
            </label>
            <select
              value={selectedDMA}
              onChange={(e) => setSelectedDMA(e.target.value)}
              disabled={!availableDMAs.length}
              className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <option value="all">Select DMA...</option>
              {availableDMAs.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* 3. Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: Forecast Graph (8 cols) */}
        <div className="lg:col-span-8 space-y-6">

          {/* Pressure Forecast Card - Standardized Style */}
          <div className="bg-white rounded-lg border border-municipal-gray-200 p-6 shadow-sm">

            {/* Header Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="text-gray-400 w-5 h-5" />
                  Pressure Forecast <span className="text-gray-400 font-normal text-sm ml-2">| Next 6 Hours</span>
                </h2>
                <p className="text-sm text-gray-500 mt-1">Predicted hydraulic pressure based on consumption patterns.</p>
              </div>

              <div className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-2 ${impactAnalysis.risk === 'Normal' ? 'bg-white text-gray-700 border-gray-200' :
                  impactAnalysis.risk.includes('Critical') ? 'bg-white text-red-700 border-red-200' :
                    'bg-white text-amber-700 border-amber-200'
                }`}>
                <div className={`w-2 h-2 rounded-full ${impactAnalysis.risk === 'Normal' ? 'bg-green-500' :
                    impactAnalysis.risk.includes('Critical') ? 'bg-red-500' :
                      'bg-amber-500'
                  }`}></div>
                {impactAnalysis.risk.toUpperCase()}
              </div>
            </div>

            {/* Metrics Row (Moved ABOVE Chart for better visibility) */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Average Pressure</p>
                <p className="text-xl font-bold text-gray-900">{currentScopeMetrics.avgPressure} <span className="text-xs font-normal text-gray-400">PSI</span></p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Lowest Predicted</p>
                <p className={`text-xl font-bold ${impactAnalysis.minP < 30 ? 'text-red-600' : 'text-gray-900'}`}>
                  {impactAnalysis.minP} <span className="text-xs font-normal text-gray-400">PSI</span>
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Highest Predicted</p>
                <p className="text-xl font-bold text-gray-900">{impactAnalysis.maxP} <span className="text-xs font-normal text-gray-400">PSI</span></p>
              </div>
            </div>

            {/* Chart Region */}
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPressure" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="time"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    domain={[0, 80]}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                    labelStyle={{ color: '#94a3b8', marginBottom: '5px' }}
                  />

                  {/* Safety Thresholds */}
                  <ReferenceLine y={30} stroke="#f59e0b" strokeDasharray="3 3" label={{ position: 'insideTopRight', value: 'Min Threshold', fill: '#f59e0b', fontSize: 10 }} />

                  <Area
                    type="monotone"
                    dataKey="pressure"
                    stroke="#64748b"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorPressure)"
                    animationDuration={1000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Simulation & Impact (4 cols) */}
        <div className="lg:col-span-4 space-y-6">

          {/* Simulation Panel */}
          <div id="simulation-section" className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-blue-500 scroll-mt-24">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">What-If Simulation</h2>
              <p className="text-xs text-gray-500 mt-1">Simulate operational changes.</p>
            </div>

            <div className="space-y-6">
              {/* Scenario */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">SCENARIO TYPE</label>
                <select
                  value={scenarioType}
                  onChange={(e) => setScenarioType(e.target.value)}
                  className="w-full bg-white border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5"
                >
                  <option value="increase_pressure">Pressure Boosting</option>
                  <option value="reduce_pressure">Pressure Reduction</option>
                  <option value="emergency_shutdown">Emergency Shutdown</option>
                </select>
              </div>

              {/* Slider */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-medium text-gray-700">PRESSURE ADJUSTMENT</label>
                  <span className={`text-sm font-bold ${pressureAdjustment > 0 ? 'text-blue-600' : pressureAdjustment < 0 ? 'text-amber-600' : 'text-gray-600'}`}>
                    {pressureAdjustment > 0 ? '+' : ''}{pressureAdjustment} PSI
                  </span>
                </div>
                <input
                  type="range"
                  min="-10"
                  max="15"
                  step="1"
                  value={pressureAdjustment}
                  onChange={(e) => setPressureAdjustment(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                  <span>-10 PSI</span>
                  <span>0</span>
                  <span>+15 PSI</span>
                </div>
              </div>
            </div>

            {/* Impact Results */}
            <div className="mt-8 space-y-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest border-b border-gray-100 pb-2 mb-3">Projected Impact</h3>

              <div className="flex justify-between items-center p-3 bg-white rounded-lg border-l-4 border-l-green-500 shadow-sm border-gray-100 border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-50 rounded-full text-gray-500">
                    <ArrowRight size={14} className="-rotate-45" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500">Tail-End Supply</p>
                    <p className="text-sm font-bold text-gray-900">+{impactAnalysis.tailEndImprovement}% Flow</p>
                  </div>
                </div>
              </div>

              <div className={`flex justify-between items-center p-3 rounded-lg border bg-white shadow-sm ${impactAnalysis.leakageRisk === 'High' ? 'border-l-4 border-l-red-500 border-gray-100' :
                  impactAnalysis.leakageRisk === 'Moderate' ? 'border-l-4 border-l-amber-500 border-gray-100' :
                    'border-l-4 border-l-blue-500 border-gray-100'
                }`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full bg-gray-50 text-gray-500`}>
                    <AlertTriangle size={14} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500">Pipe Stress Risk</p>
                    <p className={`text-sm font-bold ${impactAnalysis.leakageRisk === 'High' ? 'text-red-700' : 'text-gray-900'
                      }`}>{impactAnalysis.leakageRisk}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Reset Button */}
            {pressureAdjustment !== 0 && (
              <button
                onClick={() => setPressureAdjustment(0)}
                className="w-full mt-6 py-2 text-xs font-medium text-gray-500 hover:text-gray-800 border border-dashed border-gray-300 rounded hover:border-gray-400 transition-colors"
              >
                Reset Simulation
              </button>
            )}
          </div>

          {/* AI Insight Card */}
          <div className="bg-white border-l-4 border-l-indigo-500 rounded-xl p-6 shadow-sm border border-gray-200 relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-indigo-50 text-indigo-600 p-1.5 rounded-md">
                  <Activity size={16} />
                </span>
                <span className="text-xs font-bold tracking-wider text-indigo-700">AI INSIGHT</span>
              </div>

              <p className="text-sm font-medium leading-relaxed text-gray-700">
                {pressureAdjustment > 5
                  ? "Caution: High pressure boost may cause pipe bursts in older zones (Madha Old City). Recommended cap: +4 PSI."
                  : pressureAdjustment < -5
                    ? "Warning: Reducing pressure by >5 PSI will likely cause water shortages in tail-end DMAs."
                    : "System is operating within optimal parameters. Minor fluctuation expected at 18:00 hrs."}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* 4. Deep Dive Analysis (Full Width) */}
      <div className="w-full">
        <WaterBehaviorAnalysis
          zones={zones}
          selectedTaluka={selectedTaluka}
          selectedZone={selectedZone === 'all' ? null : availableZones.find(z => z.id === selectedZone)}
          selectedDMA={selectedDMA === 'all' ? null : availableDMAs.find(d => d.id === selectedDMA)}
        />
      </div>
    </div>
  )
}

export default Analytics
