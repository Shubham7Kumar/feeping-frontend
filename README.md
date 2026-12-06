# FeePing Frontend

FeePing is a fee-management platform built for independent teachers, small coaching businesses, and educational institutes.

It helps organizations manage students, invoices, payments, and fee records through a simple workspace.

## Tech Stack

- Next.js 16
- React 19
- JavaScript
- Tailwind CSS 4
- shadcn/ui
- React Hook Form
- Zod
- Recharts
- jsPDF

## Features

- Student management
- Invoice management
- Payment recording
- Payment receipts
- Organization dashboard
- Authentication with HTTP-only cookies
- Responsive marketing landing page

## Project Setup

### Requirements

- Node.js (compatible with the installed Next.js version)
- npm

### Installation

```bash
npm install
```

### Environment Configuration

Create `.env.local` using `.env.local.example` as a reference.

Configure the backend API origin:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Do not commit environment files or secrets.

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Production Server

```bash
npm run start
```

### Lint

```bash
npm run lint
```

## Application Routes

| Route | Purpose |
|---|---|
| `/` | Public landing page |
| `/login` | Login |
| `/register` | Organization registration |
| `/dashboard` | Main dashboard |
| `/dashboard/students` | Student management |
| `/dashboard/invoices` | Invoice management |
| `/dashboard/payments` | Payment management |
| `/dashboard/settings` | Organization and profile settings |

## Deployment

The frontend is intended to be deployed on Vercel.

The backend API is deployed separately.

Configure `NEXT_PUBLIC_API_URL` in the Vercel project environment variables with the production backend origin.

## Product Direction

FeePing aims to make fee management approachable for teachers and coaching organizations without requiring accounting or technical expertise.