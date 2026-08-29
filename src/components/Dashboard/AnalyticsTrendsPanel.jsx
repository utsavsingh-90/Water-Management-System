import { useState } from 'react'
import { useData } from '../../context/DataContext'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'

const AnalyticsTrendsPanel = () => {
  const { zones } = useData()
  const [timeFilter, setTimeFilter] = useState('24h')

  // Generate time series data based on filter
  const generateTimeSeries = () => {
    const data = []
    const now = new Date()
    let hours = 24
    let interval = 1 // hours

    if (timeFilter === '1h') {
      hours = 1
      interval = 0.1 // 6-minute intervals
    } else if (timeFilter === '6h') {
      hours = 6
      interval = 0.5 // 30-minute intervals
    }

    const points = Math.floor(hours / interval)

    for (let i = points - 1; i >= 0; i--) {
      const time = new Date(now)
      time.setHours(time.getHours() - i * interval)
      
      const timeLabel = timeFilter === '1h' 
        ? time.toLocaleTimeString('en-IN', { minute: '2-digit', second: '2-digit' })
        : time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

      // Calculate average pressure and flow across all zones
      let totalPressure = 0
      let totalFlow = 0
      let normalPressureCount = 0
      let abnormalDrops = 0

      zones.forEach((zone) => {
        const basePressure = zone.pressure
        const baseFlow = zone.flow || 1000
        
        // Simulate realistic variations with some abnormal drops
        const variation = (Math.sin(i * 0.3) * 2) + (Math.random() * 1.5 - 0.75)
        const pressure = Math.max(0, basePressure + variation)
        
        // Detect abnormal drops (pressure drops below minimum)
        if (pressure < zone.minPressure && basePressure >= zone.minPressure) {
          abnormalDrops++
        }
        
        totalPressure += pressure
        totalFlow += baseFlow + (Math.random() * 200 - 100)
        normalPressureCount++
      })

      const avgPressure = totalPressure / normalPressureCount
      const avgFlow = totalFlow / normalPressureCount

      data.push({
        time: timeLabel,
        hour: time.getHours() + time.getMinutes() / 60,
        pressure: Number(avgPressure.toFixed(1)),
        flow: Number(avgFlow.toFixed(0)),
        abnormalDrops,
      })
    }

    return data
  }

  const chartData = generateTimeSeries()
  const hasAbnormalDrops = chartData.some(d => d.abnormalDrops > 0)

  return (
    <div className="bg-white rounded-lg border border-municipal-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-municipal-gray-900">
          Analytics & Trends
        </h2>
        <div className="flex items-center gap-2">
          {['1h', '6h', '24h'].map((filter) => (
            <button
              key={filter}
              onClick={() => setTimeFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                timeFilter === filter
                  ? 'bg-municipal-blue-600 text-white'
                  : 'bg-municipal-gray-100 text-municipal-gray-700 hover:bg-municipal-gray-200'
              }`}
            >
              {filter === '1h' ? '1 Hour' : filter === '6h' ? '6 Hours' : '24 Hours'}
            </button>
          ))}
        </div>
      </div>

      {hasAbnormalDrops && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            <strong>Alert:</strong> Abnormal pressure drops detected in the selected time period.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pressure vs Time Chart */}
        <div>
          <h3 className="text-sm font-semibold text-municipal-gray-900 mb-3">
            Pressure vs Time
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="time"
                stroke="#6b7280"
                style={{ fontSize: '11px' }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                label={{ value: 'Pressure (PSI)', angle: -90, position: 'insideLeft' }}
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="pressure"
                stroke="#0c82f5"
                strokeWidth={2}
                dot={false}
                name="Average Pressure"
              />
              <ReferenceLine
                y={zones[0]?.minPressure || 35}
                stroke="#ef4444"
                strokeDasharray="5 5"
                label={{ value: 'Min Threshold', position: 'topRight' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Flow vs Time Chart */}
        <div>
          <h3 className="text-sm font-semibold text-municipal-gray-900 mb-3">
            Flow vs Time
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="time"
                stroke="#6b7280"
                style={{ fontSize: '11px' }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                label={{ value: 'Flow (L/min)', angle: -90, position: 'insideLeft' }}
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="flow"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                name="Average Flow"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsTrendsPanel
