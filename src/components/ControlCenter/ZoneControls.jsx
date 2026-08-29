import { useState, useEffect } from 'react'
import { Settings2, Droplets, Clock, Send, RotateCcw, MessageSquare, AlertTriangle, Eye, CheckCircle2, XCircle, AlertCircle, MapPin } from 'lucide-react'
import { useData } from '../../context/DataContext'

const AREAS = ['Area-A', 'Area-B', 'Area-C']

const TALUKAS = [
    'Karmala', 'Barshi', 'Madha', 'Malshiras', 'Pandharpur', 'Mohol',
    'Akkalkot', 'Sangola', 'Mangalvedhe', 'Solapur North', 'Solapur South'
]

const ZoneControls = ({ onAction }) => {
    const { zones } = useData()
    // Control State
    const [selectedTaluka, setSelectedTaluka] = useState('')
    const [selectedZoneId, setSelectedZoneId] = useState(null)
    const [selectedDmaIds, setSelectedDmaIds] = useState([])
    const [selectedAreas, setSelectedAreas] = useState({}) // { 'DMA-1': ['Area-A', 'Area-B'] }

    // Config State
    const [waterStatus, setWaterStatus] = useState('supply') // 'supply', 'no-supply', 'delayed'
    const [startTime, setStartTime] = useState('')
    const [endTime, setEndTime] = useState('')
    const [message, setMessage] = useState('')
    const [showConfirm, setShowConfirm] = useState(false)

    // Derived
    const selectedZone = zones.find(z => z.id === selectedZoneId) || (selectedZoneId ? { name: selectedZoneId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) } : null)

    // Reset subordinate selections when Taluka changes
    useEffect(() => {
        setSelectedZoneId(null)
        setSelectedDmaIds([])
        setSelectedAreas({})
        resetForm()
    }, [selectedTaluka])

    // Reset subordinate selections when Zone changes
    useEffect(() => {
        setSelectedDmaIds([])
        setSelectedAreas({})
        resetForm()
    }, [selectedZoneId])

    // Cleanup Areas if DMA is deselected
    useEffect(() => {
        const newAreas = { ...selectedAreas }
        Object.keys(newAreas).forEach(dmaId => {
            if (!selectedDmaIds.includes(dmaId)) {
                delete newAreas[dmaId]
            }
        })
        setSelectedAreas(newAreas)
    }, [selectedDmaIds])

    const resetForm = () => {
        setWaterStatus('supply')
        setStartTime('')
        setEndTime('')
        setMessage('')
        setShowConfirm(false)
    }

    const handleDmaToggle = (dmaId) => {
        if (selectedDmaIds.includes(dmaId)) {
            setSelectedDmaIds(selectedDmaIds.filter(id => id !== dmaId))
        } else {
            setSelectedDmaIds([...selectedDmaIds, dmaId])
        }
    }

    const handleSelectAllDmas = () => {
        if (selectedDmaIds.length === 3) {
            setSelectedDmaIds([])
        } else {
            setSelectedDmaIds(['DMA-1', 'DMA-2', 'DMA-3'])
        }
    }

    const handleAreaToggle = (dmaId, areaName) => {
        const currentdmaAreas = selectedAreas[dmaId] || []
        const isSelected = currentdmaAreas.includes(areaName)

        let newDmaAreas
        if (isSelected) {
            newDmaAreas = currentdmaAreas.filter(a => a !== areaName)
        } else {
            newDmaAreas = [...currentdmaAreas, areaName]
        }

        setSelectedAreas({
            ...selectedAreas,
            [dmaId]: newDmaAreas
        })
    }

    const handleSelectAllAreas = (dmaId) => {
        const currentdmaAreas = selectedAreas[dmaId] || []
        if (currentdmaAreas.length === AREAS.length) {
            // Deselect all for this DMA
            const newAreas = { ...selectedAreas }
            newAreas[dmaId] = []
            setSelectedAreas(newAreas)
        } else {
            // Select all
            setSelectedAreas({
                ...selectedAreas,
                [dmaId]: [...AREAS]
            })
        }
    }

    const getTotalSelectedAreas = () => {
        return Object.values(selectedAreas).flat().length
    }

    const isValid = selectedZoneId && selectedDmaIds.length > 0 && getTotalSelectedAreas() > 0

    const getBroadcastPayload = () => {
        const statusText = waterStatus === 'supply' ? 'Water Supply ON'
            : waterStatus === 'no-supply' ? 'NO Water Supply'
                : 'Water Supply DELAYED'

        const timeText = startTime && endTime ? `(${startTime} - ${endTime})` : ''

        // Format: Zone | DMA-1(Area-A,B), DMA-2(All) ...
        const details = selectedDmaIds.map(dma => {
            const areas = selectedAreas[dma] || []
            const areaStr = areas.length === AREAS.length ? 'All Areas' : areas.join(', ')
            return `${dma}[${areaStr}]`
        }).join('; ')

        return {
            title: `BROADCAST: ${selectedTaluka} > ${selectedZone?.name}`,
            bg: waterStatus === 'no-supply' ? 'bg-red-50' : 'bg-municipal-blue-50',
            msg: `${details} | ${statusText} ${timeText} ${message ? `- ${message}` : ''}`
        }
    }

    const handleBroadcast = () => {
        if (!isValid) return

        const payload = getBroadcastPayload()
        onAction(payload.msg, selectedZone?.name) // Existing prop pattern

        // Visual feedback
        alert(`Broadcast sent to selected areas in ${selectedTaluka} - ${selectedZone?.name}!`)
        resetForm()
        setSelectedDmaIds([])
        setSelectedAreas({})
        setShowConfirm(false)
    }

    return (
        <div className="bg-white rounded-xl border border-municipal-gray-200 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-6 border-b border-municipal-gray-100 bg-gray-50/50 flex items-center gap-3">
                <div className="p-2 bg-municipal-blue-600 rounded-lg text-white shadow-sm">
                    <Settings2 className="w-5 h-5" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-municipal-gray-900 leading-none">System Control Panel</h2>
                    <p className="text-xs text-municipal-gray-500 font-medium mt-1">Manage network operations and public alerts</p>
                </div>
            </div>

            <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar flex-1">

                {/* SECTION 1: TARGETING */}
                <div className="relative border border-municipal-gray-200 rounded-xl p-5 bg-white shadow-sm group hover:border-municipal-blue-200 transition-colors">
                    <div className="absolute top-[-10px] left-4 bg-white px-2 text-xs font-bold text-municipal-blue-600 uppercase tracking-widest border border-municipal-blue-100 rounded-md shadow-sm">
                        Step 1: Network Selection
                    </div>

                    <div className="space-y-6">
                        {/* 1. Taluka */}
                        <div>
                            <label className="text-xs font-bold text-municipal-gray-500 uppercase tracking-wider mb-2 block">
                                Geographic Region (Taluka)
                            </label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-3 w-4 h-4 text-municipal-gray-400" />
                                <select
                                    value={selectedTaluka}
                                    onChange={(e) => setSelectedTaluka(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 text-sm font-semibold border border-municipal-gray-300 rounded-lg focus:ring-2 focus:ring-municipal-blue-500 focus:border-municipal-blue-500 bg-white transition-shadow"
                                >
                                    <option value="">Select Taluka...</option>
                                    {TALUKAS.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* 2. Zone Selector */}
                        <div className={`transition-all duration-300 ${selectedTaluka ? 'opacity-100' : 'opacity-40 grayscale pointer-events-none'}`}>
                            <label className="text-xs font-bold text-municipal-gray-500 uppercase tracking-wider mb-2 block">
                                Distribution Zone
                            </label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 h-[140px] overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-municipal-gray-200">
                                {Array.from({ length: 13 }, (_, i) => {
                                    const zoneName = `Zone ${i + 1}`
                                    const zoneId = `zone-${i + 1}`
                                    const isSelected = selectedZoneId === zoneId
                                    return (
                                        <button
                                            key={zoneId}
                                            onClick={() => setSelectedZoneId(zoneId)}
                                            className={`flex items-center gap-2 px-3 py-2.5 text-xs font-bold rounded-lg border transition-all ${isSelected
                                                ? 'bg-municipal-blue-600 text-white border-municipal-blue-600 shadow-md transform scale-[1.02]'
                                                : 'bg-gray-50 text-municipal-gray-600 border-gray-200 hover:bg-white hover:border-municipal-blue-300'
                                                }`}
                                        >
                                            <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-municipal-gray-400'}`} />
                                            {zoneName}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/* 3. DMA & Area Selector Group */}
                        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 transition-all duration-300 ${selectedZoneId ? 'opacity-100' : 'opacity-40 grayscale pointer-events-none'}`}>
                            {/* DMA List */}
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-xs font-bold text-municipal-gray-500 uppercase tracking-wider">
                                        Active DMAs
                                    </label>
                                    <button
                                        onClick={handleSelectAllDmas}
                                        className="text-[10px] text-municipal-blue-600 font-bold hover:underline uppercase tracking-wide"
                                    >
                                        {selectedDmaIds.length === 3 ? 'None' : 'All'}
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {['DMA-1', 'DMA-2', 'DMA-3'].map((dma) => (
                                        <button
                                            key={dma}
                                            onClick={() => handleDmaToggle(dma)}
                                            className={`w-full flex items-center justify-between px-4 py-3 text-sm font-bold rounded-lg border transition-all ${selectedDmaIds.includes(dma)
                                                ? 'bg-municipal-blue-50 text-municipal-blue-700 border-municipal-blue-200 ring-1 ring-municipal-blue-200'
                                                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                                                }`}
                                        >
                                            <span>{dma}</span>
                                            {selectedDmaIds.includes(dma) && <CheckCircle2 className="w-4 h-4 text-municipal-blue-600" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Area List (Dependent) */}
                            <div>
                                <label className="text-xs font-bold text-municipal-gray-500 uppercase tracking-wider mb-2 block">
                                    Sub-Areas
                                </label>
                                <div className="h-[156px] overflow-y-auto bg-gray-50 rounded-lg border border-gray-200 p-3 scrollbar-thin space-y-3">
                                    {selectedDmaIds.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                            <AlertCircle className="w-5 h-5 mb-1 opacity-50" />
                                            <span className="text-[10px] uppercase font-bold">Select a DMA first</span>
                                        </div>
                                    ) : (
                                        selectedDmaIds.map(dmaId => (
                                            <div key={dmaId} className="bg-white rounded border border-gray-200 overflow-hidden shadow-sm">
                                                <div className="px-3 py-2 bg-gray-100 border-b border-gray-200 flex justify-between items-center">
                                                    <span className="text-[10px] font-black uppercase text-gray-600">{dmaId}</span>
                                                    <button
                                                        onClick={() => handleSelectAllAreas(dmaId)}
                                                        className="text-[10px] text-municipal-blue-600 font-bold hover:text-municipal-blue-800"
                                                    >
                                                        Toggle All
                                                    </button>
                                                </div>
                                                <div className="p-2 grid grid-cols-1 gap-1">
                                                    {AREAS.map(area => {
                                                        const isSelected = selectedAreas[dmaId]?.includes(area)
                                                        return (
                                                            <button
                                                                key={`${dmaId}-${area}`}
                                                                onClick={() => handleAreaToggle(dmaId, area)}
                                                                className={`flex items-center px-2 py-1.5 text-xs rounded transition-colors ${isSelected
                                                                    ? 'bg-municipal-blue-50 text-municipal-blue-700 font-bold'
                                                                    : 'text-gray-500 hover:bg-gray-50'
                                                                    }`}
                                                            >
                                                                <div className={`w-3 h-3 rounded-sm border mr-2 flex items-center justify-center ${isSelected ? 'bg-municipal-blue-600 border-municipal-blue-600' : 'border-gray-300'}`}>
                                                                    {isSelected && <CheckCircle2 className="w-2.5 h-2.5 text-white" />}
                                                                </div>
                                                                {area}
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SECTION 2: CONFIGURATION */}
                <div className={`relative border border-municipal-gray-200 rounded-xl p-5 bg-white shadow-sm transition-all duration-500 ${isValid ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-4 grayscale pointer-events-none'}`}>
                    <div className="absolute top-[-10px] left-4 bg-white px-2 text-xs font-bold text-amber-600 uppercase tracking-widest border border-amber-100 rounded-md shadow-sm">
                        Step 2: Action Configuration
                    </div>

                    {/* Confirmation Overlay */}
                    {showConfirm && (
                        <div className="absolute inset-0 bg-white/98 z-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-200 rounded-xl">
                            <div className="p-3 bg-red-50 rounded-full mb-3 animate-pulse">
                                <AlertCircle className="w-8 h-8 text-red-600" />
                            </div>
                            <h3 className="text-lg font-black text-gray-900 mb-1">Confirm Broadcast?</h3>
                            <p className="text-sm text-gray-500 mb-6 max-w-[240px] font-medium">
                                You are about to alert citizens in <span className="text-municipal-blue-700 font-bold">{getTotalSelectedAreas()} areas</span> of {selectedZone?.name}.
                            </p>
                            <div className="flex gap-3 w-full max-w-[240px]">
                                <button
                                    onClick={() => setShowConfirm(false)}
                                    className="flex-1 py-2.5 text-xs font-bold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    CANCEL
                                </button>
                                <button
                                    onClick={handleBroadcast}
                                    className="flex-1 py-2.5 text-xs font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-md transition-colors"
                                >
                                    CONFIRM
                                </button>
                            </div>
                        </div>
                    )}


                    <div className="space-y-6">
                        {/* Status Buttons */}
                        <div>
                            <label className="text-xs font-bold text-municipal-gray-500 uppercase tracking-wider mb-2 block">
                                Supply Status Override
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                                <button
                                    onClick={() => setWaterStatus('supply')}
                                    className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl border text-xs font-bold transition-all ${waterStatus === 'supply'
                                        ? 'bg-green-50 border-green-500 text-green-700 ring-1 ring-green-500 shadow-sm'
                                        : 'bg-white border-municipal-gray-200 text-municipal-gray-500 hover:bg-gray-50 hover:border-municipal-gray-300'
                                        }`}
                                >
                                    <CheckCircle2 className="w-5 h-5" />
                                    Active
                                </button>
                                <button
                                    onClick={() => setWaterStatus('no-supply')}
                                    className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl border text-xs font-bold transition-all ${waterStatus === 'no-supply'
                                        ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500 shadow-sm'
                                        : 'bg-white border-municipal-gray-200 text-municipal-gray-500 hover:bg-gray-50 hover:border-municipal-gray-300'
                                        }`}
                                >
                                    <XCircle className="w-5 h-5" />
                                    Cancelled
                                </button>
                                <button
                                    onClick={() => setWaterStatus('delayed')}
                                    className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl border text-xs font-bold transition-all ${waterStatus === 'delayed'
                                        ? 'bg-amber-50 border-amber-500 text-amber-700 ring-1 ring-amber-500 shadow-sm'
                                        : 'bg-white border-municipal-gray-200 text-municipal-gray-500 hover:bg-gray-50 hover:border-municipal-gray-300'
                                        }`}
                                >
                                    <AlertCircle className="w-5 h-5" />
                                    Delayed
                                </button>
                            </div>
                        </div>

                        {/* Time & Message */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[10px] font-bold text-municipal-gray-400 uppercase mb-1">Start Time</label>
                                        <input
                                            type="time"
                                            value={startTime}
                                            onChange={(e) => setStartTime(e.target.value)}
                                            className="w-full py-2 px-3 text-sm font-semibold border border-municipal-gray-300 rounded-lg focus:ring-2 focus:ring-municipal-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-municipal-gray-400 uppercase mb-1">End Time</label>
                                        <input
                                            type="time"
                                            value={endTime}
                                            onChange={(e) => setEndTime(e.target.value)}
                                            className="w-full py-2 px-3 text-sm font-semibold border border-municipal-gray-300 rounded-lg focus:ring-2 focus:ring-municipal-blue-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="relative">
                                <label className="block text-[10px] font-bold text-municipal-gray-400 uppercase mb-1">Public Note</label>
                                <div className="relative">
                                    <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-municipal-gray-400" />
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Reason for disruption..."
                                        className="w-full pl-9 pr-3 py-2 text-sm border border-municipal-gray-300 rounded-lg focus:ring-2 focus:ring-municipal-blue-500 min-h-[80px] resize-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-2 sticky bottom-0 bg-white z-10">
                <button
                    onClick={() => setShowConfirm(true)}
                    disabled={!isValid}
                    className={`w-full py-4 font-black text-sm uppercase tracking-widest rounded-xl shadow-lg transition-all flex items-center justify-center gap-3 ${isValid
                        ? 'bg-municipal-blue-600 text-white hover:bg-municipal-blue-700 hover:shadow-xl hover:-translate-y-1'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    <Send className="w-5 h-5" />
                    Broadcast Update
                </button>
                {!isValid && (
                    <p className="text-center text-[10px] items-center gap-1.5 text-municipal-gray-400 font-semibold mt-3 flex justify-center uppercase tracking-wide">
                        <AlertCircle className="w-3 h-3" />
                        Select specific areas to enable broadcast
                    </p>
                )}
            </div>
        </div>
    )
}

export default ZoneControls
