import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Settings2 } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { GCodeOptions, ThreadCalculation, ThreadConfig } from '../types/threading';

interface GCodePanelProps {
  config: ThreadConfig;
  calc: ThreadCalculation;
  options: GCodeOptions;
  onOptionsChange: (patch: Partial<GCodeOptions>) => void;
  activePassIndex: number | null;
  onSelectPass: (passIndex: number | null) => void;
  t: Translations;
}

function highlightLine(text: string): React.ReactNode {
  const trimmed = text.trim();
  if (trimmed.startsWith('(') || trimmed.startsWith(';') || trimmed.startsWith('%')) {
    return <span className="text-slate-400 italic">{text}</span>;
  }

  // Tokenize line into CNC words, comments, and separators
  const tokens = text.split(/(\s+|\([^)]*\)|;.*$)/g).filter(Boolean);
  return tokens.map((tok, i) => {
    if (tok.startsWith('(') || tok.startsWith(';')) {
      return (
        <span key={i} className="text-slate-400 italic">
          {tok}
        </span>
      );
    }
    if (/^N\d+$/i.test(tok)) {
      return (
        <span key={i} className="text-slate-500">
          {tok}
        </span>
      );
    }
    if (/^(G33|G32|G76|G31|CYCLE97)/i.test(tok)) {
      return (
        <span key={i} className="text-sky-400 font-semibold">
          {tok}
        </span>
      );
    }
    if (/^G\d+/i.test(tok)) {
      return (
        <span key={i} className="text-cyan-300">
          {tok}
        </span>
      );
    }
    if (/^[MT]\d+/i.test(tok) || /^T="/i.test(tok) || /^S\d+/i.test(tok)) {
      return (
        <span key={i} className="text-amber-300">
          {tok}
        </span>
      );
    }
    if (/^[XZ]/i.test(tok)) {
      return (
        <span key={i} className="text-emerald-300">
          {tok}
        </span>
      );
    }
    if (/^[FKPQRDIA]/i.test(tok) || /^SF=/i.test(tok)) {
      return (
        <span key={i} className="text-violet-300">
          {tok}
        </span>
      );
    }
    return (
      <span key={i} className="text-slate-200">
        {tok}
      </span>
    );
  });
}

