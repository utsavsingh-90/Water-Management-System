import { useData } from '../../context/DataContext'
import { AlertTriangle, ArrowRight, Siren, CheckCircle2, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getHierarchy } from '../../utils/hierarchy'

const PriorityZonesPanel = () => {
    const { zones, alerts } = useData()

    // --- Ranking Logic ---
    const rankedZones = zones.map(zone => {
        let score = 0
        let reasons = []
        let action = 'Monitor for stability.'

        // 1. Critical Alerts (+50)
        const criticalAlerts = alerts.filter(a => a.zoneId === zone.id && a.severity === 'critical' && !a.acknowledged)
        if (criticalAlerts.length > 0) {
            score += 50
            reasons.push('Critical Alerts')
            action = 'Immediate field inspection required.'
        }

        // 2. Leak Alerts (+40) - Highest priority specific issue
        const leakAlerts = alerts.filter(a => a.zoneId === zone.id && (a.type === 'leak' || a.title.toLowerCase().includes('leak')) && !a.acknowledged)
        if (leakAlerts.length > 0) {
            score += 40
            reasons.push('Suspected Leak')
            action = 'Dispatch leak detection squad.'
        }

        // 3. Low Pressure (+30)
        if (zone.pressure < zone.minPressure) {
            score += 30
            reasons.push('Low Pressure')
            if (action === 'Monitor for stability.') action = 'Check booster pumps and valves.'
        }

        // 4. Warning Alerts (+20)
        const warningAlerts = alerts.filter(a => a.zoneId === zone.id && a.severity === 'warning' && !a.acknowledged)
        if (warningAlerts.length > 0) {
            score += 20
            reasons.push('Warning Alerts')
        }

        // 5. Geographic Weight (+15)
        // "Elevated" or "Tail-End" get higher priority as they are harder to service
        const isHardToReach = zone.name.includes('Elevated') || zone.name.includes('Tail-End') || zone.area.includes('Elevated') || zone.area.includes('Tail-End')
        if (isHardToReach) {
            score += 15
            if (score > 15) reasons.push('Hard-to-Reach Area') // Only list if there's an actual issue too
        }

        return { ...zone, score, reasons, action }
    })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3) // Top 3 only

    // If no zones have significant score (> 0), show fewer or a "All Good" state
    const criticalZones = rankedZones.filter(z => z.score > 0)

    return (
        <div className="bg-white rounded-lg border border-municipal-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-municipal-gray-900 flex items-center gap-2">
                    <Siren className="w-5 h-5 text-red-600 animate-pulse" />
                    Priority Action Zones
                </h2>
                <span className="text-xs font-medium px-2 py-1 bg-red-100 text-red-700 rounded-full border border-red-200">
                    Top 3 Critical
                </span>
            </div>

            {criticalZones.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-municipal-gray-500">
                    <CheckCircle2 className="w-12 h-12 text-green-500 mb-2 opacity-20" />
                    <p className="text-sm font-medium">System Stable</p>
                    <p className="text-xs">No high-priority zones detected.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {criticalZones.map((zone, index) => (
                        <div key={zone.id} className="group relative bg-white border border-l-4 border-l-red-500 border-municipal-gray-200 rounded-r-lg p-4 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h3 className="font-bold text-municipal-gray-900 text-sm">
                                        Zone {zone.id.split('-')[1]} ({getHierarchy(zone.id).zoneName})
                                    </h3>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <MapPin className="w-3 h-3 text-municipal-gray-400" />
                                        <p className="text-[10px] sm:text-xs text-municipal-gray-500 font-medium">
                                            {getHierarchy(zone.id).fullPath}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-1 justify-end max-w-[50%]">
                                    {zone.reasons.map((r, i) => (
                                        <span key={i} className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-red-50 text-red-700 rounded border border-red-100">
                                            {r}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 my-2 bg-municipal-gray-50 p-2 rounded border border-municipal-gray-100">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                                <p className="text-xs font-medium text-municipal-gray-700 line-clamp-1">
                                    <span className="text-municipal-gray-500 mr-1">Action:</span>
                                    {zone.action}
                                </p>
                            </div>

                            <Link
                                to={`/zone/${zone.id}`}
                                className="flex items-center justify-end gap-1 text-xs font-semibold text-municipal-blue-600 hover:text-municipal-blue-800 transition-colors mt-2"
                            >
                                Inspect Zone <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default PriorityZonesPanel
