import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Debug logs (safe)
console.log("ENV URL:", supabaseUrl);
console.log("ENV KEY:", supabaseAnonKey?.slice(0, 10));

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("❌ Supabase env variables are missing!");
}

export const supabase = createClient(
  supabaseUrl || '',
  supabaseAnonKey || ''
);