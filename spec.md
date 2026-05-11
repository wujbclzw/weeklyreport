# GitHub Weekly Report Tool - Specification

## Overview

A web application that generates weekly GitHub activity reports with AI summarization, deployed on Vercel.

## Requirements

| Item | Value |
|------|-------|
| Target | Personal use |
| Data Source | GitHub API (automatic) |
| Content | Commits with AI summarization |
| Time Range | Natural week (Monday to Sunday) |
| Output Format | Markdown (displayed in browser + downloadable) |
| Technology | Next.js + TypeScript + Tailwind CSS |
| AI | Volcengine (火山引擎) - 通义千问 API |
| Deployment | Vercel |

## Features

### 1. GitHub Authentication
- Authenticate using GitHub OAuth (NextAuth.js v5)
- Secure session management with JWT
- If not authenticated, show login page with clear CTA

### 2. Fetch Commits
- Query commits from all repositories the user owns (not forked)
- Filter commits by the natural week range (Monday 00:00:00 to Sunday 23:59:59)
- Include the following information for each commit:
  - Repository name
  - Commit message
  - Commit date/time
- Sort commits by date (newest first)

### 3. AI Summarization
- Use Volcengine API (通义千问) to summarize commits
- Generate Chinese summary of weekly work
- Handle API errors gracefully with fallback message

### 4. Display & Download Report
- Display generated report in browser
- Provide download button for Markdown file
- File naming: `weekly-report-YYYY-MM-DD.md`
- Report structure:

```markdown
# Weekly GitHub Report

**Period:** YYYY-MM-DD to YYYY-MM-DD

## AI Summary

本周共提交了 N 个 commit...

## Commits

| Repository | Message | Date |
|------------|---------|------|
| repo-name  | message | date |
```

### 5. Error Handling
- Handle network errors gracefully
- Handle API rate limiting with clear message
- Handle missing/invalid authentication
- Handle repositories with no commits in the week
- Show loading states during data fetching

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Auth | NextAuth.js v5 (GitHub OAuth) |
| GitHub API | Octokit |
| Styling | Tailwind CSS |
| AI | Volcengine API (通义千问) |
| Deployment | Vercel |

## File Structure

```
src/
├── app/
│   ├── page.tsx                        # Home/Login page
│   ├── layout.tsx                      # Root layout
│   ├── globals.css                     # Global styles
│   ├── dashboard/
│   │   └── page.tsx                   # Report page
│   └── api/
│       ├── auth/[...nextauth]/route.ts # NextAuth routes
│       └── report/route.ts             # Report generation API
├── components/
│   ├── LoginButton.tsx                 # GitHub login button
│   ├── ReportView.tsx                  # Report display component
│   ├── LoadingSpinner.tsx              # Loading state
│   └── SignOutButton.tsx              # Sign out button
├── lib/
│   ├── auth.ts                         # NextAuth configuration
│   ├── github.ts                       # GitHub API helpers
│   └── volcengine.ts                   # Volcengine AI client
├── types/
│   └── next-auth.d.ts                  # TypeScript declarations
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── .env.local                         # Environment variables
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXTAUTH_URL` | Application URL | Yes |
| `NEXTAUTH_SECRET` | NextAuth secret key | Yes |
| `GITHUB_CLIENT_ID` | GitHub OAuth App Client ID | Yes |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App Client Secret | Yes |
| `VOLCENGINE_API_KEY` | Volcengine API Key | Yes |
| `VOLCENGINE_ENDPOINT` | API endpoint (default: provided) | No |
| `VOLCENGINE_MODEL` | Model name (default: qwen-plus) | No |

## GitHub OAuth App Setup

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App
3. Set Homepage URL: `https://your-app.vercel.app`
4. Set callback URL: `https://your-app.vercel.app/api/auth/callback/github`
5. Copy Client ID and Client Secret to Vercel environment variables

## Deployment to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

## API Endpoints

### GET /api/report

**Query Parameters:**
- `week` (optional): Date in YYYY-MM-DD format (represents Sunday of the week)

**Response:**
```json
{
  "period": {
    "start": "2026-05-05",
    "end": "2026-05-11"
  },
  "commits": [
    {
      "repo": "owner/repo-name",
      "message": "feat: add feature",
      "date": "2026-05-06T10:30:00Z"
    }
  ],
  "summary": "本周共提交了 5 个 commit...",
  "markdown": "# Weekly GitHub Report\n...",
  "commitCount": 5
}
```

## Acceptance Criteria

- [ ] User can authenticate via GitHub OAuth
- [ ] Commits are correctly fetched and filtered by week
- [ ] AI summarization generates Chinese summary
- [ ] Markdown report is displayed in browser
- [ ] User can download the report as .md file
- [ ] Error messages are clear and actionable
- [ ] Mobile responsive design
- [ ] Successfully deployed on Vercel
