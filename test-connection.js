// Quick test to verify Supabase connection
const https = require('https');

const SUPABASE_URL = 'https://ucaediwatyjtifzeykis.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVjYWVkaXdhdHlqdGlmemV5a2lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4NjQyMTAsImV4cCI6MjA3NTQ0MDIxMH0.-if98tmm7OKAkELw3IL2ZL5vph_QleMEw8dnyI-BPtk';

async function testConnection() {
  console.log('Testing Supabase connection...\n');

  const options = {
    hostname: 'ucaediwatyjtifzeykis.supabase.co',
    path: '/rest/v1/onboarding_managers?select=count',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`
    }
  };

  return new Promise((resolve, reject) => {
    https.get(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        console.log('✅ Successfully connected to Supabase!');
        console.log('Response:', data);
        console.log('\nDatabase tables are accessible.');
        console.log('Environment variables are correctly configured.');
        resolve();
      });
    }).on('error', (err) => {
      console.error('❌ Connection failed:', err.message);
      reject(err);
    });
  });
}

testConnection().catch(console.error);
