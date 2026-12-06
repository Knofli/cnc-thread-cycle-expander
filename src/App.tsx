import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Globe, RotateCcw } from 'lucide-react';
import { BUILTIN_TEMPLATES, DEFAULT_CONFIG } from './data/presets';
import { Language, TRANSLATIONS } from './i18n/translations';
import {
  ControllerType,
  CycleMode,
  GCodeOptions,
  ThreadConfig,
  ThreadTemplate,
} from './types/threading';
import { calculateThread, DEFAULT_GCODE_OPTIONS } from './utils/threadEngine';
import { ParameterPanel } from './components/ParameterPanel';
import { ToolpathPreview } from './components/ToolpathPreview';
import { PassTable } from './components/PassTable';
import { GCodePanel } from './components/GCodePanel';
import { TemplateModal } from './components/TemplateModal';

const STORAGE_KEY_TEMPLATES = 'zavitcam_custom_templates_v1';
const STORAGE_KEY_CONFIG = 'zavitcam_last_config_v1';
const STORAGE_KEY_LANG = 'zavitcam_lang_v1';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LANG);
      if (saved === 'cs' || saved === 'de' || saved === 'en') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'cs';
  });

  const t = TRANSLATIONS[lang];

  const [config, setConfig] = useState<ThreadConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CONFIG;
  });

  const [gcodeOptions, setGcodeOptions] = useState<GCodeOptions>(DEFAULT_GCODE_OPTIONS);

  const [customTemplates, setCustomTemplates] = useState<ThreadTemplate[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_TEMPLATES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [activePassIndex, setActivePassIndex] = useState<number | null>(null);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  // Persist current config & custom templates locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(customTemplates));
    } catch {
      // ignore
    }
  }, [customTemplates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LANG, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
    document.title = t.metaTitle;
  }, [lang, t.metaTitle]);

  const allTemplates = useMemo(
    () => [...customTemplates, ...BUILTIN_TEMPLATES],
    [customTemplates]
  );

  const calc = useMemo(
    () => calculateThread(config, gcodeOptions, lang),
    [config, gcodeOptions, lang]
  );

  const handleConfigChange = (patch: Partial<ThreadConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleOptionsChange = (patch: Partial<GCodeOptions>) => {
    setGcodeOptions((prev) => ({ ...prev, ...patch }));
  };

  const handleLoadTemplate = (tpl: ThreadTemplate) => {
    setConfig({ ...tpl.config });
    setActivePassIndex(null);
  };

  const handleSaveTemplate = (name: string, description: string) => {
    const newTpl: ThreadTemplate = {
      id: `custom-${Date.now()}`,
      name,
      category: 'custom',
      description,
      updatedAt: new Date().toISOString().slice(0, 10),
      config: { ...config },
    };
    setCustomTemplates((prev) => [newTpl, ...prev]);
  };

  const handleDeleteTemplate = (id: string) => {
    setCustomTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleReset = () => {
    setConfig({ ...DEFAULT_CONFIG });
    setActivePassIndex(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ZávitCAM
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#parametry"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.parameters}
            </a>
            <a
              href="#draha-nastroje"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.toolpath}
            </a>
            <a
              href="#rozpis-pruchodu"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.passes}
            </a>
            <a
              href="#gkod-vystup"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.gcode}
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsTemplateModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Bookmark className="w-3.5 h-3.5" />
              {t.nav.templates} ({allTemplates.length})
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Controller & Cycle Toolbar */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Controller Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                {t.toolbar.controller}
              </span>
              <div className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200">
                {(
                  [
                    { id: 'fanuc', label: 'Fanuc' },
                    { id: 'siemens', label: 'Siemens' },
                    { id: 'heidenhain', label: 'Heidenhain' },
                  ] as Array<{ id: ControllerType; label: string }>
                ).map((ctrl) => (
                  <button
                    key={ctrl.id}
                    type="button"
                    onClick={() => handleConfigChange({ controller: ctrl.id })}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                      config.controller === ctrl.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ctrl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cycle Mode Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                {t.toolbar.cycleFormat}
              </span>
              <div className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200">
                {(
                  [
                    { id: 'g33', label: t.toolbar.g33Expanded },
                    { id: 'g76', label: t.toolbar.g76Cycle },
                  ] as Array<{ id: CycleMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleConfigChange({ cycleMode: mode.id })}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                      config.cycleMode === mode.id
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Template Load, Program Name & Language Switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <label htmlFor="prog-name" className="text-xs text-slate-500 whitespace-nowrap">
                {t.toolbar.program}
              </label>
              <input
                id="prog-name"
                type="text"
                value={config.programName}
                onChange={(e) => handleConfigChange({ programName: e.target.value })}
                className="w-36 px-2.5 py-1 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:border-sky-600 focus:bg-white"
              />
            </div>

            <select
              aria-label={t.toolbar.loadTemplate}
              value=""
              onChange={(e) => {
                const found = allTemplates.find((tpl) => tpl.id === e.target.value);
                if (found) handleLoadTemplate(found);
              }}
              className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md text-slate-700 focus:outline-none focus:border-sky-600 max-w-[220px]"
            >
              <option value="" disabled>
                {t.toolbar.loadTemplate}
              </option>
              {customTemplates.length > 0 && (
                <optgroup label={t.toolbar.myTemplatesGroup}>
                  {customTemplates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name}
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label={t.toolbar.standardTemplatesGroup}>
                {BUILTIN_TEMPLATES.filter((tpl) => tpl.category === 'standard').map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {t.builtinTemplates[tpl.id]?.name ?? tpl.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t.toolbar.specialTemplatesGroup}>
                {BUILTIN_TEMPLATES.filter((tpl) => tpl.category === 'special').map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {t.builtinTemplates[tpl.id]?.name ?? tpl.name}
                  </option>
                ))}
              </optgroup>
            </select>

            <button
              type="button"
              onClick={handleReset}
              title={t.toolbar.defaultReset}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.toolbar.defaultReset}
            </button>

            <div
              className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md border border-slate-200"
              role="group"
              aria-label={t.toolbar.language}
            >
              <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-0.5 shrink-0" />
              {(
                [
                  { id: 'cs', label: 'CS' },
                  { id: 'de', label: 'DE' },
                  { id: 'en', label: 'EN' },
                ] as Array<{ id: Language; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLang(item.id)}
                  className={`px-2 py-0.5 text-[11px] font-mono font-medium rounded transition-colors whitespace-nowrap ${
                    lang === item.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main 3-Column CNC Engineering Workbench */}
      <main id="top" className="flex-1 max-w-[1600px] w-full mx-auto px-6 py-5">
        <div className="flex flex-col lg:flex-row items-start gap-5">
          {/* Left Column: Parameters */}
          <div id="parametry" className="w-full lg:w-[340px] xl:w-[360px] shrink-0">
            <ParameterPanel
              config={config}
              calc={calc}
              onChange={handleConfigChange}
              t={t}
            />
          </div>

          {/* Center Column: Computed Metrics + Toolpath Preview + Pass Breakdown */}
          <div className="w-full lg:flex-1 min-w-0 space-y-4">
            {/* 4-Column Precision Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-slate-500">
                  {config.side === 'external'
                    ? t.metrics.minorDiameterExt
                    : t.metrics.minorDiameterInt}
                </div>
                <div className="mt-0.5 text-lg font-mono font-semibold tabular-nums text-slate-900">
                  {calc.minorDiameter.toFixed(3)}
                  <span className="text-xs font-normal text-slate-500 ml-1">mm</span>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-slate-500">
                  {t.metrics.axialFeed}
                </div>
                <div className="mt-0.5 text-lg font-mono font-semibold tabular-nums text-slate-900">
                  {Math.round(calc.feedRateMmMin)}
                  <span className="text-xs font-normal text-slate-500 ml-1">
                    {t.metrics.unitMin}
                  </span>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-slate-500">
                  {t.metrics.cuttingSpeed}
                </div>
                <div className="mt-0.5 text-lg font-mono font-semibold tabular-nums text-slate-900">
                  {calc.cuttingSpeedMMin.toFixed(1)}
                  <span className="text-xs font-normal text-slate-500 ml-1">m/min</span>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-slate-500">
                  {t.metrics.totalPasses}
                </div>
                <div className="mt-0.5 text-lg font-mono font-semibold tabular-nums text-slate-900">
                  {calc.passes.length}
                  <span className="text-xs font-normal text-slate-500 ml-1.5">
                    ({calc.roughingCount}+{calc.finishingCount})
                  </span>
                </div>
              </div>
            </div>

            {/* Real-time Toolpath Preview */}
            <div id="draha-nastroje">
              <ToolpathPreview
                config={config}
                calc={calc}
                activePassIndex={activePassIndex}
                onSelectPass={setActivePassIndex}
                t={t}
              />
            </div>

            {/* Pass-by-Pass Breakdown Table */}
            <div id="rozpis-pruchodu">
              <PassTable
                config={config}
                calc={calc}
                activePassIndex={activePassIndex}
                onSelectPass={setActivePassIndex}
                t={t}
              />
            </div>
          </div>

          {/* Right Column: Live G-Code Output */}
          <div
            id="gkod-vystup"
            className="w-full lg:w-[400px] xl:w-[440px] shrink-0 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]"
          >
            <GCodePanel
              config={config}
              calc={calc}
              options={gcodeOptions}
              onOptionsChange={handleOptionsChange}
              activePassIndex={activePassIndex}
              onSelectPass={setActivePassIndex}
              t={t}
            />
          </div>
        </div>
      </main>

      {/* Templates Modal */}
      <TemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        currentConfig={config}
        templates={allTemplates}
        onLoadTemplate={handleLoadTemplate}
        onSaveTemplate={handleSaveTemplate}
        onDeleteTemplate={handleDeleteTemplate}
        t={t}
      />
    </div>
  );
}
