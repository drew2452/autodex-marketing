// API configuration
export const API_PREFIX = '/make-server-0fd0e039';

// Helper function to build API URLs
export function buildApiUrl(supabaseUrl: string, path: string): string {
  return `${supabaseUrl}/functions/v1${API_PREFIX}${path}`;
}