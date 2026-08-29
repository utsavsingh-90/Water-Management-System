import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import {
  Menu,
  Bell,
  Calendar,
  Clock,
  Radio,
  Play
} from 'lucide-react'

const Header = ({ onMenuClick, onAlertsClick }) => {
  const navigate = useNavigate()
  const { isConnected, alerts } = useData()
  const [currentDateTime, setCurrentDateTime] = useState(new Date())

  const unreadAlerts = alerts.filter(a => !a.acknowledged).length

  // Update date/time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDateTime(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatDate = (date) => {
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  return (
    <header className="bg-municipal-surface-white border-b border-municipal-gray-200 h-16 flex-shrink-0 z-10">
      <div className="flex items-center justify-between h-full px-6">
        {/* Left Section - Authority */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="p-2 -ml-2 rounded-lg hover:bg-municipal-gray-100 text-municipal-gray-600 transition-colors lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            {/* Logo / Badge */}
            <div className="h-9 w-9 bg-municipal-blue-700 rounded-lg shadow-sm flex items-center justify-center">
              <span className="text-white font-bold text-xs tracking-tighter">SMC</span>
            </div>

            <div className="flex flex-col justify-center">
              <h1 className="text-sm font-bold text-municipal-gray-900 tracking-tight leading-none mb-0.5">
                SOLAPUR MUNICIPAL CORPORATION
              </h1>
              <p className="text-[10px] font-medium text-municipal-gray-500 uppercase tracking-widest">
                Command & Control Center
              </p>
            </div>
          </div>
        </div>

        {/* Right Section - Status & Time */}
        <div className="flex items-center gap-3 md:gap-6">

          {/* Simulation Button */}
          {/* Simulation Button */}
          <a
            href="/smc-dashboard.html#simulationSection"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full border border-municipal-blue-200 bg-municipal-blue-50/50 text-municipal-blue-700 hover:bg-municipal-blue-100 hover:border-municipal-blue-300 transition-all shadow-sm active:scale-95 group"
            aria-label="Open Simulation"
          >
            <Play className="w-3.5 h-3.5 fill-municipal-blue-600 text-municipal-blue-600 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Simulation</span>
          </a>

          {/* Status Indicator */}
          <div className="hidden md:flex items-center gap-2 bg-municipal-gray-50 px-3 py-1.5 rounded-full border border-municipal-gray-200">
            <Radio className={`w-3 h-3 ${isConnected ? 'text-green-600 animate-pulse' : 'text-red-500'}`} />
            <span className={`text-xs font-semibold ${isConnected ? 'text-green-700' : 'text-red-700'} tracking-wide`}>
              {isConnected ? 'LIVE FEED' : 'OFFLINE'}
            </span>
          </div>

          <div className="h-6 w-px bg-municipal-gray-200 hidden md:block"></div>

          {/* Date & Time */}
          <div className="flex items-center gap-4 text-municipal-gray-600">
            <div className="hidden md:flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-municipal-gray-400" />
              <span className="text-sm font-medium">{formatDate(currentDateTime)}</span>
            </div>
            <div className="flex items-center gap-1.5 min-w-[90px]">
              <Clock className="w-4 h-4 text-municipal-gray-400" />
              <span className="text-sm font-mono font-medium text-municipal-gray-900">
                {formatTime(currentDateTime)}
              </span>
            </div>
          </div>

          <div className="h-6 w-px bg-municipal-gray-200 hidden md:block"></div>

          {/* Alerts Button */}
          <button
            onClick={onAlertsClick}
            className="relative p-2 rounded-full hover:bg-municipal-gray-100 text-municipal-gray-500 hover:text-municipal-blue-600 transition-colors focus:ring-2 focus:ring-municipal-blue-500 focus:outline-none"
            aria-label="View alerts"
          >
            <Bell className="w-5 h-5" />
            {unreadAlerts > 0 && (
              <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-600 border-2 border-white rounded-full"></span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
