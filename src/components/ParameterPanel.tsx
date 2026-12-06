import React, { useState } from 'react';
import { AlertTriangle, Calculator, Minus, Plus, SlidersHorizontal } from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  InfeedMethod,
  ThreadCalculation,
  ThreadConfig,
  ThreadProfile,
} from '../types/threading';
import { COMMON_METRIC_PITCHES } from '../data/presets';

interface ParameterPanelProps {
  config: ThreadConfig;
  calc: ThreadCalculation;
  onChange: (patch: Partial<ThreadConfig>) => void;
  t: Translations;
}

interface SteppedFieldProps {
  label: string;
  unit: string;
  value: number;
  step: number;
  min?: number;
  max?: number;
  decimals?: number;
  onChange: (val: number) => void;
  hint?: string;
  decreaseLabel: string;
  increaseLabel: string;
}

const SteppedField: React.FC<SteppedFieldProps> = ({
  label,
  unit,
  value,
  step,
  min = 0,
  max = 10000,
  decimals = 2,
  onChange,
  hint,
  decreaseLabel,
  increaseLabel,
}) => {
  const adjust = (delta: number) => {
    const next = Math.max(min, Math.min(max, Number((value + delta).toFixed(4))));
    onChange(next);
  };

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <label className="text-xs font-medium text-slate-700">{label}</label>
        {hint && <span className="text-[11px] text-slate-500 font-mono tabular-nums">{hint}</span>}
      </div>
      <div className="flex items-stretch border border-slate-300 rounded-md bg-white overflow-hidden focus-within:border-sky-600 focus-within:ring-1 focus-within:ring-sky-600/20">
        <button
          type="button"
          onClick={() => adjust(-step)}
          aria-label={`${decreaseLabel} ${label}`}
          className="px-2 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-600 border-r border-slate-200 transition-colors flex items-center justify-center"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <input
          type="number"
          step="any"
          min={min}
          max={max}
          value={Number.isFinite(value) ? value : ''}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(Math.max(min, Math.min(max, parsed)));
            }
          }}
          className="no-spinner w-full px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none text-right"
        />
        <span className="px-2 py-1.5 text-xs font-mono text-slate-500 bg-slate-50/60 border-l border-slate-100 flex items-center select-none">
          {unit}
        </span>
        <button
          type="button"
          onClick={() => adjust(step)}
          aria-label={`${increaseLabel} ${label}`}
          className="px-2 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-600 border-l border-slate-200 transition-colors flex items-center justify-center"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="sr-only">{decimals}</div>
    </div>
  );
};

