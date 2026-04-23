**PROJECT PROPOSAL**

**HR Recruitment Platform**

_AI-Powered Full Stack Web Application_

| Prepared By | Full Stack Developer (Fresher)Cloud Analogy |
| --- | --- |
| Date & Version | April 2026 | Version 1.1 (Upgraded) |
| 8+Core Modules | 5 WeeksDevelopment Timeline | 4 RolesUser Personas | AI-FirstClaude AI Integration |
| --- | --- | --- | --- |

# Table of Contents

# 1\. Executive Summary

This document presents a comprehensive proposal for building an AI-Powered HR Recruitment Platform as a full stack web application. The platform is designed to streamline the end-to-end hiring process — from posting job openings to onboarding selected candidates — using modern web technologies and deep artificial intelligence integration.

| Project at a GlanceThe platform combines Next.js 14, PostgreSQL, Prisma ORM, and Claude AI (Anthropic) to deliver an intelligent, automated, and analytics-driven recruitment experience. It is scoped to demonstrate mastery of full stack development while solving a genuine business problem relevant to organizations like Cloud Analogy. |
| --- |
| Attribute | Details |
| --- | --- |
| Project Name | HR Recruitment Platform |
| Type | Full Stack Web Application (SaaS) |
| Tech Stack | Next.js 14, Prisma, PostgreSQL, NextAuth, Claude AI, Resend, Tailwind CSS |
| Estimated Duration | 4 to 5 Weeks |
| Developer | Full Stack Developer (Fresher) — Cloud Analogy |
| Version | 1.1 — April 2026 (Upgraded) |

# 2\. Problem Statement

Traditional recruitment processes suffer from several inefficiencies that cost organizations significant time and money:

*   Manual resume screening is slow, inconsistent, and prone to unconscious bias
*   Application tracking is often done in spreadsheets, leading to data loss and miscommunication
*   Interview scheduling involves multiple back-and-forth emails, wasting recruiter and candidate time
*   There is no centralized analytics to measure recruitment performance or identify bottlenecks
*   Candidates receive little to no timely communication about their application status

| SolutionThis platform addresses all of the above by providing a centralized, intelligent, and AI-automated recruitment management system — reducing time-to-hire, improving candidate experience, and empowering data-driven hiring decisions. |
| --- |

# 3\. Project Overview

The HR Recruitment Platform is a multi-role web application that enables companies to manage the complete recruitment lifecycle. It supports four primary user roles with distinct capabilities:

## 3.1 User Roles

| Role | Description | Key Capabilities |
| --- | --- | --- |
| Super Admin | Platform administrator | Manage companies, users, system settings, global analytics |
| HR Manager | Company-level recruiter | Post jobs, manage pipeline, schedule interviews, send emails |
| Interviewer | Technical or HR interviewer | View assigned interviews, add feedback, update status |
| Candidate | Job applicant | Browse jobs, apply, track application status, manage profile |

# 4\. Core Features & Modules

## 4.1 Authentication & Authorization

*   Secure login and registration using NextAuth.js
*   Role-based access control (RBAC) — each role sees only relevant features
*   JWT-based session management with refresh token rotation
*   OAuth support (Google login) for candidates
*   Protected API routes with middleware-level authorization

## 4.2 Job Management

*   HR Managers can create, edit, publish, and close job postings
*   Rich job descriptions with skills, salary range, location, and job type
*   Job status management: Draft, Active, Paused, Closed
*   Public job listing page with advanced search and filters
*   Filter by location, salary, job type, experience level, and skills

## 4.3 Application Management

*   Candidates apply with resume upload (PDF via Cloudinary)
*   Optional cover letter and portfolio link submission
*   HR can view all applications per job with full candidate details
*   Bulk actions: shortlist, reject, or move multiple applications
*   Application history and audit trail per candidate

## 4.4 Recruitment Pipeline (Kanban Board)

*   Visual drag-and-drop Kanban board for pipeline management
*   Pipeline stages: Applied, Screening, Interview, Offer, Hired, Rejected
*   Move candidates across stages with one click
*   Stage-wise notes and comments from HR and interviewers
*   Automatic email triggers on stage changes

## 4.5 Interview Scheduling

*   HR can schedule interviews with date, time, duration, and type
*   Interview types: Phone Screen, Technical, HR Round, Final Round
*   Auto-generate Google Meet links for virtual interviews
*   Assign interviewers from the team with notifications
*   Candidates receive automated email reminders 24 hours before interview
*   Interviewers can submit structured feedback and ratings post-interview

