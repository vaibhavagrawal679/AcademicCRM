# AcademiaCRM — AI-Powered B2B Sales CRM

AcademiaCRM is a modern, production-ready full-stack B2B Sales CRM built to manage college and university outreach, training programs, workshops, internships, and educational partnerships. The system replaces spreadsheets and manual tracking with a centralized platform featuring AI-powered lead scoring, outreach automation, meetings management, proposals, activity tracking, and comprehensive sales reports.

---

## 🚀 Key Features

### 📊 1. Executive Dashboard
- **8 KPI Metrics**: Total Institutions, Active Leads, High Priority Leads, Meetings Scheduled, Proposals Sent, Closed Deals, Conversion Rate, and Revenue Generated.
- **Interactive Recharts Visualizations**: Donut charts for lead distribution, bar charts for monthly growth, funnel charts for pipeline conversions, and performance charts for sales reps.
- **Activity Feeds**: Quick action lists showing recent leads, upcoming meetings, and pending follow-up alerts.

### 👥 2. Lead Management
- **16 Detailed Fields**: Full institutional profiling including location, type, enrollment size, website, key contact, designation, email, phone, program interest, lead source, assigned executive, priority score, and custom notes.
- **Multi-Filter & Search Bar**: Live searching and advanced filtering by institution type, status, program, source, and assigned executive.
- **Actions**: Add, view, edit, and delete leads with one-click CSV exporting.

### 🔀 3. Sales Pipeline (Kanban Board)
- **Drag-and-Drop Interface**: Seamlessly drag leads across 7 lifecycle stages: *New Lead*, *Contacted*, *Meeting Scheduled*, *Proposal Sent*, *Negotiation*, *Closed Won*, and *Closed Lost*.
- **Summary Cards**: Displays student strength, program interest, and AI-computed priority scores.
- **Interactive Toasts**: Instant notifications and database updates upon moving stages.

### 🧠 4. AI Lead Intelligence
- **Priority Scoring (0-100)**: Sophisticated scoring based on enrollment size, institution type, lead source, program interest, and current lifecycle stage.
- **Next Best Action Recommendations**: Dynamic suggestions indicating the optimal next steps for each lead.
- **AI-Powered Insights**: Auto-generated assessments showing contract value potential, engagement strength, and historical conversion rates.
- **OpenAI Integration**: Integrates with GPT models, falling back to an advanced local rules engine if no API key is provided.

### ✉️ 5. AI Outreach Generator
- **Personalized Template Engine**: Generates highly targeted, context-aware emails using the lead's contact person, designation, institution name, and program interest.
- **4 Outreach Types**: *Introductory Outreach*, *Follow-Up*, *Meeting Confirmation*, and *Commercial Proposal*.
- **Tone Customization**: Change email tones between *Professional*, *Persuasive*, *Warm*, and *Formal*.
- **Interactive Preview Editor**: Preview, edit, copy to clipboard, or save generated drafts directly.

### 📅 6. Activities & Proposals
- **Follow-Up Tracker**: Categorized view (Call, Email, Meeting, LinkedIn) with priority badges (High, Medium, Low) and one-click mark-complete actions.
- **Meetings Management**: Schedule, edit, and view meetings. Visual indicators for Online/Offline modes, Google Meet/Zoom links, and outcome recording.
- **Proposals Hub**: Track contract numbers, pricing, proposals dates, and reviews. Complete with automatic proposal number generation (e.g., `PROP-2024-001`).

### 📈 7. Performance Reports & Alerts
- **Reports Module**: Comprehensive analytics including executive leaderboards, acquisition channel breakdowns, and program demand reports.
- **Notifications Center**: Real-time alerts for lead assignments, upcoming/overdue meetings, and accepted proposals. Features an alert simulator for live demonstrations.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React, Vite, Tailwind CSS v3, Recharts, Lucide React, Zustand, Axios, React Hot Toast |
| **Backend** | Java 21, Spring Boot 3.2.2, Spring Data JPA, Spring Security, JWT (JJWT 0.12.5), Hibernate, Lombok, OpenAI Java Client SDK |
| **Database** | MySQL 8.0, HikariCP |
| **Orchestration** | Docker, Docker Compose |

---

## 🚦 Quick Start Guide

### Option A: Running with Docker (Recommended)
Launch the entire application (MySQL database, Spring Boot backend, and React frontend) with a single command from the project root:
```bash
docker compose up --build
```
- **Frontend SPA**: Access at `http://localhost:3000`
- **Backend REST API**: Running at `http://localhost:8080`
- **MySQL Database**: Running at `localhost:3306`

### Option B: Running Locally

#### 1. Setup Database
Create a MySQL database named `academiacrm`:
```sql
CREATE DATABASE academiacrm;
```

#### 2. Run Backend
Ensure you have JDK 21 installed:
```bash
cd backend
mvn spring-boot:run
```
*Note: The backend will automatically seed the database with 12 realistic academic leads, scheduled meetings, proposals, and pending follow-ups on the first boot.*

#### 3. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
*Open your browser and navigate to `http://localhost:3000`.*

---

## 🔐 Seed Data & Demo Accounts

Login using any of the following pre-seeded demo accounts:

| Role | Email | Password | Name |
|---|---|---|---|
| **Administrator** | `admin@academia.com` | `admin123` | Admin User |
| **Sales Executive** | `rahul@academia.com` | `exec123` | Rahul Sharma |
| **Sales Executive** | `priya@academia.com` | `exec123` | Priya Patel |

---

## 🔌 API Endpoints Summary

All backend API requests require a `Bearer <JWT_TOKEN>` header (except authentication routes):

| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Auth** | `POST` | `/api/auth/login` | Authenticate user and return JWT |
| | `POST` | `/api/auth/register` | Register a new user |
| **Leads** | `GET` | `/api/leads` | Retrieve all leads |
| | `POST` | `/api/leads` | Create a new lead (calculates AI score) |
| | `PUT` | `/api/leads/{id}` | Update a lead (re-calculates AI score) |
| | `PATCH` | `/api/leads/{id}/stage` | Move lead to a new Kanban stage |
| | `DELETE` | `/api/leads/{id}` | Delete a lead |
| **Meetings** | `GET` | `/api/meetings` | Retrieve all meetings |
| | `POST` | `/api/meetings` | Schedule a new meeting |
| | `PUT` | `/api/meetings/{id}` | Update meeting info |
| | `DELETE` | `/api/meetings/{id}` | Delete a meeting |
| **Proposals**| `GET` | `/api/proposals` | Retrieve all proposals |
| | `POST` | `/api/proposals` | Create a new proposal (auto-numbered) |
| | `PUT` | `/api/proposals/{id}` | Update proposal |
| | `DELETE` | `/api/proposals/{id}` | Delete a proposal |
| **Dashboard**| `GET` | `/api/dashboard/stats` | Retrieve live aggregate statistics for the 8 KPIs |
| **AI Tools** | `GET` | `/api/ai/lead/{id}/score` | Live AI analysis, insights, and next best action |
| | `POST` | `/api/ai/outreach` | Generate personalized outreach email |
