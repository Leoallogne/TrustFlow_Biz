import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { User, Mail, Shield, Bell, Key, Sparkles, AlertCircle } from 'lucide-react';

export function Profile() {
  const [email, setEmail] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setEmail(user.email);
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const handlePasswordReset = async () => {
    setIsResetting(true);
    setResetMessage(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      setResetMessage({ type: 'success', text: 'Password reset link has been sent to your email.' });
    } catch (error: any) {
      setResetMessage({ type: 'error', text: error.message || 'Failed to send reset link.' });
    } finally {
      setIsResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary/20 rounded-full animate-spin"></div>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10 max-w-4xl mx-auto">
      <div className="animate-fade-in">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary mb-4 shadow-[0_0_10px_rgba(139,92,246,0.2)]">
          <User className="w-3.5 h-3.5 mr-1.5" />
          Account Settings
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          Your Profile
        </h1>
        <p className="text-text-muted mt-2 text-sm">Manage your account credentials and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in delay-100">
        
        {/* Left Column - Profile Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card p-6 flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-violet-400 p-1 shadow-[0_0_30px_rgba(139,92,246,0.4)] mb-4 relative">
              <div className="w-full h-full bg-background rounded-full flex items-center justify-center border-4 border-surface overflow-hidden relative">
                <div className="absolute inset-0 bg-primary/20"></div>
                <span className="text-4xl font-black text-white relative z-10 uppercase">
                  {email ? email.charAt(0) : '?'}
                </span>
              </div>
              <div className="absolute bottom-0 right-0 w-6 h-6 bg-emerald-500 border-2 border-background rounded-full shadow-lg"></div>
            </div>
            
            <h2 className="text-lg font-bold text-white capitalize">{email ? email.split('@')[0] : 'User'}</h2>
            <p className="text-xs text-text-muted mt-1 flex items-center justify-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              Verified Member
            </p>
          </div>
          
          <div className="glass-card p-5 space-y-4">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Preferences</h3>
            
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-white/5 text-text-muted group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                  <Bell className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-white">Notifications</span>
              </div>
              <div className="w-8 h-4 bg-primary rounded-full relative">
                <div className="absolute top-0.5 right-0.5 w-3 h-3 bg-white rounded-full shadow"></div>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-white/5 text-text-muted group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-white">Dark Mode</span>
              </div>
              <div className="w-8 h-4 bg-primary rounded-full relative">
                <div className="absolute top-0.5 right-0.5 w-3 h-3 bg-white rounded-full shadow"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Account Details */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              Account Information
            </h3>
            
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">Email Address</label>
                <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-white text-sm font-medium flex items-center justify-between">
                  {email}
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">Primary</span>
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/5">
                <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                  <Key className="w-4 h-4 text-primary" />
                  Security
                </h4>
                <p className="text-xs text-text-muted mb-4 leading-relaxed">
                  We use magic links and secure authentication. If you need to reset your password, click the button below to receive a secure link in your email.
                </p>
                
                {resetMessage && (
                  <div className={`p-3 rounded-lg border text-xs mb-4 flex items-start gap-2 ${
                    resetMessage.type === 'success' 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                  }`}>
                    {resetMessage.type === 'success' ? <Sparkles className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                    {resetMessage.text}
                  </div>
                )}
                
                <button 
                  onClick={handlePasswordReset}
                  disabled={isResetting || !email}
                  className="btn btn-secondary text-xs w-auto py-2 px-4 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                >
                  {isResetting ? 'Sending...' : 'Send Password Reset Link'}
                </button>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-6 border-rose-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
            <h3 className="text-lg font-bold text-rose-400 mb-2">Danger Zone</h3>
            <p className="text-xs text-text-muted mb-4">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <button className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-lg text-xs font-semibold transition-colors">
              Delete Account
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
}
