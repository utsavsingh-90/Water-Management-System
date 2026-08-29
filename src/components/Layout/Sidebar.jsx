import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Map,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Settings,
  HelpCircle,
  LogOut,
  User
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const menuItems = [
  { path: '/overview', icon: LayoutDashboard, label: 'Overview', roles: ['admin', 'viewer'] },
  { path: '/zones', icon: Map, label: 'Zone Map', roles: ['admin', 'viewer'] },
  { path: '/analytics', icon: BarChart3, label: 'Analytics', roles: ['admin', 'viewer'] },
  { path: '/admin', icon: Settings, label: 'Control Center', roles: ['admin'] },
]

const Sidebar = ({ isOpen, onToggle }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside
      className={`${isOpen ? 'w-64' : 'w-20'
        } bg-municipal-surface-50 border-r border-municipal-gray-200 transition-all duration-300 flex flex-col shadow-xl z-20`}
    >
      {/* 1. Unified Header (Brand + Toggle) */}
      <div className={`h-16 px-4 border-b border-municipal-gray-100 flex items-center ${isOpen ? 'justify-between' : 'justify-center'}`}>

        {/* Brand Logic */}
        {isOpen ? (
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 bg-municipal-blue-600 rounded-md flex items-center justify-center font-bold text-white text-[10px] shadow-sm">
              SMC
            </div>
            <span className="text-sm font-bold tracking-tight text-gray-800">
              SMC <span className="text-municipal-blue-600 font-normal">System</span>
            </span>
          </div>
        ) : (
          // Hidden on collapsed, or maybe we just show the button? 
          // User requested "Show RIGHT arrow" when collapsed.
          // If we hide logo, we assume button is enough.
          // Let's hide logo on collapsed to prioritize the toggle button as requested 
          // "Toggle button ... near logo" -> implied proximity but if collapsed, space is tight.
          // I'll show ONLY the toggle button when collapsed to keep it clean and centered.
          null
        )}

        {/* Toggle Button (Single Source of Truth) */}
        <button
          onClick={onToggle}
          className={`p-1.5 rounded-lg transition-all duration-200 border border-transparent
            ${!isOpen ? 'bg-municipal-blue-50 text-municipal-blue-600 hover:bg-municipal-blue-100' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'}
          `}
          title={isOpen ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      {/* 2. User Profile (Collapsed View Logic) */}
      <div className={`px-4 py-4 border-b border-municipal-gray-100 ${!isOpen && 'flex justify-center'}`}>
        {isOpen ? (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-municipal-blue-50 border border-municipal-blue-100 flex items-center justify-center text-municipal-blue-600">
              <User size={16} />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-800 truncate">{user?.name || 'Officer'}</p>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{user?.role || 'Viewer'}</p>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-full bg-white shadow-sm border border-municipal-gray-200 flex items-center justify-center text-gray-400" title={user?.name}>
            <User size={16} />
          </div>
        )}
      </div>

      {/* 3. Navigation (Custom Light Scrollbar) */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto 
        [&::-webkit-scrollbar]:w-1.5
        [&::-webkit-scrollbar-track]:bg-transparent
        [&::-webkit-scrollbar-thumb]:bg-municipal-gray-200
        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb:hover]:bg-municipal-gray-300"
      >
        {menuItems.filter(item => item.roles.includes(user?.role || 'viewer')).map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${isActive
                ? 'bg-municipal-blue-50 text-municipal-blue-700 shadow-sm ring-1 ring-municipal-blue-100' // Light Theme Active
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                } ${!isOpen && 'justify-center px-2'}`}
              title={!isOpen ? item.label : ''}
            >
              <Icon
                size={20}
                className={`flex-shrink-0 transition-colors ${isActive ? 'text-municipal-blue-600' : 'text-gray-400 group-hover:text-gray-600'
                  }`}
              />

              {isOpen && <span className="text-sm font-medium">{item.label}</span>}

              {/* Active Indicator Strip (Left) - Optional polish specific to light themes */}
              {isActive && isOpen && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-municipal-blue-600 rounded-r-md hidden"></div>
              )}
            </Link>
          )
        })}
      </nav>

      {/* 4. Bottom Actions */}
      <div className="p-3 border-t border-municipal-gray-100 space-y-1">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors group ${!isOpen && 'justify-center'}`}
          title="Logout"
        >
          <LogOut size={20} className="flex-shrink-0 group-hover:text-red-500 transition-colors" />
          {isOpen && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>

      {/* 5. System Status Footer (Only Open) */}
      {isOpen && (
        <div className="p-4 bg-white/50 border-t border-gray-100 text-xs text-center">
          <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-white border border-gray-100 rounded-full shadow-sm">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-gray-600 font-medium">System Online</span>
          </div>
        </div>
      )}
    </aside>
  )
}

export default Sidebar