export const GCodePanel: React.FC<GCodePanelProps> = ({
  config,
  calc,
  options,
  onOptionsChange,
  activePassIndex,
  onSelectPass,
  t,
}) => {
  const [copied, setCopied] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  const activePassNumber =
    activePassIndex !== null && calc.passes[activePassIndex]
      ? calc.passes[activePassIndex].passNumber
      : null;

  useEffect(() => {
    if (activePassNumber !== null && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activePassNumber]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(calc.gcodeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback via temporary textarea if clipboard permission is restricted
      const area = document.createElement('textarea');
      area.value = calc.gcodeText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getFileExtension = () => {
    if (config.controller === 'siemens') return 'mpf';
    if (config.controller === 'heidenhain') return 'nc';
    return 'nc';
  };

  const handleDownload = () => {
    const ext = getFileExtension();
    const cleanName = (config.programName || 'ZAVIT_CNC')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .toUpperCase();
    const blob = new Blob([calc.gcodeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cleanName}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const controllerLabel =
    config.controller === 'fanuc'
      ? 'Fanuc'
      : config.controller === 'siemens'
        ? 'Siemens Sinumerik'
        : 'Heidenhain';

  let firstMatchAssigned = false;

  return (
    <section className="bg-[#0B1120] border border-slate-800 rounded-lg flex flex-col overflow-hidden h-full min-h-[540px]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#0F172A] border-b border-slate-800">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-100 truncate">
            {t.gcode.title(controllerLabel)}
          </h2>
          <p className="text-xs text-slate-400 font-mono tabular-nums truncate">
            {config.cycleMode.toUpperCase()} · {t.gcode.linesCount(calc.gcodeLines.length)} · .{getFileExtension()}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            title={t.gcode.formatSettings}
            className={`p-2 rounded border transition-colors ${
              showOptions
                ? 'bg-slate-700 text-white border-slate-600'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Settings2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
              copied
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-slate-800 border-slate-700 text-slate-100 hover:bg-slate-700'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? t.gcode.copied : t.gcode.copy}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {t.gcode.exportBtn} .{getFileExtension()}
          </button>
        </div>
      </div>

      {/* Controller Sub-dialect Options Drawer */}
      {showOptions && (
        <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 space-y-2.5 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeLineNumbers}
                onChange={(e) => onOptionsChange({ includeLineNumbers: e.target.checked })}
                className="rounded border-slate-600 bg-slate-800 text-sky-500"
              />
              {t.gcode.lineNumbers}
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeComments}
                onChange={(e) => onOptionsChange({ includeComments: e.target.checked })}
                className="rounded border-slate-600 bg-slate-800 text-sky-500"
              />
              {t.gcode.comments}
            </label>
          </div>

          {config.controller === 'fanuc' && config.cycleMode === 'g33' && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-slate-400">{t.gcode.fanucCmd}</span>
              {(['G33', 'G32'] as const).map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => onOptionsChange({ fanucG33Code: cmd })}
                  className={`px-2 py-0.5 rounded font-mono border ${
                    options.fanucG33Code === cmd
                      ? 'bg-sky-600 border-sky-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {cmd}
                </button>
              ))}
            </div>
          )}

          {config.controller === 'fanuc' && config.cycleMode === 'g76' && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-slate-400">{t.gcode.fanucG76Fmt}</span>
              {(
                [
                  { id: '2-line', label: t.gcode.fanuc2Line },
                  { id: '1-line', label: t.gcode.fanuc1Line },
                ] as const
              ).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onOptionsChange({ fanucG76Format: fmt.id })}
                  className={`px-2 py-0.5 rounded border ${
                    options.fanucG76Format === fmt.id
                      ? 'bg-sky-600 border-sky-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          )}

          {config.controller === 'siemens' && config.cycleMode === 'g76' && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-slate-400">{t.gcode.siemensCycle}</span>
              {(
                [
                  { id: 'G76-ISO', label: t.gcode.siemensG76Iso },
                  { id: 'CYCLE97', label: t.gcode.siemensCycle97 },
                ] as const
              ).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onOptionsChange({ siemensCycleFormat: fmt.id })}
                  className={`px-2 py-0.5 rounded border ${
                    options.siemensCycleFormat === fmt.id
                      ? 'bg-sky-600 border-sky-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          )}

          {config.controller === 'heidenhain' && config.cycleMode === 'g76' && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-slate-400">{t.gcode.heidenhainCycle}</span>
              {(
                [
                  { id: 'G76', label: t.gcode.heidenhainG76 },
                  { id: 'G31', label: t.gcode.heidenhainG31 },
                ] as const
              ).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onOptionsChange({ heidenhainCycleFormat: fmt.id })}
                  className={`px-2 py-0.5 rounded border ${
                    options.heidenhainCycleFormat === fmt.id
                      ? 'bg-sky-600 border-sky-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Code Viewport */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-[12.5px] leading-6 tabular-nums">
        {calc.gcodeLines.map((line, idx) => {
          const isPassActive =
            activePassNumber !== null && line.passNumber === activePassNumber;
          const isFirstOfActive = isPassActive && !firstMatchAssigned;
          if (isFirstOfActive) firstMatchAssigned = true;

          return (
            <div
              key={idx}
              ref={isFirstOfActive ? activeLineRef : undefined}
              onClick={() => {
                if (line.passNumber !== undefined) {
                  const targetIdx = calc.passes.findIndex(
                    (p) => p.passNumber === line.passNumber
                  );
                  if (targetIdx >= 0) onSelectPass(targetIdx);
                }
              }}
              className={`flex items-baseline gap-3 px-2 rounded transition-colors ${
                line.passNumber !== undefined ? 'cursor-pointer' : ''
              } ${
                isPassActive
                  ? 'bg-sky-500/20 text-white'
                  : 'hover:bg-slate-800/60'
              }`}
            >
              <span className="w-7 text-right text-[11px] text-slate-600 select-none shrink-0">
                {idx + 1}
              </span>
              <span className="whitespace-pre-wrap break-all">{highlightLine(line.text)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
