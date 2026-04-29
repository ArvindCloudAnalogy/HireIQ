# HireIQ

HireIQ is an HR recruitment platform built with Next.js, Prisma, PostgreSQL, NextAuth, and Cloudinary. It supports role-based access for HR managers, interviewers, and candidates, plus job postings, applications, and resume uploads.

## Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
.env.local
```

Add the required variables:

```bash
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_ID=
GITHUB_SECRET=
```

Run Prisma migrations and generate the client:

```bash
npx prisma migrate dev
npx prisma generate
```

Start the app:

```bash
npm run dev
```

## Resume Upload Flow

- Candidates upload a PDF resume from the application page.
- The client validates file type and enforces a 5MB limit before upload.
- Files are sent to `/api/upload`, which streams them to Cloudinary.
- The returned Cloudinary URL is stored in application state and submitted with the application.

## Project Notes

- NextAuth is configured in `src/lib/auth.ts`.
- Prisma schema is in `prisma/schema.prisma`.
- Upload logic is shared through `src/lib/cloudinary.ts`.

## Git Discipline

- Keep feature work on a branch.
- Re-run lint and Prisma generation after schema or API changes.
- Leave `.env.local` untracked.