## 4.6 AI Resume Parsing & Matching

| AI-Powered FeatureClaude AI automatically parses every submitted resume, computes a match score (0–100) against the job description, and highlights matching and missing skills — reducing manual screening time by up to 70%. |
| --- |

*   On application submission, Claude AI automatically parses the uploaded resume
*   Extracts: name, skills, education, experience, certifications
*   Computes an AI match score (0 to 100) against the job description
*   Highlights matching and missing skills with a visual breakdown
*   HR can sort and filter applications by AI match score

## 4.7 Automated Email Notifications

*   Application received confirmation email to candidates
*   Shortlisting and rejection emails with personalized templates
*   Interview invitation with meeting link and calendar invite
*   Offer letter email with attachment support
*   All emails sent via Resend with branded HTML templates
*   Email delivery logs and status tracking in admin panel

## 4.8 Analytics Dashboard

*   Total applications, active jobs, hired count — key metrics at a glance
*   Time-to-hire tracking per job and per department
*   Application source tracking: Direct, LinkedIn, Referral, Job Board
*   Pipeline conversion funnel chart (Applications to Hired)
*   Monthly hiring trends with line charts
*   Export analytics reports to PDF and Excel

# 5\. Database Schema

The application uses PostgreSQL as the primary database, managed through Prisma ORM. All models use UUID primary keys and include timestamps for auditability.

## 5.1 User Model

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| id | UUID | Yes | Primary key, auto-generated |
| name | String | Yes | Full name of the user |
| email | String | Yes | Unique email address |
| password | String | No | Hashed password (null for OAuth) |
| role | Enum | Yes | SUPER_ADMIN, HR_MANAGER, INTERVIEWER, CANDIDATE |
| companyId | UUID | No | FK to Company (for HR roles) |

## 5.2 Application Model

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| id | UUID | Yes | Primary key |
| candidateId | UUID | Yes | FK to User (Candidate) |
| jobId | UUID | Yes | FK to Job |
| resumeUrl | String | Yes | Cloudinary PDF URL |
| status | Enum | Yes | APPLIED, SCREENING, INTERVIEW, OFFER, HIRED, REJECTED |
| aiScore | Float | No | AI match score (0–100) |
| aiParsedData | JSON | No | Extracted resume data from Claude AI |

## 5.3 Interview Model

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| id | UUID | Yes | Primary key |
| applicationId | UUID | Yes | FK to Application |
| interviewerId | UUID | Yes | FK to User (Interviewer) |
| scheduledAt | DateTime | Yes | Interview date and time |
| type | Enum | Yes | PHONE, TECHNICAL, HR, FINAL |
| feedback | Text | No | Post-interview feedback |
| rating | Int | No | Interviewer rating (1–5) |

# 6\. Technology Stack

| Category | Technology | Purpose |
| --- | --- | --- |
| Frontend | Next.js 14 (App Router) | React framework with SSR and file-based routing |
| Styling | Tailwind CSS | Utility-first CSS for rapid UI development |
| Authentication | NextAuth.js | Session management, OAuth, and RBAC |
| ORM | Prisma | Type-safe database access and schema management |
| Database | PostgreSQL | Relational database for structured data |
| File Storage | Cloudinary | Resume and image uploads with CDN delivery |
| AI Integration | Claude API (Anthropic) | Resume parsing, job matching, smart scoring |
| Email Service | Resend | Transactional emails with HTML templates |
| Charts | Recharts | Analytics dashboards and data visualization |
| Deployment | Vercel + Railway | Frontend on Vercel, DB on Railway PostgreSQL |

# 7\. Project Folder Structure

The project follows Next.js 14 App Router conventions with a clean separation of concerns:

| /hr-recruitment-platform/app/(auth)/login /register/(dashboard)/company /candidate/jobs/[id]/api/auth /jobs /applications /interviews/components/ui /jobs /applications /pipeline /analytics/libprisma.ts auth.ts cloudinary.ts resend.ts claude.ts/prisma/schema.prisma/emails /hooks /types /utils |
| --- |

# 8\. Development Roadmap

