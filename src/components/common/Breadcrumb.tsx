import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import {
  ChevronRight,
  Sliders,
  Search,
  Network,
  DollarSign,
  Users2,
  Boxes,
  Briefcase,
  MessageSquare,
  Shield,
  Server,
  Building,
  Layers,
  Pin
} from 'lucide-react';

const GROUP_ICONS: Record<string, React.ElementType> = {
  general: Building,
  Main: Building,
  isp: Network,
  'ISP Core': Network,
  finance: DollarSign,
  'Finance & Billing': DollarSign,
  crm: Users2,
  'Customer & CRM': Users2,
  inventory: Boxes,
  'Inventory & Logistics': Boxes,
  hr: Briefcase,
  'HR & Payroll': Briefcase,
  communications: MessageSquare,
  Communications: MessageSquare,
  system: Server,
  'Infrastructure & System': Server,
  Configuration: Sliders
};

export const Breadcrumb: React.FC = () => {
  const {
    currentSection,
    currentSectionMeta,
    setCurrentSection,
    setIsSearchOpen,
    togglePinSection,
    isSectionPinned
  } = useSettings();

  const isPinned = isSectionPinned(currentSection);

  const CategoryIcon =
    GROUP_ICONS[currentSectionMeta.groupId] ||
    GROUP_ICONS[currentSectionMeta.parentGroup] ||
    Sliders;

  return (
    <nav
      aria-label="Breadcrumb"
      className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 py-2.5 flex items-center justify-between shrink-0 transition-colors"
      id="enterprise-breadcrumb"
    >
      {/* Dynamic Hierarchy Trail */}
      <ol className="flex items-center gap-1.5 sm:gap-2 text-xs font-medium min-w-0">
        {/* Level 1: Root System / Settings */}
        <li className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentSection('company')}
            className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer group"
            title="Return to Company Profile"
          >
            <Sliders className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
            <span className="font-semibold">Settings</span>
          </button>
        </li>

        {/* Separator 1 */}
        <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">
          <ChevronRight className="w-3.5 h-3.5" />
        </li>

        {/* Level 2: Parent Category Group */}
        <li className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentSection(currentSectionMeta.defaultGroupSection)}
            className="flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            title={`View ${currentSectionMeta.parentGroup} group`}
          >
            <CategoryIcon className="w-3.5 h-3.5 opacity-70 hidden sm:inline-block" />
            <span className="truncate max-w-[120px] sm:max-w-none">{currentSectionMeta.parentGroup}</span>
          </button>
        </li>

        {/* Separator 2 */}
        <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">
          <ChevronRight className="w-3.5 h-3.5" />
        </li>

        {/* Level 3: Active Section Node */}
        <li className="flex items-center min-w-0">
          <span 
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200/60 dark:border-indigo-800/60 truncate"
            aria-current="page"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
            <span className="truncate">{currentSectionMeta.title}</span>
            {currentSectionMeta.badge && (
              <span className="ml-1 text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-indigo-100 dark:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700">
                {currentSectionMeta.badge}
              </span>
            )}
          </span>
        </li>
      </ol>

      {/* Right Utility: Quick Search Trigger & Shortcut */}
      <div className="flex items-center gap-2 shrink-0 ml-2">
        <button
          type="button"
          onClick={() => togglePinSection(currentSection)}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
            isPinned
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60'
              : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700'
          }`}
          title={isPinned ? 'Unpin this section from sidebar' : 'Pin this section to sidebar'}
        >
          <Pin className={`w-3 h-3 ${isPinned ? 'fill-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
          <span className="hidden sm:inline">{isPinned ? 'Pinned' : 'Pin Page'}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          title="Search all system settings"
        >
          <Search className="w-3 h-3 text-slate-400" />
          <span>Quick Find</span>
          <kbd className="text-[9px] font-mono px-1 py-0.2 bg-white dark:bg-slate-900 rounded border border-slate-300 dark:border-slate-700 text-slate-400">
            ⌘K
          </kbd>
        </button>
      </div>
    </nav>
  );
};
