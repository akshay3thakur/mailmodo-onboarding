# Troubleshooting Guide

## Development Server Errors

### Issue: `Cannot find module './vendor-chunks/...'` errors

**Status**: Known issue with Next.js 13.5.1 in WebContainer environments (StackBlitz)

**Impact**: Cosmetic only - does not affect functionality

**Why it happens**:
- StackBlitz uses WebContainers with different module resolution
- Next.js dev mode tries to load vendor chunks optimistically
- These chunks don't exist in the WebContainer filesystem

**Solutions**:

#### Solution 1: Use Production Mode (RECOMMENDED)
```bash
# Clean and rebuild
rm -rf .next
npm run build
npm run start
```
Production builds don't have this issue and run perfectly.

#### Solution 2: Ignore the Errors
The application still works despite these console errors. Simply:
1. Wait for compilation to complete
2. Open http://localhost:3000 in browser
3. Navigate the app normally

The errors are logged to console but pages load fine.

#### Solution 3: Deploy to Standard Environment
Deploy to Vercel, Netlify, or any Node.js hosting:
```bash
git push origin main
```
These platforms don't have WebContainer limitations.

## Database Connection Issues

### Issue: "Failed to fetch" errors

**Checklist**:
1. Verify `.env` file exists and has correct credentials
2. Check Supabase project is active (visit dashboard)
3. Test connection:
   ```bash
   node test-connection.js
   ```
4. Verify tables exist in Supabase Table Editor

**Solution**:
If test fails, regenerate Supabase anon key:
1. Go to Supabase Dashboard > Settings > API
2. Copy new anon key
3. Update `.env` file
4. Restart dev server

### Issue: "Table does not exist"

**Checklist**:
1. Verify migrations were executed in Supabase SQL Editor
2. Check table names (case-sensitive):
   - `onboarding_managers`
   - `onboarding_reports`

**Solution**:
```bash
# Run migrations manually
# 1. Open Supabase Dashboard > SQL Editor
# 2. Copy contents of supabase/migrations/001_create_onboarding_reports_schema.sql
# 3. Run the query
# 4. Repeat for 002_seed_data_august_2025.sql
```

## Build Errors

### Issue: TypeScript compilation errors

**Solution**:
```bash
# Clear caches and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Issue: Module not found errors

**Checklist**:
1. Verify all dependencies installed: `npm install`
2. Check import paths use `@/` alias correctly
3. Ensure files exist at expected locations

**Solution**:
```bash
# Reinstall dependencies
rm package-lock.json
npm install
```

## Runtime Errors

### Issue: "Hooks can only be called inside the body of a function component"

**Cause**: Missing `'use client'` directive in component using hooks

**Solution**: Add `'use client'` at top of file:
```typescript
'use client';

import { useState } from 'react';
// ... rest of component
```

### Issue: API routes return 404

**Checklist**:
1. Verify route files exist in `app/api/` directory
2. Check file names match URL pattern
3. Ensure `route.ts` files export GET/POST functions

**Solution**: Restart dev server:
```bash
# Stop current server (Ctrl+C)
npm run dev
```

## Data Issues

### Issue: No managers showing in dropdown

**Cause**: Seed data not loaded or API not connecting

**Solution**:
1. Test API directly:
   ```bash
   curl http://localhost:3000/api/managers
   ```
2. If empty, load seed data via Supabase SQL Editor
3. If API fails, check Supabase connection

### Issue: Reports not saving

**Checklist**:
1. Check browser console for errors
2. Verify network tab shows POST request
3. Check response status code

**Common causes**:
- **400**: Validation error - check required fields
- **500**: Server error - check Supabase connection
- **404**: Route not found - restart dev server

**Solution**: Open browser DevTools (F12) and check:
```javascript
// In Console tab, run:
fetch('/api/managers').then(r => r.json()).then(console.log)
```

### Issue: Dashboard shows no data

**Cause**: No submitted reports for selected month

**Solution**:
1. Check if reports exist:
   ```bash
   curl 'http://localhost:3000/api/reports/consolidated/2025/8'
   ```
2. Submit a draft report to test
3. Verify month/year selector shows correct period

## UI Issues

### Issue: Components not rendering

**Checklist**:
1. Check browser console for React errors
2. Verify all UI imports resolve correctly
3. Check for missing dependencies

**Solution**:
```bash
# Reinstall UI dependencies
npm install @radix-ui/react-select @radix-ui/react-dialog sonner recharts
```

### Issue: Charts not displaying

**Cause**: Recharts not rendering in SSR

**Solution**: Already handled with dynamic imports, but if issues persist:
```typescript
import dynamic from 'next/dynamic';