| Week | Phase | Deliverables |
| --- | --- | --- |
| Week 1 | Setup & Auth | Project init, Prisma schema, NextAuth RBAC, role dashboards, base UI components |
| Week 2 | Jobs & Applications | Job CRUD, public listings, search & filters, apply flow with resume upload to Cloudinary |
| Week 3 | Pipeline & Interviews | Kanban board, drag-drop pipeline, interview scheduling, Meet links, email notifications |
| Week 4 | AI & Email Automation | Claude AI resume parsing, match scoring, Resend email templates, automated triggers, error fallbacks |
| Week 5 | Analytics & Deployment | Recharts dashboards, PDF/Excel export, mobile responsive, Vercel deployment, live demo URL |
| Milestone DeliverableAt the end of Week 5, a fully deployed, publicly accessible demo on Vercel will be shared with the Tech Lead for review. The Railway PostgreSQL instance will be seeded with sample data for evaluation. |
| --- |

# 9\. Key API Endpoints

## 9.1 Authentication

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| POST | /api/auth/register | Register new user | Public |
| POST | /api/auth/login | Login with credentials | Public |
| GET | /api/auth/session | Get current session | Authenticated |

## 9.2 Jobs

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| GET | /api/jobs | List all active jobs | Public |
| POST | /api/jobs | Create new job posting | HR Manager |
| GET | /api/jobs/[id] | Get job details | Public |
| PUT | /api/jobs/[id] | Update job posting | HR Manager |
| DELETE | /api/jobs/[id] | Delete job posting | HR Manager |

## 9.3 Applications

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| POST | /api/applications | Submit new application | Candidate |
| GET | /api/applications | List applications | HR Manager |
| PATCH | /api/applications/[id]/status | Update pipeline status | HR Manager |
| GET | /api/applications/[id]/ai-score | Get AI match score | HR Manager |

# 10\. AI Integration: Claude AI — Full Detail

| Powered by Claude AI (Anthropic)The intelligence layer that transforms this platform from a tracker into a smart hiring assistant |
| --- |

Claude AI (claude-sonnet-4-20250514) is integrated at multiple critical touchpoints throughout the recruitment lifecycle. This section documents every AI-powered feature, the exact prompting strategy, data flow, scoring methodology, error handling, and cost considerations.

## 10.1 Where AI Is Used — Overview

| AI Feature | Trigger Point | Output |
| --- | --- | --- |
| Resume Parsing | On application submission | Structured JSON — name, skills, experience, education |
| Job-Candidate Match Scoring | After resume parse | Match score 0–100 with weighted breakdown |
| Missing Skills Identification | After match scoring | Highlighted skill gaps per candidate |
| Interview Question Generation | On interview scheduling | Role-specific question bank for interviewers |
| Rejection Email Drafting | On stage change to Rejected | Personalized, empathetic rejection message |
| Offer Letter Drafting | On stage change to Offer | Customized offer letter based on candidate profile |

## 10.2 Resume Parsing — Deep Dive

When a candidate submits an application, the resume PDF URL is retrieved from Cloudinary and sent to the Claude API along with a structured system prompt. The prompt enforces strict JSON output so the response can be safely parsed and stored in the aiParsedData column of the Application model.

### 10.2.1 Prompt Strategy

| // System Prompt (claude.ts)You are an expert HR data extractor. Parse the resume and return ONLY valid JSON.Do not include any explanation, markdown, or preamble.Return this exact shape:{ "name": "", "email": "", "phone": "", "location": "","skills": [], "education": [], "experience": [],"certifications": [], "projects": [] } |
| --- |

### 10.2.2 Error Handling & Fallback

| Resilience StrategyIf Claude returns malformed JSON or the API call fails, the system logs the error, stores a fallback empty aiParsedData object, and marks aiScore as null. The HR dashboard displays a 'Parsing Pending' badge instead of a score, and a background retry job re-attempts parsing up to 3 times. This ensures the application is never lost and the hiring flow is never blocked. |
| --- |

## 10.3 Job-Candidate Match Scoring

After parsing, a second Claude API call compares the structured candidate data against the full job description. The scoring uses weighted criteria to produce a score from 0 to 100:

| Scoring Criterion | Weight | What Claude Evaluates |
| --- | --- | --- |
| Skill Overlap | 40% | Matching required skills vs candidate's listed skills |
| Experience Relevance | 30% | Years of experience and domain alignment |
| Education Match | 20% | Degree level and field of study relevance |
| Additional Factors | 10% | Certifications, projects, keywords, and achievements |

The score is stored in the Application model's aiScore field and used throughout the HR dashboard to sort, filter, and prioritize candidates. Scores above 75 are highlighted green, 50–75 amber, and below 50 red.

## 10.4 Interview Question Generation

When an HR Manager schedules an interview, Claude generates a curated set of role-specific questions tailored to the candidate's parsed skills and the job's requirements. These are stored in the Interview record's notes field and displayed to the interviewer before the session.

