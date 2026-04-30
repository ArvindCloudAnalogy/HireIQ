# hireiq

hr recruitment platform

## Project Type

Full-Stack App

## Stack

- **Runtime:** TypeScript
- **Stack:** Next.js 16.2.4, Prisma ^7.8.0, React 19.2.4, TypeScript ^5, Tailwind CSS ^4, CSS, React, Prisma
- **Framework:** Next.js@16.2.4
- **Database:** Prisma@^7.8.0

## NPM Scripts

- dev → next dev
- build → next build
- start → next start
- lint → eslint

## Key Dependencies

- **next** — 16.2.4
- **@prisma/client** — ^7.8.0
- **react** — 19.2.4
- **@anthropic-ai/sdk** — ^0.91.0
- **@hello-pangea/dnd** — ^18.0.1
- **@hookform/resolvers** — ^5.2.2
- **@next-auth/prisma-adapter** — ^1.0.7
- **@prisma/adapter-pg** — ^7.8.0

## Folder Structure

📁 Project Structure:

├── 📁 prisma
│   ├── 📁 migrations
│   │   ├── 📁 20260424102600_init_hr_schema
│   │   │   └── 📄 migration.sql
│   │   ├── 📁 20260428055425_allow_oauth_users
│   │   │   └── 📄 migration.sql
│   │   └── 📄 migration_lock.toml
│   ├── 📄 schema.prisma
│   └── 📄 seed.ts
├── 📁 public
│   ├── 📁 assets
│   │   └── 📄 logo_HireIQ.svg
│   ├── 📄 file.svg
│   ├── 📄 github-svgrepo-com.svg
│   ├── 📄 globe.svg
│   ├── 📄 google-icon-logo-svgrepo-com.svg
│   ├── 📄 next.svg
│   ├── 📄 vercel.svg
│   └── 📄 window.svg
├── 📁 src — Source code
│   ├── 📁 app — Next.js app directory
│   │   ├── 📁 (auth)
│   │   │   ├── 📁 login
│   │   │   └── 📁 signup
│   │   ├── 📁 (dashboard)
│   │   │   ├── 📁 candidate
│   │   │   ├── 📁 hr
│   │   │   ├── 📁 interviewer
│   │   │   └── 📄 layout.tsx
│   │   ├── 📁 about
│   │   │   └── 📄 page.tsx
│   │   ├── 📁 api — API routes
│   │   │   ├── 📁 applications
│   │   │   ├── 📁 auth
│   │   │   ├── 📁 interviews
│   │   │   ├── 📁 jobs
│   │   │   ├── 📁 profile
│   │   │   └── 📁 upload
│   │   ├── 📁 jobs
│   │   │   ├── 📁 [id]
│   │   │   └── 📄 page.tsx
│   │   ├── 📁 opportunities
│   │   │   └── 📄 page.tsx
│   │   ├── 📁 why-choose-us
│   │   │   └── 📄 page.tsx
│   │   ├── 📄 favicon.ico
│   │   ├── 📄 globals.css
│   │   ├── 📄 layout.tsx
│   │   ├── 📄 page.tsx
│   │   └── 📄 providers.tsx
│   ├── 📁 components — React components
│   │   ├── 📁 applications
│   │   │   └── 📄 ResumeUploader.tsx
│   │   ├── 📁 auth
│   │   │   └── 📄 AuthPanel.tsx
│   │   ├── 📁 jobs
│   │   │   ├── 📄 JobCard.tsx
│   │   │   ├── 📄 JobForm.tsx
│   │   │   └── 📄 JobList.tsx
│   │   ├── 📁 landing
│   │   │   ├── 📄 FeaturedCards.tsx
│   │   │   └── 📄 PricingSection.tsx
│   │   ├── 📁 profile
│   │   │   └── 📄 ProfileEditor.tsx
│   │   ├── 📁 shared
│   │   │   ├── 📄 DashboardShell.tsx
│   │   │   ├── 📄 Navbar.tsx
│   │   │   ├── 📄 RoleGuard.tsx
│   │   │   └── 📄 Sidebar.tsx
│   │   └── 📁 ui
│   │       ├── 📄 alert.tsx
│   │       ├── 📄 avatar.tsx
│   │       ├── 📄 badge.tsx
│   │       ├── 📄 button.tsx
│   │       ├── 📄 calendar.tsx
│   │       ├── 📄 card.tsx
│   │       ├── 📄 checkbox.tsx
│   │       ├── 📄 command.tsx
│   │       ├── 📄 dialog.tsx
│   │       ├── 📄 dropdown-menu.tsx
│   │       └── 📄 ... and 16 more files
│   ├── 📁 emails
│   │   ├── 📄 ApplicationRecieved.tsx
│   │   ├── 📄 InterviewInvite.tsx
│   │   └── 📄 StatusUpdate.tsx
│   ├── 📁 generated
│   │   └── 📁 prisma
│   │       ├── 📁 internal
│   │       ├── 📁 models
│   │       ├── 📄 browser.ts
│   │       ├── 📄 client.ts
│   │       ├── 📄 commonInputTypes.ts
│   │       ├── 📄 enums.ts
│   │       └── 📄 models.ts
│   ├── 📁 hooks
│   │   ├── 📄 useHistoryRestore.ts
│   │   └── 📄 useJobs.ts
│   ├── 📁 lib — Library functions
│   │   ├── 📄 auth.ts
│   │   ├── 📄 cloudinary.ts
│   │   ├── 📄 db.ts
│   │   └── 📄 utils.ts
│   ├── 📁 types — TypeScript types
│   │   └── 📄 index.ts
│   └── 📄 proxy.ts
├── 📄 .env
├── 📄 .env.local
├── 📄 .gitignore
├── 📄 AGENTS.md
├── 📄 CLAUDE.md
├── 📄 components.json
├── 📄 eslint.config.mjs
└── 📄 ... and 14 more files

