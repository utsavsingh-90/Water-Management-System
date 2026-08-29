import { Link } from 'react-router-dom'
import { Gauge, Droplets, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const ZoneStatusGrid = ({ zones }) => {
  const getPressureStatus = (zone) => {
    if (zone.pressure < zone.minPressure) {
      return { status: 'critical', label: 'Critical', color: 'red' }
    } else if (zone.pressure < zone.minPressure * 1.1) {
      return { status: 'warning', label: 'Warning', color: 'amber' }
    }
    return { status: 'normal', label: 'Normal', color: 'green' }
  }

  const getStatusBadge = (status) => {
    const configs = {
      critical: {
        bg: 'bg-red-100',
        text: 'text-red-700',
        border: 'border-red-300',
        icon: AlertTriangle,
      },
      warning: {
        bg: 'bg-amber-100',
        text: 'text-amber-700',
        border: 'border-amber-300',
        icon: AlertTriangle,
      },
      normal: {
        bg: 'bg-green-100',
        text: 'text-green-700',
        border: 'border-green-300',
        icon: CheckCircle2,
      },
    }
    return configs[status] || configs.normal
  }

  if (zones.length === 0) {
    return (
      <div className="text-center py-12 text-municipal-gray-500">
        <p>No zone data available</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {zones.map((zone) => {
        const pressureStatus = getPressureStatus(zone)
        const badgeConfig = getStatusBadge(pressureStatus.status)
        const BadgeIcon = badgeConfig.icon
        const pressurePercentage = Math.min(100, (zone.pressure / zone.maxPressure) * 100)

        return (
          <Link
            key={zone.id}
            to={`/zone/${zone.id}`}
            className="block p-4 bg-white rounded-lg border border-municipal-gray-200 hover:border-municipal-blue-300 hover:shadow-md transition-all"
          >
            {/* Zone Name & Status Badge */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-municipal-gray-900 mb-1 truncate">
                  {zone.name}
                </h3>
                <p className="text-xs text-municipal-gray-600 truncate">{zone.area}</p>
              </div>
              <div
                className={`px-2 py-1 rounded-md border flex items-center gap-1 text-xs font-medium flex-shrink-0 ${badgeConfig.bg} ${badgeConfig.text} ${badgeConfig.border}`}
              >
                <BadgeIcon className="w-3 h-3" />
                {pressureStatus.label}
              </div>
            </div>

            {/* Pressure Bar */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-municipal-gray-600 flex items-center gap-1">
                  <Gauge className="w-3 h-3" />
                  Pressure
                </span>
                <span className="text-sm font-semibold text-municipal-gray-900">
                  {zone.pressure.toFixed(1)} PSI
                </span>
              </div>
              <div className="h-2 bg-municipal-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    pressureStatus.status === 'critical'
                      ? 'bg-red-500'
                      : pressureStatus.status === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${pressurePercentage}%` }}
                />
              </div>
              <div className="flex justify-between mt-1 text-xs text-municipal-gray-500">
                <span>Min: {zone.minPressure} PSI</span>
                <span>Max: {zone.maxPressure} PSI</span>
              </div>
            </div>

            {/* Flow */}
            <div className="mb-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-municipal-gray-600 flex items-center gap-1">
                  <Droplets className="w-3 h-3" />
                  Flow
                </span>
                <span className="text-sm font-semibold text-municipal-gray-900">
                  {zone.flow?.toLocaleString() || 'N/A'} L/min
                </span>
              </div>
            </div>

            {/* Last Updated */}
            <div className="flex items-center gap-1 text-xs text-municipal-gray-500 pt-2 border-t border-municipal-gray-100">
              <Clock className="w-3 h-3" />
              <span>
                Updated{' '}
                {formatDistanceToNow(new Date(zone.lastUpdated), { addSuffix: true })}
              </span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default ZoneStatusGrid
