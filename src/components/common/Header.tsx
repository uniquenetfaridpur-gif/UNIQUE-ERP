import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import {
  Search,
  Building2,
  ShieldCheck,
  Moon,
  Sun,
  ChevronRight,
  Menu,
  Sparkles
} from 'lucide-react';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
  onOpenSearch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu, onOpenSearch }) => {
  const {
    company,
    currentUser,
    currentRole,
    availableRoles,
    switchRole,
    setIsSearchOpen,
    themeMode,
    setThemeMode,
    activeBranchId,
    setActiveBranchId,
    branches,
    currentSectionMeta,
    setCurrentSection,
    authUser,
    setIsAuthModalOpen
  } = useSettings();

  const handleSearchClick = () => {
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      setIsSearchOpen(true);
    }
  };

  const currentTitle = currentSectionMeta.title;

  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 shrink-0 z-30 transition-colors">
      {/* Left: Mobile Toggle & Breadcrumb Navigation */}
      <div className="flex items-center gap-3">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-hidden"
            id="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-900 dark:text-white font-bold text-sm tracking-tight truncate max-w-[200px] sm:max-w-xs md:max-w-sm">
            {currentTitle}
          </span>
        </div>

        {/* Branch Context Selector */}
        <div className="hidden xl:flex items-center ml-4 pl-4 border-l border-slate-200 dark:border-slate-800">
          <Building2 className="w-3.5 h-3.5 text-slate-400 mr-2" />
          <select
            id="header-branch-select"
            value={activeBranchId}
            onChange={(e) => setActiveBranchId(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-1 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">All Branches (Global)</option>
            {branches.map(b => (
              <option key={b.id} value={b.id}>
                {b.branchName} {b.isHeadquarter ? '(HQ)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Center Search Bar Trigger */}
      <div className="flex-1 max-w-xs md:max-w-sm lg:max-w-md mx-4 hidden md:block">
        <button
          onClick={handleSearchClick}
          id="global-search-trigger"
          className="w-full flex items-center justify-between px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-slate-400 dark:text-slate-400 text-xs rounded-md border border-slate-200 dark:border-slate-700 transition-all"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">Search settings (e.g. SMTP, MikroTik, Tax, VLAN)...</span>
          </div>
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-slate-500 shadow-2xs shrink-0 ml-2">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls: Role Switcher, System Health, Theme Toggle, User Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Mobile Search Button */}
        <button
          onClick={handleSearchClick}
          className="md:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          id="mobile-search-btn"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Live RBAC Role Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span className="text-[10px] uppercase font-bold text-slate-400 hidden sm:inline">Role:</span>
          <select
            id="header-role-switcher"
            value={currentRole?.id || ''}
            onChange={(e) => switchRole(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-hidden cursor-pointer pr-1"
          >
            {availableRoles.map(r => (
              <option key={r.id} value={r.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                {r.name}
              </option>
            ))}
          </select>
        </div>

        {/* Health Status Indicator */}
        <div 
          onClick={() => setCurrentSection('system-maintenance')}
          id="header-health-status"
          className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs cursor-pointer hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
          title="All systems online and responding"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[11px] font-semibold">Healthy</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}
          id="theme-toggle-btn"
          title="Toggle Light/Dark Theme"
          className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
        >
          {themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
        </button>

        {/* User Profile Block & Firebase Auth Trigger */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            id="header-firebase-auth-btn"
            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer"
            title={authUser ? `Firebase Auth: ${authUser.email}` : 'Sign In with Firebase Auth'}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="text-[11px] hidden sm:inline">
              {authUser ? 'Firebase Active' : 'Sign In'}
            </span>
          </button>

          <div 
            onClick={() => setCurrentSection('profile')}
            id="header-user-profile-pill"
            className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {authUser?.displayName || currentUser?.fullName || 'Sarah Jenkins'}
              </span>
              <span className="text-[10px] text-slate-400 uppercase font-medium leading-none">
                {currentRole?.name || 'Super Admin'}
              </span>
            </div>
            <img
              src={authUser?.photoURL || currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
              alt="User Avatar"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 ring-1 ring-indigo-500/20"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

