# Solapur Water Pressure Management Dashboard

A professional, government-grade web dashboard for monitoring and managing water pressure across Solapur Municipal Corporation's distribution zones.

## Overview

This dashboard provides real-time situational awareness for municipal water engineers, control room operators, and city decision-makers to ensure equitable water supply across Solapur's 10+ lakh citizens.

## Features

- **Real-time Monitoring**: Live updates of water pressure across all distribution zones
- **Geographic Visualization**: Interactive map showing zone status with color-coded pressure indicators
- **Zone Analytics**: Detailed pressure history, trends, and performance metrics per zone
- **Alert System**: Real-time notifications for low pressure, leaks, and system anomalies
- **System Overview**: City-wide KPIs, efficiency metrics, and health monitoring
- **Professional UI**: Clean, authoritative design suitable for municipal command centers

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Recharts** - Data visualization
- **Leaflet/React-Leaflet** - Interactive maps
- **Socket.io Client** - Real-time updates
- **Axios** - HTTP client
- **Lucide React** - Icons

## Project Structure

```
waterhack/
├── src/
│   ├── components/
│   │   ├── Charts/
│   │   │   └── PressureChart.jsx
│   │   ├── Layout/
│   │   │   ├── Layout.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── AlertsPanel.jsx
│   │   └── Overview/
│   │       └── ZoneStatusGrid.jsx
│   ├── context/
│   │   └── DataContext.jsx
│   ├── pages/
│   │   ├── Overview.jsx
│   │   ├── ZoneMap.jsx
│   │   ├── ZoneDetail.jsx
│   │   └── Analytics.jsx
│   ├── services/
│   │   ├── api.js
│   │   └── mockData.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (optional, for backend integration):
```env
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=http://localhost:3001
```

3. Start the development server:
```bash
npm run dev
```

The dashboard will open at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

## Usage

### Without Backend (Development Mode)

The dashboard includes mock data generators that automatically activate when the backend is unavailable. This allows you to:

- View the complete UI with realistic sample data
- Test all features and interactions
- Develop frontend features independently

### With Backend Integration

When a backend is available, the dashboard will:

1. Connect to the API endpoints defined in `src/services/api.js`
2. Establish Socket.io connection for real-time updates
3. Automatically fall back to mock data if the backend is unavailable

### API Endpoints Expected

The dashboard expects the following API structure:

- `GET /api/zones` - List all zones
- `GET /api/zones/:id` - Get zone details
- `GET /api/zones/:id/history` - Get zone pressure history
- `GET /api/metrics` - Get system metrics
- `GET /api/health` - System health check
- `GET /api/alerts` - Get alerts
- `POST /api/alerts/:id/acknowledge` - Acknowledge alert
- `GET /api/analytics/pressure` - Pressure analytics
- `GET /api/analytics/consumption` - Consumption analytics
- `GET /api/analytics/leaks` - Leak detection data

### Socket.io Events

The dashboard listens for:

- `zone:update` - Real-time zone pressure updates
- `alert:new` - New alert notifications
- `metrics:update` - System metrics updates

## Design Philosophy

- **Government-Grade**: Professional, authoritative appearance suitable for municipal use
- **Calm Colors**: Blues and grays for trust, amber/yellow for warnings, red for critical
- **Data Density**: High information density without clutter
- **Visual Hierarchy**: Overview → Zone → Detail → Action
- **No Over-Animation**: Subtle transitions, professional feel
- **Real-World Ready**: Production-quality code, not a demo

## Key Features Explained

### Overview Page
- City-wide KPIs and system health
- Zone status grid with quick access
- Pressure trend visualization
- Recent critical alerts

### Zone Map
- Interactive Leaflet map with color-coded zones
- Click zones for details
- Real-time pressure visualization
- Zone list sidebar

### Zone Detail
- Individual zone metrics and history
- Pressure charts and trends
- Zone information and configuration
- Visual pressure gauge

### Analytics
- Zone performance comparisons
- Pressure distribution analysis
- System efficiency metrics
- Data-driven insights

## Customization

### Colors

Edit `tailwind.config.js` to customize the color scheme. The dashboard uses a custom `municipal` color palette.

### Zone Data

Modify `src/services/mockData.js` to customize sample zones, areas, and data ranges.

### API Configuration

Update `src/services/api.js` to match your backend API structure.

## License

This project is designed for Solapur Municipal Corporation (SMC) use.

## Support

For issues or questions, refer to the codebase documentation or contact the development team.
