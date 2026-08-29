import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Polygon, Popup, Tooltip, useMap } from 'react-leaflet'
import { useData } from '../../context/DataContext'
import { Gauge, Droplets, AlertTriangle, CheckCircle2, MapPin } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix for default marker icons in React-Leaflet
if (typeof window !== 'undefined') {
  delete L.Icon.Default.prototype._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  })
}

// Solapur coordinates
const SOLAPUR_CENTER = [17.6599, 75.9064]

// Generate polygon boundaries for zones (GIS-style boundaries)
const generateZonePolygon = (center, index) => {
  // Create a hexagonal or rectangular boundary around the center point
  const radius = 0.015 // ~1.5km radius
  const sides = 6 // Hexagonal shape for GIS-like appearance

  const points = []
  for (let i = 0; i < sides; i++) {
    const angle = (Math.PI * 2 * i) / sides
    const lat = center[0] + radius * Math.cos(angle) + (index % 3) * 0.002
    const lng = center[1] + radius * Math.sin(angle) + (index % 2) * 0.002
    points.push([lat, lng])
  }
  return points
}

// Map controller component for programmatic control
const MapController = ({ selectedZoneId, zones }) => {
  const map = useMap()

  useEffect(() => {
    if (selectedZoneId) {
      const zone = zones.find(z => z.id === selectedZoneId)
      if (zone && zone.boundary) {
        map.fitBounds(zone.boundary)
      }
    }
  }, [selectedZoneId, zones, map])

  return null
}



const CityMap = ({ onZoneSelect, className }) => {
  const { zones } = useData()
  const [selectedZoneId, setSelectedZoneId] = useState(null)
  const [hoveredZoneId, setHoveredZoneId] = useState(null)

  // Generate zone boundaries and prepare zone data
  const zonesWithBoundaries = zones.map((zone, index) => {
    const center = zone.coordinates || [
      SOLAPUR_CENTER[0] + (Math.random() - 0.5) * 0.2,
      SOLAPUR_CENTER[1] + (Math.random() - 0.5) * 0.2,
    ]

    return {
      ...zone,
      coordinates: center,
      boundary: zone.boundary || generateZonePolygon(center, index),
    }
  })

  const getPressureStatus = (zone) => {
    if (zone.pressure < zone.minPressure) {
      return { level: 'critical', label: 'Critical', color: '#dc2626', bgColor: '#fee2e2', borderColor: '#fca5a5' }
    } else if (zone.pressure < zone.minPressure * 1.1) {
      return { level: 'warning', label: 'Warning', color: '#d97706', bgColor: '#fef3c7', borderColor: '#fcd34d' }
    }
    return { level: 'normal', label: 'Normal', color: '#059669', bgColor: '#d1fae5', borderColor: '#6ee7b7' }
  }

  const handleZoneClick = (zone) => {
    setSelectedZoneId(zone.id)
    if (onZoneSelect) onZoneSelect(zone)
  }

  // Professional tooltip content
  const ZoneTooltip = ({ zone }) => {
    const status = getPressureStatus(zone)
    const StatusIcon = status.level === 'critical' || status.level === 'warning'
      ? AlertTriangle
      : CheckCircle2

    return (
      <div className="bg-white rounded-lg shadow-lg border border-municipal-gray-200 p-4 min-w-[280px]">
        {/* Zone Header */}
        <div className="flex items-start justify-between mb-3 pb-3 border-b border-municipal-gray-200">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-municipal-gray-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-municipal-gray-900 text-sm leading-tight">
                {zone.name}
              </h3>
              <p className="text-xs text-municipal-gray-500 mt-0.5">{zone.area}</p>
            </div>
          </div>
          <div
            className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 flex-shrink-0 ${status.bgColor} ${status.borderColor} border`}
            style={{ color: status.color }}
          >
            <StatusIcon className="w-3 h-3" />
            {status.label}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-municipal-gray-600">
              <Gauge className="w-3.5 h-3.5" />
              <span>Pressure</span>
            </div>
            <p className="text-sm font-semibold text-municipal-gray-900">
              {zone.pressure.toFixed(1)} <span className="text-xs font-normal text-municipal-gray-500">PSI</span>
            </p>
            <p className="text-xs text-municipal-gray-500">
              Range: {zone.minPressure}-{zone.maxPressure} PSI
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-municipal-gray-600">
              <Droplets className="w-3.5 h-3.5" />
              <span>Flow Rate</span>
            </div>
            <p className="text-sm font-semibold text-municipal-gray-900">
              {zone.flow?.toLocaleString() || 'N/A'} <span className="text-xs font-normal text-municipal-gray-500">L/min</span>
            </p>
          </div>
        </div>

        {/* Status Bar */}
        <div className="mb-3">
          <div className="h-1.5 bg-municipal-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${Math.min(100, (zone.pressure / zone.maxPressure) * 100)}%`,
                backgroundColor: status.color,
              }}
            />
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => handleZoneClick(zone)}
          className="w-full px-3 py-2 bg-municipal-blue-600 hover:bg-municipal-blue-700 text-white text-xs font-medium rounded-lg transition-colors"
        >
          View Details →
        </button>
      </div>
    )
  }

  return (
    <div className={`relative bg-municipal-gray-100 ${className} rounded-lg overflow-hidden`}>
      <MapContainer
        center={SOLAPUR_CENTER}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        zoomControl={true}
        attributionControl={true}
        className="z-0"
      >
        {/* Professional base layer - CartoDB Positron for clean GIS look */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={19}
        />

        <MapController selectedZoneId={selectedZoneId} zones={zonesWithBoundaries} />

        {/* Zone Polygons */}
        {zonesWithBoundaries.map((zone) => {
          const status = getPressureStatus(zone)
          const isHovered = hoveredZoneId === zone.id
          const isSelected = selectedZoneId === zone.id

          return (
            <Polygon
              key={zone.id}
              positions={zone.boundary}
              pathOptions={{
                fillColor: status.color,
                color: isSelected ? '#1e40af' : status.color,
                fillOpacity: isHovered ? 0.5 : isSelected ? 0.4 : 0.3,
                weight: isSelected ? 3 : isHovered ? 2.5 : 2,
                opacity: isSelected ? 1 : isHovered ? 0.9 : 0.7,
              }}
              eventHandlers={{
                click: () => {
                  handleZoneClick(zone)
                },
                mouseover: () => setHoveredZoneId(zone.id),
                mouseout: () => setHoveredZoneId(null),
              }}
            >
              {/* Simple hover tooltip */}
              <Tooltip
                permanent={false}
                direction="top"
                className="zone-hover-tooltip"
              >
                <div className="text-center">
                  <div className="font-semibold text-sm">{zone.name}</div>
                  <div className="text-xs" style={{ color: status.color }}>
                    {status.label} • {zone.pressure.toFixed(1)} PSI
                  </div>
                </div>
              </Tooltip>

              {/* Detailed popup on click */}
              <Popup
                position={zone.coordinates}
                className="custom-popup"
                closeButton={true}
                autoClose={true}
                closeOnClick={true}
              >
                <ZoneTooltip zone={zone} />
              </Popup>
            </Polygon>
          )
        })}
      </MapContainer>

      {/* Map Info Overlay */}
      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg border border-municipal-gray-200 shadow-lg p-3 z-[1000]">
        <div className="text-xs space-y-1">
          <p className="font-semibold text-municipal-gray-900">Map Controls</p>
          <p className="text-municipal-gray-600">Click zones for details</p>
          <p className="text-municipal-gray-600">Scroll to zoom</p>
        </div>
      </div>
    </div>
  )
}

export default CityMap