export const ParameterPanel: React.FC<ParameterPanelProps> = ({
  config,
  calc,
  onChange,
  t,
}) => {
  const [showPitchHelper, setShowPitchHelper] = useState(false);
  const [tpiInput, setTpiInput] = useState('14');
  const [moduleInput, setModuleInput] = useState('1.5');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleProfileChange = (profile: ThreadProfile) => {
    if (profile === 'metric') {
      onChange({
        profile,
        profileAngle: 60,
        infeedAngle: 29.5,
        customDepthOverride: false,
      });
    } else if (profile === 'whitworth') {
      onChange({
        profile,
        profileAngle: 55,
        infeedAngle: 27.0,
        customDepthOverride: false,
      });
    } else if (profile === 'trapezoidal') {
      onChange({
        profile,
        profileAngle: 30,
        infeedAngle: 14.5,
        customDepthOverride: false,
      });
    } else {
      onChange({
        profile,
        customDepthOverride: true,
        customDepth: Number(calc.radialDepth.toFixed(3)),
      });
    }
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-lg flex flex-col divide-y divide-slate-200">
      {/* Section 1: Basic Thread Identity & Geometry */}
      <div className="p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">{t.params.geometryTitle}</h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            h = {calc.radialDepth.toFixed(3)} mm
          </span>
        </div>

        {/* External / Internal & Right / Left */}
        <div className="grid grid-cols-2 gap-2">
          <div className="grid grid-cols-2 p-0.5 bg-slate-100 rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => onChange({ side: 'external' })}
              className={`py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                config.side === 'external'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.params.external}
            </button>
            <button
              type="button"
              onClick={() => onChange({ side: 'internal' })}
              className={`py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                config.side === 'internal'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.params.internal}
            </button>
          </div>

          <div className="grid grid-cols-2 p-0.5 bg-slate-100 rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => onChange({ hand: 'right' })}
              className={`py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                config.hand === 'right'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.params.rightHand}
            </button>
            <button
              type="button"
              onClick={() => onChange({ hand: 'left' })}
              className={`py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                config.hand === 'left'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.params.leftHand}
            </button>
          </div>
        </div>

        {/* Thread Profile Selector */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {t.params.profileLabel}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'metric', label: t.params.profiles.metric },
                { id: 'whitworth', label: t.params.profiles.whitworth },
                { id: 'trapezoidal', label: t.params.profiles.trapezoidal },
                { id: 'custom', label: t.params.profiles.custom },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleProfileChange(item.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md border text-left transition-colors whitespace-nowrap ${
                  config.profile === item.id
                    ? 'bg-sky-50 border-sky-600 text-sky-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Primary Dimensions */}
        <div className="grid grid-cols-2 gap-3">
          <SteppedField
            label={t.params.diameter}
            unit="mm"
            value={config.diameter}
            step={1}
            min={2}
            max={500}
            onChange={(val) => onChange({ diameter: val })}
            decreaseLabel={t.params.decrease}
            increaseLabel={t.params.increase}
          />
          <SteppedField
            label={t.params.length}
            unit="mm"
            value={config.length}
            step={1}
            min={1}
            max={1000}
            onChange={(val) => onChange({ length: val })}
            decreaseLabel={t.params.decrease}
            increaseLabel={t.params.increase}
          />
        </div>

        {/* Pitch + Special Pitch Converter */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-slate-700">
              {t.params.pitch}
            </label>
            <button
              type="button"
              onClick={() => setShowPitchHelper((v) => !v)}
              className="flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800 transition-colors"
            >
              <Calculator className="w-3 h-3" />
              {showPitchHelper ? t.params.hideConverter : t.params.showConverter}
            </button>
          </div>
          <div className="flex items-stretch border border-slate-300 rounded-md bg-white overflow-hidden focus-within:border-sky-600 focus-within:ring-1 focus-within:ring-sky-600/20">
            <button
              type="button"
              onClick={() =>
                onChange({ pitch: Math.max(0.05, Number((config.pitch - 0.25).toFixed(4))) })
              }
              aria-label={`${t.params.decrease} ${t.params.pitch}`}
              className="px-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border-r border-slate-200"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <input
              type="number"
              step="0.001"
              min={0.05}
              max={100}
              value={Number.isFinite(config.pitch) ? config.pitch : ''}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!Number.isNaN(v)) onChange({ pitch: Math.max(0.05, Math.min(100, v)) });
              }}
              className="no-spinner w-full px-3 py-1.5 text-sm font-mono tabular-nums font-semibold text-slate-900 text-right focus:outline-none"
            />
            <span className="px-2.5 py-1.5 text-xs font-mono text-slate-500 bg-slate-50/60 border-l border-slate-100 flex items-center">
              mm
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({ pitch: Math.min(100, Number((config.pitch + 0.25).toFixed(4))) })
              }
              aria-label={`${t.params.increase} ${t.params.pitch}`}
              className="px-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border-l border-slate-200"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {showPitchHelper && (
            <div className="mt-2 p-2.5 bg-slate-50 border border-slate-200 rounded-md space-y-2.5">
              <div>
                <div className="text-[11px] font-medium text-slate-600 mb-1">
                  {t.params.commonMetricPitches}
                </div>
                <div className="flex flex-wrap gap-1">
                  {COMMON_METRIC_PITCHES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => onChange({ pitch: p })}
                      className={`px-1.5 py-0.5 text-[11px] font-mono tabular-nums rounded border transition-colors ${
                        Math.abs(config.pitch - p) < 0.001
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-200">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">
                    {t.params.tpiLabel}
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      value={tpiInput}
                      onChange={(e) => setTpiInput(e.target.value)}
                      className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const tpi = parseFloat(tpiInput);
                        if (tpi > 0) {
                          onChange({ pitch: Number((25.4 / tpi).toFixed(4)) });
                        }
                      }}
                      className="px-2 py-1 text-[11px] font-medium bg-slate-800 text-white rounded hover:bg-slate-700 whitespace-nowrap"
                    >
                      {t.params.apply}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">
                    {t.params.moduleLabel}
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      step="0.25"
                      min="0.1"
                      value={moduleInput}
                      onChange={(e) => setModuleInput(e.target.value)}
                      className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const m = parseFloat(moduleInput);
                        if (m > 0) {
                          onChange({
                            profile: 'custom',
                            customDepthOverride: true,
                            customDepth: Number((2.2 * m).toFixed(3)),
                            pitch: Number((m * Math.PI).toFixed(4)),
                          });
                        }
                      }}
                      className="px-2 py-1 text-[11px] font-medium bg-slate-800 text-white rounded hover:bg-slate-700 whitespace-nowrap"
                    >
                      {t.params.apply}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Custom Profile Overrides */}
        {(config.profile === 'custom' || config.customDepthOverride) && (
          <div className="grid grid-cols-2 gap-3 p-2.5 bg-slate-50 border border-slate-200 rounded-md">
            <SteppedField
              label={t.params.profileAngle}
              unit="°"
              value={config.profileAngle}
              step={5}
              min={0}
              max={110}
              onChange={(val) => onChange({ profileAngle: val })}
              decreaseLabel={t.params.decrease}
              increaseLabel={t.params.increase}
            />
            <SteppedField
              label={t.params.customDepth}
              unit="mm"
              value={config.customDepth}
              step={0.05}
              min={0.05}
              max={25}
              onChange={(val) =>
                onChange({ customDepthOverride: true, customDepth: val })
              }
              decreaseLabel={t.params.decrease}
              increaseLabel={t.params.increase}
            />
          </div>
        )}
      </div>

      {/* Section 2: Cutting Speed & Pass Strategy */}
      <div className="p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">{t.params.cuttingTitle}</h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            F = {Math.round(calc.feedRateMmMin)} mm/min
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SteppedField
            label={t.params.spindleRpm}
            unit={t.params.rpmUnit}
            value={config.spindleRpm}
            step={50}
            min={20}
            max={6000}
            onChange={(val) => onChange({ spindleRpm: val })}
            decreaseLabel={t.params.decrease}
            increaseLabel={t.params.increase}
          />
          <SteppedField
            label={t.params.starts}
            unit={t.params.startsUnit}
            value={config.starts}
            step={1}
            min={1}
            max={12}
            onChange={(val) => onChange({ starts: Math.round(val) })}
            hint={config.starts > 1 ? `${t.params.leadHint} ${calc.lead.toFixed(2)}` : undefined}
            decreaseLabel={t.params.decrease}
            increaseLabel={t.params.increase}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {t.params.infeedMethod}
          </label>
          <div className="grid grid-cols-3 p-0.5 bg-slate-100 rounded-md border border-slate-200">
            {(
              [
                { id: 'degressive', label: t.params.infeed.degressive },
                { id: 'constant', label: t.params.infeed.constant },
                { id: 'flank', label: t.params.infeed.flank },
              ] as Array<{ id: InfeedMethod; label: string }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChange({ infeedMethod: m.id })}
                className={`py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  config.infeedMethod === m.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SteppedField
            label={t.params.firstPassDepth}
            unit="mm"
            value={config.firstPassDepth}
            step={0.05}
            min={0.02}
            max={2.5}
            onChange={(val) => onChange({ firstPassDepth: val })}
            decreaseLabel={t.params.decrease}
            increaseLabel={t.params.increase}
          />
          <SteppedField
            label={t.params.minPassDepth}
            unit="mm"
            value={config.minPassDepth}
            step={0.01}
            min={0.01}
            max={1.0}
            onChange={(val) => onChange({ minPassDepth: val })}
            decreaseLabel={t.params.decrease}
            increaseLabel={t.params.increase}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SteppedField
            label={t.params.springPasses}
            unit="×"
            value={config.springPasses}
            step={1}
            min={0}
            max={10}
            onChange={(val) => onChange({ springPasses: Math.round(val) })}
            decreaseLabel={t.params.decrease}
            increaseLabel={t.params.increase}
          />
          {config.infeedMethod === 'flank' ? (
            <SteppedField
              label={t.params.infeedAngle}
              unit="°"
              value={config.infeedAngle}
              step={0.5}
              min={0}
              max={44}
              onChange={(val) => onChange({ infeedAngle: val })}
              decreaseLabel={t.params.decrease}
              increaseLabel={t.params.increase}
            />
          ) : (
            <SteppedField
              label={t.params.xClearance}
              unit="mm"
              value={config.xClearance}
              step={0.5}
              min={0.5}
              max={25}
              onChange={(val) => onChange({ xClearance: val })}
              decreaseLabel={t.params.decrease}
              increaseLabel={t.params.increase}
            />
          )}
        </div>
      </div>

      {/* Section 3: Collapsible Approach, Pullout & Machine Setup */}
      <div className="p-4">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            {t.params.advancedTitle}
          </span>
          <span className="text-sky-700 font-medium">
            {showAdvanced ? t.params.hide : t.params.show}
          </span>
        </button>

        {showAdvanced && (
          <div className="mt-3.5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <SteppedField
                label={t.params.leadIn}
                unit="mm"
                value={config.leadIn}
                step={0.5}
                min={0.5}
                max={30}
                onChange={(val) => onChange({ leadIn: val })}
                hint={`${t.params.recommendedPrefix} ≥${calc.recommendedLeadIn}`}
                decreaseLabel={t.params.decrease}
                increaseLabel={t.params.increase}
              />
              <SteppedField
                label={t.params.leadOut}
                unit="mm"
                value={config.leadOut}
                step={0.5}
                min={0}
                max={20}
                onChange={(val) => onChange({ leadOut: val })}
                decreaseLabel={t.params.decrease}
                increaseLabel={t.params.increase}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <SteppedField
                label={t.params.zStart}
                unit="mm"
                value={config.zStart}
                step={1}
                min={-500}
                max={500}
                onChange={(val) => onChange({ zStart: val })}
                decreaseLabel={t.params.decrease}
                increaseLabel={t.params.increase}
              />
              {config.infeedMethod === 'flank' ? (
                <SteppedField
                  label={t.params.xClearanceShort}
                  unit="mm"
                  value={config.xClearance}
                  step={0.5}
                  min={0.5}
                  max={25}
                  onChange={(val) => onChange({ xClearance: val })}
                  decreaseLabel={t.params.decrease}
                  increaseLabel={t.params.increase}
                />
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.params.toolNumber}
                  </label>
                  <input
                    type="text"
                    value={config.toolNumber}
                    onChange={(e) => onChange({ toolNumber: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.chamferPullout}
                  onChange={(e) => onChange({ chamferPullout: e.target.checked })}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                {t.params.chamferPullout}
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.coolant}
                  onChange={(e) => onChange({ coolant: e.target.checked })}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                {t.params.coolant}
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Warnings & Safety Checks */}
      {calc.warnings.length > 0 && (
        <div className="p-3.5 bg-amber-50/70 space-y-2">
          {calc.warnings.map((w, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2 text-xs leading-relaxed ${
                w.severity === 'error' ? 'text-rose-800' : 'text-amber-900'
              }`}
            >
              <AlertTriangle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  w.severity === 'error' ? 'text-rose-600' : 'text-amber-600'
                }`}
              />
              <span>{w.message}</span>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};
