import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { WalletCards, ShieldCheck, TrendingDown, Sparkles } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('Account created! Please sign in now.');
        setIsSignUp(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8 relative overflow-hidden">
      {/* Premium ambient light spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none"></div>
      
      <div className="w-full max-w-5xl flex rounded-3xl overflow-hidden glass-card shadow-[0_0_50px_rgba(0,0,0,0.5)] border-white/5 min-h-[600px] z-10 animate-fade-in">
        
        {/* Left Side: Marketing / Visuals */}
        <div className="hidden lg:flex lg:w-1/2 bg-black/60 p-12 flex-col justify-between relative overflow-hidden">
          {/* Subtle Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
                <WalletCards className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xl font-bold text-white tracking-wide">DebtTracker</span>
            </div>
            
            <h1 className="text-5xl font-bold text-white leading-tight mb-6">
              Take back control of your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">Financial Future.</span>
            </h1>
            <p className="text-text-muted text-lg leading-relaxed max-w-md">
              The most elegant and powerful way to track, manage, and eliminate your debts. Built with military-grade security.
            </p>
          </div>

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-4 glass-panel p-4 border-white/5 shadow-lg">
              <div className="p-3 rounded-full bg-emerald-500/20 text-emerald-400">
                <TrendingDown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Visual Progress Tracking</h3>
                <p className="text-sm text-text-muted">See your debt shrink in real-time</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 glass-panel p-4 border-white/5 shadow-lg">
              <div className="p-3 rounded-full bg-primary/20 text-primary">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Bank-Grade Security</h3>
                <p className="text-sm text-text-muted">Your data is fully encrypted</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full lg:w-1/2 p-8 sm:p-12 flex flex-col justify-center relative bg-surface/50">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/5 blur-[100px] rounded-full pointer-events-none"></div>
          
          <div className="w-full max-w-sm mx-auto relative z-10">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">
                {isSignUp ? 'Create an Account' : 'Welcome Back'}
              </h2>
              <p className="text-text-muted">
                {isSignUp ? 'Start your journey to financial freedom' : 'Enter your credentials to access your dashboard'}
              </p>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl mb-6 text-sm flex items-start gap-2 animate-fade-in">
                <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1.5 ml-1">Email Address</label>
                <input
                  required
                  type="email"
                  className="input-field py-3.5 bg-black/40"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5 ml-1 mr-1">
                  <label className="block text-sm font-medium text-text-muted">Password</label>
                  {!isSignUp && (
                    <a href="#" className="text-xs text-primary hover:text-primary-hover transition-colors">Forgot password?</a>
                  )}
                </div>
                <input
                  required
                  type="password"
                  className="input-field py-3.5 bg-black/40"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              
              <button 
                type="submit" 
                disabled={loading} 
                className="btn btn-primary w-full py-3.5 mt-2 text-base shadow-[0_0_20px_rgba(139,92,246,0.25)]"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </div>
                ) : (
                  isSignUp ? 'Create Account' : 'Sign In to Dashboard'
                )}
              </button>
            </form>

            <div className="mt-8 text-center border-t border-white/5 pt-6">
              <p className="text-text-muted text-sm">
                {isSignUp ? "Already have an account?" : "Don't have an account?"}
              </p>
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError(null);
                }}
                className="mt-2 text-primary font-semibold hover:text-primary-hover hover:underline transition-all"
              >
                {isSignUp ? 'Sign In instead' : 'Create an account now'}
              </button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
