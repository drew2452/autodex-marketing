import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// Create a single Supabase client instance to avoid multiple instances warning
export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// Export URL and key for API calls
export const supabaseUrl = `https://${projectId}.supabase.co`;
export const supabaseAnonKey = publicAnonKey;
