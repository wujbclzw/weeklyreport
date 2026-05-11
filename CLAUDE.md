# GitHub Weekly Report Tool

## Project Overview

A web application that generates weekly GitHub activity reports with AI summarization using Volcengine API, deployed on Vercel.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- NextAuth.js v5 (GitHub OAuth)
- Octokit (GitHub API)
- Tailwind CSS
- Volcengine API (通义千问)

## Working Directory

```
D:\study\claude\githubreport
```

## Key Files

| File | Description |
|------|-------------|
| `spec.md` | Project specification |
| `src/lib/auth.ts` | NextAuth configuration |
| `src/lib/github.ts` | GitHub API helpers |
| `src/lib/volcengine.ts` | Volcengine AI client |
| `src/app/api/report/route.ts` | Report generation API |
| `src/components/ReportView.tsx` | Main report component |

## Commands

### Install dependencies
```bash
npm install
```

### Run development server
```bash
npm run dev
```

### Build for production
```bash
npm run build
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXTAUTH_URL` | Application URL |
| `NEXTAUTH_SECRET` | NextAuth secret key |
| `GITHUB_CLIENT_ID` | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App Client Secret |
| `VOLCENGINE_API_KEY` | Volcengine API Key |

## Workflow

1. Read `spec.md` before implementation
2. Implement feature-by-feature
3. Test locally after each feature
4. Update spec if requirements change
