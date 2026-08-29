import { Link } from 'react-router-dom'
import { Gauge, AlertTriangle, CheckCircle2 } from 'lucide-react'

const ZoneStatusGrid = ({ zones }) => {
  const getPressureStatus = (zone) => {
    if (zone.pressure < zone.minPressure) {
      return { status: 'critical', label: 'Low', color: 'red' }
    } else if (zone.pressure < zone.minPressure * 1.1) {
      return { status: 'warning', label: 'Marginal', color: 'amber' }
    }
    return { status: 'normal', label: 'Normal', color: 'green' }
  }

  const getStatusColor = (status) => {
    const colors = {
      critical: 'bg-red-100 text-red-700 border-red-300',
      warning: 'bg-amber-100 text-amber-700 border-amber-300',
      normal: 'bg-green-100 text-green-700 border-green-300',
    }
    return colors[status] || colors.normal
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />
      default:
        return <CheckCircle2 className="w-4 h-4" />
    }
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
        const statusColor = getStatusColor(pressureStatus.status)
        const StatusIcon = getStatusIcon(pressureStatus.status)

        return (
          <Link
            key={zone.id}
            to={`/zone/${zone.id}`}
            className="block p-4 bg-municipal-gray-50 rounded-lg border border-municipal-gray-200 hover:border-municipal-blue-300 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-municipal-gray-900 mb-1">
                  {zone.name}
                </h3>
                <p className="text-xs text-municipal-gray-600">{zone.area}</p>
              </div>
              <div
                className={`px-2 py-1 rounded-md border flex items-center gap-1 text-xs font-medium ${statusColor}`}
              >
                {StatusIcon}
                {pressureStatus.label}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-municipal-gray-600">Current Pressure</span>
                <div className="flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-municipal-gray-500" />
                  <span className="text-sm font-semibold text-municipal-gray-900">
                    {zone.pressure.toFixed(1)} PSI
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-municipal-gray-600">Target Range</span>
                <span className="text-xs text-municipal-gray-500">
                  {zone.minPressure}-{zone.maxPressure} PSI
                </span>
              </div>
              <div className="h-1.5 bg-municipal-gray-200 rounded-full overflow-hidden mt-2">
                <div
                  className={`h-full transition-all duration-500 ${
                    pressureStatus.status === 'critical'
                      ? 'bg-red-500'
                      : pressureStatus.status === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-green-500'
                  }`}
                  style={{
                    width: `${Math.min(100, (zone.pressure / zone.maxPressure) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default ZoneStatusGrid
