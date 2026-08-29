import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const PressureChart = ({ zones, timeRange = '24h' }) => {
  // Generate sample time series data for demonstration
  // In production, this would come from the API
  const generateTimeSeries = () => {
    const hours = []
    const now = new Date()
    
    for (let i = 23; i >= 0; i--) {
      const time = new Date(now)
      time.setHours(time.getHours() - i)
      hours.push({
        time: time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        hour: time.getHours(),
      })
    }

    // Add average pressure for each zone
    zones.forEach((zone) => {
      hours.forEach((hour) => {
        // Simulate realistic pressure variations
        const basePressure = zone.pressure
        const variation = (Math.sin(hour * 0.5) * 2) + (Math.random() * 1 - 0.5)
        hour[zone.name] = Math.max(0, basePressure + variation)
      })
    })

    return hours
  }

  const data = generateTimeSeries()
  const colors = [
    '#0c82f5', // municipal-blue-500
    '#10b981', // green-500
    '#f59e0b', // amber-500
    '#ef4444', // red-500
    '#8b5cf6', // purple-500
    '#06b6d4', // cyan-500
  ]

  if (zones.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-municipal-gray-500">
        <p>No data available</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="time" 
          stroke="#6b7280"
          style={{ fontSize: '12px' }}
        />
        <YAxis 
          label={{ value: 'Pressure (PSI)', angle: -90, position: 'insideLeft' }}
          stroke="#6b7280"
          style={{ fontSize: '12px' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '8px',
          }}
        />
        <Legend 
          wrapperStyle={{ paddingTop: '20px' }}
          iconType="line"
        />
        {zones.slice(0, 6).map((zone, index) => (
          <Line
            key={zone.id}
            type="monotone"
            dataKey={zone.name}
            stroke={colors[index % colors.length]}
            strokeWidth={2}
            dot={false}
            name={zone.name}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

export default PressureChart
