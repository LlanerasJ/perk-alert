// Verifies the app can reach your Supabase project and read the seeded chains.
// Run with:  npm run check:supabase
// (loads .env via Node's --env-file flag — see package.json script)
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || url.includes('your-project') || !key || key.includes('your-')) {
  console.error(
    '\n❌ Supabase env vars are not filled in.\n' +
      '   Edit .env and set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.\n',
  );
  process.exit(1);
}

const supabase = createClient(url, key);

const { data, error } = await supabase
  .from('reward_chains')
  .select('name')
  .order('name');

if (error) {
  console.error('\n❌ Could not read reward_chains:', error.message);
  console.error(
    '   Did you run supabase/setup.sql in the SQL Editor? Is RLS read policy applied?\n',
  );
  process.exit(1);
}

console.log(`\n✅ Connected. ${data.length} reward chains found:`);
console.log('   ' + data.map(r => r.name).join(', ') + '\n');
