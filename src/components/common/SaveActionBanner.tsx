import React from 'react';
import { AlertCircle, Save, X } from 'lucide-react';

interface SaveActionBannerProps {
  isDirty: boolean;
  onSave: () => void;
  onCancel: () => void;
  isSaving?: boolean;
}

export const SaveActionBanner: React.FC<SaveActionBannerProps> = ({
  isDirty,
  onSave,
  onCancel,
  isSaving = false
}) => {
  if (!isDirty) return null;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 w-11/12 max-w-2xl bg-[#0f172a] text-white px-5 py-3.5 rounded-xl shadow-2xl border border-indigo-500/40 flex items-center justify-between gap-4 animate-in slide-in-from-bottom-5 duration-200">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-white">Unsaved Configuration Changes</h4>
          <p className="text-[11px] text-slate-400">You have unsaved changes in this module. Be sure to save to apply updates globally.</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="px-3.5 py-1.5 text-xs font-semibold rounded-md text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-colors cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </div>
  );
};

