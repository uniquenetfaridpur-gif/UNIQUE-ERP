import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { ShieldAlert, Lock, ArrowLeft, KeyRound, UserCheck } from 'lucide-react';

interface AccessDeniedViewProps {
  sectionId: string;
}

export const AccessDeniedView: React.FC<AccessDeniedViewProps> = ({ sectionId }) => {
  const {
    currentSectionMeta,
    currentRole,
    currentUser,
    setCurrentSection,
    availableRoles,
    switchRole,
    setIsAuthModalOpen,
    authUser
  } = useSettings();

  return (
    <div className="min-h-[500px] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center shadow-lg space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Access Restricted by RBAC Policy
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Your current assigned role <strong className="text-slate-800 dark:text-slate-200">({currentRole?.name || 'Operator'})</strong> does not possess authorization for the module <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">{currentSectionMeta.title}</strong>.
          </p>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-left text-xs space-y-1.5 border border-slate-200 dark:border-slate-700/60">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span>Operator Identity:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{currentUser?.fullName || 'Anonymous'}</span>
          </div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span>Active Role:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{currentRole?.name || 'None'}</span>
          </div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span>Authentication:</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {authUser ? 'Firebase Auth Verified' : 'Local Session'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 space-y-2.5">
          {/* Quick Role Switcher for preview */}
          {availableRoles.some(r => r.id === 'role_super_admin' || r.id === 'role_admin') && (
            <button
              onClick={() => switchRole('role_super_admin')}
              id="switch-to-admin-btn"
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>Elevate to Super Admin Role</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentSection('company')}
              id="back-to-company-btn"
              className="flex-1 py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Overview</span>
            </button>

            <button
              onClick={() => setIsAuthModalOpen(true)}
              id="re-authenticate-btn"
              className="flex-1 py-2 px-3 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Switch Account</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