const PieChart = dynamic(
  () => import('recharts').then(mod => mod.PieChart),
  { ssr: false }
);
```

### Issue: Tooltips not showing

**Checklist**:
1. Verify Radix UI Tooltip Provider wraps component
2. Check z-index conflicts in CSS
3. Test with simple text first

**Solution**: Ensure TooltipProvider in component:
```typescript
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger>Hover me</TooltipTrigger>
    <TooltipContent>Tooltip text</TooltipContent>
  </Tooltip>
</TooltipProvider>
```

## Performance Issues

### Issue: Slow page loads

**Causes**:
- Large bundle size
- Many API calls
- Unoptimized images

**Solutions**:
1. Use production build: `npm run build && npm run start`
2. Enable caching for API responses
3. Implement lazy loading for heavy components

### Issue: Memory leaks

**Cause**: Event listeners not cleaned up

**Solution**: Use cleanup in useEffect:
```typescript
useEffect(() => {
  const handler = () => { /* ... */ };
  window.addEventListener('resize', handler);

  return () => {
    window.removeEventListener('resize', handler);
  };
}, []);
```

## Deployment Issues

### Issue: Build fails on Vercel

**Checklist**:
1. Verify build succeeds locally: `npm run build`
2. Check environment variables set in Vercel
3. Ensure Node.js version matches (18+)

**Solution**:
1. Set environment variables in Vercel dashboard
2. Add `next.config.js` to repository
3. Trigger manual rebuild

### Issue: API routes 404 in production

**Cause**: Routing misconfiguration

**Solution**: Ensure Next.js API routes properly deployed:
- Verify `app/api/` folder structure
- Check build logs for route generation
- Test endpoints after deployment

## Getting Help

If issues persist:

1. **Check logs**:
   - Browser console (F12)
   - Terminal output
   - Vercel/hosting platform logs

2. **Verify environment**:
   ```bash
   node --version  # Should be 18+
   npm --version   # Should be 9+
   ```

3. **Test components**:
   - Run connection test: `node test-connection.js`
   - Test API: `curl http://localhost:3000/api/managers`
   - Check database: Visit Supabase dashboard

4. **Review documentation**:
   - README.md - Setup instructions
   - DEPLOYMENT.md - Deployment guide
   - STATUS.md - Current status

5. **Common fixes checklist**:
   ```bash
   # Clean everything
   rm -rf .next node_modules

   # Reinstall
   npm install

   # Test
   npm run build
   npm run start
   ```

## Quick Diagnostic Script

Save as `diagnose.sh` and run:
```bash
#!/bin/bash

echo "=== Mailmodo Onboarding Reports Diagnostic ==="
echo ""

echo "1. Node version:"
node --version
echo ""

echo "2. Dependencies installed:"
ls node_modules > /dev/null 2>&1 && echo "✓ Yes" || echo "✗ No"
echo ""

echo "3. Environment variables:"
[ -f .env ] && echo "✓ .env exists" || echo "✗ .env missing"
echo ""

echo "4. Database connection:"
node test-connection.js
echo ""

echo "5. Build status:"
npm run build > /dev/null 2>&1 && echo "✓ Build succeeds" || echo "✗ Build fails"
echo ""

echo "=== Diagnostic Complete ==="
```

Run with: `bash diagnose.sh`
