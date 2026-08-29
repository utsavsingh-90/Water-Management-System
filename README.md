# Water Management System

A web-based water management and monitoring dashboard designed to help municipal teams monitor water distribution, pressure, alerts, and zone-level performance from a single interface.

The project is built around a simple idea: **make water distribution data easier to understand and act on.**

## Overview

The Water Management System provides a centralized dashboard for monitoring different water distribution zones across a city.

It brings important information such as pressure levels, flow rates, system health, alerts, maps, and analytics into one place. The interface is designed with municipal control rooms and water management teams in mind, while remaining easy to navigate and understand.

> **Note:** The current version uses mock/sample data for development and demonstration. It is structured so that a real backend and live sensor data can be connected later.

## Features

### 📊 Dashboard

Get a quick overview of the water distribution system with key metrics such as:

* Total distribution zones
* Low-pressure zones
* Active leak alerts
* Non-revenue water percentage
* Overall system status

### 🗺️ Interactive Water Distribution Map

The system includes an interactive map powered by Leaflet.

Zones are visually represented based on their current pressure status:

* 🟢 **Normal** — pressure is within the expected range
* 🟡 **Warning** — pressure is below the preferred level
* 🔴 **Critical** — pressure requires immediate attention

Users can select individual zones to view additional information.

### 🚰 Zone Monitoring

Each distribution zone provides information including:

* Current water pressure
* Flow rate
* Minimum and maximum pressure thresholds
* Zone status
* Last updated time
* Historical pressure information

### 📈 Analytics

The dashboard provides visual analytics to help identify changes and trends in the water distribution system.

Current analytics include:

* Pressure trends
* Flow trends
* Average system pressure
* Minimum pressure thresholds
* Time-based filtering
* Abnormal pressure drop detection

### 🚨 Alerts

The alert system highlights issues that may require attention.

Alerts can include:

* Low pressure
* Potential leaks
* System abnormalities
* Other operational warnings

Operators can acknowledge alerts once an issue has been reviewed or handled.

### ⚡ Real-Time Ready

The frontend is structured to support real-time updates using Socket.IO.

The application can receive updates for:

* Zone pressure
* New alerts
* System metrics
* Zone status

When a backend is not available, the application falls back to mock data so that the dashboard can still be explored and developed.

## Tech Stack

The project is built with:

| Technology       | Purpose                           |
| ---------------- | --------------------------------- |
| React            | Frontend UI                       |
| Vite             | Development server and build tool |
| Tailwind CSS     | Styling                           |
| React Router     | Application routing               |
| Recharts         | Charts and analytics              |
| Leaflet          | Interactive maps                  |
| React Leaflet    | React integration for Leaflet     |
| Socket.IO Client | Real-time communication           |
| Axios            | API requests                      |
| Lucide React     | Icons                             |

## Project Structure

```text
Water-Management-System/
│
├── public/
│   ├── img/
│   └── ...
│
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Analytics/
│   │   ├── Charts/
│   │   ├── ControlCenter/
│   │   ├── Dashboard/
│   │   └── Layout/
│   │
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── index.html
└── README.md
```

### Built for smarter water management 💧

**Water Management System**
Making water distribution data easier to monitor, understand, and act on.
