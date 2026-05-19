import { NavLink } from 'react-router-dom';
import { LayoutDashboard, WalletCards, Tags, LogOut, X, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';

interface SidebarProps {
  onCloseMobile?: () => void;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Categories', href: '/categories', icon: Tags },
  { name: 'Profile', href: '/profile', icon: User },
];

export function Sidebar({ onCloseMobile }: SidebarProps) {
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="flex h-screen w-72 flex-col bg-surface/30 backdrop-blur-2xl border-r border-white/10 relative overflow-hidden">
      <div className="noise-overlay"></div>
      
      <div className="flex h-20 shrink-0 items-center justify-between px-8 border-b border-white/5 bg-black/20 relative z-10">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
            <WalletCards className="h-6 w-6 text-primary" />
          </div>
          <span className="ml-4 text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            DebtTracker
          </span>
        </div>
        
        {/* Close Button on Mobile */}
        {onCloseMobile && (
          <button 
            onClick={onCloseMobile}
            className="lg:hidden p-2 text-text-muted hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      
      <div className="flex flex-1 flex-col overflow-y-auto pt-6 pb-4 relative z-10">
        <nav className="flex-1 space-y-2 px-4">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                cn(
                  isActive
                    ? 'bg-primary/20 text-white border border-primary/30 shadow-[inset_0_0_20px_rgba(139,92,246,0.15)]'
                    : 'text-text-muted hover:bg-white/5 hover:text-white border border-transparent',
                  'group flex items-center px-4 py-3.5 text-sm font-semibold rounded-xl transition-all duration-300 relative overflow-hidden'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />}
                  <item.icon
                    className={cn(
                      "mr-4 h-5 w-5 flex-shrink-0 transition-colors duration-300 relative z-10",
                      isActive ? "text-primary drop-shadow-[0_0_8px_rgba(139,92,246,0.8)]" : "group-hover:text-primary"
                    )}
                    aria-hidden="true"
                  />
                  <span className="relative z-10">{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
      
      <div className="flex shrink-0 border-t border-white/5 p-4 bg-black/20 relative z-10">
        <button
          onClick={handleLogout}
          className="group flex w-full items-center px-4 py-3 text-sm font-semibold rounded-xl text-text-muted hover:bg-rose-500/15 hover:text-rose-400 hover:border hover:border-rose-500/30 transition-all duration-300 border border-transparent"
        >
          <LogOut className="mr-4 h-5 w-5 flex-shrink-0 group-hover:drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
          Logout
        </button>
      </div>
    </div>
  );
}
