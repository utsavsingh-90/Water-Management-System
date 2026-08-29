import React from 'react'
import { Link } from 'react-router-dom'
import './Page2.css'

const Page2 = () => {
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
        <div className="page2-container">
            <div className="content-wrapper">
                {/* Left Panel - Map */}
                <div className="left-panel">
                    <div className="panel-header">
                        <div className="panel-title">
                            <span style={{ color: '#ff9800' }}>Tap water supply in households (HHs) | </span>
                            <span className="district">Madha Taluka (Maharashtra)</span>
                        </div>
                    </div>

                    <div className="map-container">
                        <Link to="#">
                            <img src="/91efe41f-755e-4058-950c-790ecbf483ee-md.jpeg" alt="Solapur District Map" />
                        </Link>
                    </div>
                </div>

                {/* Right Panel - Stats */}
                <div className="right-panel">
                    {/* Citizen Corner */}
                    <div className="citizen-corner">
                        <h3>Citizen Corner</h3>
                        <div className="search-box">
                            <span className="search-icon">🔍</span>
                            <input type="text"
                                placeholder="Search your area..." />
                        </div>
                    </div>

                    {/* Status Card */}
                    <div className="status-card">
                        <h3><span className="district">Madha Taluka</span> District Status</h3>
                        <h2>Current Status:</h2>

                        <div className="stats-grid">
                            <div className="stat-item">
                                <div className="stat-label">Total Households</div>
                                <div className="stat-value brown">62,452</div>
                                <div className="stat-percentage">100%</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-label">HH with Tap Water</div>
                                <div className="stat-value green">61,860</div>
                                <div className="stat-percentage">99.05%</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-label">Remaining HH</div>
                                <div className="stat-value blue">592</div>
                                <div className="stat-percentage">0.95%</div>
                            </div>
                        </div>

                        <div className="bottom-stats">
                            <div className="bottom-stat">
                                <div className="bottom-stat-label">Provided as on 2019</div>
                                <div className="bottom-stat-value green">18,735</div>
                                <div className="stat-percentage">30.00%</div>
                            </div>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="hgj-status">
                        <h3>Status</h3>

                        <div className="hgj-grid">
                            <div className="hgj-card blue">
                                <div className="hgj-card-title">Blocks</div>
                                <div className="hgj-card-count">1</div>
                                <div className="hgj-stats">
                                    <div className="hgj-stat">
                                        <span className="hgj-stat-label">Reported</span>
                                        <span className="hgj-stat-value">1</span>
                                    </div>
                                    <div className="hgj-stat">
                                        <span className="hgj-stat-label">Certified</span>
                                        <span className="hgj-stat-value">1</span>
                                    </div>
                                </div>
                            </div>
                            <div className="hgj-card blue">
                                <div className="hgj-card-title">Panchayats</div>
                                <div className="hgj-card-count">95</div>
                                <div className="hgj-stats">
                                    <div className="hgj-stat">
                                        <span className="hgj-stat-label">Reported</span>
                                        <span className="hgj-stat-value">92</span>
                                    </div>
                                    <div className="hgj-stat">
                                        <span className="hgj-stat-label">Certified</span>
                                        <span className="hgj-stat-value">78</span>
                                    </div>
                                </div>
                            </div>
                            <div className="hgj-card green">
                                <div className="hgj-card-title">Villages</div>
                                <div className="hgj-card-count">118</div>
                                <div className="hgj-stats">
                                    <div className="hgj-stat">
                                        <span className="hgj-stat-label">Reported</span>
                                        <span className="hgj-stat-value">116</span>
                                    </div>
                                    <div className="hgj-stat">
                                        <span className="hgj-stat-label">Certified</span>
                                        <span className="hgj-stat-value">94</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Distribution Network Details Table Section */}
            <div className="progress-section full-width" id="distributionTable">
                <div className="progress-header">
                    <h3 className="progress-title">Distribution Network Details (13 Zones Coverage)</h3>
                </div>
                <div className="zone-vertical-list">
                    {zoneNames.map((name, zIdx) => (
                        <div key={zIdx} className="zone-row">
                            <div className="zone-row-header">{name}</div>
                            <div className="dma-grid">
                                {[1, 2, 3].map((d) => {
                                    const bgColor = bluePalette[(zIdx + d) % bluePalette.length];
                                    const textColor = getTextColor(bgColor);
                                    const areas = getAreas(zIdx, d);
                                    return (
                                        <div
                                            key={d}
                                            className="dma-card"
                                            style={{ backgroundColor: bgColor, borderLeft: '4px solid #333' }}
                                        >
                                            <div className="dma-card-title" style={{ color: textColor }}>
                                                DMA 0{d}
                                            </div>
                                            <div className="dma-card-areas" style={{ color: textColor }}>
                                                {areas.join(', ')}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Page2
