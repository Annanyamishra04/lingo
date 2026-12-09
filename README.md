# 🦎 Lingo

A language-learning web app inspired by Duolingo. Pick a course, work through units and lessons, and answer interactive challenges with images and audio.


## ✨ Features

**Done**
- 🏠 Marketing landing page with sign in / sign up
- 🔐 Authentication with Clerk (Email and Google)
- 🧭 Responsive layout with sidebar and mobile sheet menu
- 📚 Course list, stored in PostgreSQL
- 👤 Per-user progress (active course, hearts, points)
- 🗂 Database schema for courses, units, lessons, challenges and options
- ❓ Lesson quiz UI with SELECT / ASSIST challenge cards

**Planned**
- ❤️ Hearts system and "no hearts left" popup
- ⭐ Points / XP and lesson completion screen
- 🏆 Leaderboard
- 🎯 Quests and milestones
- 🛍 Shop (exchange points for hearts)
- 💳 Pro tier with unlimited hearts (Stripe, test mode)
- 🔊 Sound effects and voice audio
- 📊 Admin dashboard (React Admin)
- 🚀 Deployment on Vercel

---

## 🛠 Tech Stack

| Area | Tools |
| --- | --- |
| Framework | [Next.js](https://nextjs.org/) (App Router) and React |
| Language | TypeScript |
| Styling | Tailwind CSS, [shadcn/ui](https://ui.shadcn.com/), Lucide icons |
| Auth | [Clerk](https://clerk.com/) |
| Database | PostgreSQL on [Neon](https://neon.tech/) |
| ORM | [Drizzle ORM](https://orm.drizzle.team/) and drizzle-kit |
| Payments | Stripe (planned) |
| Audio | ElevenLabs-generated clips (planned) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.18 or newer
- A free [Clerk](https://clerk.com/) account
- A free [Neon](https://neon.tech/) account

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/lingo.git
cd lingo
npm install
```

If npm complains about peer dependencies, use:

```bash
npm install --legacy-peer-deps
```

### 2. Set up environment variables

Create a `.env` file in the project root:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Neon (PostgreSQL)
DATABASE_URL="postgresql://..."
```

> ⚠️ Never commit `.env`. It is listed in `.gitignore`.

### 3. Create the database tables

```bash
npm run db:push
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Push the Drizzle schema to the database |
| `npm run db:studio` | Open Drizzle Studio to browse data |

---

## 📁 Project Structure

```
lingo/
├── app/
│   ├── (marketing)/      # Landing page (public)
│   ├── (main)/           # Learn, courses (login required)
│   ├── lesson/           # Quiz, challenge cards
│   └── layout.tsx
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── sidebar.tsx
│   └── mobile-sidebar.tsx
├── db/
│   ├── schema.ts         # Tables and relations
│   ├── queries.ts        # Data fetching
│   └── drizzle.ts        # DB connection
├── lib/                  # Utilities
├── public/               # Images, icons, audio
├── middleware.ts         # Clerk route protection
└── drizzle.config.ts
```

---

## 🧩 Database Overview

`courses` → `units` → `lessons` → `challenges` → `challenge_options`

Plus `user_progress` (active course, hearts, points) and `challenge_progress` (completed challenges per user).

---

## 🩹 Troubleshooting

- **Clerk says "outdated version":** Clerk now requires its latest SDK, which needs Next.js 15 or newer. Update `@clerk/nextjs` and `next` together.
- **`ENOTFOUND ... neon.tech` / "Failed query":** your network's DNS cannot reach Neon. Try a different DNS (for example `8.8.8.8`), a VPN or WARP, or a mobile hotspot.
- **`db.query.<table>` is undefined:** make sure `schema` is passed to `drizzle()` in `db/drizzle.ts`.
- **`.env` changes not applied:** stop and restart `npm run dev`.

---



## 📄 License

For learning purposes. Add a license here if you plan to share or reuse the code.
