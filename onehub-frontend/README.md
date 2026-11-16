# OneHub V1.0 — Frontend Application (React + Vite)

This is the responsive, modern SaaS dashboard frontend for **OneHub**, built with React 18, Vite, custom modular CSS, Lucide React icons, and Context API.

---

## 1. Key Highlights
- **Design Philosophy:** Dark theme by default (`#0B0F14`, `#111821`, `#151E29`, `#1B2735`) with glassmorphism touches and subtle glows.
- **Strict Rule:** **Zero Tailwind CSS**. Handcrafted, modular custom CSS (`src/styles/index.css`).
- **State Management:** React Context API (`AuthContext`, `ToastContext`).
- **Icons:** `lucide-react` for crisp vector visuals.
- **API Client:** Axios instance with request/response interceptors and cookie handling.
- **Testing:** Vitest and React Testing Library.

---

## 2. Directory Structure

```
onehub-frontend/
├── public/                 # Favicon and SVG brand assets
├── src/
│   ├── components/
│   │   ├── activity/       # ActivityCard, FilterBar, DetailDrawer, CreateModal
│   │   ├── common/         # Modal, ConfirmDialog, SkeletonLoader, EmptyState
│   │   ├── dashboard/      # StatCard, ActivityDistributionChart
│   │   ├── integrations/   # IntegrationCard, ConnectModal
│   │   └── layout/         # Sidebar (13 links), Navbar, AppLayout, ProtectedRoute
│   ├── context/            # AuthContext, ToastContext
│   ├── pages/              # Overview, AllActivity, Important, Unread, Categories, Settings, Auth
│   ├── services/           # authService, activityService, dashboardService, integrationService, settingsService, searchService
│   ├── styles/             # index.css (custom design system)
│   ├── test/               # Vitest component test suites
│   ├── App.jsx             # React Router routing tree
│   └── main.jsx            # Application entry point
├── package.json
└── vite.config.js
```

---

## 3. Running the Frontend Locally

### Prerequisites
- Node.js version 20.x or 22.x+
- npm version 10.x+

### Windows PowerShell Commands

1. **Navigate to the frontend directory:**
   ```powershell
   cd d:\OneHub_Web\onehub-frontend
   ```

2. **Install Dependencies (if not already done):**
   ```powershell
   npm install
   ```

3. **Run Unit Tests:**
   ```powershell
   npm test
   ```

4. **Start Vite Development Server:**
   ```powershell
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

5. **Build Production Bundle:**
   ```powershell
   npm run build
   ```

---

## 4. Environment Variables (`.env`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | URL pointing to backend API | `http://localhost:8080/api` |
| `VITE_APP_NAME` | Application Title | `OneHub` |
