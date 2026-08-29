import { createContext, useContext, useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import { apiService } from '../services/api'
import { generateMockZones, generateMockSystemMetrics, generateMockAlerts } from '../services/mockData'
import { getHierarchy, getTalukas } from '../utils/hierarchy'

const DataContext = createContext()

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within DataProvider')
  }
  return context
}

export const DataProvider = ({ children }) => {
  const [selectedTalukas] = useState(() => {
    const all = getTalukas()
    const count = Math.floor(Math.random() * 6) + 3 // Random 3 to 8
    return [...all].sort(() => 0.5 - Math.random()).slice(0, count)
  })

  // Initialize with mock data immediately to prevent blank page
  const [zones, setZones] = useState(() => generateMockZones(selectedTalukas))
  const [alerts, setAlerts] = useState(() => generateMockAlerts(generateMockZones(selectedTalukas)))
  const [systemMetrics, setSystemMetrics] = useState(() => generateMockSystemMetrics(selectedTalukas.length * 13 * 3))
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(() => new Date())
  const [logs, setLogs] = useState([
    { id: 1, action: `System Init - Monitoring ${selectedTalukas.join(', ')}`, timestamp: new Date().toLocaleTimeString(), zone: 'SYSTEM' }
  ])

  // Initialize Socket.io connection (non-blocking)
  useEffect(() => {
    let socket
    try {
      socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001', {
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        timeout: 5000,
        autoConnect: true,
      })

      socket.on('connect', () => {
        setIsConnected(true)
        console.log('Connected to real-time server')
      })

      socket.on('disconnect', () => {
        setIsConnected(false)
      })

      socket.on('connect_error', (error) => {
        console.log('Socket connection error (using mock data):', error.message)
        setIsConnected(false)
      })

      // Listen for real-time zone updates
      socket.on('zone:update', (data) => {
        setZones(prev => {
          const updated = [...prev]
          const index = updated.findIndex(z => z.id === data.id)
          if (index >= 0) {
            updated[index] = { ...updated[index], ...data }
          }
          return updated
        })
        setLastUpdate(new Date())
      })

      // Listen for new alerts
      socket.on('alert:new', (alert) => {
        setAlerts(prev => [alert, ...prev].slice(0, 50)) // Keep last 50 alerts
      })

      // Listen for system metrics updates
      socket.on('metrics:update', (metrics) => {
        setSystemMetrics(metrics)
        setLastUpdate(new Date())
      })
    } catch (error) {
      console.log('Error initializing socket (using mock data):', error.message)
      setIsConnected(false)
    }

    // Initial data fetch
    const fetchInitialData = async () => {
      try {
        const mockZones = generateMockZones(selectedTalukas)
        const [zonesData, metricsData, alertsData] = await Promise.all([
          apiService.getZones().catch(() => mockZones),
          apiService.getSystemMetrics().catch(() => generateMockSystemMetrics(mockZones.length)),
          apiService.getAlerts().catch(() => generateMockAlerts(mockZones)),
        ])
        setZones(zonesData)
        setSystemMetrics(metricsData)
        setAlerts(alertsData)
        setLastUpdate(new Date())
      } catch (error) {
        console.error('Error fetching initial data:', error)
        // Fallback to mock data
        const mockZones = generateMockZones(selectedTalukas)
        setZones(mockZones)
        setSystemMetrics(generateMockSystemMetrics(mockZones.length))
        setAlerts(generateMockAlerts(mockZones))
        setLastUpdate(new Date())
      }
    }

    fetchInitialData()

    // Refresh data every 30 seconds as fallback
    const interval = setInterval(fetchInitialData, 30000)

    return () => {
      if (socket) {
        socket.disconnect()
      }
      clearInterval(interval)
    }
  }, [])

  const acknowledgeAlert = async (alertId) => {
    try {
      const alertToAck = alerts.find(a => a.id === alertId)
      if (!alertToAck || alertToAck.acknowledged) return

      await apiService.acknowledgeAlert(alertId).catch(() => {
        // If API fails, just update locally for mock data
      })

      const now = new Date()
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      const hierarchy = getHierarchy(alertToAck.zoneId)

      // 1. Update Alerts State
      setAlerts(prev =>
        prev.map(alert =>
          alert.id === alertId ? {
            ...alert,
            acknowledged: true,
            acknowledgedAt: now.toISOString(),
            acknowledgedBy: 'Admin User (UTSAV)',
            status: 'Acknowledged',
            taluka: hierarchy.taluka,
            dma: hierarchy.dma,
            area: hierarchy.area,
            zone: alert.zoneName || hierarchy.zoneName
          } : alert
        )
      )

      // 2. Add to Audit Log with detailed hierarchy
      addLog(`Acknowledged Alert: ${alertToAck.title}`, alertToAck.zoneName || hierarchy.zoneName, {
        type: alertToAck.type || alertToAck.severity,
        hierarchy: `${hierarchy.taluka} → ${alertToAck.zoneName || hierarchy.zoneName} → ${hierarchy.dma} → ${hierarchy.area}`,
        isAlertAck: true
      })
    } catch (error) {
      console.error('Error acknowledging alert:', error)
    }
  }

  const addLog = (action, zone = 'SYSTEM', metadata = {}) => {
    const now = new Date()
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

    const newLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      action,
      zone,
      timestamp,
      user: metadata.user || 'Admin User (UTSAV)',
      type: metadata.type || 'System',
      hierarchy: metadata.hierarchy || null,
      isAlertAck: metadata.isAlertAck || false
    }
    setLogs(prev => [newLog, ...prev].slice(0, 100))
  }

  const value = {
    zones,
    alerts,
    systemMetrics,
    isConnected,
    lastUpdate,
    refreshData: async () => {
      try {
        const mockZones = generateMockZones(selectedTalukas)
        const [zonesData, metricsData, alertsData] = await Promise.all([
          apiService.getZones().catch(() => mockZones),
          apiService.getSystemMetrics().catch(() => generateMockSystemMetrics(mockZones.length)),
          apiService.getAlerts().catch(() => generateMockAlerts(mockZones)),
        ])
        setZones(zonesData)
        setSystemMetrics(metricsData)
        setAlerts(alertsData)
        setLastUpdate(new Date())
      } catch (error) {
        console.error('Error refreshing data:', error)
        // Fallback to mock data
        const mockZones = generateMockZones(selectedTalukas)
        setZones(mockZones)
        setSystemMetrics(generateMockSystemMetrics(mockZones.length))
        setAlerts(generateMockAlerts(mockZones))
        setLastUpdate(new Date())
      }
    },
    selectedTalukas,
    acknowledgeAlert,
    logs,
    addLog,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
