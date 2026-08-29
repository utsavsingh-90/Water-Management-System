import { useState } from 'react'
import LiveOperations from '../components/ControlCenter/LiveOperations'
import ZoneControls from '../components/ControlCenter/ZoneControls'
import SensorManager from '../components/ControlCenter/SensorManager'
import AlertRules from '../components/ControlCenter/AlertRules'
import AuditLog from '../components/ControlCenter/AuditLog'
import { useData } from '../context/DataContext'

const ControlCenter = () => {
    const { addLog, logs } = useData()

    const handleAction = (action, zone = 'SYSTEM') => {
        addLog(action, zone)
    }

    return (
        <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-municipal-gray-900">Control Center</h1>
                <p className="text-sm text-municipal-gray-600 mt-1">
                    Authorized Personnel Only • Administrator Access Level 3
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
                {/* Left Column: Operations & Controls */}
                <div className="space-y-6 flex flex-col">
                    <LiveOperations onAction={handleAction} />
                    <ZoneControls onAction={handleAction} />
                </div>

                {/* Center Column: Infrastructure & Rules */}
                <div className="space-y-6 flex flex-col">
                    <SensorManager onAction={handleAction} />
                    <AlertRules />
                </div>

                {/* Right Column: Audit Log (Full Height) */}
                <div className="lg:h-full">
                    <AuditLog logs={logs} />
                </div>
            </div>
        </div>
    )
}

export default ControlCenter
