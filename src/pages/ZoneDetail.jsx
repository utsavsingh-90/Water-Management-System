import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { apiService } from '../services/api'
import {
  ArrowLeft,
  Gauge,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  MapPin,
  ChevronRight
} from 'lucide-react'
import PressureChart from '../components/Charts/PressureChart'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { getHierarchy } from '../utils/hierarchy'

const ZoneDetail = () => {
  const { zoneId } = useParams()
  const { zones } = useData()
  const [zoneHistory, setZoneHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const zone = zones.find(z => z.id === zoneId)

  useEffect(() => {
    const fetchZoneHistory = async () => {
      if (!zoneId) return

      try {
        setLoading(true)
        // In production, this would fetch real historical data
        // For now, generate sample data
        const history = generateSampleHistory()
        setZoneHistory(history)
      } catch (error) {
        console.error('Error fetching zone history:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchZoneHistory()
  }, [zoneId])

  const generateSampleHistory = () => {
    const data = []
    const now = new Date()

    for (let i = 23; i >= 0; i--) {
      const time = new Date(now)
      time.setHours(time.getHours() - i)

      const basePressure = zone?.pressure || 45
      const variation = (Math.sin(i * 0.3) * 3) + (Math.random() * 2 - 1)
      const pressure = Math.max(0, basePressure + variation)

      data.push({
        time: time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        pressure: Number(pressure.toFixed(1)),
        target: zone?.minPressure || 40,
      })
    }

    return data
  }

  if (!zone) {
    return (
      <div className="space-y-6">
        <Link
          to="/zones"
          className="inline-flex items-center gap-2 text-municipal-blue-600 hover:text-municipal-blue-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Zones
        </Link>
        <div className="bg-white rounded-lg border border-municipal-gray-200 p-8 text-center">
          <p className="text-municipal-gray-600">Zone not found</p>
        </div>
      </div>
    )
  }

  const pressureStatus = zone.pressure < zone.minPressure ? 'critical' :
    zone.pressure < zone.minPressure * 1.1 ? 'warning' : 'normal'

  const statusConfig = {
    critical: {
      color: 'red',
      label: 'Critical - Low Pressure',
      icon: AlertTriangle,
    },
    warning: {
      color: 'amber',
      label: 'Warning - Marginal Pressure',
      icon: AlertTriangle,
    },
    normal: {
      color: 'green',
      label: 'Normal Pressure',
      icon: Gauge,
    },
  }

  const config = statusConfig[pressureStatus]
  const StatusIcon = config.icon

  const metrics = [
    {
      label: 'Current Pressure',
      value: `${zone.pressure.toFixed(1)} PSI`,
      trend: zone.pressure > zone.minPressure ? 'up' : 'down',
      target: `${zone.minPressure} -${zone.maxPressure} PSI`,
    },
    {
      label: 'Pressure Status',
      value: config.label,
      color: config.color,
    },
    {
      label: 'Last Updated',
      value: new Date().toLocaleTimeString('en-IN'),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-municipal-blue-600 mb-2 text-sm font-medium">
            <Link to="/zones" className="hover:text-municipal-blue-700 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" />
              Zones
            </Link>
            <ChevronRight className="w-3 h-3 text-municipal-gray-400" />
            <span className="text-municipal-gray-500">
              {getHierarchy(zone.id).taluka}
            </span>
            <ChevronRight className="w-3 h-3 text-municipal-gray-400" />
            <span className="text-municipal-gray-900">
              Zone {zone.id.split('-')[1]}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-municipal-gray-900">
            Zone {zone.id.split('-')[1]} ({getHierarchy(zone.id).zoneName})
          </h1>
          <p className="text-sm text-municipal-gray-600 mt-1">
            {getHierarchy(zone.id).fullPath}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-municipal-gray-400 font-bold uppercase tracking-widest bg-white px-3 py-2 rounded-lg border border-municipal-gray-200 shadow-sm">
            UPDATED: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className={`px-4 py-2 rounded-lg border flex items-center gap-2 shadow-sm ${config.color === 'red' ? 'bg-red-50 border-red-200 text-red-700' :
            config.color === 'amber' ? 'bg-amber-50 border-amber-200 text-amber-700' :
              'bg-green-50 border-green-200 text-green-700'
            }`}>
            <StatusIcon className="w-5 h-5" />
            <span className="font-medium">{config.label}</span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {metrics.map((metric, index) => (
          <div
            key={index}
            className="bg-white rounded-lg border border-municipal-gray-200 p-5"
          >
            <p className="text-sm text-municipal-gray-600 mb-2">{metric.label}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-municipal-gray-900">
                {metric.value}
              </span>
              {metric.trend && (
                metric.trend === 'up' ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )
              )}
            </div>
            {metric.target && (
              <p className="text-xs text-municipal-gray-500 mt-1">Target: {metric.target}</p>
            )}
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pressure History Chart */}
        <div className="bg-white rounded-lg border border-municipal-gray-200 p-6">
          <h2 className="text-lg font-semibold text-municipal-gray-900 mb-4">
            Pressure History (24 Hours)
          </h2>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-municipal-gray-500">
              Loading...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={zoneHistory}>
                <defs>
                  <linearGradient id="pressureGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c82f5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0c82f5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="time"
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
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
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pressure"
                  stroke="#0c82f5"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#pressureGradient)"
                  name="Pressure"
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#ef4444"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                  name="Minimum Target"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Zone Information */}
        <div className="bg-white rounded-lg border border-municipal-gray-200 p-6">
          <h2 className="text-lg font-semibold text-municipal-gray-900 mb-4">
            Zone Information
          </h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-municipal-gray-400 mt-0.5" />
              <div className="space-y-3 flex-1">
                <div>
                  <p className="text-[10px] uppercase tracking-wide font-bold text-municipal-gray-400">Taluka</p>
                  <p className="text-sm font-semibold text-municipal-gray-700">{getHierarchy(zone.id).taluka}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide font-bold text-municipal-gray-400">Zone</p>
                  <p className="text-sm font-semibold text-municipal-gray-700">Zone {zone.id.split('-')[1]} ({getHierarchy(zone.id).zoneName})</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide font-bold text-municipal-gray-400">DMA</p>
                  <p className="text-sm font-semibold text-municipal-gray-700">{getHierarchy(zone.id).dma}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide font-bold text-municipal-gray-400">Area</p>
                  <p className="text-sm font-semibold text-municipal-gray-700">{getHierarchy(zone.id).area}</p>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Gauge className="w-5 h-5 text-municipal-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-municipal-gray-900">Pressure Range</p>
                <p className="text-sm text-municipal-gray-600">
                  {zone.minPressure} - {zone.maxPressure} PSI
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-municipal-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-municipal-gray-900">Supply Schedule</p>
                <p className="text-sm text-municipal-gray-600">
                  {zone.schedule || '24/7 Continuous Supply'}
                </p>
              </div>
            </div>
          </div>

          {/* Pressure Gauge Visualization */}
          <div className="mt-6 pt-6 border-t border-municipal-gray-200">
            <p className="text-sm font-medium text-municipal-gray-900 mb-3">
              Pressure Level
            </p>
            <div className="relative">
              <div className="h-3 bg-municipal-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h - full transition - all duration - 500 ${pressureStatus === 'critical' ? 'bg-red-500' :
                    pressureStatus === 'warning' ? 'bg-amber-500' :
                      'bg-green-500'
                    } `}
                  style={{
                    width: `${Math.min(100, (zone.pressure / zone.maxPressure) * 100)}% `,
                  }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-municipal-gray-500">
                <span>{zone.minPressure} PSI</span>
                <span className="font-medium text-municipal-gray-700">
                  {zone.pressure.toFixed(1)} PSI
                </span>
                <span>{zone.maxPressure} PSI</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ZoneDetail
