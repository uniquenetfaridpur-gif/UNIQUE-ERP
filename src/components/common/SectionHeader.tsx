import React from 'react';
import { Save, RotateCcw, Clock, UserCheck } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  description: string;
  badge?: string;
  updatedAt?: string;
  updatedBy?: string;
  onSave?: () => void;
  onReset?: () => void;
  isSaving?: boolean;
  isDirty?: boolean;
  actions?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  description,
  badge,
  updatedAt,
  updatedBy,
  onSave,
  onReset,
  isSaving = false,
  isDirty = false,
  actions
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 mb-6 border-b border-slate-200 dark:border-slate-800 shrink-0">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h2>
          {badge && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              {badge}
            </span>
          )}
          {isDirty && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 animate-pulse">
              Unsaved Changes
            </span>
          )}
        </div>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
          {description}
        </p>

        {(updatedAt || updatedBy) && (
          <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-400 dark:text-slate-500">
            {updatedAt && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> Last saved: {new Date(updatedAt).toLocaleString()}
              </span>
            )}
            {updatedBy && (
              <span className="flex items-center gap-1">
                <UserCheck className="w-3 h-3" /> By: {updatedBy}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
        {actions}

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            disabled={isSaving}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <span className="flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Default
            </span>
          </button>
        )}

        {onSave && (
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 shadow-xs shadow-indigo-200/50 dark:shadow-none transition-all cursor-pointer disabled:opacity-50 ${
              isDirty ? 'ring-2 ring-indigo-500/40' : ''
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving Changes...' : 'Save Changes'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

