import { formatDistanceToNow } from 'date-fns'
import { AlertCircle, AlertTriangle, Info, CheckCircle, Bell, MapPin, ChevronRight } from 'lucide-react'
import { useData } from '../context/DataContext'
import { getHierarchy } from '../utils/hierarchy'
import { useState } from 'react'

const AlertFeed = () => {
    const { alerts, acknowledgeAlert } = useData()
    const [acknowledgingIds, setAcknowledgingIds] = useState(new Set())

    const activeAlerts = alerts.filter(a => !a.acknowledged)
    const acknowledgedAlerts = alerts.filter(a => a.acknowledged)

    const handleAcknowledge = async (id) => {
        setAcknowledgingIds(prev => new Set(prev).add(id))

        // Wait for animation to play
        await new Promise(resolve => setTimeout(resolve, 500))

        await acknowledgeAlert(id)

        // Cleanup (though the item will likely be gone from the DOM anyway)
        setAcknowledgingIds(prev => {
            const next = new Set(prev)
            next.delete(id)
            return next
        })
    }

    const getSeverityStyles = (severity) => {
        switch (severity) {
            case 'critical':
                return {
                    container: 'bg-red-50 border-red-200',
                    icon: 'text-red-600',
                    title: 'text-red-900',
                    text: 'text-red-800',
                    button: 'bg-red-600 hover:bg-red-700 text-white shadow-sm'
                }
            case 'warning':
                return {
                    container: 'bg-amber-50 border-amber-200',
                    icon: 'text-amber-600',
                    title: 'text-amber-900',
                    text: 'text-amber-800',
                    button: 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                }
            case 'leak':
                return {
                    container: 'bg-blue-50 border-blue-200',
                    icon: 'text-blue-600',
                    title: 'text-blue-900',
                    text: 'text-blue-800',
                    button: 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                }
            default:
                return {
                    container: 'bg-gray-50 border-gray-200',
                    icon: 'text-gray-600',
                    title: 'text-gray-900',
                    text: 'text-gray-700',
                    button: 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }
        }
    }

    const getIcon = (severity) => {
        switch (severity) {
            case 'critical': return <AlertCircle className="w-5 h-5" />
            case 'warning': return <AlertTriangle className="w-5 h-5" />
            case 'leak': return <Info className="w-5 h-5" />
            default: return <Info className="w-5 h-5" />
        }
    }

    return (
        <div className="flex flex-col h-full bg-white rounded-xl border border-municipal-gray-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-municipal-gray-100 bg-gray-50/50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-red-100 rounded text-red-600">
                        <Bell className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-municipal-gray-900 leading-none">Live Alerts</h3>
                </div>
                <span className="text-[10px] font-black uppercase text-municipal-gray-400 tracking-wider">Real-time Feed</span>
            </div>

            <div className="overflow-y-auto space-y-2 p-4 flex-1 custom-scrollbar">
                {activeAlerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-municipal-gray-400 py-12">
                        <div className="p-4 bg-green-50 rounded-full mb-3">
                            <CheckCircle className="w-8 h-8 text-green-500 opacity-60" />
                        </div>
                        <p className="text-sm font-bold text-gray-900">All Systems Normal</p>
                        <p className="text-xs text-gray-500 mt-1">No active issues reported in the network</p>
                    </div>
                ) : (
                    activeAlerts.map((alert) => {
                        const styles = getSeverityStyles(alert.type === 'leak' ? 'leak' : alert.severity)
                        const isAcknowledging = acknowledgingIds.has(alert.id)

                        // Simplified borders - Color coded left border only
                        const borderClass = alert.severity === 'critical' ? 'border-l-4 border-l-red-500'
                            : alert.severity === 'warning' ? 'border-l-4 border-l-amber-500'
                                : 'border-l-4 border-l-blue-500'

                        return (
                            <div
                                key={alert.id}
                                className={`pl-4 pr-4 py-4 bg-white rounded-lg border border-municipal-gray-200 ${borderClass} shadow-sm transition-all duration-300 hover:shadow-md group ${isAcknowledging ? 'opacity-50 scale-[0.98] pointer-events-none' : ''}`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-sm text-gray-900 truncate">
                                                    {alert.title}
                                                </h3>
                                                {alert.severity === 'critical' && <span className="px-1.5 py-0.5 rounded bg-red-100 text-[9px] font-black text-red-700 uppercase tracking-wide">CRITICAL</span>}
                                            </div>
                                            <span className="text-[10px] font-medium text-municipal-gray-400 flex-shrink-0 bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                                                {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                                            </span>
                                        </div>

                                        <p className="text-xs text-municipal-gray-600 leading-relaxed mb-3 line-clamp-2">
                                            {alert.message}
                                        </p>

                                        {alert.zoneId && (
                                            (() => {
                                                const hierarchy = getHierarchy(alert.zoneId);
                                                return (
                                                    <div className="flex items-center gap-1.5 text-[10px] text-municipal-gray-500 mb-3 font-semibold bg-gray-50 p-2 rounded border border-gray-100 w-fit">
                                                        <MapPin className="w-3 h-3 text-municipal-gray-400" />
                                                        <span>{hierarchy.taluka}</span>
                                                        <ChevronRight className="w-2.5 h-2.5 text-gray-300" />
                                                        <span className="text-municipal-blue-700">{hierarchy.zoneName}</span>
                                                        <ChevronRight className="w-2.5 h-2.5 text-gray-300" />
                                                        <span>{hierarchy.dma}</span>
                                                    </div>
                                                );
                                            })()
                                        )}

                                        <div className="flex items-center justify-end">
                                            <button
                                                onClick={() => handleAcknowledge(alert.id)}
                                                disabled={isAcknowledging}
                                                className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${alert.severity === 'critical' ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                                            >
                                                {isAcknowledging ? (
                                                    <>Processing...</>
                                                ) : (
                                                    <>
                                                        <CheckCircle className="w-3.5 h-3.5" />
                                                        Acknowledge
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                )}

                {acknowledgedAlerts.length > 0 && (
                    <div className="mt-6">
                        <div className="relative py-4">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-municipal-gray-200"></div>
                            </div>
                            <div className="relative flex justify-center text-xs">
                                <span className="bg-white px-2 text-municipal-gray-400 font-bold uppercase tracking-widest text-[10px]">Resolved</span>
                            </div>
                        </div>

                        <div className="space-y-2 opacity-60 hover:opacity-100 transition-opacity">
                            {acknowledgedAlerts.slice(0, 3).map((alert) => (
                                <div key={alert.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100 flex items-center justify-between grayscale">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-green-500" />
                                        <span className="text-xs font-semibold text-gray-600 truncate max-w-[200px]">{alert.title}</span>
                                    </div>
                                    <span className="text-[10px] text-gray-400">
                                        {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default AlertFeed
