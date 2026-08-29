import { useState, useMemo, useEffect } from 'react'
import { Server, Wifi, WifiOff, Filter, ChevronDown, ChevronRight, Activity, AlertTriangle, RefreshCw, MapPin, MoreHorizontal, Settings2, XCircle } from 'lucide-react'

// Constants
const TALUKAS = [
    'Karmala', 'Barshi', 'Madha', 'Malshiras', 'Pandharpur', 'Mohol',
    'Solapur North', 'Solapur South', 'Akkalkot', 'Sangola', 'Mangalvedhe'
]

const DMAS = ['DMA-1', 'DMA-2', 'DMA-3', 'DMA-4', 'DMA-5']
const AREAS = ['Area-A', 'Area-B', 'Area-C']

// Generate Comprehensive Mock Data
// We strictly enforce 13 Zones per Taluka, 5 DMAs per Zone, 3 Areas per DMA
const generateSensors = () => {
    const sensors = []
    let idCounter = 1000

    // To keep the mock data manageable in size but structurally complete,
    // we will generate "skeleton" structures for everything, 
    // but only populate sensors sparsely (randomly) to simulate real-world density
    // ensuring every Taluka has at least some data.

    TALUKAS.forEach((taluka) => {
        // Generating 13 Zones (1-13)
        for (let z = 1; z <= 13; z++) {
            const zone = `Zone ${z}`

            // Randomly skip populating some zones to make it feel realistic/less robotic,
            // EXCEPT we ensure at least Zone 1 and Zone 13 have data for testing.
            if (z !== 1 && z !== 13 && Math.random() > 0.3) continue;

            DMAS.forEach(dma => {
                AREAS.forEach(area => {
                    // 1-2 sensors per area for populated areas
                    const sensorCount = Math.floor(Math.random() * 2) + 1

                    for (let s = 0; s < sensorCount; s++) {
                        sensors.push({
                            id: `SNR-${idCounter++}`,
                            taluka,
                            zone,
                            dma,
                            area,
                            type: s === 0 ? 'Pressure' : 'Flow', // First is usually Pressure
                            status: Math.random() > 0.9 ? 'warning' : (Math.random() > 0.1 ? 'online' : 'offline'),
                            value: (Math.random() * 40 + 20).toFixed(1),
                            unit: s === 0 ? 'PSI' : 'L/m',
                            lastUpdate: new Date().toISOString()
                        })
                    }
                })
            })
        }
    })
    return sensors
}

// Generate once to persist validity during session
const ALL_SENSORS = generateSensors()

