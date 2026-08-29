import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area } from 'recharts'
import { TrendingUp, TrendingDown, Minus, AlertTriangle, ShieldCheck, Clock } from 'lucide-react'

const PredictiveAnalysis = () => {
    // Generate predictive data based on time of day
    // Simulation: 4 hours history + 6 hours forecast
    const currentHour = new Date().getHours()
    const data = []

    for (let i = -4; i <= 6; i++) {
        const hour = (currentHour + i + 24) % 24
        const isForecast = i > 0

        // Heuristic Model:
        // Morning Peak: 6-9 (Low Pressure)
        // Day Dip: 12-16 (Medium Pressure)
        // Evening Peak: 18-21 (Low Pressure)
        // Night: 23-5 (High Pressure)

        let basePressure = 45
        if (hour >= 6 && hour <= 9) basePressure = 35 // Usage Peak
        else if (hour >= 18 && hour <= 21) basePressure = 32 // Usage Peak
        else if (hour >= 23 || hour <= 5) basePressure = 55 // Low Usage

        // Smooth the curve with a sine wave factor
        const cycle = Math.sin((hour / 24) * Math.PI * 2) * 5
        const value = basePressure + cycle + (Math.random() * 2)

        data.push({
            time: `${hour}:00`,
            value: Number(value.toFixed(1)),
            type: isForecast ? 'Forecast' : 'History',
            isForecast
        })
    }

    // Determine Risk based on lowest forecasted value
    const forecastData = data.filter(d => d.isForecast)
    const minForecast = Math.min(...forecastData.map(d => d.value))

    let riskLevel = 'Low'
    let riskColor = 'green'
    let riskMessage = 'Pressure levels predicted to remain stable.'

    if (minForecast < 30) {
        riskLevel = 'High'
        riskColor = 'red'
        riskMessage = 'Critical pressure drop predicted during evening peak demand.'
    } else if (minForecast < 40) {
        riskLevel = 'Medium'
        riskColor = 'amber'
        riskMessage = 'Moderate pressure reduction expected. Monitor tail-end zones.'
    }

    const RiskIcon = riskLevel === 'High' ? AlertTriangle : riskLevel === 'Medium' ? TrendingDown : ShieldCheck

    return (
        <div className="bg-white rounded-lg border border-municipal-gray-200 p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-lg font-semibold text-municipal-gray-900 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-municipal-blue-600" />
                        Predictive Pressure Forecast
                    </h2>
                    <p className="text-sm text-municipal-gray-600 mt-1">
                        Estimated system behavior for the next 6 hours based on historical demand patterns.
                    </p>
                </div>

                <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border bg-${riskColor}-50 border-${riskColor}-200`}>
                    <div className={`p-2 rounded-full bg-white border border-${riskColor}-100`}>
                        <RiskIcon className={`w-5 h-5 text-${riskColor}-600`} />
                    </div>
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-municipal-gray-500">
                            Forecast Risk
                        </div>
                        <div className={`font-bold text-${riskColor}-700`}>
                            {riskLevel} Priority
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Chart Section */}
                <div className="lg:col-span-3 h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
                            <YAxis domain={[20, 70]} stroke="#94a3b8" fontSize={12} label={{ value: 'PSI', angle: -90, position: 'insideLeft' }} />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const d = payload[0].payload
                                        return (
                                            <div className="bg-white p-3 border border-municipal-gray-200 shadow-lg rounded-lg text-xs">
                                                <p className="font-bold text-municipal-gray-900 mb-1">{d.time}</p>
                                                <p className={`${d.isForecast ? 'text-municipal-blue-600' : 'text-municipal-gray-600'}`}>
                                                    {d.type}: <span className="font-bold text-lg">{d.value}</span> PSI
                                                </p>
                                            </div>
                                        )
                                    }
                                    return null
                                }}
                            />
                            <ReferenceLine y={40} stroke="#f59e0b" strokeDasharray="3 3" label={{ position: 'right', value: 'Warning', fill: '#f59e0b', fontSize: 10 }} />
                            <ReferenceLine y={30} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'right', value: 'Critical', fill: '#ef4444', fontSize: 10 }} />

                            {/* History Line */}
                            <Line
                                type="monotone"
                                dataKey="value"
                                data={data.filter(d => !d.isForecast)}
                                stroke="#64748b"
                                strokeWidth={2}
                                dot={{ r: 3, fill: '#64748b' }}
                                name="History"
                            />

                            {/* Forecast Line */}
                            <Line
                                type="monotone"
                                dataKey="value"
                                data={data.filter(d => d.isForecast || d.time === data[4].time)} // Connect lines
                                stroke="#3b82f6"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                dot={{ r: 3, fill: '#3b82f6' }}
                                name="Forecast"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Insight Panel */}
                <div className="bg-municipal-gray-50 rounded-lg p-4 border border-municipal-gray-100 flex flex-col justify-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1 text-sm font-semibold text-municipal-gray-900">
                            <Clock className="w-4 h-4 text-municipal-gray-500" />
                            Next 4 Hours
                        </div>
                        <p className="text-sm text-municipal-gray-600 leading-relaxed">
                            {riskMessage}
                        </p>
                    </div>

                    <div className="pt-4 border-t border-municipal-gray-200">
                        <span className="text-xs font-bold uppercase text-municipal-gray-400">Recommendation</span>
                        <p className="text-sm font-medium text-municipal-blue-700 mt-1">
                            {minForecast < 35
                                ? "Pre-emptive bootstrapping suggested for Zone 4 & 5."
                                : "Standard operating parameters sufficient."}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PredictiveAnalysis
