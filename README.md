# 🛰️ SkyWatch – Disaster Monitoring & Risk Assessment Dashboard

A web-based disaster monitoring dashboard designed to help users visualize hazard-prone regions, review risk assessments, monitor hazard detections, and manage alerts through an interactive map-based interface.

## 📌 Project Overview

**SkyWatch** is a disaster monitoring and risk assessment platform developed as a Smart India Hackathon project.

The application provides a centralized dashboard for viewing geographical regions, monitoring potential hazards, reviewing risk levels, and managing disaster-related alerts.

It focuses on improving situational awareness by presenting regional risk information and hazard records in an interactive and easy-to-understand interface.

## 🎯 Objectives

- Monitor and visualize geographical regions on an interactive map.
- Display regional disaster risk assessments.
- Track detected hazards such as floods, landslides, and fires.
- Provide a centralized alert management interface.
- Allow users to register regions and subscribe to regional updates.
- Maintain historical risk and alert information for monitoring.

## ✨ Key Features

### 1. Interactive Risk Map
- Map-based visualization of monitored regions.
- Displays regions using geographical coordinates.
- Uses different colors to represent risk levels.
- Shows regional details through interactive map markers.
- Displays hazard locations when coordinates are available.

### 2. Risk Assessment Dashboard
- Displays regional risk scores.
- Categorizes risk into four levels:
  - Low
  - Moderate
  - High
  - Severe
- Shows available risk factors, including rainfall and slope information.

### 3. Hazard Monitoring
Supports tracking three hazard categories:

- 🌊 Flood
- ⛰️ Landslide
- 🔥 Fire

Hazard records can include severity, confidence level, affected area, location, and detection time.

### 4. Alert Management
- Displays disaster-related alerts.
- Maintains alert history.
- Allows users to dispatch alerts for selected regions.
- Records alert severity, message, channels, recipient count, and status.

### 5. Region Management
- Add new monitoring regions.
- Store geographical coordinates and region information.
- Configure supported hazard categories.
- View region-specific risk information.

### 6. User Registration and Subscription
- Registration interface for local users.
- Region-based subscription functionality.
- Stores local monitoring registrations in browser storage.
- Displays registered monitoring information.

### 7. Historical Data
- Provides access to historical monitoring information.
- Displays regional risk and alert records.
- Helps users review previously recorded information.

### 8. Responsive Dashboard
- Dark-themed monitoring interface.
- Separate desktop and mobile navigation layouts.
- Organized dashboard panels and interactive components.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Maps | Leaflet |
| Map Integration | React Leaflet |
| Backend / Database Service | Supabase |
| Database | Supabase PostgreSQL |
| Icons | Lucide React |
| Package Manager | npm |

## 🏗️ Project Architecture

The application follows a component-based frontend architecture.

```text
                 ┌──────────────────────┐
                 │       User           │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   React Dashboard    │
                 │      (Vite)          │
                 └──────────┬───────────┘
                            │
              ┌─────────────┼──────────────┐
              │             │              │
              ▼             ▼              ▼
        ┌──────────┐  ┌────────────┐  ┌─────────────┐
        │ Risk Map │  │ Risk &     │  │ Alert       │
        │          │  │ Hazard Data│  │ Management  │
        └──────────┘  └────────────┘  └─────────────┘
              │             │              │
              └─────────────┼──────────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Supabase Client    │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │ Supabase PostgreSQL  │
                 │       Database       │
                 └──────────────────────┘
```

## 📂 Project Structure

```text
skywatch-sih/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── AddRegionModal.tsx
│   │   ├── AlertCenter.tsx
│   │   ├── AlertFeed.tsx
│   │   ├── HistoricalData.tsx
│   │   ├── MonitoringPanel.tsx
│   │   ├── RegionDetail.tsx
│   │   ├── RegistrationModal.tsx
│   │   ├── RiskMap.tsx
│   │   └── SubscribeModal.tsx
│   │
│   ├── lib/
│   │   ├── supabase.ts
│   │   └── utils.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
│
├── supabase/
│   └── migrations/
│
├── index.html
├── package.json
├── package-lock.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS version recommended)
- npm
- Git
- A Supabase account

### Step 1: Clone the repository

```bash
git clone https://github.com/nickyy-03/skywatch-sih.git
```

### Step 2: Open the project folder

```bash
cd skywatch-sih
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Configure Supabase

Create a Supabase project and obtain your project URL and anon/publishable key.

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Do not upload your `.env` file or any private credentials to GitHub.

### Step 5: Configure the database

Apply the SQL migration files available inside:

```text
supabase/migrations/
```

Ensure the required database tables and access policies are configured in Supabase.

### Step 6: Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### Step 7: Build for production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## 🗄️ Database Overview

The application uses Supabase to store and retrieve monitoring information.

The main data entities used by the application include:

| Table | Purpose |
|---|---|
| `regions` | Stores geographical monitoring regions |
| `risk_assessments` | Stores regional risk scores and assessment factors |
| `hazard_detections` | Stores detected hazard information |
| `alerts` | Stores disaster-related alert records |
| `subscribers` | Stores regional subscriber information |

## 🔮 Future Enhancements

The following features can be explored in future development:

- Integration with real-time satellite imagery sources.
- AI/ML-based flood, fire, and landslide detection.
- Live weather and rainfall data integration.
- Automated risk prediction using historical data.
- SMS and email notification gateway integration.
- Multi-language support.
- Advanced analytics and geographical reports.
- Role-based access for administrators and emergency response teams.

## ⚠️ Current Project Scope

SkyWatch currently provides a web-based monitoring interface, map visualization, Supabase-backed data operations, and alert-record management.

Live satellite-image processing, automated AI/ML predictions, and external SMS delivery require additional integrations and should not be considered operational features unless implemented separately.

## 👩‍💻 Project Information

**Project Name:** SkyWatch  
**Project Category:** Web Development / Disaster Management  
**Development Context:** Smart India Hackathon (SIH)  
**Repository:** [SkyWatch-SIH](https://github.com/nickyy-03/skywatch-sih)

---

⭐ If you find this project interesting, consider giving the repository a star!



