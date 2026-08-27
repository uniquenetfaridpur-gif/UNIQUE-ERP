import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { NotificationTemplate } from '../../types';
import {
  Bell,
  MessageSquare,
  Mail,
  Smartphone,
  Edit2,
  Copy,
  CheckCircle2,
  Sparkles,
  Layers,
  X
} from 'lucide-react';

export const NotificationTemplatesView: React.FC = () => {
  const { showToast } = useSettings();
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);
  const [activeChannel, setActiveChannel] = useState<'all' | 'sms' | 'email' | 'whatsapp'>('all');

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<NotificationTemplate[]>('/settings/notification-templates');
      setTemplates(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;

    try {
      await apiFetch(`/settings/notification-templates/${editingTemplate.id}`, {
        method: 'PUT',
        body: JSON.stringify(editingTemplate)
      });
      showToast(`✓ Template "${editingTemplate.templateName}" updated.`);
      setEditingTemplate(null);
      loadTemplates();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const filteredTemplates = templates.filter(t => {
    if (activeChannel === 'all') return true;
    return t.channel === activeChannel;
  });

  const sampleTags = [
    '{customer_name}',
    '{customer_id}',
    '{invoice_number}',
    '{amount}',
    '{due_date}',
    '{package_name}',
    '{speed_mbps}',
    '{company_name}',
    '{support_phone}',
    '{payment_link}'
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Automated Notification & Dispatch Templates"
        description="Craft personalized dynamic templates for SMS billing reminders, WhatsApp outage broadcasts, and HTML email receipts using template merge tags."
        badge="Omnichannel Messaging"
      />

      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(['all', 'sms', 'email', 'whatsapp'] as const).map(ch => (
          <button
            key={ch}
            onClick={() => setActiveChannel(ch)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeChannel === ch
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {ch === 'all' ? 'All Channels' : ch}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map(t => (
          <div
            key={t.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  {t.channel === 'sms' && <MessageSquare className="w-4 h-4 text-emerald-500" />}
                  {t.channel === 'email' && <Mail className="w-4 h-4 text-blue-500" />}
                  {t.channel === 'whatsapp' && <Smartphone className="w-4 h-4 text-green-500" />}
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t.templateName}</h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                  {t.eventTrigger}
                </span>
              </div>

              {t.subject && (
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  Subject: <span className="font-normal text-slate-600 dark:text-slate-400">{t.subject}</span>
                </div>
              )}

              <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300 line-clamp-4">
                {t.bodyTemplate}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <span className="text-[11px] text-slate-500">
                {t.channel.toUpperCase()} Dispatch
              </span>
              <button
                onClick={() => setEditingTemplate(t)}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
              >
                <Edit2 className="w-3 h-3" />
                <span>Edit Template</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-xl w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Edit Template: {editingTemplate.templateName}
              </h3>
              <button onClick={() => setEditingTemplate(null)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Template Name</label>
                  <input
                    type="text"
                    value={editingTemplate.templateName}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, templateName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Channel</label>
                  <select
                    value={editingTemplate.channel}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, channel: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="sms">SMS</option>
                    <option value="email">Email</option>
                    <option value="whatsapp">WhatsApp</option>
                  </select>
                </div>
              </div>

              {editingTemplate.channel === 'email' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Subject Line</label>
                  <input
                    type="text"
                    value={editingTemplate.subject || ''}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Message Body Content</label>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {editingTemplate.bodyTemplate.length} characters
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={editingTemplate.bodyTemplate}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, bodyTemplate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Available Merge Tag Placeholders (Click to insert)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {sampleTags.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setEditingTemplate({ ...editingTemplate, bodyTemplate: editingTemplate.bodyTemplate + ' ' + tag })}
                      className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-mono text-[11px] transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