*   Questions are categorized: Technical, Behavioral, Situational, Role-specific
*   Difficulty is adjusted based on required experience level
*   Questions reference specific skills from the candidate's resume for personalization
*   Interviewer can edit, remove, or add questions before the interview

## 10.5 AI-Assisted Email Drafting

Claude is used to draft two types of automated emails that require personalization:

| Email Type | Input to Claude | Output |
| --- | --- | --- |
| Rejection Email | Candidate name, job title, application stage reached | Empathetic, professional rejection with encouragement |
| Offer Letter | Candidate name, job title, salary, start date, company details | Full formal offer letter ready for HR review and send |
| Human-in-the-LoopAll AI-drafted emails require HR Manager review and approval before sending. Claude generates a draft — the human sends it. This ensures accuracy, legal compliance, and maintains a personal touch. |
| --- |

## 10.6 Data Flow Diagram

The following describes the end-to-end AI data flow when a candidate submits an application:

| 1 | Candidate submits application — resume PDF uploaded to Cloudinary, URL stored in DB |
| --- | --- |
| 2 | Next.js API route triggers claude.ts — PDF URL + system prompt sent to Claude API |
| 3 | Claude returns structured JSON — parsed and validated (fallback on error) |
| 4 | Second Claude call computes match score — weighted 40/30/20/10 against job description |
| 5 | aiParsedData and aiScore saved to Application record via Prisma — HR dashboard updated |

# 11\. Security Considerations

*   All passwords hashed with bcryptjs before storing in database
*   JWT tokens with short expiry and HttpOnly cookies
*   API routes protected with server-side session validation
*   Role-based middleware on all sensitive endpoints
*   Input validation and sanitization using Zod
*   File upload validation: type checking and size limits
*   Environment variables for all secrets — never committed to Git
*   CORS configuration to allow only trusted origins
*   Claude API key stored as server-side environment variable, never exposed to client

| AI Security NoteAll Claude API calls are made server-side only (within Next.js API routes). The API key is stored in a Railway/Vercel environment variable and is never included in client-side bundles, browser requests, or version control. |
| --- |

# 12\. Risks & Mitigations

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Claude API returns malformed JSON | Low–Medium | JSON validation + fallback empty object + retry queue |
| Google Meet link generation requires extra OAuth scope | Medium | Fallback to manual link entry; Meet integration in Week 3 buffer |
| Kanban drag-drop complexity | Medium | Use dnd-kit library; isolate in a single component |
| Railway DB free tier limits | Low | Monitor usage; upgrade if needed; data seeding kept lean |
| Week 5 deployment issues | Low | Deploy staging to Vercel from Week 2; final deploy is incremental |

# 13\. Technical Concepts Demonstrated

| Category | Concepts |
| --- | --- |
| Frontend | App Router, Server & Client Components, dynamic routing, layouts, Suspense |
| Backend | API routes, middleware, server actions, route protection, error handling |
| Database | Relational schema design, foreign keys, Prisma migrations, query optimization |
| Auth | NextAuth sessions, JWT, RBAC, OAuth, protected routes |
| File Handling | PDF upload, Cloudinary CDN, file type validation |
| AI Integration | LLM API calls, structured prompting, JSON extraction, scoring logic, error fallback |
| Email | Transactional emails, HTML templates, email delivery tracking |
| UI/UX | Drag-and-drop Kanban, responsive design, loading states, toast notifications |
| DevOps | Environment config, Vercel deployment, Railway database, GitHub CI |

# 14\. Conclusion

The HR Recruitment Platform is a production-grade full stack project that addresses a genuine business problem while demonstrating a comprehensive range of modern web development skills. It goes beyond typical CRUD applications by incorporating AI-powered automation, real-time pipeline management, and analytics — all built with an industry-standard technology stack.

The dedicated AI integration layer (Section 10) showcases deep understanding of how to responsibly and effectively use large language models in production — including structured prompting, error resilience, fallback strategies, and security best practices.

This project reflects not only technical competence but also an understanding of how software can solve real organizational challenges — which aligns directly with the type of solutions Cloud Analogy delivers for its clients.

| Final DeliverableA fully deployed, publicly accessible demo on Vercel will be delivered at the end of Week 5 along with a GitHub repository and this technical documentation. The platform will be seeded with realistic sample data for Tech Lead evaluation. |
| --- |

_Submitted by: Full Stack Developer (Fresher) — Cloud Analogy | April 2026_