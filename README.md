# Expense Tracker

A personal expense-tracking web app with authentication, real-time sync, and interactive spending analytics.

**Stack**

- **Vite + React + TypeScript** — fast SPA with type safety
- **Tailwind CSS** — styling
- **Firebase Auth** — email/password login & registration
- **Cloud Firestore** — real-time database (free Spark plan)
- **Recharts** — pie / bar / line charts
- **React Router** — client-side routing
- **React Hook Form** — form handling

## Features

- Email/password registration & login
- Add expenses with amount, category, description, and date
- Real-time sync — expenses update live across tabs/devices
- Delete expenses
- **Analytics dashboard:**
  - Pie chart: total spending by category
  - Line chart: monthly total (last 6 months)
  - Stacked bar chart: category breakdown per month
  - Summary cards: total spent, this month, top category
- Per-user data isolation enforced by Firestore security rules
- Fully responsive UI

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Firebase project (free)

1. Go to https://console.firebase.google.com/ and create a new project.
2. **Authentication** → Sign-in method → enable **Email/Password**.
3. **Firestore Database** → Create database (start in production mode, any region).
4. **Project settings** → **Your apps** → **Add app** → Web (`</>`). Copy the config values.

### 3. Configure environment

Copy the example env file and fill in your Firebase config:

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 4. Deploy Firestore security rules

The `firestore.rules` file restricts each user to their own documents. Deploy via Firebase CLI:

```bash
npm install -g firebase-tools
firebase login
firebase use --add   # select your project
firebase deploy --only firestore:rules,firestore:indexes
```

The composite index in `firestore.indexes.json` is required by the dashboard query
(`where userId == ... orderBy date desc`). If you skip deploying it, the console will
print a link to auto-create it the first time you load the dashboard.

### 5. Run the dev server

```bash
npm run dev
```

Open http://localhost:5173.

## Build for production

```bash
npm run build
npm run preview
```

The static output in `dist/` can be deployed to any static host — Firebase Hosting,
Vercel, Netlify, GitHub Pages, etc.

To deploy to Firebase Hosting:

```bash
firebase init hosting   # public dir = dist, SPA = yes
npm run build
firebase deploy --only hosting
```

## Project structure

```
src/
├── components/       Layout, ExpenseForm, ExpenseList, Analytics
├── context/          AuthContext (Firebase Auth wrapper)
├── hooks/            useExpenses (Firestore real-time subscription)
├── lib/              firebase config, categories, formatting helpers
├── pages/            Login, Register, Dashboard
├── types/            Shared TypeScript types
├── App.tsx           Routes + auth guards
└── main.tsx          Entry point
```

## Adding a new category

Edit [src/lib/categories.ts](src/lib/categories.ts) — add the name to `CATEGORIES` and a
color to `CATEGORY_COLORS`. It will automatically appear in the form dropdown and all
charts.
