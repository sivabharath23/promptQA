# PromptQA | AI-Driven E2E Browser Testing & Automation Suite

**PromptQA** is a next-generation, visual AI-driven End-to-End (E2E) browser testing and automation platform. It allows QA engineers and developers to configure, manage, and run automated browser tests in two distinct ways:
1. **Prompt Mode:** Define test cases using simple, natural language instruction lines (e.g., `open`, `type`, `click`, `assert-text`, `assert-visible`). The platform parses these commands, launches a headless browser, and asserts correctness step-by-step.
2. **Script Mode:** Write raw, native JavaScript/TypeScript using the full Playwright API to handle complex automations and dynamic browser interactions.

The platform provides a premium, fully responsive glassmorphism dashboard that shows live-updating visual test viewports (screencasts of active browser runs), step checklists, streaming console stdout loggers, trend charts, and downloadable PDF/Excel reports.

---

## Key Features

*   **Dual Mode Execution:** Support for natural language testing prompts and advanced Playwright scripts.
*   **Live Screencast Viewport:** Real-time visual streaming of browser actions directly inside a virtual mock Chromium browser.
*   **Console Logger:** Live stream of terminal logging stdout via Server-Sent Events (SSE).
*   **Detailed Step Checklist:** Tracks the success/failure state of each action and links to the specific screenshot taken during that step.
*   **Interactive Analytics:** Visualizes passed vs. failed trends and success ratios using Recharts.
*   **Diagnostic Exporting:** Download rich PDF trace reports (including screenshots) and Excel spreadsheet summaries.
*   **Multi-User Isolation:** Keeps tests and execution reports isolated to the logged-in user who created/ran them.
*   **Responsive Dark Theme:** Curated HSL dark neon theme with glassmorphism effects, fully responsive on mobile, tablet, and desktop screens.

---

## Tech Stack Details

### 1. Core Framework & Language
*   **Next.js 15 (App Router):** Leveraging server components for secure database actions and API route handlers.
*   **React 19:** Powers the user interface and reactive UI updates.
*   **TypeScript:** Type-safety across the database, APIs, and components.

### 2. Styling & Design System
*   **Vanilla CSS (Responsive & Mobile-First):** Customized HSL colors, glassmorphism blur filters, hover transitions, and pulse animations. Layouts collapse cleanly into a single-column view on mobile.
*   **Lucide React:** Modern vector icon pack.

### 3. Database & ORM
*   **Prisma ORM (v6.0.0):** Type-safe database queries.
*   **Neon Cloud PostgreSQL:** Serverless cloud-hosted relational database.

### 4. Authentication & Security
*   **Custom JWT Auth (`jose`):** Cookie-based session validation in middleware edge runtime.
*   **Next.js Middleware (`middleware.ts`):** Protections for dashboard routes and redirection rules.
*   **bcryptjs:** Password hashing.

### 5. Browser Automation & Streaming
*   **Playwright (Chromium Engine):** Spawns browser sessions, simulates human actions, and captures screenshots.
*   **Server-Sent Events (SSE):** `ReadableStream` API routes (`/api/run-test`) stream live runner progress, logs, and screenshots back to the UI in real-time.

### 6. Analytics & Charts
*   **Recharts:** Interactive Area Charts (Outcomes Trend) and Pie/Donut Charts (Success Ratio).

### 7. Exporting
*   **SheetJS (`xlsx`):** Generates downloadable Excel logs.
*   **jsPDF & html2canvas:** Renders visual PDF trace diagnostics.

---

## Database Schema Architecture

The database is built on three main relational models:

```mermaid
erDiagram
    USER ||--o{ TEST_CASE : "creates"
    USER ||--o{ TEST_RUN : "executes"
    TEST_CASE ||--o{ TEST_RUN : "has historical"

    USER {
        string id PK
        string email UK
        string password
        string name
        DateTime createdAt
        DateTime updatedAt
    }

    TEST_CASE {
        string id PK
        string name
        string description
        string mode "PROMPT / SCRIPT"
        string content "commands or raw code"
        string userId FK
        DateTime createdAt
        DateTime updatedAt
    }

    TEST_RUN {
        string id PK
        string testCaseId FK
        string status "PASSED / FAILED / RUNNING"
        string logs "terminal logs"
        int duration "ms"
        json steps "checklist, errors, screenshots"
        string userId FK
        DateTime startedAt
    }
```

---

## Test Execution & Streaming Workflow

When you run a test, the execution follows this lifecycle:

```mermaid
sequenceDiagram
    participant User as Browser Client (UI)
    participant API as Next.js API (/api/run-test)
    participant DB as Neon PostgreSQL
    participant PW as Playwright (Chromium)

    User->>API: GET /api/run-test?id=[testCaseId]
    API->>DB: Create TestRun record (Status: "RUNNING")
    API-->>User: Establish SSE Stream (EventSource)
    
    rect rgb(30, 41, 59)
        note right of API: Execution Loop Starts
        API->>PW: Launch Chromium Browser Session
        API-->>User: Stream event: 'log' ("Launching browser...")
        
        loop For Each Test Step
            API->>PW: Execute action (click/type/goto)
            PW-->>API: Action Complete
            API->>PW: Take Screenshot
            PW-->>API: step-x.png written to disk
            API-->>User: Stream event: 'steps' (Checklist update + screenshot path)
            API-->>User: Stream event: 'log' ("Step x: Success")
        end
        
        API->>PW: Close Browser Session
    end

    API->>DB: Update TestRun (Status: "PASSED/FAILED", logs, duration, JSON steps)
    API-->>User: Stream event: 'done'
    API-->>User: Close Stream Connection
```

---

## Local Development Setup

### 1. Prerequisites
*   Node.js (v18 or higher)
*   A running PostgreSQL database instance (or a Neon cloud database)

### 2. Installation
Clone the repository, go into the directory, and install dependencies:
```bash
npm install
```

Install the local Prisma CLI tools matching the project version:
```bash
npm install --save-dev prisma@6.0.0
```

### 3. Environment Configuration
Create a `.env` file in the root directory (you can copy `.env.example` as a template):
```env
DATABASE_URL="postgresql://username:password@localhost:5432/promptqa"
PORT=3000
JWT_SECRET="your-super-secret-jwt-key"
```

### 4. Database Setup & Migrations
Synchronize your database schema and generate the Prisma Client:
```bash
npx prisma db push
```

### 5. Running the Application
Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Production Deployment Guide

### 1. Database Setup
Ensure you are using a cloud-hosted database (like **Neon PostgreSQL**) that is accessible from public cloud IP addresses.

### 2. Option A: Vercel Deployment (Dashboard Only)
Vercel operates as a serverless platform. Vercel Serverless Functions lack browser binaries and have a read-only filesystem, meaning **tests cannot be executed directly on Vercel**.
*   **Setup:** Import your repository to Vercel and add `DATABASE_URL` and `JWT_SECRET` in **Project Settings -> Environment Variables**.
*   **Behavior:** The app will work perfectly as a user dashboard, reporter, and test creator. If a test is run, PromptQA will intercept the call, output a friendly limitation log, and close the stream cleanly.

### 3. Option B: Render Deployment (Full Automation Runner)
Render runs persistent container instances, making it the perfect platform to host PromptQA with active automated test executions:
*   **Setup:** Deploy as a **Web Service** on Render.
*   **Environment File:** Add your `.env` secrets file in Render under **Environment -> Secret Files**.
*   **Browser Dependencies:** Render's default environment supports running Chromium and Playwright. The application will execute tests, write screenshots, and stream them live successfully.
