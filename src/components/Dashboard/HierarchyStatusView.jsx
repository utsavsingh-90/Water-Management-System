import { useState, useMemo } from 'react'
import { useData } from '../../context/DataContext'
import {
    ChevronDown,
    ChevronRight,
    Gauge,
    Droplets,
    Clock,
    AlertCircle,
    MapPin,
    Activity,
    Shield,
    AlertTriangle,
    Zap,
    CheckCircle2,
    XCircle,
    Ban
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { getHierarchy, getTalukas } from '../../utils/hierarchy'

const HierarchyStatusView = () => {
    const { zones, alerts, selectedTalukas } = useData()
    const [expandedTaluka, setExpandedTaluka] = useState(null)
    const [expandedZones, setExpandedZones] = useState({})

    const getOperationalStatus = (zoneId, pressure, minPressure, lastUpdated) => {
        // 1. Critical Priority: Critical Alerts
        const criticalAlerts = alerts.filter(a => a.zoneId === zoneId && a.severity === 'critical' && !a.acknowledged)
        if (criticalAlerts.length > 0) {
            return { color: 'red', label: 'Critical', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: XCircle }
        }

        // 2. Offline Priority: Stale Data (> 1 hour)
        const lastUpdateDate = new Date(lastUpdated)
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
        if (lastUpdateDate < oneHourAgo) {
            return { color: 'gray', label: 'Offline', bg: 'bg-gray-50', text: 'text-gray-500', border: 'border-gray-200', icon: Ban }
        }

        // 3. Warning Priority: Warning Alerts or Pressure Deviations
        const warningAlerts = alerts.filter(a => a.zoneId === zoneId && a.severity === 'warning' && !a.acknowledged)
        if (warningAlerts.length > 0 || pressure < minPressure * 1.1) {
            return { color: 'amber', label: 'Warning', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: AlertTriangle }
        }

        // 4. Default: Normal
        return { color: 'green', label: 'Normal', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', icon: CheckCircle2 }
    }

    const getAlertCount = (zoneId) => {
        return alerts.filter(a => a.zoneId === zoneId && !a.acknowledged).length
    }

    // Group zones by Taluka from the hierarchy utility
    const groupedData = useMemo(() => {
        if (!zones || zones.length === 0) return {}

        const rawGroups = zones.reduce((acc, zone) => {
            const hierarchy = getHierarchy(zone.id)
            const taluka = hierarchy.taluka
            const zoneName = hierarchy.zoneName
            const zoneDisplayName = `Zone ${hierarchy.zoneNumber} (${zoneName})`

            if (!acc[taluka]) {
                acc[taluka] = {
                    name: taluka,
                    zones: {},
                    totalZones: 0,
                    alertZones: 0,
                    status: 'green'
                }
            }

            if (!acc[taluka].zones[zoneDisplayName]) {
                acc[taluka].zones[zoneDisplayName] = {
                    name: zoneDisplayName,
                    dmas: [],
                    status: 'green'
                }
                acc[taluka].totalZones++
            }

            const status = getOperationalStatus(zone.id, zone.pressure, zone.minPressure, zone.lastUpdated)
            if (status.color === 'red') {
                acc[taluka].status = 'red'
                acc[taluka].zones[zoneDisplayName].status = 'red'
            } else if (status.color === 'amber' && acc[taluka].status !== 'red') {
                acc[taluka].status = 'amber'
                if (acc[taluka].zones[zoneDisplayName].status !== 'red') {
                    acc[taluka].zones[zoneDisplayName].status = 'amber'
                }
            }

            const alertCount = getAlertCount(zone.id)
            if (alertCount > 0) {
                acc[taluka].alertZones++
            }

            acc[taluka].zones[zoneDisplayName].dmas.push({
                id: hierarchy.dma,
                area: hierarchy.area,
                zoneId: zone.id,
                alertCount,
                status,
                ...zone
            })
            return acc
        }, {})

        // Sort Talukas and Zones for consistent display
        const sortedData = {}
        Object.keys(rawGroups).sort().forEach(tKey => {
            const taluka = rawGroups[tKey]
            const sortedZones = {}
            Object.keys(taluka.zones).sort((a, b) => {
                const aNum = parseInt(a.match(/\d+/)?.[0] || 0)
                const bNum = parseInt(b.match(/\d+/)?.[0] || 0)
                return aNum - bNum
            }).forEach(zKey => {
                sortedZones[zKey] = taluka.zones[zKey]
            })
            sortedData[tKey] = { ...taluka, zones: sortedZones }
        })
        return sortedData
    }, [zones, alerts])

    const toggleZone = (zoneName) => {
        setExpandedZones(prev => ({
            ...prev,
            [zoneName]: !prev[zoneName]
        }))
    }

    if (!Object.keys(groupedData).length) {
        return (
            <div className="p-8 text-center bg-municipal-gray-50 rounded-lg border border-dashed border-municipal-gray-300">
                <p className="text-sm text-municipal-gray-500 font-medium">No zone data available to display hierarchy.</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {Object.entries(groupedData).map(([talukaId, taluka]) => {
                const isExpanded = expandedTaluka === talukaId
                const talukaStatusCls = taluka.status === 'red' ? 'text-red-700 bg-red-50 border-red-200 ring-1 ring-red-100' :
                    taluka.status === 'amber' ? 'text-amber-700 bg-amber-50 border-amber-200 ring-1 ring-amber-100' :
                        'text-green-700 bg-green-50 border-green-200 ring-1 ring-green-100'

                return (
                    <div key={talukaId} className="border border-municipal-gray-200 rounded-xl overflow-hidden shadow-sm bg-white transition-all duration-300 hover:shadow-md">
                        {/* TALUKA HEADER */}
                        <button
                            onClick={() => setExpandedTaluka(isExpanded ? null : talukaId)}
                            className={`w-full px-6 py-5 flex items-center justify-between border-b transition-colors ${isExpanded ? 'bg-municipal-blue-50/50' : 'bg-white hover:bg-gray-50'}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-xl ${isExpanded ? 'bg-municipal-blue-600 text-white shadow-sm' : 'bg-municipal-blue-50 text-municipal-blue-600'}`}>
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-lg font-bold text-municipal-gray-900 leading-tight tracking-tight">{taluka.name}</h3>
                                    <div className="flex items-center gap-2 mt-1.5">
                                        {isExpanded ? <ChevronDown className="w-4 h-4 text-municipal-blue-600" /> : <ChevronRight className="w-4 h-4 text-municipal-gray-400" />}
                                        <span className="text-xs text-municipal-gray-500 font-semibold uppercase tracking-wider">
                                            {isExpanded ? 'Hide Details' : 'View Network Topology'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-8">
                                <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-municipal-gray-500 bg-white px-5 py-2.5 rounded-lg border border-municipal-gray-200 shadow-sm">
                                    <div className="flex flex-col items-center min-w-[40px]">
                                        <span className="text-municipal-gray-400 uppercase text-[10px] font-bold mb-0.5 tracking-wider">Zones</span>
                                        <span className="text-lg font-bold text-municipal-gray-900 leading-none">{taluka.totalZones}</span>
                                    </div>
                                    <div className="w-px h-8 bg-municipal-gray-100" />
                                    <div className="flex flex-col items-center min-w-[40px]">
                                        <span className="text-municipal-gray-400 uppercase text-[10px] font-bold mb-0.5 tracking-wider">Alerts</span>
                                        <span className={`text-lg font-bold leading-none ${taluka.alertZones > 0 ? 'text-red-600' : 'text-municipal-gray-900'}`}>{taluka.alertZones}</span>
                                    </div>
                                </div>

                            </div>
                            <div className={`w-2.5 h-2.5 rounded-full ${taluka.status === 'red' ? 'bg-red-500' : taluka.status === 'amber' ? 'bg-amber-500' : 'bg-green-500'} shadow-sm`}></div>
                        </button>

                        {/* ZONES LIST */}
                        {
                            isExpanded && (
                                <div className="p-6 bg-municipal-gray-50/50 space-y-4">
                                    <div className="flex items-center justify-between px-2 pb-2">
                                        <span className="text-xs font-bold text-municipal-gray-400 uppercase tracking-widest">Zone Distribution Network</span>
                                        <span className="text-xs font-bold text-municipal-gray-400 uppercase tracking-widest">Live Metrics</span>
                                    </div>

                                    {Object.entries(taluka.zones).map(([zoneName, zone]) => {
                                        const zoneExpanded = expandedZones[zoneName]

                                        // Aggregate metrics for the zone card
                                        const avgPressure = zone.dmas.reduce((sum, d) => sum + d.pressure, 0) / zone.dmas.length
                                        const totalFlow = zone.dmas.reduce((sum, d) => sum + d.flow, 0)
                                        const worstStatus = zone.status // Pre-calculated in groupedData
                                        const statusObj = {
                                            red: { color: 'red', label: 'Critical', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200 ring-1 ring-red-100', icon: XCircle },
                                            amber: { color: 'amber', label: 'Warning', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200 ring-1 ring-amber-100', icon: AlertTriangle },
                                            green: { color: 'green', label: 'Normal', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200 ring-1 ring-green-100', icon: CheckCircle2 }
                                        }[worstStatus] || { color: 'gray', label: 'Offline', bg: 'bg-gray-50', text: 'text-gray-500', border: 'border-gray-200', icon: Ban }

                                        const StatusIcon = statusObj.icon

                                        return (
                                            <div key={zoneName} className="group flex flex-col relative">
                                                {/* Top Connector for Zones (Visual Chain) */}
                                                {/* <div className="absolute top-[-20px] left-[34px] w-0.5 h-6 bg-municipal-gray-200"></div> */}

                                                {/* ZONE CARD */}
                                                <div
                                                    className={`relative bg-white border border-l-[6px] ${statusObj.color === 'red' ? 'border-l-red-500 border-y-red-100 border-r-red-100' : statusObj.color === 'amber' ? 'border-l-amber-500 border-y-amber-100 border-r-amber-100' : statusObj.color === 'green' ? 'border-l-green-500 border-municipal-gray-200' : 'border-l-gray-300 border-municipal-gray-200'} 
                                                rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${zoneExpanded ? 'mb-3' : ''}`}
                                                >
                                                    <button
                                                        onClick={() => toggleZone(zoneName)}
                                                        className="w-full text-left p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                                    >
                                                        <div className="flex items-center gap-5">
                                                            <div className={`p-2.5 rounded-lg ${statusObj.bg} ${statusObj.text}`}>
                                                                <Activity className="w-5 h-5" />
                                                            </div>
                                                            <div className="flex flex-col min-w-[180px]">
                                                                <span className="font-bold text-base text-municipal-gray-900 leading-tight mb-1">{zone.name}</span>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-[10px] text-municipal-gray-500 uppercase tracking-wider font-bold">3 DMA Nodes Connected</span>
                                                                    {zoneExpanded ? <ChevronDown className="w-3.5 h-3.5 text-municipal-blue-500" /> : <ChevronRight className="w-3.5 h-3.5 text-municipal-gray-300" />}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-1 items-center justify-between gap-8">
                                                            {/* Zone Metrics Strip */}
                                                            <div className="flex items-center gap-6 md:gap-8 px-6 py-2 bg-gray-50 rounded-lg border border-gray-100">
                                                                <div className="flex items-center gap-2">
                                                                    <Gauge className="w-4 h-4 text-municipal-gray-400" />
                                                                    <span className="text-lg font-bold text-municipal-gray-900 tabular-nums">{avgPressure.toFixed(1)}</span>
                                                                    <span className="text-[10px] font-bold text-municipal-gray-400 uppercase tracking-wider mt-1">PSI</span>
                                                                </div>
                                                                <div className="w-px h-6 bg-gray-200" />
                                                                <div className="flex items-center gap-2">
                                                                    <Droplets className="w-4 h-4 text-municipal-blue-400" />
                                                                    <span className="text-lg font-bold text-municipal-gray-900 tabular-nums">{(totalFlow / 1000).toFixed(1)}</span>
                                                                    <span className="text-[10px] font-bold text-municipal-gray-400 uppercase tracking-wider mt-1">kL/min</span>
                                                                </div>
                                                            </div>

                                                            {/* Consolidated Status Group */}
                                                            <div className="flex flex-wrap items-center justify-end gap-3 min-w-fit">
                                                                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest transition-all shadow-sm shrink-0 ${statusObj.bg} ${statusObj.text} ${statusObj.border}`}>
                                                                    <StatusIcon className={`w-3.5 h-3.5 ${statusObj.color === 'red' ? 'animate-pulse' : ''}`} />
                                                                    {statusObj.label}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </button>
                                                </div>

                                                {/* DMA SUB-CARDS (Showing all 3 DMAs) */}
                                                {zoneExpanded && (
                                                    <div className="relative ml-8 pl-8 pt-1 pb-2 space-y-3">
                                                        {/* Vertical Connector Line (Dashed for less noise) */}
                                                        <div className="absolute left-[33px] top-[-10px] bottom-6 w-px border-l-2 border-dashed border-municipal-gray-300" />

                                                        {zone.dmas.map((dma, idx) => {
                                                            const dmaStatus = dma.status
                                                            const DmaIcon = dmaStatus.icon || Activity

                                                            return (
                                                                <div key={dma.id} className="relative">
                                                                    {/* Horizontal Connector */}
                                                                    <div className="absolute left-[-32px] top-[24px] w-8 h-px border-t-2 border-dashed border-municipal-gray-300" />

                                                                    <div className="bg-white border border-municipal-gray-200 rounded-lg p-4 hover:border-municipal-blue-300 transition-all duration-200 shadow-sm flex items-center justify-between group/dma">
                                                                        <div className="flex items-center gap-4">
                                                                            <div className={`w-1.5 h-8 rounded-full ${dmaStatus.color === 'red' ? 'bg-red-500' : dmaStatus.color === 'amber' ? 'bg-amber-500' : 'bg-municipal-blue-400'}`} />
                                                                            <div>
                                                                                <div className="flex items-center gap-2">
                                                                                    <span className="px-1.5 py-0.5 rounded bg-municipal-gray-100 text-[10px] font-black uppercase text-municipal-gray-600 tracking-wider">Node {idx + 1}</span>
                                                                                    <span className="font-bold text-sm text-municipal-gray-900">{dma.id.split('-')[2]} Station</span>
                                                                                </div>
                                                                                <p className="text-[11px] text-municipal-gray-500 font-medium pl-0.5">Distribution Area • {dma.area}</p>
                                                                            </div>
                                                                        </div>

                                                                        <div className="flex items-center gap-4">
                                                                            <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-md border border-gray-100">
                                                                                <div className="flex items-center gap-1.5">
                                                                                    <span className="text-xs font-bold text-municipal-gray-700">{dma.pressure.toFixed(1)}</span>
                                                                                    <span className="text-[9px] text-municipal-gray-400 font-bold uppercase">PSI</span>
                                                                                </div>
                                                                                <div className="w-px h-3 bg-gray-300" />
                                                                                <div className="flex items-center gap-1.5">
                                                                                    <span className="text-xs font-bold text-municipal-gray-700">{dma.flow.toFixed(0)}</span>
                                                                                    <span className="text-[9px] text-municipal-gray-400 font-bold uppercase">LPM</span>
                                                                                </div>
                                                                            </div>

                                                                            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase shadow-sm transition-all ${dmaStatus.bg} ${dmaStatus.text} ${dmaStatus.border}`}>
                                                                                <DmaIcon className={`w-3 h-3 ${dmaStatus.color === 'red' ? 'animate-pulse' : ''}`} />
                                                                                {dmaStatus.label}
                                                                            </div>

                                                                            {dma.alertCount > 0 && (
                                                                                <div className="flex items-center gap-1.5 px-2 py-1 bg-red-600 text-white rounded text-[10px] font-bold shadow-sm animate-pulse">
                                                                                    <AlertCircle className="w-3 h-3" />
                                                                                    <span>{dma.alertCount}</span>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            )
                        }
                    </div>
                )
            })}
        </div>
    )
}

export default HierarchyStatusView
