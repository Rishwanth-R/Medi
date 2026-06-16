# MediCare — Smart Healthcare Platform

MediCare is a unified health companion that transforms fragmented healthcare management into a calm, intelligent, single-screen experience. Built as a responsive mobile-first React SPA, it is tailored to bridge the gap between young adults and elderly patients needing low digital friction.

---

## 🚀 Core Features

- **Concierge Dashboard**: Animated Concentric Health Ring scoring user compliance, horizontal dosage scrollbars, upcoming appointment previews, and quick actions.
- **Medications Schedule Hub**: 3-step scheduling wizard, calendar adherence heatmaps, and fuzzy database autocomplete search.
- **Smart Doctor Booking**: 3-step wizard with specialty filter chips, time-slot selector strips, payment checkouts, and success checkmark animations.
- **Digital Health Reports**: High-density sparklines, lab diagnostic PDF upload panels, and interactive health goals trackers.
- **AI Health Copilot**: Chatbot companion simulating word-by-word streaming responses with profile-context awareness and automatic emergency keyword filters.
- **Emergency Pulsing FAB**: Pulse alert button showing patient allergy passports and initiating emergency contacts call countdowns.
- **Elderly Accessible Design**: One-click Elderly Mode enlarging font layouts, padding touch targets to 56px+, and WCAG AA contrast rules.

---

## 🛠️ Technology Stack

- **Framework**: React 18+
- **Scaffolding/Build**: Vite
- **Styling**: Tailwind CSS v3.x (with CSS Custom properties design system)
- **Animations**: Framer Motion
- **State Management**: Zustand (with localStorage persistence)
- **Forms & Validation**: React Hook Form + Zod resolvers
- **Database Search**: Fuse.js (fuzzy query library)
- **Charts**: React-Chartjs-2 + Chart.js

---

## 📦 How to Run the Application

Follow these steps to set up and launch MediCare locally on your machine:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18 or higher is recommended).

### 1. Install Dependencies
Open your terminal in the `Medi` project directory and install the packages:
```bash
npm install
```

### 2. Run the Development Server
Launch the local Vite server:
```bash
npm run dev
```
Once the command executes, open your browser and navigate to the local address displayed in the terminal (usually `http://localhost:5173`).

### 3. Build for Production
To generate a compiled, production-ready static bundle under the `/dist` directory:
```bash
npm run build
```

### 4. Preview the Production Build
To test the production build locally:
```bash
npm run preview
```

---

## 📂 Project Structure

```text
Medi/
├── src/
│   ├── components/
│   │   ├── charts/        # Glowing Concentric Rings, Trends Lines, Adherence Bars
│   │   ├── layout/        # Shared shells (TopBar, BottomNav, Auth AppLayout wrapper)
│   │   └── ui/            # Reusable buttons, cards, modals, sheets, skeletons
│   ├── data/              # Mock medication database
│   ├── hooks/             # Reminders scheduler, composite health scores, AI chats
│   ├── pages/             # Login, Home, Medicine, Bookings, Reports, Settings
│   ├── services/          # Preconfigured chatbot response templates
│   ├── store/             # Zustand persistent modules (auth, med, appointment, health)
│   ├── utils/             # Zod form validators, blood pressure range checkers
│   ├── App.jsx            # React Router v6 tree layout
│   └── index.css          # Color tokens, accessibility overrides, animation keyframes
├── tailwind.config.js     # Typography sizes, animation timings, custom radius definitions
└── index.html             # Google fonts connection, viewport scale metadata tags
```

---

## ♿ Accessibility Guidelines (WCAG AA)
- **Elderly mode**: Accessible via **Settings**, applying `data-elderly="true"` to the document body to scale font-size and expand interactive padding bounds.
- **Reduce Motion**: Turns off keyframes transitions and concentric ring animations when `data-reduce-motion="true"` is active.
- **Keyboard navigation & outlines**: Strict focus styles (`:focus-visible`) are configured to outline interactives in primary brand colors.
