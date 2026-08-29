import { ClipboardList, Clock } from 'lucide-react'

const AuditLog = ({ logs }) => {
    return (
        <div className="bg-municipal-gray-900 rounded-lg border border-municipal-gray-800 p-6 text-municipal-gray-300 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-municipal-blue-400" />
                    System Audit Log
                </h2>
                <span className="text-[10px] font-mono uppercase bg-municipal-gray-800 px-2 py-1 rounded text-municipal-gray-400">
                    Read Only
                </span>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-municipal-gray-700 space-y-3">
                {logs.length === 0 ? (
                    <p className="text-sm text-municipal-gray-600 italic text-center mt-10">No recent activity recorded.</p>
                ) : (
                    logs.map(log => (
                        <div key={log.id} className={`p-3 rounded border text-sm transition-all duration-300 ${log.isAlertAck ? 'bg-municipal-gray-800 border-municipal-blue-900/50 shadow-inner' : 'bg-municipal-gray-800/50 border-municipal-gray-700/50'}`}>
                            <div className="flex items-center justify-between mb-1">
                                <span className="font-mono text-xs text-municipal-blue-300">{log.timestamp}</span>
                                <div className="flex items-center gap-2">
                                    {log.type && <span className={`text-[9px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded ${log.isAlertAck ? 'bg-municipal-blue-950 text-municipal-blue-400 border border-municipal-blue-800/40' : 'bg-municipal-gray-900 text-municipal-gray-500'}`}>{log.type}</span>}
                                    {log.zone && <span className="text-[10px] uppercase tracking-wider text-municipal-gray-400 font-bold">{log.zone}</span>}
                                </div>
                            </div>
                            <p className={`text-municipal-gray-200 line-clamp-2 ${log.isAlertAck ? 'font-medium' : ''}`}>{log.action}</p>
                            {log.hierarchy && (
                                <p className="text-[9px] text-municipal-gray-500 mt-1.5 uppercase tracking-wide bg-black/20 px-2 py-1 rounded inline-block">
                                    {log.hierarchy}
                                </p>
                            )}
                            <p className="text-[10px] text-municipal-gray-500 mt-2 flex items-center gap-1.5">
                                <Clock className="w-3 h-3" /> {log.user || 'Admin User (UTSAV)'}
                            </p>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default AuditLog
