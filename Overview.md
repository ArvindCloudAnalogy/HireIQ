**HR Recruitment Platform**

_AI-Powered Full Stack Web Application | Project Proposal_

| 8+ ModulesCore Features | 5 WeeksDev Timeline | 4 RolesUser Personas | AI-FirstClaude AI |
| --- | --- | --- | --- |

# 1\. Executive Summary

An AI-powered HR Recruitment Platform built with Next.js 14, PostgreSQL, Prisma ORM, and Claude AI to streamline the full hiring lifecycle — from job posting to candidate onboarding.

| Attribute | Details |
| --- | --- |
| Type | Full Stack Web Application (SaaS) |
| Tech Stack | Next.js 14, Prisma, PostgreSQL, NextAuth, Claude AI, Resend, Tailwind CSS |
| Timeline | 4–5 Weeks |
| Developer | Full Stack Developer (Fresher) — Cloud Analogy |
| Version | 1.1 — April 2026 |

# 2\. Problem Statement & Solution

Traditional recruitment suffers from manual resume screening, spreadsheet-based tracking, scheduling inefficiencies, lack of analytics, and poor candidate communication. This platform solves all of these through a centralized, AI-automated hiring system that reduces time-to-hire and enables data-driven decisions.

# 3\. User Roles

| Role | Key Capabilities |
| --- | --- |
| Super Admin | Manage companies, users, system settings, global analytics |
| HR Manager | Post jobs, manage pipeline, schedule interviews, send emails |
| Interviewer | View assigned interviews, submit feedback and ratings |
| Candidate | Browse jobs, apply, track application status, manage profile |

# 4\. Core Features & Modules

## Authentication & Job Management

*   Secure login via NextAuth.js with RBAC and JWT session management; Google OAuth for candidates
*   HR Managers create/edit/publish jobs with rich descriptions, status management (Draft/Active/Closed), and advanced filters

## Application & Pipeline Management

*   Candidates apply with PDF resume upload (Cloudinary); optional cover letter and portfolio link
*   Visual Kanban board with drag-and-drop pipeline: Applied → Screening → Interview → Offer → Hired/Rejected
*   Bulk actions, stage-wise notes, and automatic email triggers on stage changes

## Interview Scheduling

*   Schedule interviews with type (Phone/Technical/HR/Final), auto-generated Google Meet links
*   Automated email reminders 24 hrs before; structured post-interview feedback and ratings

## AI Resume Parsing & Matching (Claude AI)

*   Automatically parses every resume on submission — extracts name, skills, experience, certifications
*   Computes AI match score (0–100) against job description with weighted breakdown: Skills 40%, Experience 30%, Education 20%, Other 10%
*   Highlights skill gaps visually; HR can sort/filter applications by AI score

## Automated Emails & Analytics

*   Transactional emails via Resend: confirmations, shortlisting, rejection, interview invite, offer letters
*   Analytics dashboard: time-to-hire, pipeline funnel, source tracking, monthly trends; exportable to PDF/Excel

# 5\. Technology Stack

| Category | Technology | Purpose |
| --- | --- | --- |
| Frontend | Next.js 14 (App Router) | SSR, file-based routing, React framework |
| Styling | Tailwind CSS | Utility-first rapid UI development |
| Auth | NextAuth.js | Session management, OAuth, RBAC |
| Database | PostgreSQL + Prisma ORM | Relational data with type-safe access |
| File Storage | Cloudinary | Resume/image uploads with CDN |
| AI | Claude API (Anthropic) | Resume parsing, match scoring, email drafting |
| Email | Resend | Transactional HTML emails |
| Deployment | Vercel + Railway | Frontend on Vercel, DB on Railway PostgreSQL |

# 6\. Development Roadmap

| Week | Phase | Key Deliverables |
| --- | --- | --- |
| Week 1 | Setup & Auth | Project init, Prisma schema, NextAuth RBAC, role dashboards |
| Week 2 | Jobs & Applications | Job CRUD, public listings, apply flow with Cloudinary upload |
| Week 3 | Pipeline & Interviews | Kanban board, drag-drop, interview scheduling, Meet links |
| Week 4 | AI & Email Automation | Claude AI parsing/scoring, Resend templates, retry fallbacks |
| Week 5 | Analytics & Deployment | Recharts dashboards, PDF/Excel export, Vercel live deploy |

_Milestone: Fully deployed Vercel demo + seeded Railway DB delivered to Tech Lead at end of Week 5._

# 7\. AI Integration — Claude AI Detail

| AI Feature | Trigger | Output |
| --- | --- | --- |
| Resume Parsing | On application submission | Structured JSON: name, skills, experience, education |
| Match Scoring | After resume parse | Score 0–100 with weighted skill/experience/education breakdown |
| Interview Questions | On interview scheduled | Role-specific question bank for interviewers |
| Email Drafting | Stage change (Reject/Offer) | Personalized rejection or formal offer letter draft |

All Claude API calls are server-side only. API key stored in Railway/Vercel env vars — never exposed to client or version control. AI-drafted emails require HR review before sending (human-in-the-loop).

Resilience: malformed JSON triggers fallback empty object + up to 3 background retries; application flow is never blocked.

# 8\. Security & Risk Summary

## Security

*   Passwords hashed with bcryptjs; JWT with HttpOnly cookies and short expiry
*   All API routes protected by server-side session validation and role-based middleware
*   Input validation via Zod; file type/size validation on uploads; CORS restricted to trusted origins

## Key Risks & Mitigations

| Risk | Mitigation |
| --- | --- |
| Claude returns malformed JSON | JSON validation + fallback empty object + retry queue |
| Kanban drag-drop complexity | Use dnd-kit library; isolated single component |
| Railway DB free tier limits | Monitor usage; lean seed data; upgrade if needed |

**Conclusion**

The HR Recruitment Platform is a production-grade full stack project demonstrating AI-powered automation, real-time pipeline management, and analytics — built with an industry-standard tech stack. It reflects both technical depth and real organizational problem-solving aligned with Cloud Analogy's delivery standards.

_Submitted by: Full Stack Developer (Fresher) — Cloud Analogy | April 2026_