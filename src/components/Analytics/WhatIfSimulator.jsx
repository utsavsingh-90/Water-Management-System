import { useState } from 'react'
import { FlaskConical, ArrowRight, AlertTriangle, CheckCircle2, TrendingDown, TrendingUp } from 'lucide-react'

const WhatIfSimulator = () => {
    const [scenario, setScenario] = useState('pressure_increase') // pressure_increase, pressure_decrease, demand_surge
    const [magnitude, setMagnitude] = useState(5) // Slider value

    // Rule-based logic engine
    const getSimulationResult = () => {
        let impactScore = 0 // -10 to 10 scale (Bad to Good)
        let tailEndImpact = ''
        let leakRisk = ''
        let stability = ''
        let recommendation = ''

        if (scenario === 'pressure_increase') {
            const flowImprovement = magnitude * 3
            const riskIncrease = magnitude * 2

            tailEndImpact = `Flow rates in tail-end zones improve by approx. ${flowImprovement}%`
            leakRisk = `Risk of pipe bursts increases by ${riskIncrease}%`

            if (magnitude > 7) {
                impactScore = -4
                stability = 'DETERIORATING'
                recommendation = 'Unsafe pressure levels. Limit increase to +3 PSI.'
            } else {
                impactScore = 6
                stability = 'IMPROVING'
                recommendation = 'Good balance. Solves tail-end complaints with manageable risk.'
            }
        } else if (scenario === 'pressure_decrease') {
            const saving = magnitude * 1.5
            const complaintRisk = magnitude * 5

            leakRisk = `Leakage reduced. Estimated water saving: ${saving}%`
            tailEndImpact = `High risk of dry-out in elevated zones.`

            if (magnitude > 4) {
                impactScore = -8
                stability = 'CRITICAL'
                recommendation = 'Consumer complaints likely. Do not exceed -3 PSI reduction.'
            } else {
                impactScore = 3
                stability = 'STABLE'
                recommendation = 'Conservative saving mode. Monitor elevated zones closely.'
            }
        } else if (scenario === 'demand_surge') {
            const pressureDrop = magnitude * 0.8

            tailEndImpact = `System-wide pressure drops by ${pressureDrop.toFixed(1)} PSI`
            leakRisk = 'Leak risk negligible.'

            if (magnitude > 20) {
                impactScore = -6
                stability = 'UNSTABLE'
                recommendation = 'System cannot sustain surge. Activate auxiliary pumps immediately.'
            } else {
                impactScore = -2
                stability = 'STRAINED'
                recommendation = 'Manageable surge. Schedule off-peak filling.'
            }
        }

        return { impactScore, tailEndImpact, leakRisk, stability, recommendation }
    }

    const result = getSimulationResult()

    const getStabilityColor = (status) => {
        if (['CRITICAL', 'UNSTABLE', 'DETERIORATING'].includes(status)) return 'red'
        if (['STRAINED'].includes(status)) return 'amber'
        return 'green'
    }

    const stabilityColor = getStabilityColor(result.stability)

    return (
        <div className="bg-white rounded-lg border border-municipal-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
                <FlaskConical className="w-6 h-6 text-municipal-blue-600" />
                <div>
                    <h2 className="text-lg font-bold text-municipal-gray-900">What-If Simulation</h2>
                    <p className="text-sm text-municipal-gray-600">Model operational scenarios to predict system behavior</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Controls */}
                <div className="space-y-6 md:col-span-1 p-4 bg-municipal-gray-50 rounded-lg border border-municipal-gray-200">
                    <div>
                        <label className="block text-xs font-bold text-municipal-gray-700 uppercase mb-2">Scenario Type</label>
                        <select
                            value={scenario}
                            onChange={(e) => {
                                setScenario(e.target.value)
                                setMagnitude(5) // Reset magnitude on switch
                            }}
                            className="w-full p-2 border border-municipal-gray-300 rounded text-sm focus:ring-2 focus:ring-municipal-blue-500"
                        >
                            <option value="pressure_increase">Increase System Pressure</option>
                            <option value="pressure_decrease">Decrease System Pressure</option>
                            <option value="demand_surge">Peak Demand Surge</option>
                        </select>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-xs font-bold text-municipal-gray-700 uppercase">
                                {scenario === 'demand_surge' ? 'Surge Intensity' : 'Pressure Adjustment'}
                            </label>
                            <span className="text-xs font-bold text-municipal-blue-700 bg-municipal-blue-50 px-2 py-1 rounded">
                                {scenario === 'pressure_increase' ? `+${magnitude} PSI` :
                                    scenario === 'pressure_decrease' ? `-${magnitude} PSI` :
                                        `+${magnitude}% Demand`}
                            </span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max={scenario === 'demand_surge' ? "40" : "10"}
                            value={magnitude}
                            onChange={(e) => setMagnitude(Number(e.target.value))}
                            className="w-full h-2 bg-municipal-gray-200 rounded-lg appearance-none cursor-pointer accent-municipal-blue-600"
                        />
                        <div className="flex justify-between text-[10px] text-municipal-gray-500 mt-1">
                            <span>Low</span>
                            <span>High</span>
                        </div>
                    </div>
                </div>

                {/* Results */}
                <div className="md:col-span-2 space-y-4">
                    <div className="flex items-center justify-between p-3 border-b border-municipal-gray-100">
                        <h3 className="text-sm font-semibold text-municipal-gray-900">Projected System Impact</h3>
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-${stabilityColor}-50 text-${stabilityColor}-700 border border-${stabilityColor}-200`}>
                            {result.stability === 'IMPROVING' || result.stability === 'STABLE' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {result.stability}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-3 bg-blue-50/50 rounded border border-blue-100">
                            <p className="text-xs font-bold text-blue-700 uppercase mb-1">Tail-End Zones</p>
                            <p className="text-sm text-municipal-gray-800">{result.tailEndImpact}</p>
                        </div>
                        <div className="p-3 bg-amber-50/50 rounded border border-amber-100">
                            <p className="text-xs font-bold text-amber-700 uppercase mb-1">Leakage & Integrity</p>
                            <p className="text-sm text-municipal-gray-800">{result.leakRisk}</p>
                        </div>
                    </div>

                    <div className={`mt-4 p-4 rounded-lg flex gap-3 ${result.impactScore > 0
                            ? 'bg-green-50 border border-green-200'
                            : 'bg-red-50 border border-red-200'
                        }`}>
                        {result.impactScore > 0
                            ? <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                            : <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                        }
                        <div>
                            <p className={`text-xs font-bold uppercase mb-1 ${result.impactScore > 0 ? 'text-green-800' : 'text-red-800'}`}>
                                AI Decision Support
                            </p>
                            <p className={`text-sm font-medium ${result.impactScore > 0 ? 'text-green-900' : 'text-red-900'}`}>
                                {result.recommendation}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default WhatIfSimulator
