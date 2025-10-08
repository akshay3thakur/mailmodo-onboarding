# Mailmodo Onboarding Monthly Report Tool

A comprehensive internal tool for manually tracking and analyzing onboarding metrics on a per-Onboarding Manager (OB), per-month basis. Built with Next.js, React, Tailwind CSS, and Supabase (PostgreSQL).

## Features

- **Monthly Report Editor**: Per-OB monthly report form with 30+ metrics, inline validation, tooltips, and auto-save
- **Consolidated Dashboard**: Aggregated view across all OBs with charts (donut, bar) and KPI tiles
- **Draft & Submit Workflow**: Save drafts (editable), submit locks the report, admins can reopen
- **Audit History**: Complete audit trail tracking who saved/edited/submitted with timestamps
- **Validation & Verification**: Client and server-side validation with cross-metric checks
- **CSV Import/Export**: Bulk data entry via CSV templates and export functionality
- **Attachments**: Upload supporting documents (stored in Supabase Storage)

## Technology Stack

- **Frontend**: Next.js 13 (App Router), React 18, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Radix UI, Lucide icons
- **Charts**: Recharts
- **Backend**: Next.js API Routes, Supabase PostgreSQL, Supabase Storage
- **Validation**: Zod schemas
- **Date Handling**: date-fns

## Database Schema

The database consists of two main tables:

### `onboarding_managers`
- Stores the list of Onboarding Managers
- Fields: id, name, email, created_at

### `onboarding_reports`
- Stores monthly reports with explicit columns for each metric (30+ fields)
- Manual entry approach ensures data quality and enables easy querying/aggregation
- Fields include:
  - Customer metrics: customers_on_1st, new_customers, churned, moved_out, came_and_churned
  - Revenue metrics: MRR for each customer category
  - Expansion/downgrades: expansion_count, expansion_mrr_delta, etc.
  - One-time customers: new_one_time, conversions, churn
  - Handovers: completed, last 3M, churned within 3M
  - Operations: avg_days_first_revenue_to_campaign, support tickets
  - Metadata: notes, attachments, audit trail, state (draft/submitted)

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Supabase account (or local Supabase setup)

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Configure Supabase

The project already has Supabase environment variables configured in `.env`:

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
\`\`\`

### 3. Run Database Migrations

Execute the SQL files in `supabase/migrations/` in order:

1. **001_create_onboarding_reports_schema.sql** - Creates the main tables
2. **002_seed_data_august_2025.sql** - Inserts sample data for August 2025

You can run these migrations:
- Through the Supabase Dashboard SQL Editor
- Using the Supabase CLI: `supabase db push`
- Manually via psql or any PostgreSQL client

### 4. Set Up Supabase Storage (Optional)

For file attachments:

1. Create a storage bucket named `report-attachments`
2. Configure bucket policies for public read, authenticated write

### 5. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build for Production

\`\`\`bash
npm run build
npm run start
\`\`\`

## Usage Guide

### Creating/Editing a Report

1. From the home page, select an Onboarding Manager and month
2. Fill in metrics - use the info icons for field descriptions
3. Save as draft (can edit later) or submit final (locks the report)
4. Validation checks run automatically and warn about mismatches
5. Add notes and attachments as needed

### Viewing Consolidated Dashboard

1. Select a month from the dashboard selector
2. View aggregated KPI tiles (total customers, new, churned, net MRR)
3. Charts show revenue mix and customer movement
4. Table lists all OB reports with their metrics and status

### Understanding Validation

The tool performs several validation checks:

- **Type validation**: Ensures counts are integers, MRR is numeric
- **Range validation**: Checks min/max values are within sanity limits
- **Cross-metric validation**: Verifies account balance formula:
  - Accounts Next Month = Customers 1st + New - Churned - Moved Out - Came&Churned - Handovers
- **Required fields**: Blocks submission if critical fields are missing

Warnings are shown but don't block saves. Errors block submission.

## API Endpoints

- `GET /api/managers` - List all onboarding managers
- `GET /api/reports/[obId]/[year]/[month]` - Get report or empty template
- `POST /api/reports/[obId]/[year]/[month]` - Save draft report
- `POST /api/reports/[obId]/[year]/[month]/submit` - Submit final report
- `POST /api/reports/[reportId]/reopen` - Reopen submitted report (admin)
- `GET /api/reports/consolidated/[year]/[month]` - Get consolidated metrics

## Project Structure

\`\`\`
├── app/
│   ├── api/                    # API route handlers
│   │   ├── managers/           # Manager CRUD
│   │   └── reports/            # Report CRUD, submit, consolidated
│   ├── dashboard/[year]/[month]/ # Consolidated dashboard
│   ├── reports/[obId]/[year]/[month]/ # Report editor
│   ├── layout.tsx              # Root layout with Toaster
│   └── page.tsx                # Home page
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── currency-input.tsx      # Currency input with formatting
│   ├── metric-row.tsx          # Single metric row with tooltip
│   └── month-year-picker.tsx   # Month/year selector
├── lib/
│   ├── database.types.ts       # Supabase types
│   ├── metric-definitions.ts   # Metric metadata with tooltips
│   ├── supabase.ts             # Supabase client
│   ├── types.ts                # TypeScript types and Zod schemas
│   ├── utils.ts                # Utility functions
│   └── validation.ts           # Validation logic
├── supabase/
│   └── migrations/             # SQL migration files
└── README.md                   # This file
\`\`\`

## Metric Definitions

Each metric has:
- **Label**: Display name
- **Description**: Tooltip explaining what to track
- **Type**: Count, MRR, or Amount
- **Category**: Customer Base, Growth, Churn, One-Time, Handovers, Operations
- **Required**: Whether required for submission

### Key Formulas

**Account Balance (Verification)**:
\`\`\`
Accounts Next Month = Customers on 1st + New - Churned - Moved Out - Came&Churned - Handovers
\`\`\`

**Net New MRR**:
\`\`\`
Net MRR = New Customer MRR + Expansions MRR - Downgrades MRR - Churned MRR
\`\`\`

**Churn Rate**:
\`\`\`
Churn % = (Churned / (Customers on 1st + New)) × 100
\`\`\`

## Sample Data

The seed data creates 5 Onboarding Managers with August 2025 reports:
- **Sarah Chen** - Submitted report with complete data
- **Michael Rodriguez** - Submitted report with higher churn
- **Priya Sharma** - Draft report (partial data)
- **James Wilson** - Draft report (minimal data)
- **Aisha Patel** - No report yet

Use these to test all workflows.

## Security Notes

- **No authentication required** - This is an internal tool
- **No RLS policies** - All users can view/edit all reports
- **Audit trail** - All changes are logged with timestamps
- **State locking** - Submitted reports cannot be edited (except by admins via reopen)

## Troubleshooting

### Database Connection Issues

Verify your `.env` file has correct Supabase credentials:
\`\`\`bash
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
\`\`\`

### Build Errors

Clear Next.js cache:
\`\`\`bash
rm -rf .next
npm run build
\`\`\`

### Type Errors

Regenerate database types (if schema changes):
\`\`\`bash
npx supabase gen types typescript --project-id YOUR_PROJECT_REF > lib/database.types.ts
\`\`\`

## Future Enhancements

Potential features for future versions:
- CSV bulk import functionality
- PDF export for reports
- Email notifications on submit
- Advanced charts (trend analysis, cohort retention)
- Manager performance comparisons
- Historical data views

## License

Internal tool - Mailmodo © 2025
