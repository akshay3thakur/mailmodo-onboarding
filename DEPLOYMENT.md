# Deployment Guide - Mailmodo Onboarding Reports

## Quick Start

Follow these steps to deploy the Mailmodo Onboarding Reports tool.

## Prerequisites

- Supabase project (free tier works fine)
- Node.js 18+ installed
- Access to run SQL migrations on your Supabase database

## Step 1: Set Up Supabase Database

### 1.1 Create Tables

1. Log into your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to SQL Editor
3. Copy and paste the contents of `supabase/migrations/001_create_onboarding_reports_schema.sql`
4. Click "Run" to execute the migration
5. Verify the tables were created by going to Table Editor

### 1.2 Load Sample Data (Optional)

1. In SQL Editor, copy and paste `supabase/migrations/002_seed_data_august_2025.sql`
2. Click "Run" to insert sample data
3. You should see 5 Onboarding Managers and 4 August 2025 reports

### 1.3 Verify Environment Variables

Your `.env` file should already have:
```
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

These are automatically configured by the system.

## Step 2: Install Dependencies

```bash
npm install
```

## Step 3: Test Locally

```bash
npm run dev
```

Open http://localhost:3000 and verify:
- Home page loads with manager selector
- Can navigate to dashboard at http://localhost:3000/dashboard/2025/8
- Can view/edit reports (if you loaded sample data)

## Step 4: Build for Production

```bash
npm run build
```

If build succeeds, you're ready to deploy!

## Step 5: Deploy

### Option A: Vercel (Recommended)

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Vercel will auto-detect Next.js
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Deploy!

### Option B: Self-Hosted

```bash
npm run build
npm run start
```

Your app will be available on port 3000.

For production, use a process manager like PM2:
```bash
npm install -g pm2
pm2 start npm --name "onboarding-reports" -- start
pm2 save
pm2 startup
```

## Database Migration Checklist

When deploying to production, ensure:

- [ ] `onboarding_managers` table exists
- [ ] `onboarding_reports` table exists with all 30+ metric columns
- [ ] Indexes are created on ob_id, year, month, state
- [ ] Trigger function `update_updated_at_column()` exists
- [ ] Sample data loaded (optional for testing)

## Verification Steps

After deployment:

1. **Test Home Page**: Should show manager selector and month picker
2. **Test Dashboard**: Navigate to `/dashboard/2025/8` - should show aggregated metrics
3. **Test Report Editor**: Select a manager and month - should load editor form
4. **Test Save**: Make changes and click "Save Draft" - should persist
5. **Test Submit**: Complete required fields and click "Submit Final" - should lock report
6. **Test API**: Visit `/api/managers` - should return JSON with managers list

## Troubleshooting

### Database Connection Error

**Symptom**: "Failed to fetch" errors on all pages

**Solution**:
- Verify Supabase URL and anon key in `.env`
- Check Supabase project is active
- Test connection: `curl YOUR_SUPABASE_URL/rest/v1/onboarding_managers -H "apikey: YOUR_ANON_KEY"`

### Missing Tables Error

**Symptom**: "relation does not exist" errors

**Solution**:
- Run migrations in Supabase SQL Editor
- Verify tables exist in Table Editor
- Check table names are exactly: `onboarding_managers`, `onboarding_reports`

### Type Errors During Build

**Symptom**: TypeScript compilation errors

**Solution**:
```bash
rm -rf .next node_modules
npm install
npm run build
```

### Reports Not Loading

**Symptom**: Empty states or loading spinners

**Solution**:
- Check browser console for errors
- Verify API routes are accessible: `/api/managers`, `/api/reports/...`
- Ensure database has data (run seed migration)

## Production Considerations

### Performance

- The app uses server-side rendering for dynamic routes
- API routes query Supabase directly (no caching)
- For high traffic, consider adding Redis cache layer

### Security

- This tool has NO authentication by design (internal use only)
- Do NOT expose to public internet without adding auth
- Consider IP whitelisting or VPN access for production

### Monitoring

Set up monitoring for:
- API route response times
- Database connection health
- Error rates in browser console
- Failed report submissions

### Backup

- Supabase provides automatic backups
- Export critical reports monthly via CSV
- Keep audit trail in separate backup (audit JSONB column)

## Support

For issues or questions:
1. Check the main README.md for architecture details
2. Review API endpoint documentation
3. Inspect browser console and network tab
4. Check Supabase logs in dashboard

## Next Steps

After successful deployment:

1. Add your real Onboarding Managers via SQL or `/api/managers` POST
2. Create August 2025 reports for each manager
3. Train team on report editor workflow
4. Set up monthly reminder to submit reports by 5th of following month
5. Export consolidated dashboard monthly for leadership review
