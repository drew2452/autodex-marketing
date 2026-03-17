import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Send, ArrowLeft,
  CheckCircle2, Loader2, AlertCircle
} from 'lucide-react';
import { AutoDexLogo } from '../AutoDexLogo';
import { buildApiUrl } from '../../utils/api';
import { supabaseUrl, supabaseAnonKey } from '../../utils/supabase/client';

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dealership, setDealership] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('error');
      setErrorMessage('Please fill in your name, email, and message.');
      return;
    }

    setStatus('sending');
    setErrorMessage('');

    try {
      const url = buildApiUrl(supabaseUrl, '/contact');
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          dealership: dealership.trim(),
          phone: phone.trim(),
          message: message.trim(),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Server returned ${response.status}`);
      }

      setStatus('success');
      setName('');
      setEmail('');
      setDealership('');
      setPhone('');
      setMessage('');
    } catch (error) {
      console.error('Error submitting contact form:', error);
      setStatus('error');
      setErrorMessage('Something went wrong. Please try again or email us directly.');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-center">
          <a href="/" className="flex items-center gap-3">
            <AutoDexLogo className="h-10 w-auto" />
            <span className="text-2xl font-bold tracking-tight">
              <span className="text-red-600">Auto</span><span className="text-white">Dex</span>
            </span>
          </a>
        </div>
      </nav>

      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-red-600/8 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-red-800/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-red-500 text-sm font-medium uppercase tracking-widest">Contact Us</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight mt-4 mb-6">
            Let's <span className="font-bold bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent">talk</span>
          </h1>
          <p className="text-white/50 text-lg max-w-2xl mx-auto leading-relaxed">
            Ready to give your dealership the online presence it deserves? 
            Tell us about your business and we'll show you what AutoDex can do.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-8 md:p-10">
              {status === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <div className="w-16 h-16 rounded-full bg-green-600/15 border border-green-600/30 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="size-8 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-semibold text-white mb-3">Message sent!</h3>
                  <p className="text-white/50 mb-8 max-w-sm mx-auto">
                    Thanks for reaching out. We'll review your message and get back to you within 24 hours.
                  </p>
                  <button
                    onClick={() => setStatus('idle')}
                    className="inline-flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors text-sm font-medium"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-1">Send us a message</h2>
                    <p className="text-white/40 text-sm">Fields marked with * are required</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm text-white/70 mb-2">Full Name *</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Smith"
                        required
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-red-600/50 focus:ring-1 focus:ring-red-600/25 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-white/70 mb-2">Email Address *</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@dealership.com"
                        required
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-red-600/50 focus:ring-1 focus:ring-red-600/25 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm text-white/70 mb-2">Dealership Name</label>
                      <input
                        type="text"
                        value={dealership}
                        onChange={(e) => setDealership(e.target.value)}
                        placeholder="ABC Motors"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-red-600/50 focus:ring-1 focus:ring-red-600/25 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-white/70 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(555) 123-4567"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-red-600/50 focus:ring-1 focus:ring-red-600/25 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-white/70 mb-2">Your Message *</label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your dealership — how many vehicles you carry, what you're looking for, any questions you have..."
                      required
                      rows={6}
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-red-600/50 focus:ring-1 focus:ring-red-600/25 transition-colors resize-none"
                    />
                  </div>

                  {status === 'error' && errorMessage && (
                    <div className="flex items-start gap-3 bg-red-600/10 border border-red-600/20 rounded-xl p-4">
                      <AlertCircle className="size-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-red-400 text-sm">{errorMessage}</p>
                        <a 
                          href="mailto:andrew@saguaroskystudios.com" 
                          className="text-red-400/70 hover:text-red-400 text-xs mt-1 inline-block underline"
                        >
                          Or email us directly at andrew@saguaroskystudios.com
                        </a>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="w-full inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl text-lg font-medium transition-all hover:shadow-xl hover:shadow-red-600/25 hover:-translate-y-0.5 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                  >
                    {status === 'sending' ? (
                      <>
                        <Loader2 className="size-5 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="size-5" />
                        Send Message
                      </>
                    )}
                  </button>

                  <p className="text-white/30 text-xs text-center">
                    By submitting this form, you agree to be contacted regarding AutoDex services.
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 bg-black relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AutoDexLogo className="h-8 w-auto" />
            <span className="text-lg font-bold tracking-tight">
              <span className="text-red-600">Auto</span><span className="text-white">Dex</span>
            </span>
          </div>
          <p className="text-white/30 text-sm">
            &copy; {new Date().getFullYear()} AutoDex. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-white/40">
            <a href="/" className="hover:text-white transition-colors">Home</a>
            <a href="mailto:andrew@saguaroskystudios.com" className="hover:text-white transition-colors">Email</a>
          </div>
        </div>
      </footer>
    </div>
  );
}