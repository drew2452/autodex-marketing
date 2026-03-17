import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { supabase } from '../utils/supabase/client';
import { ArrowLeft } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: (accessToken: string) => void;
  onBack?: () => void;
}

export function AdminLogin({ onLoginSuccess, onBack }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
      } else if (data.session?.access_token) {
        onLoginSuccess(data.session.access_token);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Sign in error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      {onBack && (
        <button
          onClick={onBack}
          className="fixed top-8 left-8 text-white/70 hover:text-white transition-colors flex items-center gap-2 group"
          aria-label="Back to main page"
        >
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back</span>
        </button>
      )}
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-red-600 mb-2">AUTOVID</h1>
          <h2 className="text-gray-900">Admin Panel</h2>
          <p className="text-gray-600">
            Sign in to manage vehicles
          </p>
        </div>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Please wait...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-2">
              🔒 <strong>Account Access</strong>
            </p>
            <p className="text-xs text-gray-500">
              New admin accounts must be created through the Supabase Dashboard by the system administrator. Contact your administrator if you need access.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}