import React, { useState } from 'react';
import { BookmarkPlus, Search, Trash2, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { ThreadConfig, ThreadTemplate } from '../types/threading';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentConfig: ThreadConfig;
  templates: ThreadTemplate[];
  onLoadTemplate: (template: ThreadTemplate) => void;
  onSaveTemplate: (name: string, description: string) => void;
  onDeleteTemplate: (id: string) => void;
  t: Translations;
}

export const TemplateModal: React.FC<TemplateModalProps> = ({
  isOpen,
  onClose,
  currentConfig,
  templates,
  onLoadTemplate,
  onSaveTemplate,
  onDeleteTemplate,
  t,
}) => {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | 'custom' | 'standard' | 'special'>('all');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  if (!isOpen) return null;

  const getLocalizedTpl = (tpl: ThreadTemplate) => {
    const localized = t.builtinTemplates[tpl.id];
    return localized
      ? { name: localized.name, description: localized.description }
      : { name: tpl.name, description: tpl.description };
  };

  const filtered = templates.filter((tpl) => {
    if (filterCat !== 'all' && tpl.category !== filterCat) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const loc = getLocalizedTpl(tpl);
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q) ||
        tpl.config.controller.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onSaveTemplate(
      trimmed,
      newDesc.trim() ||
        `Ø${currentConfig.diameter} × ${currentConfig.pitch} mm · ${currentConfig.controller.toUpperCase()} (${currentConfig.cycleMode.toUpperCase()})`
    );
    setNewName('');
    setNewDesc('');
    setFilterCat('custom');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden flex flex-col max-h-[86vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t.templates.modalTitle}
            </h2>
            <p className="text-xs text-slate-500">
              {t.templates.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.templates.closeTitle}
            className="p-1.5 rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Save current configuration form */}
        <form
          onSubmit={handleSave}
          className="px-5 py-4 bg-slate-50 border-b border-slate-200 space-y-2.5"
        >
          <div className="text-xs font-semibold text-slate-800">
            {t.templates.saveHeading} (Ø{currentConfig.diameter} × {currentConfig.pitch} mm ·{' '}
            {currentConfig.controller.toUpperCase()} {currentConfig.cycleMode.toUpperCase()})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              placeholder={t.templates.namePlaceholder}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              className="sm:col-span-5 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
            />
            <input
              type="text"
              placeholder={t.templates.descPlaceholder}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="sm:col-span-5 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
            />
            <button
              type="submit"
              className="sm:col-span-2 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-sky-600 hover:bg-sky-700 text-white rounded-md transition-colors whitespace-nowrap"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              {t.templates.saveBtn}
            </button>
          </div>
        </form>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-slate-200">
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md border border-slate-200">
            {(
              [
                { id: 'all', label: t.templates.filterAll },
                { id: 'custom', label: t.templates.filterCustom },
                { id: 'standard', label: t.templates.filterStandard },
                { id: 'special', label: t.templates.filterSpecial },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterCat(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  filterCat === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t.templates.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
            />
          </div>
        </div>

        {/* Template List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 px-5">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              {filterCat === 'custom'
                ? t.templates.emptyCustom
                : t.templates.emptySearch}
            </div>
          ) : (
            filtered.map((tpl) => {
              const loc = getLocalizedTpl(tpl);
              return (
                <div
                  key={tpl.id}
                  className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 -mx-2 px-2 rounded transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {loc.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {loc.description}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-500 mt-1">
                      <span>Ø{tpl.config.diameter} mm</span>
                      <span aria-hidden="true">·</span>
                      <span>P={tpl.config.pitch} mm</span>
                      <span aria-hidden="true">·</span>
                      <span>L={tpl.config.length} mm</span>
                      <span aria-hidden="true">·</span>
                      <span>S={tpl.config.spindleRpm}</span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase">{tpl.config.controller}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {tpl.category === 'custom' && (
                      <button
                        type="button"
                        onClick={() => onDeleteTemplate(tpl.id)}
                        title={t.templates.deleteTitle}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onLoadTemplate(tpl);
                        onClose();
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-md transition-colors whitespace-nowrap"
                    >
                      {t.templates.loadBtn}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