## Database Models

### User
```
id
name
email
password
role
avatarUrl
createdAt
updatedAt
jobsPosted
applications
interviews
sessions
accounts
```

### Job
```
id
title
description
requirements
skills
location
salaryMin
salaryMax
isRemote
isActive
applicationDeadline
createdAt
updatedAt
postedBy
postedById
applications
```

### Application
```
id
resumeUrl
coverLetter
stage
parsedData
aiScore
createdAt
updatedAt
candidate
candidateId
job
jobId
interviews
```

### Interview
```
id
scheduledAt
mode
meetingLink
notes
feedback
rating
recommendation
completedAt
createdAt
updatedAt
application
applicationId
interviewer
interviewerId
```

### Session
```
id
sessionToken
userId
expires
user
```

### VerificationToken
```
identifier
token
expires
```

### Account
```
id
userId
type
provider
providerAccountId
refresh_token
access_token
expires_at
token_type
scope
id_token
session_state
user
```

## Model Relations

- User → has many JobsPosted
- User → has many Applications
- User → has many Interviews
- User → has many Sessions
- User → has many Accounts
- Job → has many Skills
- Job → belongs to User
- Job → has many Applications
- Application → belongs to User
- Application → belongs to Job
- Application → has many Interviews
- Interview → belongs to Application
- Interview → belongs to User
- Session → belongs to User
- Account → belongs to User

## Environment Variables

- `DATABASE_URI`

## Recent Git Activity

• af06b4a Cloudinary setup for resume and profile image with diff folders, uploadresume component setup , data seeded in prisma likes jobs, hr, dummy users,navbarUpdated
• 22ab885 Cloudinary setup for resume and profile image with diff folders, uploadresume component setup , data seeded in prisma likes jobs, hr, dummy users,navbarUpdated
• d6d19c8 Cloudinary setup for resume and profile image with diff folders, uploadresume component setup , data seeded in prisma likes jobs, hr, dummy users,navbarUpdated
• eafc329 Ui warning removed
• 1dedd27 folder structure improved
• 914d72f Password Regex Added
• 7881d1f token expiry updated
• 2dc4ded Eslint warning Removed
• 025eed7 Ui Improve
• 8d5c9bd Landing Page Created, authenticatio added,candidate dashboard created,github google oath implemented

---
Generated by **lorex** • Apr 30, 2026 11:02 AM