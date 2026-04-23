# HR Recruitment Platform

> An AI-powered full-stack web application that streamlines the complete hiring lifecycle — from job posting to onboarding — using modern web technologies and Claude AI (Anthropic).

## Overview

This platform enables companies to manage recruitment end-to-end with four user roles (Super Admin, HR Manager, Interviewer, Candidate), an intelligent AI layer, and a real-time visual pipeline.

## Features

- **AI Resume Parsing & Scoring** — Claude AI parses every submitted resume and computes a match score (0–100) against the job description using weighted criteria (skills, experience, education)
- **Kanban Pipeline** — Drag-and-drop recruitment board with stages: Applied → Screening → Interview → Offer → Hired / Rejected
- **Interview Scheduling** — Auto-generates Google Meet links, assigns interviewers, sends 24-hour reminders
- **Automated Emails** — Transactional emails via Resend for confirmations, shortlisting, rejections, and offer letters
- **Analytics Dashboard** — Time-to-hire tracking, pipeline funnel, source analytics, and PDF/Excel export
- **RBAC Auth** — Role-based access control via NextAuth.js with Google OAuth support

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS |
| Auth | NextAuth.js (JWT + OAuth) |
| Database | PostgreSQL + Prisma ORM |
| File Storage | Cloudinary |
| AI | Claude API (Anthropic) |
| Email | Resend |
| Deployment | Vercel + Railway |

## Getting Started

```bash
git clone https://github.com/your-username/hr-recruitment-platform.git
cd hr-recruitment-platform
npm install
cp .env.example .env.local   # Add your API keys
npx prisma migrate dev
npm run dev
```

## Environment Variables

```env
DATABASE_URL=
NEXTAUTH_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
CLOUDINARY_URL=
ANTHROPIC_API_KEY=
RESEND_API_KEY=
```

---

*Built as a full-stack portfolio project — Cloud Analogy | April 2026*