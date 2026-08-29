import { useData } from '../../context/DataContext'
import { MapPin, AlertTriangle, Droplets, Activity, HeartPulse, Info } from 'lucide-react'
import { Tooltip as ReactTooltip } from 'react-tooltip'

const CityOverviewPanel = () => {
  const { zones, systemMetrics, alerts } = useData()

  // Calculate metrics
  const totalZones = zones.length
  const lowPressureZones = zones.filter(z => z.pressure < z.minPressure).length
  const activeLeakAlerts = alerts.filter(
    a => (a.type === 'leak' || a.title.toLowerCase().includes('leak')) && !a.acknowledged
  ).length
  const activeCriticalAlerts = alerts.filter(
    a => a.severity === 'critical' && !a.acknowledged
  ).length
  const nonRevenueWater = systemMetrics?.nonRevenueWater || 0

  // Health Score Calculation
  let healthScore = 100
  const penalties = []

  // 1. Alerts Penalty: -5 per critical alert (capped at 20)
  const alertPenalty = Math.min(20, activeCriticalAlerts * 5)
  if (alertPenalty > 0) {
    healthScore -= alertPenalty
    penalties.push(`-${alertPenalty} due to ${activeCriticalAlerts} critical alerts`)
  }

  // 2. Map Penalty: -3 per Low Pressure Zone (capped at 30)
  const pressurePenalty = Math.min(30, lowPressureZones * 3)
  if (pressurePenalty > 0) {
    healthScore -= pressurePenalty
    penalties.push(`-${pressurePenalty} due to ${lowPressureZones} low pressure zones`)
  }

  // 3. Efficiency Penalty: -1 for every % of NRW above 25%
  const nrwBaseline = 25
  const nrwExcess = Math.max(0, nonRevenueWater - nrwBaseline)
  const efficiencyPenalty = Math.min(20, Math.floor(nrwExcess))
  if (efficiencyPenalty > 0) {
    healthScore -= efficiencyPenalty
    penalties.push(`-${efficiencyPenalty} due to high NRW (${nonRevenueWater}%)`)
  }

  // 4. Active Leaks Penalty: -5 per leak (capped at 20)
  const leakPenalty = Math.min(20, activeLeakAlerts * 5)
  if (leakPenalty > 0) {
    healthScore -= leakPenalty
    penalties.push(`-${leakPenalty} due to ${activeLeakAlerts} active leaks`)
  }

  healthScore = Math.max(0, Math.round(healthScore))

  // Calculate hierarchy metrics
  const { selectedTalukas } = useData()
  const activeTalukas = selectedTalukas.length
  const activeZones = activeTalukas * 13 // Fixed hierarchy: 13 Zones per Taluka
  const activeDMAs = zones.length        // Actual DMA nodes in the system

  const metrics = [
    {
      label: 'Active Talukas',
      value: activeTalukas,
      icon: MapPin,
      color: 'blue',
      subtext: activeTalukas > 5
        ? `${selectedTalukas.slice(0, 5).join(', ')} ... +${activeTalukas - 5} more`
        : selectedTalukas.join(', ')
    },
    {
      label: 'Active Zones',
      value: activeZones,
      icon: MapPin,
      color: 'blue',
      subtext: `Total Zones across ${activeTalukas} regions`
    },
    {
      label: 'Active DMAs',
      value: activeDMAs,
      icon: Droplets,
      color: 'blue',
      subtext: `Aggregated DMA nodes monitoring Areas`
    },
    {
      label: 'Critical Alerts',
      value: activeCriticalAlerts,
      icon: AlertTriangle,
      color: activeCriticalAlerts > 0 ? 'red' : 'green',
      subtext: 'Immediate action required',
      alert: activeCriticalAlerts > 0
    },
  ]

  const getStyle = (color, isAlert) => {
    const styles = {
      blue: { icon: 'text-municipal-blue-600 bg-municipal-blue-50', text: 'text-municipal-blue-700' },
      green: { icon: 'text-green-600 bg-green-50', text: 'text-green-700' },
      amber: { icon: 'text-amber-600 bg-amber-50', text: 'text-amber-700' },
      red: { icon: 'text-red-600 bg-red-50', text: 'text-red-700' },
    }
    const s = styles[color] || styles.blue

    if (isAlert) {
      return { ...s, container: `border-${color}-200 ring-1 ring-${color}-100` }
    }
    return { ...s, container: 'border-municipal-surface-border' }
  }

  const getHealthColor = (score) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-amber-500'
    return 'text-red-600'
  }

  const getHealthLabel = (score) => {
    if (score >= 90) return 'Excellent'
    if (score >= 70) return 'Stable'
    if (score >= 50) return 'Attention Needed'
    return 'Critical Condition'
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      {/* Health Score Hero Card - Spans 1 column on LG */}
      <div className="lg:col-span-1 bg-white rounded-xl border border-municipal-gray-200 p-6 shadow-sm flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-all duration-300">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <HeartPulse className="w-32 h-32 text-municipal-blue-900" />
        </div>

        <div className="flex items-center gap-2 mb-4 relative z-10">
          <div className="p-2 bg-municipal-blue-50 rounded-lg text-municipal-blue-600">
            <Activity className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-municipal-gray-500">
            System Health
          </span>
          <div
            className="ml-auto cursor-help text-municipal-gray-400 hover:text-municipal-blue-600 transition-colors"
            data-tooltip-id="health-tooltip"
            data-tooltip-html={penalties.length > 0 ? penalties.join('<br/>') : 'System operating at peak efficiency'}
          >
            <Info className="w-4 h-4" />
          </div>
          <ReactTooltip id="health-tooltip" className="z-50 px-3 py-2 text-xs font-medium bg-gray-900 text-white rounded-lg shadow-xl" />
        </div>

        <div className="relative z-10 flex flex-col justify-end flex-1">
          <div className="flex items-baseline gap-1">
            <span className={`text-6xl font-black tracking-tighter ${getHealthColor(healthScore)}`}>
              {healthScore}
            </span>
            <span className="text-lg font-bold text-gray-400">/100</span>
          </div>
          <p className={`text-sm font-bold mt-2 ${getHealthColor(healthScore)} opacity-90 uppercase tracking-wide`}>
            {getHealthLabel(healthScore)}
          </p>

          <div className="mt-4 w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-out ${healthScore >= 90 ? 'bg-green-500' :
                healthScore >= 70 ? 'bg-amber-500' : 'bg-red-500'
                }`}
              style={{ width: `${healthScore}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Other Metrics - Spans remaining columns */}
      {metrics.map((metric, index) => {
        const Icon = metric.icon
        const style = getStyle(metric.color, metric.alert)

        return (
          <div
            key={index}
            className={`bg-white rounded-xl border ${style.container} p-6 shadow-sm hover:shadow-md transition-all duration-300 lg:col-span-1 flex flex-col justify-between group`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className={`p-3 rounded-xl transition-colors ${style.icon}`}>
                <Icon className="w-6 h-6" />
              </div>
              {metric.alert && (
                <div className="animate-pulse w-2 h-2 rounded-full bg-red-500"></div>
              )}
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-municipal-gray-400 mb-1 group-hover:text-municipal-gray-500 transition-colors">
                {metric.label}
              </p>
              <h3 className="text-4xl font-black text-municipal-gray-900 tracking-tight mb-2">
                {metric.value}
              </h3>
              <div className="flex items-center text-xs font-medium pt-3 border-t border-gray-50 mt-2">
                <span className={`${style.text} truncate`}>
                  {metric.subtext}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default CityOverviewPanel
