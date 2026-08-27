import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { apiFetch } from '../../lib/api';
import { Search, X, ChevronRight, CornerDownLeft, Sparkles } from 'lucide-react';

interface SearchResult {
  title: string;
  category: string;
  path: string;
  keywords: string;
}

export const GlobalSearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, setCurrentSection } = useSettings();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Global Keyboard shortcut listener for Cmd+K and Ctrl+K
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [setIsSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
      return;
    }

    // Default top suggestions when opened
    loadSuggestions('');
  }, [isSearchOpen]);

  const loadSuggestions = async (q: string) => {
    setIsLoading(true);
    try {
      const data = await apiFetch<SearchResult[]>(`/settings/search?q=${encodeURIComponent(q)}`);
      setResults(data);
      setSelectedIndex(0);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    loadSuggestions(val);
  };

  const handleSelect = (result: SearchResult) => {
    // Extract section ID from path like '/settings/company' -> 'company'
    const sectionId = result.path.replace('/settings/', '');
    setCurrentSection(sectionId);
    setIsSearchOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (results.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % (results.length || 1));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
    }
  };

  if (!isSearchOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setIsSearchOpen(false);
        }
      }}
    >
      <div 
        id="global-search-modal"
        className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 bg-slate-900/90">
          <Search className="w-5 h-5 text-indigo-400 mr-3 shrink-0" />
          <input
            autoFocus
            type="text"
            id="global-search-input"
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Search all settings (e.g., SMTP, Telegram, MikroTik, Tax, OLT, VLAN, Backup)..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-hidden"
          />
          {query && (
            <button 
              onClick={() => { setQuery(''); loadSuggestions(''); }}
              className="p-1 text-slate-400 hover:text-white mr-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="px-2 py-0.5 text-[10px] font-mono bg-slate-800 border border-slate-700 rounded text-slate-400">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {isLoading && (
            <div className="p-4 text-center text-xs text-slate-400">Searching configurations...</div>
          )}

          {!isLoading && results.length === 0 && (
            <div className="p-8 text-center text-slate-400">
              <Sparkles className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              <p className="text-sm font-medium">No settings found matching "{query}"</p>
              <p className="text-xs text-slate-500 mt-1">Try keywords like: mikrotik, olt, backup, password, tax, invoice</p>
            </div>
          )}

          {!isLoading && results.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <div
                key={item.path}
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`flex items-center justify-between p-3 rounded-md cursor-pointer transition-all ${
                  isSelected ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded ${isSelected ? 'bg-indigo-700 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold">{item.title}</div>
                    <div className={`text-[11px] ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {item.category} • <span className="font-mono">{item.path}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                    isSelected ? 'bg-indigo-700 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {item.category}
                  </span>
                  <CornerDownLeft className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 bg-slate-950/70 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span><kbd className="font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">↑↓</kbd> to navigate</span>
            <span><kbd className="font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">↵</kbd> to select</span>
          </div>
          <span>Enterprise Quick Navigator</span>
        </div>
      </div>
    </div>
  );
};
