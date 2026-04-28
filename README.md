# ⚡ GATE CS TRACKER

> A gamified, cyberpunk-themed study tracker for GATE Computer Science aspirants.
> Level up your prep. Crush the exam. Become a Legend.

---

## 🖥️ Features

- **Study Session Timer** — Stopwatch with subject selection, pause/resume, Focus Mode
- **XP & Level System** — Earn XP per hour studied; rank from Beginner → Legend
- **Subject Tracker** — Track progress, PYQs solved, and confidence for all 10 GATE CS subjects
- **Achievements** — 10 unlock-able achievements with XP bonuses
- **Daily Goal** — Set a daily hour target with a segmented progress bar
- **Global Leaderboard** — Compare with all users by XP or study hours
- **Streak Tracker** — Consecutive day tracking
- **Focus Mode** — Fullscreen distraction-free timer
- **Completion Sound** — Satisfying chime when session ends
- **Dark Cyberpunk UI** — Orbitron font, cyan glows, scan lines, HUD panels

---

## 🧠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Hooks |
| Styling | Tailwind CSS |
| Backend | Supabase (Auth + Postgres) |
| Hosting | Vercel |
| Fonts | Orbitron, Rajdhani, JetBrains Mono |

---

## 🗄️ Database Schema

Tables:
- `profiles` — username, avatar_seed (linked to Supabase auth)
- `sessions` — user_id, subject, duration (seconds), created_at
- `subjects_progress` — user_id, subject_name, hours, pyqs, confidence, status
- `achievements` — user_id, achievement_id, earned_at

---

## 🚀 Setup Guide

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your **Project URL** and **Anon Key** (Settings → API)
3. Go to **SQL Editor** and run the contents of `supabase-schema.sql`

### Step 2: Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 3: Install & Run

```bash
npm install
npm start
```

App runs at `http://localhost:3000`

---

## 🌐 Deploy on Vercel

### Option A: CLI

```bash
npm install -g vercel
vercel
```

Follow prompts, then add environment variables in Vercel dashboard.

### Option B: GitHub + Vercel Dashboard

1. Push repo to GitHub
2. Go to [vercel.com](https://vercel.com) → Import Project → Select your repo
3. Set environment variables:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`
4. Click Deploy

### Supabase URL Allow-listing (Important!)

In Supabase → Authentication → URL Configuration:
- Add your Vercel URL to **Site URL**: `https://your-app.vercel.app`
- Add to **Redirect URLs**: `https://your-app.vercel.app/**`

---

## 📁 Project Structure

```
gate-cs-tracker/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   └── AuthPage.jsx          # Login/signup UI
│   │   ├── dashboard/
│   │   │   ├── Navbar.jsx            # Sidebar + mobile nav
│   │   │   ├── StatsCards.jsx        # 6 stat cards
│   │   │   ├── XPBar.jsx             # Level progress bar
│   │   │   ├── DailyGoal.jsx         # Daily hour goal tracker
│   │   │   └── RecentSessions.jsx    # Session history list
│   │   ├── session/
│   │   │   └── StudySession.jsx      # Timer + focus mode
│   │   ├── subjects/
│   │   │   └── SubjectTracker.jsx    # All 10 GATE subjects
│   │   ├── achievements/
│   │   │   └── AchievementsGrid.jsx  # Achievement cards
│   │   └── leaderboard/
│   │       └── Leaderboard.jsx       # Global rankings
│   ├── hooks/
│   │   ├── useAuth.jsx               # Auth context + helpers
│   │   └── useStudyData.js           # Data fetching + logic
│   ├── lib/
│   │   ├── supabase.js               # Supabase client
│   │   └── constants.js              # Subjects, levels, achievements
│   ├── App.jsx                       # Root component
│   ├── index.jsx                     # Entry point
│   └── index.css                     # Global styles + animations
├── supabase-schema.sql               # Run this in Supabase SQL Editor
├── tailwind.config.js
├── vercel.json
├── .env.example
└── README.md
```

---

## 🎮 Gamification Details

### XP System
- **10 XP** per hour studied
- **5 XP** per 10 PYQs solved (bonus)

### Levels
| Level | XP Required | Icon |
|-------|-------------|------|
| Beginner | 0 | 🌱 |
| Apprentice | 100 | ⚔️ |
| Scholar | 300 | 📚 |
| Warrior | 700 | 🛡️ |
| Expert | 1500 | 🔥 |
| Master | 3000 | 💎 |
| Legend | 6000 | 👑 |

### Achievements
| Achievement | Requirement | Bonus XP |
|-------------|-------------|----------|
| First Steps | Complete 1 session | +20 |
| Dedicated Scholar | 10 total hours | +50 |
| PYQ Hunter | Solve 100 PYQs | +100 |
| Iron Will | 7-day streak | +150 |
| Polymath | Start all 10 subjects | +75 |
| Night Owl | Study after midnight | +30 |
| Marathon Runner | 4+ hours in one day | +60 |
| Centurion | 100 total hours | +200 |
| Subject Master | Complete any subject | +80 |
| The Legend | Reach Legend rank | +500 |

---

## 📝 Notes

- Sessions under 10 seconds are not logged (prevents accidents)
- The leaderboard reads all users' public data — ensure Supabase RLS policies are applied from the schema
- Avatar colors are generated from a random seed stored in profiles
- Focus Mode hides all UI except the timer — perfect for deep work

---

*Built for GATE 2026 aspirants. May your rank be single-digit. 🚀*
