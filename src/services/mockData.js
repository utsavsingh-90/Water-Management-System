// Mock data generator for development and demonstration
// In production, this would be replaced by actual API calls

const ZONE_NAMES = [
  'Central Zone',
  'North Zone',
  'South Zone',
  'East Zone',
  'West Zone',
  'Industrial Zone',
  'Residential Zone A',
  'Residential Zone B',
  'Commercial Zone',
  'Suburban Zone',
  'Elevated Area Zone',
  'Tail-End Zone 1',
  'Tail-End Zone 2',
]

const AREAS = [
  'Central Solapur',
  'North Solapur',
  'South Solapur',
  'East Solapur',
  'West Solapur',
  'Industrial Area',
  'Residential Area A',
  'Residential Area B',
  'Commercial District',
  'Suburban Area',
  'Elevated Region',
  'Tail-End Area 1',
  'Tail-End Area 2',
]

export const generateMockZones = (selectedTalukas = []) => {
  if (selectedTalukas.length === 0) return []

  const zones = []
  selectedTalukas.forEach(taluka => {
    for (let z = 1; z <= 13; z++) {
      for (let d = 1; d <= 3; d++) {
        const basePressure = 35 + Math.random() * 20
        const minPressure = 35 + Math.random() * 5
        const maxPressure = 50 + Math.random() * 10
        const flow = 500 + Math.random() * 1500
        const id = `${taluka}-${z}-${d}`

        zones.push({
          id,
          name: `Zone ${z}`,
          area: `Area ${taluka}-${z}-${d}`,
          pressure: Number(basePressure.toFixed(1)),
          minPressure: Number(minPressure.toFixed(1)),
          maxPressure: Number(maxPressure.toFixed(1)),
          flow: Number(flow.toFixed(0)),
          status: 'active',
          lastUpdated: new Date().toISOString(),
        })
      }
    }
  })
  return zones
}

export const generateMockSystemMetrics = (totalCount = 117) => {
  return {
    efficiency: Number((85 + Math.random() * 10).toFixed(1)),
    efficiencyTrend: `${(Math.random() > 0.5 ? '+' : '-')}${(Math.random() * 2).toFixed(1)}%`,
    health: Number((90 + Math.random() * 8).toFixed(1)),
    pressureStability: Number((85 + Math.random() * 10).toFixed(1)),
    totalZones: totalCount,
    activeZones: totalCount,
    nonRevenueWater: Number((25 + Math.random() * 15).toFixed(1)),
    activeLeaks: Math.floor(Math.random() * 5),
    lastUpdated: new Date().toISOString(),
  }
}

export const generateMockAlerts = (zones = []) => {
  const alerts = []
  const alertTypes = [
    { severity: 'critical', title: 'Low Pressure Detected', message: 'Pressure below minimum threshold' },
    { severity: 'warning', title: 'Pressure Fluctuation', message: 'Unusual pressure variation detected' },
    { severity: 'info', title: 'Scheduled Maintenance', message: 'Routine maintenance scheduled' },
  ]

  if (zones.length === 0) return []

  const numAlerts = Math.floor(Math.random() * 6) + 4
  for (let i = 0; i < numAlerts; i++) {
    const type = alertTypes[Math.floor(Math.random() * alertTypes.length)]
    const randomZone = zones[Math.floor(Math.random() * zones.length)]

    alerts.push({
      id: `alert-${Date.now()}-${i}`,
      severity: type.severity,
      title: `${type.title} - ${randomZone.id}`,
      message: `${type.message} in ${randomZone.id}`,
      zoneId: randomZone.id,
      timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      acknowledged: Math.random() > 0.5,
    })
  }

  return alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
}

// Update API service to use mock data when backend is not available
export const initializeMockData = () => {
  // This will be used by the DataContext when API calls fail
  return {
    zones: generateMockZones(),
    systemMetrics: generateMockSystemMetrics(),
    alerts: generateMockAlerts(),
  }
}
