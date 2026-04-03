import React, { useState } from 'react';
import {
  LayoutDashboard, Target, TrendingUp, Calculator, Receipt,
  PiggyBank, Menu, X, LogOut, ChevronRight, Sparkles,
  History, LogIn, Cloud, CloudOff
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getCountryByCode } from '../utils/currencies';
import AuthModal from './AuthModal';
import HistoryPanel from './HistoryPanel';
import clsx from 'clsx';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'budget', label: 'Budget Analyzer', icon: Receipt },
  { id: 'goals', label: 'Goals Planner', icon: Target },
  { id: 'investments', label: 'Investments', icon: TrendingUp },
  { id: 'tax', label: 'Tax Optimizer', icon: PiggyBank },
  { id: 'calculators', label: 'Calculators', icon: Calculator },
];

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, activeTab, setActiveTab, resetProfile } = useApp();
  const { user, signOut, sessionHistory, isSupabaseEnabled } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const countryFlag = profile?.country ? getCountryByCode(profile.country).flag : '';

  const formattedSalary = profile
    ? new Intl.NumberFormat(profile.locale || 'en-US', {
        style: 'currency',
        currency: profile.currencyCode || 'USD',
        maximumFractionDigits: 0,
      }).format(profile.monthlySalary)
    : '';

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className={clsx(
        'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-100 flex flex-col transition-transform duration-300 shadow-xl',
        'lg:translate-x-0 lg:static lg:shadow-none',
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-slate-800 leading-none">WealthWise</h1>
              <p className="text-xs text-slate-400 mt-0.5">Smart Salary Advisor</p>
            </div>
          </div>
        </div>

        {/* User / Auth Block */}
        <div className="px-4 mt-4 space-y-2">
          <div className="px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
            <p className="text-xs text-green-600 font-medium">Welcome back</p>
            <p className="font-semibold text-slate-800 text-sm truncate">{profile?.name || 'User'}</p>
            <p className="text-xs text-slate-400">{countryFlag} {formattedSalary}/mo</p>
          </div>

          {/* Auth status */}
          {isSupabaseEnabled && (
            user ? (
              <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-xl border border-green-100">
                {user.user_metadata?.avatar_url ? (
                  <img src={user.user_metadata.avatar_url} alt="" className="w-6 h-6 rounded-full" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold">
                    {user.email?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-700 truncate">{user.user_metadata?.full_name || user.email}</p>
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <Cloud size={9} /> Synced
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="w-full flex items-center gap-2 px-3 py-2.5 bg-slate-50 hover:bg-green-50 border border-slate-200 hover:border-green-300 rounded-xl text-sm text-slate-600 hover:text-green-700 transition-all"
              >
                <LogIn size={14} />
                <span className="font-medium">Sign in to sync</span>
                <CloudOff size={12} className="ml-auto text-slate-300" />
              </button>
            )
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileOpen(false); }}
                className={clsx(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150',
                  active
                    ? 'bg-green-600 text-white shadow-md shadow-green-200'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                )}
              >
                <Icon size={18} className="flex-shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
                {active && <ChevronRight size={14} className="opacity-70" />}
              </button>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 space-y-1">
          {/* Session history — only if signed in */}
          {user && isSupabaseEnabled && (
            <button
              onClick={() => setShowHistory(true)}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            >
              <History size={15} />
              Session History
              {sessionHistory.length > 0 && (
                <span className="ml-auto text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-medium">
                  {sessionHistory.length}
                </span>
              )}
            </button>
          )}

          {/* Sign out */}
          {user && isSupabaseEnabled && (
            <button
              onClick={() => signOut()}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut size={15} />
              Sign Out
            </button>
          )}

          {/* Reset profile */}
          <button
            onClick={() => { if (window.confirm('Reset all data?')) resetProfile(); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <LogOut size={15} />
            Reset Profile
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden bg-white border-b border-slate-100 px-4 py-3 flex items-center gap-3 sticky top-0 z-30">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-slate-100">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex items-center gap-2 flex-1">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
              <Sparkles size={14} className="text-white" />
            </div>
            <span className="font-bold text-slate-800">WealthWise</span>
          </div>
          {/* Mobile sign-in / avatar */}
          {isSupabaseEnabled && (
            user ? (
              <button onClick={() => setShowHistory(true)} className="flex items-center gap-1.5">
                {user.user_metadata?.avatar_url
                  ? <img src={user.user_metadata.avatar_url} alt="" className="w-7 h-7 rounded-full" />
                  : <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold">{user.email?.[0]?.toUpperCase()}</div>
                }
              </button>
            ) : (
              <button onClick={() => setShowAuthModal(true)} className="text-green-600 text-sm font-semibold">
                Sign in
              </button>
            )
          )}
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-8">
          {children}
        </main>
      </div>

      {/* Modals */}
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {showHistory && <HistoryPanel onClose={() => setShowHistory(false)} />}
    </div>
  );
};

export default Layout;