const SensorManager = ({ onAction }) => {
    // Filter State
    const [selectedTaluka, setSelectedTaluka] = useState('')
    const [selectedZone, setSelectedZone] = useState('')
    const [selectedDma, setSelectedDma] = useState('')
    const [selectedArea, setSelectedArea] = useState('')

    // Action State
    const [actionSensor, setActionSensor] = useState(null) // Sensor object being acted upon

    // View State
    const [expandedGroups, setExpandedGroups] = useState({})

    // Strict Filter Logic
    const filteredSensors = useMemo(() => {
        return ALL_SENSORS.filter(s => {
            if (selectedTaluka && s.taluka !== selectedTaluka) return false
            if (selectedZone && s.zone !== selectedZone) return false
            if (selectedDma && s.dma !== selectedDma) return false
            if (selectedArea && s.area !== selectedArea) return false
            return true
        })
    }, [selectedTaluka, selectedZone, selectedDma, selectedArea])

    // Strict Reset Logic
    const handleTalukaChange = (val) => {
        setSelectedTaluka(val)
        setSelectedZone('')
        setSelectedDma('')
        setSelectedArea('')
    }

    const handleZoneChange = (val) => {
        setSelectedZone(val)
        setSelectedDma('')
        setSelectedArea('')
    }

    const handleDmaChange = (val) => {
        setSelectedDma(val)
        setSelectedArea('')
    }

    // Grouping by Area for Card Display
    const groupedByArea = useMemo(() => {
        const groups = {}
        filteredSensors.forEach(s => {
            // Unique Key: Taluka|Zone|DMA|Area
            // This prevents "Area-A" from Zone 1 mixing with "Area-A" from Zone 2
            const key = `${s.taluka}|${s.zone}|${s.dma}|${s.area}`

            if (!groups[key]) {
                groups[key] = {
                    id: key,
                    areaName: s.area,
                    context: `${s.dma} • ${s.zone} • ${s.taluka}`,
                    sensors: [],
                    // Aggregate status
                    hasOffline: false,
                    hasWarning: false
                }
            }
            groups[key].sensors.push(s)

            if (s.status === 'offline') groups[key].hasOffline = true
            if (s.status === 'warning') groups[key].hasWarning = true
        })

        return Object.values(groups).sort((a, b) => a.id.localeCompare(b.id))
    }, [filteredSensors])

    const toggleGroup = (key) => {
        setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }))
    }

    const handleRefresh = (sensorId) => {
        onAction('Refreshing sensor...', sensorId)
        // In a real app, this would trigger a refetch
    }

    const handleSensorActionSubmit = (payload) => {
        // Construct detailed log message for the dashboard
        const logMsg = `[${payload.actionType.toUpperCase()}] ${payload.sensor.id}: ${payload.message || 'No details'}`
        onAction(logMsg, payload.sensor.zone)
        setActionSensor(null)
        alert(`Action Sent: ${payload.actionType} for ${payload.sensor.id}`)
    }

    // Stats
    const total = filteredSensors.length
    const online = filteredSensors.filter(s => s.status === 'online').length
    const alertCount = filteredSensors.filter(s => s.status !== 'online').length

    return (
        <div className="bg-white rounded-lg border border-municipal-gray-200 h-[600px] flex flex-col shadow-sm relative">
            {/* Header */}
            <div className="p-5 border-b border-municipal-gray-200 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                        <Server className="w-5 h-5 text-municipal-blue-600" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-municipal-gray-900">Sensor Network</h2>
                        <div className="flex items-center gap-3 text-xs mt-1">
                            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-gray-100 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span>
                                <span className="text-gray-600 font-medium">{total} Total</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-green-50 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                <span className="text-green-700 font-bold">{online} Online</span>
                            </div>
                            {alertCount > 0 && (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-red-50 rounded-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    <span className="text-red-700 font-bold">{alertCount} Alert</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <button
                    onClick={handleTalukaChange.bind(null, '')}
                    className="flex items-center gap-1 text-xs font-semibold text-municipal-blue-600 hover:text-municipal-blue-700 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset
                </button>
            </div>

            {/* Strict Filters */}
            <div className="p-4 bg-municipal-gray-50 border-b border-municipal-gray-200 grid grid-cols-4 gap-3 shrink-0">
                {/* 1. Taluka */}
                <div>
                    <label className="block text-[10px] uppercase font-bold text-municipal-gray-500 mb-1">Taluka <span className="text-red-500">*</span></label>
                    <select
                        value={selectedTaluka}
                        onChange={(e) => handleTalukaChange(e.target.value)}
                        className="w-full pl-2 pr-6 py-1.5 text-xs font-medium border border-municipal-gray-300 rounded focus:ring-1 focus:ring-municipal-blue-500 bg-white"
                    >
                        <option value="">Select Taluka</option>
                        {TALUKAS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>

                {/* 2. Zone */}
                <div>
                    <label className={`block text-[10px] uppercase font-bold mb-1 ${selectedTaluka ? 'text-municipal-gray-500' : 'text-gray-300'}`}>Zone</label>
                    <select
                        value={selectedZone}
                        onChange={(e) => handleZoneChange(e.target.value)}
                        disabled={!selectedTaluka}
                        className="w-full pl-2 pr-6 py-1.5 text-xs font-medium border border-municipal-gray-300 rounded focus:ring-1 focus:ring-municipal-blue-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                    >
                        <option value="">All Zones</option>
                        {Array.from({ length: 13 }, (_, i) => `Zone ${i + 1}`).map(z => (
                            <option key={z} value={z}>{z}</option>
                        ))}
                    </select>
                </div>

                {/* 3. DMA */}
                <div>
                    <label className={`block text-[10px] uppercase font-bold mb-1 ${selectedZone ? 'text-municipal-gray-500' : 'text-gray-300'}`}>DMA</label>
                    <select
                        value={selectedDma}
                        onChange={(e) => handleDmaChange(e.target.value)}
                        disabled={!selectedZone}
                        className="w-full pl-2 pr-6 py-1.5 text-xs font-medium border border-municipal-gray-300 rounded focus:ring-1 focus:ring-municipal-blue-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                    >
                        <option value="">All DMAs</option>
                        {DMAS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>

                {/* 4. Area */}
                <div>
                    <label className={`block text-[10px] uppercase font-bold mb-1 ${selectedDma ? 'text-municipal-gray-500' : 'text-gray-300'}`}>Area</label>
                    <select
                        value={selectedArea}
                        onChange={(e) => setSelectedArea(e.target.value)}
                        disabled={!selectedDma}
                        className="w-full pl-2 pr-6 py-1.5 text-xs font-medium border border-municipal-gray-300 rounded focus:ring-1 focus:ring-municipal-blue-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                    >
                        <option value="">All Areas</option>
                        {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                </div>
            </div>

            {/* Area Card Layout */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-municipal-gray-50/50">
                {!selectedTaluka ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-municipal-gray-400 opacity-60">
                        <Filter className="w-12 h-12 mb-3 stroke-1" />
                        <p className="text-sm font-medium">Please select a Taluka to view sensors</p>
                    </div>
                ) : groupedByArea.length > 0 ? (
                    groupedByArea.map((group) => {
                        const isExpanded = expandedGroups[group.id]
                        const isOffline = group.hasOffline
                        const isWarning = group.hasWarning && !isOffline

                        const statusColor = isOffline ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-green-500'
                        const borderColor = isOffline ? 'border-red-200' : isWarning ? 'border-amber-200' : 'border-municipal-gray-200'

                        return (
                            <div key={group.id} className={`bg-white border ${borderColor} rounded-lg shadow-sm overflow-hidden`}>
                                <button
                                    onClick={() => toggleGroup(group.id)}
                                    className="w-full flex items-center justify-between p-3.5 hover:bg-gray-50 text-left group"
                                >
                                    <div className="flex items-center gap-3.5">
                                        <div className={`w-2 h-2 rounded-full ${statusColor} shrink-0 ring-4 ring-white shadow-sm`} />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h4 className="text-sm font-bold text-municipal-gray-900 flex items-center gap-2">
                                                    <MapPin className="w-3.5 h-3.5 text-municipal-gray-400" />
                                                    {group.areaName}
                                                </h4>
                                                {(group.hasOffline || group.hasWarning) && (
                                                    <span className="flex h-2 w-2 relative">
                                                        <span className={`absolute inline-flex h-2 w-2 rounded-full opacity-75 ${group.hasOffline ? 'bg-red-400' : 'bg-amber-400'}`}></span>
                                                        <span className={`relative inline-flex rounded-full h-2 w-2 ${group.hasOffline ? 'bg-red-500' : 'bg-amber-500'}`}></span>
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[10px] text-municipal-gray-500 font-bold uppercase tracking-wider mt-0.5 ml-5.5">
                                                {group.context}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="text-right hidden sm:block">
                                            <span className="text-[10px] font-semibold text-municipal-gray-400 bg-municipal-gray-100 px-2 py-1 rounded-full">
                                                {group.sensors.length} Sensors
                                            </span>
                                        </div>
                                        {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                                    </div>
                                </button>

                                {isExpanded && (
                                    <div className="border-t border-gray-100 bg-gray-50/50">
                                        {group.sensors.map(sensor => (
                                            <div key={sensor.id} className="flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-0 hover:bg-white pl-12">
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-1.5 rounded-lg ${sensor.type === 'Flow' ? 'bg-blue-100 text-blue-600' : 'bg-indigo-100 text-indigo-600'}`}>
                                                        <Activity className="w-3.5 h-3.5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-bold text-gray-700 font-mono tracking-tight">{sensor.id}</p>
                                                        <p className="text-[10px] font-medium text-gray-500 uppercase">{sensor.type}</p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-6">
                                                    <div className="text-right">
                                                        <p className="text-sm font-bold text-gray-800">{sensor.value} <span className="text-[10px] text-gray-500 font-normal">{sensor.unit}</span></p>
                                                    </div>

                                                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[10px] font-bold uppercase w-24 justify-center ${sensor.status === 'online' ? 'bg-green-50 text-green-700 border-green-200' :
                                                        sensor.status === 'offline' ? 'bg-red-50 text-red-700 border-red-200' :
                                                            'bg-amber-50 text-amber-700 border-amber-200'
                                                        }`}>
                                                        {sensor.status === 'online' ? <Wifi className="w-3 h-3" /> :
                                                            sensor.status === 'offline' ? <WifiOff className="w-3 h-3" /> :
                                                                <AlertTriangle className="w-3 h-3" />}
                                                        {sensor.status}
                                                    </div>

                                                    <button
                                                        onClick={() => setActionSensor(sensor)}
                                                        className="p-1.5 text-gray-400 hover:text-municipal-blue-600 hover:bg-municipal-blue-50 rounded"
                                                        title="Sensor Actions"
                                                    >
                                                        <MoreHorizontal className="w-3.5 h-3.5" />
                                                    </button>

                                                    <button
                                                        onClick={() => handleRefresh(sensor.id)}
                                                        className="p-1.5 text-gray-400 hover:text-municipal-blue-600 hover:bg-municipal-blue-50 rounded"
                                                        title="Ping Sensor"
                                                    >
                                                        <RefreshCw className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-municipal-gray-400">
                        <p className="text-sm font-medium">No sensors found in this location.</p>
                        <p className="text-xs">Try selecting a different Zone or DMA.</p>
                    </div>
                )}
            </div>

            {/* Action Popup Modal */}
            {actionSensor && (
                <SensorActionModal
                    sensor={actionSensor}
                    onClose={() => setActionSensor(null)}
                    onSubmit={handleSensorActionSubmit}
                />
            )}
        </div>
    )
}

// Sub-component for Action Modal
const SensorActionModal = ({ sensor, onClose, onSubmit }) => {
    const [actionType, setActionType] = useState('Acknowledge Alert')
    const [message, setMessage] = useState('')
    const [targets, setTargets] = useState({ dashboard: true, zoneAdmin: false })

    const handleSubmit = () => {
        onSubmit({
            sensor,
            actionType,
            message,
            targets
        })
    }

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[1px] p-4">
            <div className="bg-white rounded-lg shadow-xl border border-municipal-gray-200 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="px-4 py-3 border-b border-municipal-gray-100 flex justify-between items-center bg-municipal-gray-50">
                    <h3 className="text-sm font-bold text-municipal-gray-800 flex items-center gap-2">
                        <Settings2 className="w-4 h-4 text-municipal-gray-500" />
                        Sensor Action
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <XCircle className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-4 space-y-4">
                    {/* Read-Only Context */}
                    <div className="text-xs space-y-1 bg-blue-50/50 p-2 rounded border border-blue-100">
                        <div className="flex justify-between">
                            <span className="text-gray-500">ID:</span>
                            <span className="font-mono font-bold text-municipal-blue-700">{sensor.id}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Location:</span>
                            <span className="font-medium text-gray-700">{sensor.taluka} &gt; {sensor.zone}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Status:</span>
                            <span className={`font-bold ${sensor.status === 'online' ? 'text-green-600' : sensor.status === 'offline' ? 'text-red-600' : 'text-amber-600'}`}>
                                {sensor.status.toUpperCase()}
                            </span>
                        </div>
                    </div>

                    {/* Action Selector */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Action Type</label>
                        <select
                            value={actionType}
                            onChange={(e) => setActionType(e.target.value)}
                            className="w-full text-xs font-medium border-municipal-gray-300 rounded focus:ring-municipal-blue-500"
                        >
                            <option>Acknowledge Alert</option>
                            <option>Mark Under Observation</option>
                            <option>Send Maintenance Note</option>
                            <option>Escalate Issue</option>
                            <option>Custom Message</option>
                        </select>
                    </div>

                    {/* Message Input */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Message (Optional)</label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Add actionable details..."
                            className="w-full text-xs border-municipal-gray-300 rounded focus:ring-municipal-blue-500 min-h-[60px]"
                        />
                    </div>

                    {/* Target Selector */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Target</label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 text-xs text-gray-700">
                                <input
                                    type="checkbox"
                                    checked={targets.dashboard}
                                    onChange={(e) => setTargets({ ...targets, dashboard: e.target.checked })}
                                    className="rounded border-gray-300 text-municipal-blue-600 focus:ring-municipal-blue-500"
                                />
                                Dashboard
                            </label>
                            <label className="flex items-center gap-2 text-xs text-gray-700">
                                <input
                                    type="checkbox"
                                    checked={targets.zoneAdmin}
                                    onChange={(e) => setTargets({ ...targets, zoneAdmin: e.target.checked })}
                                    className="rounded border-gray-300 text-municipal-blue-600 focus:ring-municipal-blue-500"
                                />
                                Zone Admin
                            </label>
                        </div>
                    </div>
                </div>

                <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex gap-2">
                    <button
                        onClick={onClose}
                        className="flex-1 py-1.5 text-xs font-bold text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="flex-1 py-1.5 text-xs font-bold text-white bg-municipal-blue-600 rounded hover:bg-municipal-blue-700 shadow-sm"
                    >
                        Send Action
                    </button>
                </div>
            </div>
        </div>
    )
}

export default SensorManager
