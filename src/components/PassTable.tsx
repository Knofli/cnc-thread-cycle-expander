import React from 'react';
import { Translations } from '../i18n/translations';
import { ThreadCalculation, ThreadConfig } from '../types/threading';

interface PassTableProps {
  config: ThreadConfig;
  calc: ThreadCalculation;
  activePassIndex: number | null;
  onSelectPass: (passIndex: number | null) => void;
  t: Translations;
}

export const PassTable: React.FC<PassTableProps> = ({
  config,
  calc,
  activePassIndex,
  onSelectPass,
  t,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 bg-slate-50/60">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{t.passTable.title}</h3>
          <p className="text-xs text-slate-500">
            {t.passTable.subtitle(calc.roughingCount, calc.finishingCount)}
          </p>
        </div>
        {activePassIndex !== null && (
          <button
            type="button"
            onClick={() => onSelectPass(null)}
            className="text-xs font-medium text-sky-700 hover:text-sky-900 whitespace-nowrap"
          >
            {t.passTable.clearSelection}
          </button>
        )}
      </div>

      <div className="max-h-[260px] overflow-y-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
            <tr>
              <th className="py-2 px-3">{t.passTable.colPass}</th>
              {config.starts > 1 && <th className="py-2 px-3">{t.passTable.colStart}</th>}
              <th className="py-2 px-3">{t.passTable.colPhase}</th>
              <th className="py-2 px-3 text-right">{t.passTable.colDiaX}</th>
              <th className="py-2 px-3 text-right">{t.passTable.colDepthAp}</th>
              <th className="py-2 px-3 text-right">{t.passTable.colTotalDepth}</th>
              <th className="py-2 px-3 text-right">{t.passTable.colLeadZ}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs font-mono tabular-nums">
            {calc.passes.map((pass, idx) => {
              const isActive = activePassIndex === idx;
              return (
                <tr
                  key={pass.passNumber}
                  onClick={() => onSelectPass(isActive ? null : idx)}
                  className={`cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-950 font-medium'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <td className="py-1.5 px-3 text-slate-500">{pass.passNumber}</td>
                  {config.starts > 1 && (
                    <td className="py-1.5 px-3 text-slate-600">{pass.startIndex}/{config.starts}</td>
                  )}
                  <td className="py-1.5 px-3 font-sans">
                    <span
                      className={
                        pass.type === 'finishing'
                          ? 'text-emerald-700 font-medium'
                          : 'text-slate-700'
                      }
                    >
                      {pass.type === 'finishing' ? t.passTable.finishing : t.passTable.roughing}
                    </span>
                  </td>
                  <td className="py-1.5 px-3 text-right font-semibold text-slate-900">
                    {pass.xDiameter.toFixed(3)}
                  </td>
                  <td className="py-1.5 px-3 text-right">
                    {pass.radialIncrement.toFixed(3)}
                  </td>
                  <td className="py-1.5 px-3 text-right text-slate-600">
                    {pass.cumulativeDepth.toFixed(3)}
                  </td>
                  <td className="py-1.5 px-3 text-right text-slate-500">
                    {pass.zStartPass.toFixed(3)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
