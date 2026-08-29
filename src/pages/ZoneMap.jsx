import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './ZoneMap.css'

const ZoneMap = () => {
  const navigate = useNavigate()

  const zoneNames = [
    "Zone 1 - Central", "Zone 2 - North", "Zone 3 - South",
    "Zone 4 - East", "Zone 5 - West", "Zone 6 - Industrial",
    "Zone 7 - R. A", "Zone 8 - R. B", "Zone 9 - Commercial",
    "Zone 10 - Hospital", "Zone 11 - School", "Zone 12 - Market", "Zone 13 - Tail End"
  ]

  const bluePalette = [
    '#e3f2fd', '#bbdefb', '#90caf9', '#64b5f6', '#42a5f5',
    '#2196f3', '#1e88e5', '#1976d2', '#1565c0', '#0d47a1',
    '#82b1ff', '#448aff', '#2979ff', '#2962ff'
  ]

  const getTextColor = (hexColor) => {
    const darkColors = ['#1565c0', '#0d47a1', '#2962ff', '#1976d2', '#2979ff', '#1e88e5'];
    return darkColors.includes(hexColor) ? '#ffffff' : '#000000';
  }

  const getAreas = (zoneIdx, dmaIdx) => {
    const count = 3 + (dmaIdx % 2);
    const areas = [];
    const prefixes = ["Nagar", "Colony", "Park", "Street", "Lane", "Road", "Society", "Complex"];
    const bases = ["Ganesh", "Shivaji", "Sai", "Krishna", "Ambedkar", "Gandhi", "Nehru", "Modi", "Patel", "Indira"];

    for (let i = 0; i < count; i++) {
      const base = bases[(zoneIdx + dmaIdx + i) % bases.length];
      const suffix = prefixes[(zoneIdx * i) % prefixes.length];
      areas.push(`${base} ${suffix}`);
    }
    return areas;
  }

  return (
    <div className="zone-map-page space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Zone Map</h1>
        <p className="text-sm text-gray-500 mt-1">
          Geospatial Overview of Water Distribution Network • Real-time Status
        </p>
      </div>

      <div className="content-wrapper">
        <div className="left-panel">
          <div className="map-container">
            <Link to="/page2">
              <img src="/img/solapur_map_v2.png" alt="Solapur District Map" />
            </Link>
          </div>
        </div>

        <div className="right-panel">
          <div className="citizen-corner">
            <h3>Citizen Corner:</h3>
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search your area" />
            </div>
          </div>

          <div className="status-card">
            <h3><span className="district">Solapur</span> District Status</h3>
            <h2>Current Status:</h2>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-label">Total Household</div>
                <div className="stat-value green">05,74,519</div>
                <div className="stat-percentage">100%</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">HH with Tap Water</div>
                <div className="stat-value green">05,25,959</div>
                <div className="stat-percentage">91.55%</div>
              </div>
            </div>
          </div>

          <div className="hgj-status">
            <h3>Status</h3>
            <div className="hgj-grid">
              <div className="hgj-card pill blue">
                <div className="hgj-card-title">Blocks</div>
                <div className="hgj-card-count">11</div>
              </div>
              <div className="hgj-card pill green">
                <div className="hgj-card-title">Villages</div>
                <div className="hgj-card-count">1,128</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Insights & Progress Section */}
      <div className="insights-progress-section">
        {/* Left: Key Insights & Trends */}
        <div className="insights-container">
          <div className="insights-header">
            <h3>📊 Key Insights & Trends</h3>
          </div>
          <div className="insights-grid">
            {/* Highest Coverage Taluka */}
            <div className="insight-card highest-coverage">
              <div className="insight-icon">🏆</div>
              <div className="insight-content">
                <div className="insight-label">Highest Coverage Taluka</div>
                <div className="insight-main">Barshi</div>
                <div className="insight-stat">95.8% HHs with tap water</div>
              </div>
            </div>

            {/* Lowest Coverage Taluka */}
            <div className="insight-card lowest-coverage">
              <div className="insight-icon">⚠️</div>
              <div className="insight-content">
                <div className="insight-label">Lowest Coverage Taluka</div>
                <div className="insight-main">Malshiras</div>
                <div className="insight-stat">82.3% HHs with tap water</div>
              </div>
            </div>

            {/* Most Improved */}
            <div className="insight-card most-improved">
              <div className="insight-icon">📈</div>
              <div className="insight-content">
                <div className="insight-label">Most Improved (30 Days)</div>
                <div className="insight-main">Indapur</div>
                <div className="insight-stat">+4.2% improvement</div>
              </div>
            </div>

            {/* Critical Focus Area */}
            <div className="insight-card critical-area">
              <div className="insight-icon">🎯</div>
              <div className="insight-content">
                <div className="insight-label">Critical Focus Area</div>
                <div className="insight-main">Remote Villages</div>
                <div className="insight-stat">1,250 HHs pending</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ZoneMap
