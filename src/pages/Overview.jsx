import { useData } from '../context/DataContext'
import CityOverviewPanel from '../components/Dashboard/CityOverviewPanel'
import HierarchyStatusView from '../components/Dashboard/HierarchyStatusView'
import AlertFeed from '../components/AlertFeed'
import PriorityZonesPanel from '../components/Dashboard/PriorityZonesPanel'
import AuditLog from '../components/ControlCenter/AuditLog'
import { Layers, Bell } from 'lucide-react'

/**
 * MAIN DASHBOARD - Smart Water Pressure Management System
 * 
 * Finalized Hierarchy: Taluka → Zone → DMA → Area
 */
const Overview = () => {
  const { zones, logs, selectedTalukas } = useData()
  const activeTalukas = selectedTalukas.length
  const activeZones = activeTalukas * 13
  const activeDMAs = zones.length

  return (
    <div className="space-y-8 pb-8">
      {/* SECTION 1: City Overview Panel - At-a-glance insights */}
      <CityOverviewPanel />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* SECTION 2: Priority Zones (Left Column - 1/3) */}
        <div className="lg:col-span-1">
          <PriorityZonesPanel />
        </div>

        {/* SECTION 3: Hierarchy Status View (Right Column - 2/3) */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-municipal-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6 border-b border-municipal-gray-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-municipal-gray-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-municipal-blue-600" />
                Hierarchy Status View
              </h2>
              <p className="text-xs text-municipal-gray-500 mt-1 uppercase tracking-wider font-semibold">
                Network Topology: Taluka → Zone → DMA
              </p>
            </div>
            <div className="px-3 py-1 bg-municipal-blue-50 text-municipal-blue-700 rounded-full text-[10px] font-bold uppercase border border-municipal-blue-100">
              Live Monitoring
            </div>
          </div>
          <HierarchyStatusView />
        </div>
      </div>

      {/* SECTION 4: Operations & Alerts Row - Side-by-side Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Alerts Dashboard (Left) */}
        <div className="bg-white rounded-lg border border-municipal-gray-200 p-6 shadow-sm flex flex-col h-[600px]">
          <div className="flex items-center justify-between mb-6 border-b border-municipal-gray-100 pb-4 shrink-0">
            <h2 className="text-lg font-bold text-municipal-gray-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-red-600" />
              System Alerts Dashboard
            </h2>
            <div className="text-[10px] sm:text-xs text-municipal-gray-500 font-medium italic">
              Monitoring all {activeTalukas} Talukas, {activeZones} Zones & {activeDMAs} DMA Nodes
            </div>
          </div>
          <div className="flex-1 overflow-hidden">
            <AlertFeed />
          </div>
        </div>

        {/* Audit Log (Right) */}
        <div className="h-[600px]">
          <AuditLog logs={logs} />
        </div>
      </div>
    </div>
  )
}

export default Overview
